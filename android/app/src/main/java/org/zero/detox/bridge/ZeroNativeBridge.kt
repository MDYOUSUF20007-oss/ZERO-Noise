package org.zero.detox.bridge

import android.Manifest
import android.accessibilityservice.AccessibilityServiceInfo
import android.app.Activity
import android.app.AppOpsManager
import android.app.NotificationManager
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import android.os.Process
import android.os.SystemClock
import android.provider.Settings
import android.util.Base64
import android.view.accessibility.AccessibilityManager
import android.webkit.JavascriptInterface
import android.widget.Toast
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.content.pm.PackageInfoCompat
import org.json.JSONArray
import org.json.JSONObject
import org.zero.detox.MainActivity
import org.zero.detox.core.EndpointSecurityPolicy
import org.zero.detox.core.LockEngine
import org.zero.detox.data.BagStore
import org.zero.detox.data.ParachuteStore
import org.zero.detox.engage.EngageConfigStore
import org.zero.detox.receiver.ZeroDeviceAdminReceiver
import org.zero.detox.schedule.ScheduleAlarmManager
import org.zero.detox.security.AppSecurityGuard
import org.zero.detox.ui.TheVoidActivity
import org.zero.detox.ui.VoidThemeStore
import org.zero.detox.widget.WidgetDataStore
import org.zero.detox.widget.ZeroWidgetUpdater
import org.zero.detox.service.ZeroTileService
import java.io.File

/**
 * ZeroNativeBridge:
 * Bridges the React UI layer directly to Android OS primitives:
 * - Accessibility Service status & Settings launch
 * - Usage Access (PACKAGE_USAGE_STATS) & Display Over Other Apps (SYSTEM_ALERT_WINDOW)
 * - Post Notifications runtime prompt (Android 13+)
 * - 4-Bag Suitcase installed-app discovery, persistence & Bag syncing
 * - Native PNG Flex Scorecard sharing & JSON Backup export via FileProvider
 * - DeviceOwner Kiosk mode (without falling back to weak manual Screen Pinning)
 */
