package org.zero.detox.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import android.os.UserManager
import android.util.Log
import androidx.core.content.ContextCompat
import org.zero.detox.MainActivity
import org.zero.detox.core.LockEngine
import org.zero.detox.data.ParachuteStore
import org.zero.detox.schedule.ScheduleAlarmManager
import org.zero.detox.service.LockForegroundService
import org.zero.detox.widget.ZeroWidgetUpdater
import java.util.concurrent.Executors

/**
 * BootReceiver: Anti-tamper watchdog & schedule re-arm hook.
 * Catches device reboot intents (BOOT_COMPLETED, LOCKED_BOOT_COMPLETED, QUICKBOOT_POWERON).
 * Re-anchors SystemClock.elapsedRealtime() on reboot, re-arms recurring schedules, refreshes home widgets,
 * and restarts The Void or emits a signed VerifiedCompletionEvent.
 */
class BootReceiver : BroadcastReceiver() {

    companion object {
        private val ALLOWED_ACTIONS = setOf(
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_LOCKED_BOOT_COMPLETED,
            "android.intent.action.QUICKBOOT_POWERON",
            "com.htc.intent.action.QUICKBOOT_POWERON",
            Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED
        )

        private val bootExecutor = Executors.newSingleThreadExecutor { runnable ->
            Thread(runnable, "ZeroBootReceiver").apply { isDaemon = true }
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        val receivedAction = intent.action ?: return
        if (!ALLOWED_ACTIONS.contains(receivedAction)) {
            Log.w("ZeroAntiTamper", "Ignored unexpected BootReceiver action: $receivedAction")
            return
        }
        Log.i("ZeroAntiTamper", "Boot event intercepted: $receivedAction")

        val appCtx = context.applicationContext
        val pendingResult = goAsync()
        try {
            bootExecutor.execute {
                try {
                    handleBootAsync(appCtx)
                } finally {
                    pendingResult.finish()
                }
            }
        } catch (_: Throwable) {
            pendingResult.finish()
        }
    }

    private fun handleBootAsync(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            val um = context.getSystemService(Context.USER_SERVICE) as? UserManager
            if (um != null && !um.isUserUnlocked) {
                Log.i("ZeroAntiTamper", "User CE storage locked (DirectBoot); deferring until BOOT_COMPLETED.")
                return
            }
        }

        try {
            ScheduleAlarmManager.rescheduleAll(context)
            ZeroWidgetUpdater.requestAllUpdates(context)
        } catch (_: Throwable) {}

        val prefs = context.getSharedPreferences(LockEngine.PREFS_NAME, Context.MODE_PRIVATE)
        val isLocked = prefs.getBoolean(LockEngine.KEY_IS_LOCKED, false)

        if (!isLocked) {
            Log.d("ZeroAntiTamper", "No active lock on boot. Standing down.")
            return
        }

        val nowWall = System.currentTimeMillis()
        val nowElapsed = SystemClock.elapsedRealtime()
        val timingBeforeEngine = LockEngine.rebaseAfterRebootIfNeeded(prefs, nowWall, nowElapsed)
        val parachuteStore = ParachuteStore(context)
        val lockEngine = LockEngine(context, parachuteStore)
        val timing = lockEngine.refreshAndCompleteIfExpired()

        if (timing.isLocked && !timing.isExpired) {
            val tag = timing.sessionTag
            Log.w(
                "ZeroAntiTamper",
                "Device rebooted mid-session! Re-anchored monotonic timer. Remaining: ${timing.remainingSeconds}s"
            )
            try {
                val serviceIntent = Intent(context, LockForegroundService::class.java).apply {
                    setAction(LockForegroundService.ACTION_START_LOCK)
                    putExtra("EXTRA_TARGET_TIMESTAMP", timing.targetEndTimeMillis)
                    putExtra("EXTRA_TAG", tag)
                }
                ContextCompat.startForegroundService(context, serviceIntent)
            } catch (_: Exception) {}

            val voidIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP or
                        Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
            }
            try {
                context.startActivity(voidIntent)
            } catch (_: Exception) {}
        } else if (timingBeforeEngine.isExpired) {
            Log.i("ZeroAntiTamper", "Session completed while powered down. Signed VerifiedCompletionEvent queued.")
        }
    }
}
