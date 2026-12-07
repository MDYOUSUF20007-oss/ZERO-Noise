package org.zero.detox.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.zero.detox.MainActivity
import org.zero.detox.R

/**
 * ZeroCompactWidgetProvider (4x1 Compact Home Screen Widget):
 * Shows Today's Time Saved, Next Scheduled Session reminder, and a 7-day mini activity bar.
 */
class ZeroCompactWidgetProvider : AppWidgetProvider() {

    companion object {
        fun updateWidget(context: Context, appWidgetManager: AppWidgetManager, appWidgetId: Int) {
            updateWidgets(context, appWidgetManager, intArrayOf(appWidgetId))
        }

        fun updateWidgets(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetIds: IntArray,
            preloadedState: WidgetDataStore.WidgetRenderState? = null
        ) {
            if (appWidgetIds.isEmpty()) return

            val state = preloadedState ?: WidgetDataStore.loadRenderState(context)
            val stats = state.stats
            val accent = state.readableAccentColor
            val timing = state.timing
            val views = RemoteViews(context.packageName, R.layout.widget_zero_compact)

            val launchIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            }
            val launchPi = PendingIntent.getActivity(
                context,
                5102,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_compact_root, launchPi)

            views.setTextViewText(
                R.id.widget_compact_saved_value,
                WidgetDataStore.formatDurationCompact(stats.todaySavedSeconds)
            )
            views.setTextColor(R.id.widget_compact_saved_value, accent)

            if (timing != null && timing.isLocked && !timing.isExpired) {
                views.setTextViewText(
                    R.id.widget_compact_next_title,
                    "Locked • #${timing.sessionTag}"
                )
                views.setTextViewText(
                    R.id.widget_compact_next_sub,
                    "${WidgetDataStore.formatDurationCompact(timing.remainingSeconds)} left"
                )
            } else {
                views.setTextViewText(R.id.widget_compact_next_title, state.nextSessionHeadline)
                views.setTextViewText(R.id.widget_compact_next_sub, state.nextSessionSubline)
            }

            val scale = context.resources.displayMetrics.density.coerceIn(1f, 2.5f)
            val bmpW = (112 * scale).toInt().coerceIn(112, 320)
            val bmpH = (20 * scale).toInt().coerceIn(20, 64)
            val miniHeatmap = WidgetDataStore.renderHeatmapBitmap(
                context = context,
                minutesByDate = stats.heatmapMinutesByDate,
                dailyGoalHours = stats.dailyGoalHours,
                cols = 7,
                rows = 1,
                widthPx = bmpW,
                heightPx = bmpH,
                readableAccentColor = accent
            )
            try {
                views.setImageViewBitmap(R.id.widget_compact_heatmap, miniHeatmap)
                appWidgetManager.updateAppWidget(appWidgetIds, views)
            } finally {
                if (!miniHeatmap.isRecycled) {
                    miniHeatmap.recycle()
                }
            }
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        updateWidgets(context, appWidgetManager, appWidgetIds)
    }
}