class ZeroNativeBridge(
    private val activity: Activity,
    private val lockEngine: LockEngine,
    private val parachuteStore: ParachuteStore,
    private val bagStore: BagStore
) {

    private val dpm: DevicePolicyManager? =
        activity.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
    private val adminComponent = ComponentName(activity, ZeroDeviceAdminReceiver::class.java)

    private fun isLockActive(): Boolean = lockEngine.getCurrentTiming().isLocked

    private fun isAllowedYouTubeWebUrl(rawUrl: String?): Boolean {
        val trimmed = rawUrl?.trim() ?: return false
        if (trimmed.isEmpty()) return false
        return try {
            val uri = java.net.URI(trimmed)
            val scheme = uri.scheme?.lowercase() ?: return false
            if (scheme != "https") return false
            if (uri.rawUserInfo != null || uri.port != -1) return false
            val host = uri.host?.lowercase() ?: return false
            host == "youtube.com" ||
                host == "www.youtube.com" ||
                host == "m.youtube.com" ||
                host == "youtu.be" ||
                host == "youtube-nocookie.com" ||
                host == "www.youtube-nocookie.com"
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun isStrictAccessibilityBuild(): Boolean {
        return try {
            Class.forName("org.zero.detox.service.ZeroAccessibilityService")
            true
        } catch (_: ClassNotFoundException) {
            false
        }
    }

    @JavascriptInterface
    fun isDeviceOwner(): Boolean {
        return dpm?.isDeviceOwnerApp(activity.packageName) == true
    }

    @JavascriptInterface
    fun hasOverlayPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(activity)
        } else {
            true
        }
    }

    @JavascriptInterface
    fun requestOverlayPermission() {
        if (isLockActive()) return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(activity)) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${activity.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            try {
                activity.startActivity(intent)
            } catch (_: Exception) {}
        }
    }

    @JavascriptInterface
    fun canScheduleExactAlarms(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true
        return try {
            val alarmManager = activity.getSystemService(Context.ALARM_SERVICE) as? android.app.AlarmManager
            PermissionStatusHelper.canScheduleExactAlarms(
                Build.VERSION.SDK_INT,
                alarmManager?.canScheduleExactAlarms() ?: false
            )
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun requestExactAlarmPermission() {
        if (isLockActive()) return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                val intent = Intent(
                    Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    Uri.parse("package:${activity.packageName}")
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(intent)
            } catch (_: Exception) {}
        }
    }

    @JavascriptInterface
    fun hasUsageStatsPermission(): Boolean {
        return try {
            val appOps = activity.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
            val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                appOps.unsafeCheckOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    activity.packageName
                )
            } else {
                @Suppress("DEPRECATION")
                appOps.checkOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    activity.packageName
                )
            }
            mode == AppOpsManager.MODE_ALLOWED
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun requestUsageStatsPermission() {
        if (isLockActive()) return
        try {
            val directIntent = Intent(
                Settings.ACTION_USAGE_ACCESS_SETTINGS,
                Uri.parse("package:${activity.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(directIntent)
            return
        } catch (_: Exception) {}

        val fallbackIntent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            activity.startActivity(fallbackIntent)
        } catch (_: Exception) {
            openAppSettingsDetails()
        }
    }

    @JavascriptInterface
    fun hasNotificationPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                activity,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    @JavascriptInterface
    fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            activity.runOnUiThread {
                ActivityCompat.requestPermissions(
                    activity,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    1001
                )
            }
        }
    }

    @JavascriptInterface
    fun isAccessibilityEnabled(): Boolean {
        if (!isStrictAccessibilityBuild()) return false
        try {
            val am = activity.getSystemService(Context.ACCESSIBILITY_SERVICE) as? AccessibilityManager
            val enabledList = am?.getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK)
            if (enabledList != null) {
                for (info in enabledList) {
                    val pkg = info.resolveInfo?.serviceInfo?.packageName
                    if (pkg == activity.packageName) return true
                }
            }
        } catch (_: Exception) {}

        val expectedFull = ComponentName(
            activity.packageName,
            "${activity.packageName}.service.ZeroAccessibilityService"
        ).flattenToString()
        val expectedShort = ComponentName(
            activity.packageName,
            "${activity.packageName}.service.ZeroAccessibilityService"
        ).flattenToShortString()
        val enabledServices = Settings.Secure.getString(
            activity.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: ""
        return enabledServices.contains(expectedFull) || enabledServices.contains(expectedShort)
    }

    /**
     * Checks whether ZeroAccessibilityService (Strict Edition) is enabled for Official YouTube Guard.
     */
    @JavascriptInterface
    fun isYouTubeGuardAccessibilityEnabled(): Boolean {
        return isAccessibilityEnabled()
    }

    @JavascriptInterface
    fun openAccessibilitySettings() {
        if (isLockActive()) return
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            activity.startActivity(intent)
        } catch (_: Exception) {}
    }

    private fun queryRestrictedSettingsAppOpMode(): Int? {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return AppOpsManager.MODE_ALLOWED
        }
        return try {
            val appOps = activity.getSystemService(Context.APP_OPS_SERVICE) as? AppOpsManager ?: return null
            val uid = try {
                activity.packageManager.getApplicationInfo(activity.packageName, 0).uid
            } catch (_: Exception) {
                Process.myUid()
            }
            appOps.unsafeCheckOpNoThrow(
                "android:access_restricted_settings",
                uid,
                activity.packageName
            )
        } catch (_: Throwable) {
            null
        }
    }

    @JavascriptInterface
    fun getRestrictedSettingsStatus(): String {
        val strictBuild = isStrictAccessibilityBuild()
        val coreGranted = if (strictBuild) isAccessibilityEnabled() else hasUsageStatsPermission()
        return PermissionStatusHelper.evaluateRestrictedSettingsStatus(
            sdkInt = Build.VERSION.SDK_INT,
            appOpMode = queryRestrictedSettingsAppOpMode(),
            corePermissionGranted = coreGranted
        )
    }

    @JavascriptInterface
    fun hasRestrictedSettingsAllowed(): Boolean {
        return getRestrictedSettingsStatus() == PermissionStatusHelper.RESTRICTED_ALLOWED
    }

    @JavascriptInterface
    fun openAppSettingsDetails() {
        if (isLockActive()) return
        val intent = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:${activity.packageName}")
        ).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            activity.startActivity(intent)
        } catch (_: Exception) {}
    }

    private fun computeStrictReady(): Boolean {
        if (isDeviceOwner()) return true
        return if (isStrictAccessibilityBuild()) {
            isAccessibilityEnabled() && hasOverlayPermission()
        } else {
            hasOverlayPermission() && hasUsageStatsPermission()
        }
    }

    @JavascriptInterface
    fun requestNextMissingPermission() {
        val strictBuild = isStrictAccessibilityBuild()
        val accessibility = isAccessibilityEnabled()
        val usage = hasUsageStatsPermission()
        val overlay = hasOverlayPermission()
        val notifications = hasNotificationPermission()
        val restrictedStatus = getRestrictedSettingsStatus()

        when (
            PermissionStatusHelper.determineNextPermissionAction(
                isStrictBuild = strictBuild,
                restrictedSettingsStatus = restrictedStatus,
                isAccessibilityEnabled = accessibility,
                hasUsageStatsPermission = usage,
                hasOverlayPermission = overlay,
                hasNotificationPermission = notifications
            )
        ) {
            PermissionStatusHelper.NextPermissionAction.ALLOW_RESTRICTED_SETTINGS_APP_INFO -> {
                activity.runOnUiThread {
                    Toast.makeText(
                        activity,
                        "Tap top-right ⋮ -> Allow restricted settings, then return to grant permission",
                        Toast.LENGTH_LONG
                    ).show()
                }
                openAppSettingsDetails()
            }
            PermissionStatusHelper.NextPermissionAction.ENABLE_ACCESSIBILITY -> {
                activity.runOnUiThread {
                    Toast.makeText(
                        activity,
                        "Find Zero-Noise in Accessibility Services (if greyed out: App Info -> Allow restricted settings)",
                        Toast.LENGTH_LONG
                    ).show()
                }
                openAccessibilitySettings()
            }
            PermissionStatusHelper.NextPermissionAction.GRANT_USAGE_ACCESS -> {
                activity.runOnUiThread {
                    Toast.makeText(
                        activity,
                        "Find Zero-Noise -> Enable Usage Access (if blocked: tap Open Zero App Info -> Allow restricted settings)",
                        Toast.LENGTH_LONG
                    ).show()
                }
                requestUsageStatsPermission()
            }
            PermissionStatusHelper.NextPermissionAction.GRANT_OVERLAY -> {
                activity.runOnUiThread {
                    Toast.makeText(activity, "Allow Display Over Other Apps for Zero-Noise", Toast.LENGTH_LONG).show()
                }
                requestOverlayPermission()
            }
            PermissionStatusHelper.NextPermissionAction.GRANT_NOTIFICATIONS -> {
                requestNotificationPermission()
            }
            PermissionStatusHelper.NextPermissionAction.ALL_GRANTED -> Unit
        }
    }

    @JavascriptInterface
    fun getPermissionStatusJson(): String {
        val strictBuild = isStrictAccessibilityBuild()
        val accessibility = isAccessibilityEnabled()
        val overlay = hasOverlayPermission()
        val usage = hasUsageStatsPermission()
        val notifications = hasNotificationPermission()
        val owner = isDeviceOwner()
        val strictReady = computeStrictReady()
        val restrictedStatus = PermissionStatusHelper.evaluateRestrictedSettingsStatus(
            sdkInt = Build.VERSION.SDK_INT,
            appOpMode = queryRestrictedSettingsAppOpMode(),
            corePermissionGranted = if (strictBuild) accessibility else usage
        )
        val restrictedAllowed = (restrictedStatus == PermissionStatusHelper.RESTRICTED_ALLOWED)

        return JSONObject().apply {
            put("isNativeAndroid", true)
            put("isStrictAccessibilityBuild", strictBuild)
            put("isAccessibilityEnabled", accessibility)
            put("hasOverlayPermission", overlay)
            put("hasUsageStatsPermission", usage)
            put("hasNotificationPermission", notifications)
            put("hasRestrictedSettingsAllowed", restrictedAllowed)
            put("restrictedSettingsStatus", restrictedStatus)
            put("isDeviceOwner", owner)
            put("strictReady", strictReady)
        }.toString()
    }

    @JavascriptInterface
    fun getAppBuildInfoJson(): String {
        val strictBuild = isStrictAccessibilityBuild()
        val edition = if (strictBuild) "strict" else "standard"
        return try {
            val pm = activity.packageManager
            val pkgName = activity.packageName
            val pInfo = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                pm.getPackageInfo(
                    pkgName,
                    PackageManager.PackageInfoFlags.of(PackageManager.GET_SIGNING_CERTIFICATES.toLong())
                )
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                @Suppress("DEPRECATION")
                pm.getPackageInfo(pkgName, PackageManager.GET_SIGNING_CERTIFICATES)
            } else {
                @Suppress("DEPRECATION")
                pm.getPackageInfo(pkgName, PackageManager.GET_SIGNATURES)
            }

            val versionName = pInfo.versionName ?: "unknown"
            val versionCode = PackageInfoCompat.getLongVersionCode(pInfo)

            val certBytes: ByteArray? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                pInfo.signingInfo?.apkContentsSigners?.firstOrNull()?.toByteArray()
                    ?: pInfo.signingInfo?.signingCertificateHistory?.firstOrNull()?.toByteArray()
            } else {
                @Suppress("DEPRECATION")
                pInfo.signatures?.firstOrNull()?.toByteArray()
            }

            val signingSha256 = certBytes?.let { PermissionStatusHelper.formatSha256ColonHex(it) } ?: ""
            val isOfficialKey = PermissionStatusHelper.isOfficialReleaseCertHex(signingSha256)

            val installer = try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    pm.getInstallSourceInfo(pkgName).installingPackageName ?: ""
                } else {
                    @Suppress("DEPRECATION")
                    pm.getInstallerPackageName(pkgName) ?: ""
                }
            } catch (_: Throwable) {
                ""
            }

            JSONObject().apply {
                put("packageName", pkgName)
                put("versionName", versionName)
                put("versionCode", versionCode)
                put("edition", edition)
                put("signingSha256", signingSha256)
                put("isOfficialReleaseKey", isOfficialKey)
                put("installerPackageName", installer)
            }.toString()
        } catch (_: Throwable) {
            JSONObject().apply {
                put("packageName", activity.packageName)
                put("versionName", "unknown")
                put("versionCode", 0L)
                put("edition", edition)
                put("signingSha256", "")
                put("isOfficialReleaseKey", false)
                put("installerPackageName", "")
            }.toString()
        }
    }

    @JavascriptInterface
    fun getEnvironmentSecurityJson(): String {
        return try {
            AppSecurityGuard.evaluateEnvironment(activity).toJsonString()
        } catch (_: Throwable) {
            "{\"isSignatureValid\":false,\"isRooted\":false,\"isEmulator\":false,\"isCompromised\":true,\"restrictions\":{\"backupRestoreDisabled\":true,\"presetBagEditingDisabled\":true},\"reasons\":[\"security_eval_error\"]}"
        }
    }

    @JavascriptInterface
    fun getInstalledAppsJson(): String {
        val pm = activity.packageManager
        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolveList = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(mainIntent, PackageManager.ResolveInfoFlags.of(0L))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(mainIntent, 0)
        }

        val callPkgs = bagStore.getAllowedDialerPackages()
        val smsPkgs = bagStore.getAllowedSmsPackages()
        val seen = HashSet<String>()
        val items = mutableListOf<Triple<String, String, String>>()

        for (ri in resolveList) {
            val pkg = ri.activityInfo?.packageName ?: continue
            if (pkg == activity.packageName ||
                pkg == "com.android.settings" ||
                BagStore.SYSTEM_CUSTOMIZATION_GESTURE_PACKAGES.contains(pkg) ||
                BagStore.COMPULSORY_AI_ASSISTANT_PACKAGES.contains(pkg)
            ) continue
            if (!seen.add(pkg)) continue
            val label = ri.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrBlank() } ?: pkg
            val category = when {
                callPkgs.contains(pkg) -> "calls"
                smsPkgs.contains(pkg) -> "messages"
                else -> "custom"
            }
            items.add(Triple(label, pkg, category))
        }

        items.sortBy { it.first.lowercase() }
        val json = JSONArray()
        for ((label, pkg, category) in items) {
            json.put(
                JSONObject().apply {
                    put("packageName", pkg)
                    put("appName", label)
                    put("category", category)
                }
            )
        }
        return json.toString()
    }

    @JavascriptInterface
    fun syncCompulsoryStudyAppsJson(enabled: Boolean, appsJson: String) {
        if (isLockActive()) return
        val security = AppSecurityGuard.evaluateEnvironment(activity)
        if (security.presetBagEditingDisabled) {
            return
        }
        bagStore.saveCompulsoryStudyApps(enabled, appsJson)
    }

    @JavascriptInterface
    fun launchStudyApp(packageName: String): Boolean {
        if (!bagStore.isCompulsoryStudyAppsEnabled() ||
            !bagStore.getCompulsoryStudyPackages().contains(packageName)
        ) {
            return false
        }
        return launchBagApp(packageName)
    }

    @JavascriptInterface
    fun setBagStateJson(bagName: String, appsJson: String, allowCalls: Boolean, allowSms: Boolean) {
        if (isLockActive()) return
        val security = AppSecurityGuard.evaluateEnvironment(activity)
        if (security.presetBagEditingDisabled) {
            return
        }
        bagStore.saveActiveBag(bagName, appsJson, allowCalls, allowSms)
    }

    @JavascriptInterface
    fun setBagStateWithIdJson(
        bagId: String,
        bagName: String,
        appsJson: String,
        allowCalls: Boolean,
        allowSms: Boolean
    ) {
        if (isLockActive()) return
        val security = AppSecurityGuard.evaluateEnvironment(activity)
        if (security.presetBagEditingDisabled) {
            return
        }
        bagStore.saveActiveBag(bagId, bagName, appsJson, allowCalls, allowSms)
    }

    @JavascriptInterface
    fun getBagStateJson(): String {
        val arr = JSONArray()
        for (app in bagStore.getBagApps()) {
            arr.put(
                JSONObject().apply {
                    put("packageName", app.packageName)
                    put("appName", app.appName)
                }
            )
        }
        return JSONObject().apply {
            put("bagId", bagStore.getActiveBagId())
            put("bagName", bagStore.getActiveBagName())
            put("allowCalls", bagStore.isCallsAllowed())
            put("allowSms", bagStore.isSmsAllowed())
            put("apps", arr)
        }.toString()
    }

    @JavascriptInterface
    fun startEngageSessionJson(payloadJson: String): Boolean {
        if (isLockActive()) return false
        val security = AppSecurityGuard.evaluateEnvironment(activity)
        if (security.presetBagEditingDisabled) {
            return false
        }
        return EngageConfigStore(activity).saveAndActivateSessionJson(payloadJson) != null
    }

    @JavascriptInterface
    fun stopEngageSession() {
        if (isLockActive()) return
        EngageConfigStore(activity).clearActiveSession()
    }

    @JavascriptInterface
    fun getEngageSessionStateJson(): String {
        val cfg = EngageConfigStore(activity).loadActiveConfig()
        return JSONObject().apply {
            put("active", cfg != null)
            put("bagId", cfg?.bagId ?: "")
            put("bagName", cfg?.bagName ?: "")
            put("masterTimerSeconds", cfg?.masterTimerSeconds ?: 0L)
            put("allowSms", cfg?.allowSms ?: false)
            put("configuredAppCount", cfg?.appConfigs?.size ?: 0)
            put("compulsoryCount", cfg?.compulsoryPackages?.size ?: 0)
        }.toString()
    }

    @JavascriptInterface
    fun setActiveThemeAccent(accentHex: String, accentRgb: String, badgeTextHex: String) {
        VoidThemeStore.saveAccent(activity, accentHex, accentRgb, badgeTextHex)
        ZeroWidgetUpdater.requestAllUpdates(activity)
    }

    @JavascriptInterface
    fun syncRoutinesToNative(routinesJson: String) {
        try {
            ScheduleAlarmManager.saveAndReschedule(activity, routinesJson)
            ZeroWidgetUpdater.requestAllUpdates(activity)
        } catch (_: Throwable) {}
    }

    @JavascriptInterface
    fun setRoutinesJson(routinesJson: String) {
        syncRoutinesToNative(routinesJson)
    }

    @JavascriptInterface
    fun syncWidgetStatsJson(payloadJson: String) {
        try {
            WidgetDataStore.saveFromJson(activity, payloadJson)
            ZeroWidgetUpdater.requestAllUpdates(activity)
        } catch (_: Throwable) {}
    }

    @JavascriptInterface
    fun setVideoFullscreenMode(enabled: Boolean) {
        (activity as? MainActivity)?.setVideoFullscreenMode(enabled)
    }

    @JavascriptInterface
    fun setInterfaceStyle(style: String) {
        VoidThemeStore.saveInterfaceStyle(activity, style)
    }

    @JavascriptInterface
    fun shareImageBase64(base64Png: String, fileName: String, caption: String) {
        try {
            val cleanB64 = base64Png.substringAfter(",", base64Png)
            val bytes = Base64.decode(cleanB64, Base64.DEFAULT)
            val shareDir = File(activity.cacheDir, "shared")
            if (!shareDir.exists()) shareDir.mkdirs()
            val safeFileName = EndpointSecurityPolicy.sanitizeBackupFileName(
                fileName,
                "zero-focus-card.png"
            )
            val outFile = File(shareDir, safeFileName)
            if (!outFile.canonicalPath.startsWith(shareDir.canonicalPath)) {
                throw SecurityException("Invalid share image path.")
            }
            outFile.writeBytes(bytes)

            val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.fileprovider", outFile)
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "image/png"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_TEXT, caption)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            activity.runOnUiThread {
                activity.startActivity(Intent.createChooser(intent, "Share Zero App Achievement"))
            }
        } catch (e: Exception) {
            activity.runOnUiThread {
                Toast.makeText(activity, "Share failed: ${e.localizedMessage}", Toast.LENGTH_SHORT).show()
            }
        }
    }

    @JavascriptInterface
    fun saveImageToGallery(base64Png: String, fileName: String) {
        try {
            val cleanB64 = base64Png.substringAfter(",", base64Png)
            val bytes = Base64.decode(cleanB64, Base64.DEFAULT)
            val safeFileName = EndpointSecurityPolicy.sanitizeBackupFileName(
                fileName,
                "zero-focus-card.png"
            )

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = android.content.ContentValues().apply {
                    put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, safeFileName)
                    put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png")
                    put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/Zero")
                    put(android.provider.MediaStore.Images.Media.IS_PENDING, 1)
                }
                val resolver = activity.contentResolver
                val collection = android.provider.MediaStore.Images.Media.getContentUri(android.provider.MediaStore.VOLUME_EXTERNAL_PRIMARY)
                val itemUri = resolver.insert(collection, values)
                if (itemUri != null) {
                    resolver.openOutputStream(itemUri)?.use { out ->
                        out.write(bytes)
                    }
                    values.clear()
                    values.put(android.provider.MediaStore.Images.Media.IS_PENDING, 0)
                    resolver.update(itemUri, values, null, null)
                }
            } else {
                val hasWritePerm = androidx.core.content.ContextCompat.checkSelfPermission(
                    activity,
                    android.Manifest.permission.WRITE_EXTERNAL_STORAGE
                ) == android.content.pm.PackageManager.PERMISSION_GRANTED
                val baseDir = if (hasWritePerm) {
                    android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_PICTURES)
                } else {
                    activity.getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES) ?: activity.filesDir
                }
                val zeroDir = File(baseDir, "Zero")
                if (!zeroDir.exists()) zeroDir.mkdirs()
                val outFile = File(zeroDir, safeFileName)
                outFile.writeBytes(bytes)
                if (hasWritePerm) {
                    val scanIntent = Intent(Intent.ACTION_MEDIA_SCANNER_SCAN_FILE).apply {
                        data = Uri.fromFile(outFile)
                    }
                    activity.sendBroadcast(scanIntent)
                }
            }

            activity.runOnUiThread {
                Toast.makeText(activity, "Focus Card saved to Pictures/Zero!", Toast.LENGTH_LONG).show()
            }
        } catch (e: Exception) {
            activity.runOnUiThread {
                Toast.makeText(activity, "Save failed: ${e.localizedMessage}", Toast.LENGTH_SHORT).show()
            }
        }
    }

    @JavascriptInterface
    fun exportBackupJson(jsonContent: String, fileName: String) {
        try {
            val backupDir = File(activity.cacheDir, "backups")
            if (!backupDir.exists()) backupDir.mkdirs()
            val safeFileName = EndpointSecurityPolicy.sanitizeBackupFileName(
                fileName,
                "zero-backup.json"
            )
            val outFile = File(backupDir, safeFileName)
            if (!outFile.canonicalPath.startsWith(backupDir.canonicalPath)) {
                throw SecurityException("Invalid backup export path.")
            }
            outFile.writeText(jsonContent, Charsets.UTF_8)

            val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.fileprovider", outFile)
            val mimeType = if (safeFileName.endsWith(".zbak", ignoreCase = true)) {
                "application/octet-stream"
            } else {
                "application/json"
            }
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = mimeType
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, "Zero-Noise Backup ($safeFileName)")
                clipData = android.content.ClipData.newUri(activity.contentResolver, safeFileName, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            activity.runOnUiThread {
                activity.startActivity(Intent.createChooser(intent, "Save or Send Zero App Backup"))
            }
        } catch (e: Exception) {
            activity.runOnUiThread {
                Toast.makeText(activity, "Export failed: ${e.localizedMessage}", Toast.LENGTH_SHORT).show()
            }
        }
    }

    @JavascriptInterface
    fun openExternalUrl(url: String) {
        val validated = EndpointSecurityPolicy.parseAndValidateExternalUrl(url)
        if (validated == null) {
            activity.runOnUiThread {
                Toast.makeText(
                    activity,
                    "Blocked unverified external link or email destination.",
                    Toast.LENGTH_SHORT
                ).show()
            }
            return
        }

        val scheme = validated.scheme
        val parsed = Uri.parse(validated.normalizedUrl)

        activity.runOnUiThread {
            try {
                val intent = if (scheme == "mailto") {
                    val officialEmail = EndpointSecurityPolicy.OFFICIAL_SUPPORT_EMAIL
                    Intent(Intent.ACTION_SENDTO).apply {
                        data = Uri.parse("mailto:$officialEmail")
                        putExtra(Intent.EXTRA_EMAIL, arrayOf(officialEmail))
                        if (!validated.mailtoSubject.isNullOrBlank()) {
                            putExtra(Intent.EXTRA_SUBJECT, validated.mailtoSubject)
                        }
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                } else if (scheme == "upi") {
                    val rawUpi = Intent(Intent.ACTION_VIEW, parsed).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    try {
                        activity.startActivity(rawUpi)
                        return@runOnUiThread
                    } catch (_: Exception) {
                        Intent.createChooser(rawUpi, "Pay via UPI").apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        }
                    }
                } else {
                    Intent(Intent.ACTION_VIEW, parsed).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                }
                activity.startActivity(intent)
            } catch (_: Exception) {
                val msg = when (scheme) {
                    "upi" -> "No UPI app found. Please copy the UPI ID (md.y2007@ptaxis) manually."
                    "mailto" -> "No email app found. Please copy mdyousuf982007@proton.me manually."
                    else -> "No browser app found to open this link."
                }
                Toast.makeText(activity, msg, Toast.LENGTH_LONG).show()
            }
        }
    }

    /**
     * Starts OS LockTaskMode strictly when Zero is provisioned as Device Owner.
     * Never invokes manual Screen Pinning fallback.
     */
    @JavascriptInterface
    fun setImmersiveVoidMode(enabled: Boolean) {
        (activity as? MainActivity)?.setVoidImmersiveMode(enabled)
    }

    @JavascriptInterface
    fun startLockTaskMode() {
        activity.runOnUiThread {
            try {
                if (dpm?.isDeviceOwnerApp(activity.packageName) == true) {
                    dpm.setLockTaskPackages(
                        adminComponent,
                        arrayOf(activity.packageName)
                    )
                    activity.startLockTask()
                }
            } catch (e: Exception) {
                Toast.makeText(activity, "Kiosk: " + e.localizedMessage, Toast.LENGTH_SHORT).show()
            }
        }
    }

    @JavascriptInterface
    fun stopLockTaskMode() {
        activity.runOnUiThread {
            try {
                activity.stopLockTask()
            } catch (_: Exception) {}
        }
    }

    @JavascriptInterface
    fun syncLedgerState(cumulativeSeconds: Long, deployedCount: Int) {
        if (isLockActive()) return
        parachuteStore.syncLedgerState(
            cumulativeSeconds.coerceIn(0L, 100_000_000L),
            deployedCount.coerceAtLeast(0),
            0
        )
    }

    @JavascriptInterface
    fun syncLedgerStateWithBonus(cumulativeSeconds: Long, deployedCount: Int, bonusCount: Int) {
        if (isLockActive()) return
        parachuteStore.syncLedgerState(
            cumulativeSeconds.coerceIn(0L, 100_000_000L),
            deployedCount.coerceAtLeast(0),
            bonusCount.coerceIn(0, 500)
        )
    }

    @JavascriptInterface
    fun igniteSession(durationSeconds: Long, tag: String): Boolean {
        return igniteSessionWithBurnBoats(durationSeconds, tag, false)
    }

    @JavascriptInterface
    fun igniteSessionWithBurnBoats(durationSeconds: Long, tag: String, burnTheBoats: Boolean): Boolean {
        if (!computeStrictReady()) {
            requestNextMissingPermission()
            return false
        }
        TheVoidActivity.dialerGraceUntilElapsed = 0L
        TheVoidActivity.bagLaunchGraceUntilElapsed = 0L
        TheVoidActivity.pomodoroBreakUntilElapsed = 0L
        TheVoidActivity.activeBagPackage = null
        val safeBurn = burnTheBoats && durationSeconds <= LockEngine.MAX_BURN_THE_BOATS_SECONDS
        lockEngine.igniteSession(durationSeconds, tag, safeBurn)
        return true
    }

    @JavascriptInterface
    fun extendSession(additionalSeconds: Long): Boolean {
        return lockEngine.extendSession(additionalSeconds)
    }

    @JavascriptInterface
    fun deployParachute(): Boolean {
        val timing = lockEngine.getCurrentTiming()
        if (timing.burnTheBoats) return false
        return lockEngine.deployParachute()
    }

    @JavascriptInterface
    fun getBatteryPercentage(): Int {
        val bm = activity.getSystemService(Context.BATTERY_SERVICE) as? BatteryManager
        return bm?.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) ?: 100
    }

    @JavascriptInterface
    fun getNativeStateJson(): String {
        val timing = lockEngine.refreshAndCompleteIfExpired()
        val metrics = parachuteStore.getMetrics()
        val pendingCompletions = parachuteStore.getPendingVerifiedCompletionsJson()
        val strictAccessibilityEnabled = isAccessibilityEnabled()

        return JSONObject().apply {
            put("isLocked", timing.isLocked)
            put("sessionId", timing.sessionId)
            put("sessionTag", timing.sessionTag)
            put("startTime", timing.startTimeMillis)
            put("targetEndTime", timing.targetEndTimeMillis)
            put("durationSeconds", timing.durationSeconds)
            put("elapsedSeconds", timing.elapsedSeconds)
            put("remainingSeconds", timing.remainingSeconds)
            put("elapsedMonotonicMs", timing.elapsedMonotonicMillis)
            put("monotonicNowMs", SystemClock.elapsedRealtime())
            put("monotonicSource", LockEngine.MONOTONIC_SOURCE)
            put("burnTheBoats", timing.burnTheBoats)
            put("cumulativeSeconds", metrics.totalCumulativeSeconds)
            put("deployedCount", metrics.deployedParachutes)
            put("bonusCount", metrics.bonusParachutes)
            put("strictAccessibilityEnabled", strictAccessibilityEnabled)
            put("pendingCompletions", pendingCompletions)
        }.toString()
    }

    @JavascriptInterface
    fun acknowledgeVerifiedCompletions(eventIdsJson: String) {
        parachuteStore.acknowledgeVerifiedCompletions(eventIdsJson)
    }

    @JavascriptInterface
    fun launchBagApp(packageName: String): Boolean {
        if (!bagStore.isPackageAllowedDuringLock(packageName)) {
            return false
        }
        TheVoidActivity.startBagSession(packageName)
        return try {
            val launchIntent = activity.packageManager.getLaunchIntentForPackage(packageName)
                ?: if (packageName.contains("morphe") || packageName.contains("youtube")) {
                    val candidates = listOf(
                        "app.morphe.android.youtube",
                        "app.morphe.youtube",
                        "app.revanced.android.youtube",
                        "app.rvx.android.youtube",
                        "com.google.android.youtube",
                        "org.schabi.newpipe",
                        "com.github.libretube"
                    )
                    candidates.firstNotNullOfOrNull { activity.packageManager.getLaunchIntentForPackage(it) }
                } else null
            if (launchIntent != null) {
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                activity.startActivity(launchIntent)
                true
            } else {
                false
            }
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun launchYouTubeOrMorphApp(): Boolean {
        val candidates = listOf(
            "app.morphe.android.youtube",
            "app.morphe.youtube",
            "app.revanced.android.youtube",
            "app.rvx.android.youtube",
            "com.google.android.youtube",
            "org.schabi.newpipe",
            "com.github.libretube"
        )
        val allowedTarget = candidates.firstOrNull { bagStore.isPackageAllowedDuringLock(it) }
            ?: return false
        TheVoidActivity.startBagSession(allowedTarget)
        for (pkg in candidates) {
            if (!bagStore.isPackageAllowedDuringLock(pkg)) continue
            try {
                val intent = activity.packageManager.getLaunchIntentForPackage(pkg)
                if (intent != null) {
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    activity.startActivity(intent)
                    return true
                }
            } catch (_: Exception) {}
        }
        return false
    }

    @JavascriptInterface
    fun openYouTubeUrl(url: String): Boolean {
        if (!isAllowedYouTubeWebUrl(url) || !bagStore.isPackageAllowedDuringLock("com.google.android.youtube")) {
            return false
        }
        TheVoidActivity.startBagSession("com.google.android.youtube")
        return try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url.trim())).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
            true
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun launchDialerApp(): Boolean {
        val nowElapsed = SystemClock.elapsedRealtime()
        TheVoidActivity.dialerGraceUntilElapsed = nowElapsed + 10_000L
        val primary = bagStore.getPrimaryDialerPackage() ?: "com.google.android.dialer"
        TheVoidActivity.startBagSession(primary)

        // 1. Try ACTION_DIAL with tel:
        try {
            val dialIntent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:")).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(dialIntent)
            return true
        } catch (_: Exception) {}

        // 2. Try ACTION_DIAL plain
        try {
            val plainDialIntent = Intent(Intent.ACTION_DIAL).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(plainDialIntent)
            return true
        } catch (_: Exception) {}

        // 3. Try primary dialer explicit launch intent
        try {
            val launchIntent = activity.packageManager.getLaunchIntentForPackage(primary)
            if (launchIntent != null) {
                launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                activity.startActivity(launchIntent)
                return true
            }
        } catch (_: Exception) {}

        // 4. Try any core dialer package installed
        try {
            for (candidate in BagStore.CORE_CALL_PACKAGES) {
                val launchIntent = activity.packageManager.getLaunchIntentForPackage(candidate)
                if (launchIntent != null) {
                    launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    activity.startActivity(launchIntent)
                    TheVoidActivity.startBagSession(candidate)
                    return true
                }
            }
        } catch (_: Exception) {}

        return false
    }

    @JavascriptInterface
    fun launchPaymentApp(packageName: String): Boolean {
        val isGenericUpi = (packageName == "upi" || packageName.isBlank())
        if (!isGenericUpi && !bagStore.getAllowedPaymentPackages().contains(packageName)) {
            return false
        }
        val target = if (isGenericUpi) "in.org.npci.upiapp" else packageName
        TheVoidActivity.startBagSession(target)
        return try {
            if (isGenericUpi) {
                val upiIntent = Intent(Intent.ACTION_VIEW, Uri.parse("upi://pay")).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(Intent.createChooser(upiIntent, "Pay with UPI"))
                true
            } else {
                val launchIntent = activity.packageManager.getLaunchIntentForPackage(packageName)
                if (launchIntent != null) {
                    launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    activity.startActivity(launchIntent)
                    true
                } else {
                    false
                }
            }
        } catch (_: Exception) {
            false
        }
    }

    @JavascriptInterface
    fun resetVoidBagSession() {
        TheVoidActivity.resetBagSession()
    }

    @JavascriptInterface
    fun snoozeBagReminder(minutes: Int) {
        TheVoidActivity.snoozeSession(if (minutes > 0) minutes else 10)
    }

    @JavascriptInterface
    fun getInstalledPaymentAppsJson(): String {
        val pm = activity.packageManager
        val allowedPkgs = bagStore.getAllowedPaymentPackages()
        val json = JSONArray()
        val seen = HashSet<String>()

        for (pkg in allowedPkgs) {
            try {
                val appInfo = pm.getApplicationInfo(pkg, 0)
                if (!appInfo.enabled) continue
                if (!seen.add(pkg)) continue
                val label = pm.getApplicationLabel(appInfo).toString()
                json.put(
                    JSONObject().apply {
                        put("packageName", pkg)
                        put("appName", label)
                        put("isInstalled", true)
                    }
                )
            } catch (_: PackageManager.NameNotFoundException) {
                // Not installed on device
            }
        }
        return json.toString()
    }

    @JavascriptInterface
    fun startPomodoroBreak(durationSeconds: Long): Boolean {
        val safeSeconds = durationSeconds.coerceIn(1L, 1800L) // up to 30 mins max
        TheVoidActivity.pomodoroBreakUntilElapsed = SystemClock.elapsedRealtime() + (safeSeconds * 1000L)
        return true
    }

    @JavascriptInterface
    fun endPomodoroBreak(): Boolean {
        TheVoidActivity.pomodoroBreakUntilElapsed = 0L
        return true
    }

    @JavascriptInterface
    fun isPomodoroBreakActive(): Boolean {
        return SystemClock.elapsedRealtime() <= TheVoidActivity.pomodoroBreakUntilElapsed
    }

    @JavascriptInterface
    fun getPomodoroBreakSecondsLeft(): Long {
        val remainingMs = TheVoidActivity.pomodoroBreakUntilElapsed - SystemClock.elapsedRealtime()
        return if (remainingMs > 0) remainingMs / 1000L else 0L
    }

    @JavascriptInterface
    fun launchHomeScreen(): Boolean {
        if (isLockActive() && !isPomodoroBreakActive()) return false
        return try {
            val homeIntent = Intent(Intent.ACTION_MAIN).apply {
                addCategory(Intent.CATEGORY_HOME)
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            activity.startActivity(homeIntent)
            true
        } catch (_: Exception) {
            false
        }
    }

    // --- QUICK SETTINGS TILE CONFIGURATION ---

    @JavascriptInterface
    fun syncQuickSettingsConfig(durationSeconds: Long, tag: String, bagId: String, bagName: String) {
        ZeroTileService.saveConfig(activity, durationSeconds, tag, bagId, bagName)
    }

    @JavascriptInterface
    fun getQuickSettingsConfigJson(): String {
        val prefs = ZeroTileService.getPrefs(activity)
        return JSONObject().apply {
            put("durationSeconds", prefs.getLong(ZeroTileService.KEY_DURATION_SECONDS, ZeroTileService.DEFAULT_DURATION_SECONDS))
            put("tag", prefs.getString(ZeroTileService.KEY_SESSION_TAG, ZeroTileService.DEFAULT_TAG) ?: ZeroTileService.DEFAULT_TAG)
            put("bagId", prefs.getString(ZeroTileService.KEY_BAG_ID, ZeroTileService.DEFAULT_BAG_ID) ?: ZeroTileService.DEFAULT_BAG_ID)
            put("bagName", prefs.getString(ZeroTileService.KEY_BAG_NAME, ZeroTileService.DEFAULT_BAG_NAME) ?: ZeroTileService.DEFAULT_BAG_NAME)
        }.toString()
    }

    // --- OEM BATTERY KILLER RESILIENCE & DIAGNOSTICS ---

    @JavascriptInterface
    fun isIgnoringBatteryOptimizations(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = activity.getSystemService(Context.POWER_SERVICE) as? PowerManager
            pm?.isIgnoringBatteryOptimizations(activity.packageName) ?: true
        } else {
            true
        }
    }

    @JavascriptInterface
    fun requestIgnoreBatteryOptimizations() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:${activity.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(intent)
            } catch (_: Exception) {
                try {
                    val fallback = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    activity.startActivity(fallback)
                } catch (_: Exception) {
                    openAppSettingsDetails()
                }
            }
        }
    }

    @JavascriptInterface
    fun getDeviceManufacturer(): String {
        return Build.MANUFACTURER.lowercase()
    }

    @JavascriptInterface
    fun openOemAutostartSettings() {
        if (isLockActive()) return
        val mfg = Build.MANUFACTURER.lowercase()
        val intents = mutableListOf<Intent>()

        if (mfg.contains("xiaomi") || mfg.contains("redmi") || mfg.contains("poco")) {
            intents.add(Intent().setComponent(ComponentName("com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity")))
        } else if (mfg.contains("samsung")) {
            intents.add(Intent().setComponent(ComponentName("com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity")))
            intents.add(Intent().setComponent(ComponentName("com.samsung.android.sm", "com.samsung.android.sm.battery.ui.BatteryActivity")))
        } else if (mfg.contains("oppo") || mfg.contains("realme") || mfg.contains("oneplus")) {
            intents.add(Intent().setComponent(ComponentName("com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity")))
            intents.add(Intent().setComponent(ComponentName("com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity")))
            intents.add(Intent().setComponent(ComponentName("com.oplus.battery", "com.oplus.battery.BatteryActivity")))
        } else if (mfg.contains("vivo") || mfg.contains("iqoo")) {
            intents.add(Intent().setComponent(ComponentName("com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity")))
            intents.add(Intent().setComponent(ComponentName("com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.PurviewTabActivity")))
        } else if (mfg.contains("huawei") || mfg.contains("honor")) {
            intents.add(Intent().setComponent(ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity")))
            intents.add(Intent().setComponent(ComponentName("com.huawei.systemmanager", "com.huawei.systemmanager.optimize.bootstart.BootStartActivity")))
        }

        for (intent in intents) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                activity.startActivity(intent)
                return
            } catch (_: Exception) {}
        }
        openAppSettingsDetails()
    }

    // --- NATIVE DO NOT DISTURB (DND) INTERFACE ---

    @JavascriptInterface
    fun hasNotificationPolicyAccess(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val nm = activity.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            nm?.isNotificationPolicyAccessGranted == true
        } else {
            true
        }
    }

    @JavascriptInterface
    fun requestNotificationPolicyAccess() {
        if (isLockActive()) return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(intent)
            } catch (_: Exception) {
                openAppSettingsDetails()
            }
        }
    }

    @JavascriptInterface
    fun setDoNotDisturb(enabled: Boolean): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val nm = activity.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                ?: return false
            if (!nm.isNotificationPolicyAccessGranted) {
                return false
            }
            return try {
                if (enabled) {
                    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_PRIORITY)
                } else {
                    nm.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL)
                }
                true
            } catch (_: Exception) {
                false
            }
        }
        return true
    }

    @JavascriptInterface
    fun isDoNotDisturbActive(): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val nm = activity.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                ?: return false
            val filter = nm.currentInterruptionFilter
            return filter != NotificationManager.INTERRUPTION_FILTER_ALL && filter != NotificationManager.INTERRUPTION_FILTER_UNKNOWN
        }
        return false
    }
}
