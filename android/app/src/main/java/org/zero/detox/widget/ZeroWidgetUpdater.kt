package org.zero.detox.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/**
 * ZeroWidgetUpdater:
 * Pushes coalesced background refreshes to all placed Zero-Noise home screen widgets.
 */
object ZeroWidgetUpdater {
    private val updatePending = AtomicBoolean(false)
    private val updateExecutor = Executors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "ZeroWidgetUpdater").apply { isDaemon = true }
    }

    @JvmStatic
    fun requestAllUpdates(context: Context) {
        try {
            val appCtx = context.applicationContext ?: context
            if (!updatePending.compareAndSet(false, true)) {
                return
            }
            updateExecutor.execute {
                // Reset before reading state so any write occurring mid-update schedules one follow-up pass.
                updatePending.set(false)
                performAllUpdates(appCtx)
            }
        } catch (_: Throwable) {
            updatePending.set(false)
        }
    }

    private fun performAllUpdates(appCtx: Context) {
        try {
            val manager = AppWidgetManager.getInstance(appCtx)

            val focusIds = manager.getAppWidgetIds(
                ComponentName(appCtx, ZeroFocusWidgetProvider::class.java)
            )
            val compactIds = manager.getAppWidgetIds(
                ComponentName(appCtx, ZeroCompactWidgetProvider::class.java)
            )
            if (focusIds.isEmpty() && compactIds.isEmpty()) {
                return
            }

            val renderState = WidgetDataStore.loadRenderState(appCtx)
            if (focusIds.isNotEmpty()) {
                ZeroFocusWidgetProvider.updateWidgets(appCtx, manager, focusIds, renderState)
            }
            if (compactIds.isNotEmpty()) {
                ZeroCompactWidgetProvider.updateWidgets(appCtx, manager, compactIds, renderState)
            }
        } catch (_: Throwable) {
            // Non-fatal if launcher has no widgets bound
        }
    }
}
