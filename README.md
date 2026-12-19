# Zero-Noise (Zero App)

> **"Lock the phone. Do the work. Reclaim your attention."**

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/MDYOUSUF20007-oss/ZERO-Noise/releases)
[![Build Status](https://github.com/MDYOUSUF20007-oss/ZERO-Noise/actions/workflows/build.yml/badge.svg)](https://github.com/MDYOUSUF20007-oss/ZERO-Noise/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Integrity](https://img.shields.io/badge/Integrity-SHA--256%20Verified-brightgreen.svg)](https://github.com/MDYOUSUF20007-oss/ZERO-Noise)
[![Zero Telemetry](https://img.shields.io/badge/Telemetry-Zero-black.svg)](https://github.com/MDYOUSUF20007-oss/ZERO-Noise)

Most screen-time apps are too easy to ignore. They show a gentle reminder, you tap **"Ignore Limit"**, and you're right back to scrolling.

**Zero-Noise is a strict focus lock for Android that actually holds the line.**

When you start a focus session, your phone enters **The Void** — a calm, pitch-black lock screen. You can't swipe down Quick Settings, open System Settings to force-stop the app, or cheat by restarting your phone. You only get access to the essential apps you packed in your **Bag**, plus **Phone Calls & Emergency Dialing (`911` / `112`)** which stay on at all times.

<a href="https://ko-fi.com/mdyousuf2620" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="50" width="210">
</a>

### What It Does (In Plain English)
- **Spin the Dial & Lock In:** Pick anywhere from `5 minutes` to `24 hours`, choose a focus tag (`#Deep Work`, `#Study`, `#Sleep`, etc.), and hold for 3 seconds to start.
- **Keep Only What You Need (Bags):** Create custom app "Bags" (like *Work Bag* or *Study Bag*) so only your essential tools stay accessible while everything else is blocked.
- **ZeroStudio (Built-in Study Suite):** Watch whitelisted lectures, read offline PDFs, and take timestamped notes inside a calm, distraction-free workspace.
- **10-Minute Hourly Breaks:** Need a quick breather? Take a 10-minute break every hour to use your phone normally — a gentle chime brings you back when time is up.
- **Auto-Pilot Schedules:** Set automatic daily routines (like Morning Study or Bedtime) so your phone locks itself on schedule.
- **100% Free & Private:** No subscriptions, no accounts, no ads, and no tracking. Everything stays on your phone.

---

## Screenshots

| The Home Dial | The Void (Lock Screen) | Discipline Heatmap (Insights) | ZeroStudio (Study Suite) | Auto-Pilot Schedules (Settings) |
| :---: | :---: | :---: | :---: | :---: |
| <img src="./docs/screenshots/home-dial.jpg" width="180" alt="The Home Dial" /> | <img src="./docs/screenshots/the-void.jpg" width="180" alt="The Void Lock Screen" /> | <img src="./docs/screenshots/discipline-heatmap.jpg" width="180" alt="Discipline Heatmap Insights" /> | <img src="./docs/screenshots/zerostudio.jpg" width="180" alt="ZeroStudio Study Suite" /> | <img src="./docs/screenshots/schedules-settings.jpg" width="180" alt="Auto-Pilot Schedules in Settings" /> |

---

## Downloads & Links

- **Download Latest APKs:** [GitHub Releases](https://github.com/MDYOUSUF20007-oss/ZERO-Noise/releases)
- **Live Web / PWA Preview:** [mdyousuf20007-oss.github.io/ZERO-Noise](https://mdyousuf20007-oss.github.io/ZERO-Noise/)
- **Full Changelog & Release Notes:** [RELEASES.md](./RELEASES.md)

### Which Edition Should I Download?

| Edition | File Name | Best For |
| :--- | :--- | :--- |
| **Standard Edition** *(Easy Install)* | `ZERO-v<version>.apk` | **Most users.** Download and tap to install right on your phone—no PC required. Uses *Usage Access* and *Display Over Other Apps* to enforce your Bags and limits. |
| **Strict Edition** *(Full Zero Mode)* | `ZERO-requires-adb-v<version>.apk` | **Maximum discipline.** Uses Android's *Accessibility Service* to also block the notification shade, Quick Settings, Recents, and System Settings so you can't force-stop it. |

> **Notes on Installing:**
> - **Google Play Protect:** Because these APKs are direct open-source downloads from GitHub, Android may ask to scan the file the first time. Tap **Scan app** and proceed.
> - **Updating:** All official releases share the same permanent signing key (`SHA-256: A1:4A:36:...CE:11`), so new versions install right over old ones without losing your data.

### One-Click Windows Installer / Updater

If your phone is plugged into your Windows PC with **USB Debugging** turned on, run either command to automatically download and install the latest APK:

**PowerShell:**
```powershell
irm "https://raw.githubusercontent.com/MDYOUSUF20007-oss/ZERO-Noise/main/update-phone.ps1?$(Get-Random)" | iex
```

**Command Prompt (CMD):**
```bat
powershell -NoProfile -ExecutionPolicy Bypass -Command "irm 'https://raw.githubusercontent.com/MDYOUSUF20007-oss/ZERO-Noise/main/update-phone.ps1?%RANDOM%' | iex"
```

---

## ADB Commands (For Strict Edition & Manual Install)

On Android 13–16, sideloaded apps normally have Accessibility permissions restricted unless you either allow restricted settings manually (**App Info → ⋮ → Allow restricted settings**) or install via **ADB** / **Shizuku**. Installing with ADB automatically allows those permissions.

### 1. Check that your phone is connected
```bash
adb devices
```
*(Make sure **USB Debugging** is enabled in Developer Options and tap **Allow** on your phone prompt.)*

### 2. Install or update the APK
Replace `<version>` with the version you downloaded:
```bash
# Strict Edition (Full Zero Mode)
adb install -r ZERO-requires-adb-v<version>.apk

# Standard Edition
adb install -r ZERO-v<version>.apk
```
*(Add `-d` if you ever need to downgrade over an existing install: `adb install -r -d <filename>.apk`.)*

### 3. Launch Zero-Noise from your PC
```bash
adb shell am start -n org.zero.detox/.MainActivity
```

---

## Deep Dive: Complex Details & Architecture

### 1. Full Zero Mode & Reboot-Proof Watchdog
- **System Lockout (Strict Edition):** Uses Android's Accessibility Service to intercept and block the Notification shade, Quick Settings, Recents menu, and System Settings (`com.android.settings`).
- **Monotonic Hardware Clock:** Lock expiration is evaluated strictly against `SystemClock.elapsedRealtime()` rather than wall-clock time. Changing your device's date/time settings or rebooting your phone will not cancel an active session—Zero intercepts cold boot and re-arms immediately.

### 2. Unlimited Bags, App Quotas & Short-Video Intercepts
- **Unlimited Custom Bags:** Organize separate allowlists for `Work`, `Study`, `Coding`, `Exams`, `Family`, or `Night`.
- **Granular Per-App Quotas:** Set per-app daily allowances (`15m`, `30m`, `1h`).
- **Short-Video Intercepts:** Neutralize endless-scroll dopamine loops with configurable intercept actions (`back_action`, `overlay`, `hard_block`) and scroll velocity throttling.

### 3. The 35-Hour Escape Ticket Economy
There is no paid bypass—you cannot buy your way out of a lock. The only way to abort an active session early is with an **Emergency Escape Ticket**, earned exclusively by completing **35 cumulative hours (126,000 seconds)** of verified focus.

```typescript
const SECONDS_PER_TICKET = 126_000; // 35 Cumulative Hours (126,000s)

// Earn tickets through genuine completed focus
lifetimeEarned = Math.floor(cumulativeCompletedSeconds / SECONDS_PER_TICKET) + starterBonus;
currentBalance = Math.max(0, lifetimeEarned - usedTickets);

// Anti-Sleep-Farming Rule:
// Sleep sessions credit at 0.25x by default (8h sleep = 2h ticket credit)

// Anti-Exploit Abort Penalty:
// If an active session is aborted using an Escape Ticket:
// abortedSession.earnedSeconds = 0; -> Zero progress added!
```

### 4. Insights, Focus Receipts & `.zbak` Backups
- **Multi-Timeframe Heatmaps:** Track your consistency across **Daily**, **Weekly**, **Monthly**, and **All-Time** views.
- **Collectible Badges & Focus Receipts:** Unlock 7 milestone badges (from 1h up to 1000h) and export 1080×1350 shareable Focus Receipt cards.
- **Universal `.zbak` Backups:** Export and restore your stats, Escape Tickets, and schedules offline via **HMAC-SHA256** signed `.zbak` archives, or auto-sync to your local/cloud folder (Google Drive, OneDrive, Nextcloud, Dropbox) via Android SAF.

### 5. Security & Integrity Engineering
- **Isolated Integrity Module (`IntegrityEngine.ts`):** Frozen, read-only module isolating milestone math, HMAC signature checks, and badge evaluators from UI tampering.
- **Runtime APK Signature Verification:** `AppSecurityGuard.java` verifies the running APK's SHA-256 certificate against the official release key on startup to defend against re-signed clones.
- **R8 / ProGuard Shrinking:** Release builds use full R8 optimization, dead-code stripping, and strict keep rules for native services.
- **Strict Network Security Config:** Enforces `cleartextTrafficPermitted="false"` with zero external analytics, tracker endpoints, or ad SDKs.
- **Automated Anti-Cheat CI Gate:** Pre-build CI checks (`node scripts/verify-integrity.mjs` and `npm test`) verify monotonic clock usage, permissions, CSP strings, and integrity isolation on every commit.

---

## Building Locally

```bash
# 1. Clone repository
git clone https://github.com/MDYOUSUF20007-oss/ZERO-Noise.git
cd ZERO-Noise

# 2. Install dependencies & run integrity verification
npm install
node scripts/verify-integrity.mjs

# 3. Run unit tests, linter & production bundle build
npm test
npm run lint
npm run build

# 4. Sync web assets into Android Capacitor project
npx cap sync android
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the mandatory **Productivity Integrity Policy** before submitting pull requests.

---

## Support Development

Zero-Noise is 100% free and open-source with zero paywalls. If Zero-Noise has helped you reclaim your attention and you want to support independent development:

- **Ko-fi:** [https://ko-fi.com/mdyousuf2620](https://ko-fi.com/mdyousuf2620)
- **UPI:** `md.y2007@ptaxis`
- **Supporter Perks:** A first tip of ₹50+ unlocks the Golden **`ZERO-SUPPORTER`** profile badge and `+1 Free Emergency Escape Ticket`.
- **Manual Verification:** Email your donation screenshot to **mdyousuf982007@proton.me** to receive a signed offline unlock token (`ZDON1...`).

---

## UI Theme Skills

These repolished, ready-to-use `SKILL.md` guides power Zero-Noise's three interface engines and are open for anyone to reuse:

| Theme Skill | Description |
| :--- | :--- |
| **[Material 3 Expressive (`SKILL.md`)](./skills/material-3-expressive-ui/SKILL.md)** | Full M3E spec from `m3.material.io`: spring motion physics, web cubic-bezier conversions, 10-level corner radius scale, 35-shape library, 30-style emphasized type scale, 8dp spacing, 5 adaptive breakpoints, and state layers. |
| **[Fluent Glass (`SKILL.md`)](./skills/fluent-glass-ui/SKILL.md)** | Deep AMOLED obsidian canvas, calibrated multi-layer acrylic opacity, Fresnel specular highlight rims, and GPU-safe ambient radial mesh lighting. |
| **[Neo-Brutalism (`SKILL.md`)](./skills/neo-brutalism-ui/SKILL.md)** | Crisp `2px` ink borders, hard zero-blur offset poster shadows, Paper & Night modes, 60/30/10 pop palettes, and mechanical press-snap physics. |

---

## License

Zero-Noise (Zero App) is licensed under the **[MIT License](./LICENSE)**.  
Built with zero trackers, zero subscriptions, and 100% respect for your focus.
