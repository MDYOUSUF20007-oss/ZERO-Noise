# Zero-Noise One-Click Phone Updater (Always installs the latest APK)
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "   ZERO-NOISE PHONE INSTALLER / UPDATER   " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

$repo = "MDYOUSUF20007-oss/ZERO-Noise"
$apkPath = $null
$targetVersion = $null

# 1. Check for local APK if run from the repository folder
if ($PSScriptRoot) {
    $localApks = Get-ChildItem -Path $PSScriptRoot -Filter "ZERO-requires-adb-v*.apk" -ErrorAction SilentlyContinue
    if (-not $localApks) {
        $localApks = Get-ChildItem -Path $PSScriptRoot -Filter "ZERO-v*.apk" -ErrorAction SilentlyContinue
    }
    if ($localApks) {
        $latestLocal = $localApks | Sort-Object {
            if ($_.Name -match 'v(\d+\.\d+\.\d+)') { [version]$matches[1] } else { [version]"0.0.0" }
        } -Descending | Select-Object -First 1
        $apkPath = $latestLocal.FullName
        if ($latestLocal.Name -match '(v\d+\.\d+\.\d+)') { $targetVersion = $matches[1] }
        Write-Host "[+] Found local latest APK: $($latestLocal.Name)" -ForegroundColor Green
    }
}

# 2. Otherwise, fetch the latest release APK from GitHub
if (-not $apkPath) {
    Write-Host "[*] Fetching latest release info from GitHub..." -ForegroundColor Yellow
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers @{ "User-Agent" = "Zero-Noise-Updater" }
    $targetVersion = $release.tag_name
    $asset = $release.assets | Where-Object { $_.name -like "ZERO-requires-adb-*.apk" } | Select-Object -First 1
    if (-not $asset) {
        $asset = $release.assets | Where-Object { $_.name -like "*.apk" } | Select-Object -First 1
    }
    if (-not $asset) {
        Write-Host "[!] No APK asset found in latest release ($targetVersion)." -ForegroundColor Red
        exit 1
    }
    $downloadDir = if ($PSScriptRoot) { $PSScriptRoot } else { $env:TEMP }
    $apkPath = Join-Path $downloadDir $asset.name
    Write-Host "[*] Downloading $($asset.name) ($targetVersion)..." -ForegroundColor Cyan
    Invoke-WebRequest -Uri $asset.browser_download_url -OutFile $apkPath
}

Write-Host "[+] Target APK: $apkPath" -ForegroundColor Green
Write-Host "[*] Checking device connection..." -ForegroundColor Yellow

$devices = adb devices
Write-Host "$devices"

if ($devices -match "offline") {
    Write-Host "[!] Phone is currently OFFLINE to ADB." -ForegroundColor Yellow
    Write-Host "    --> Please UNLOCK your phone screen now." -ForegroundColor Magenta
    Write-Host "    --> Check your phone screen for 'Allow USB debugging?' and tap ALLOW." -ForegroundColor Magenta
}

$attached = ($devices -split "`r?`n" | Where-Object { $_ -match "\bdevice\b" -and $_ -notmatch "List of devices" })
if (-not $attached) {
    Write-Host "[!] No authorized phone detected via ADB." -ForegroundColor Yellow
    Write-Host "    --> Plug your phone into the computer via USB cable." -ForegroundColor Yellow
    Write-Host "    --> Enable USB Debugging in Developer Options." -ForegroundColor Yellow
    Write-Host "    --> If prompted, tap 'Allow USB debugging' on your phone." -ForegroundColor Yellow
    Write-Host "[*] Waiting for device to connect and authorize..." -ForegroundColor Cyan
}

adb wait-for-device

Write-Host "[*] Device detected! Installing $targetVersion (with downgrade support)..." -ForegroundColor Cyan
$installResult = adb install -r -d "$apkPath"
Write-Host "$installResult"

if ($installResult -match "Success") {
    Write-Host "[SUCCESS] Zero-Noise $targetVersion installed successfully on your phone!" -ForegroundColor Green
    adb shell am start -n org.zero.detox/.MainActivity
} else {
    Write-Host "[!] Install response: $installResult" -ForegroundColor Yellow
}
