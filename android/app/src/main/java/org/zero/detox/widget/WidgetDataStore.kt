package org.zero.detox.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import org.json.JSONObject
import org.zero.detox.core.LockEngine
import org.zero.detox.data.ParachuteStore
import org.zero.detox.schedule.ScheduleAlarmManager
import org.zero.detox.ui.VoidThemeStore
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import kotlin.math.max
import kotlin.math.min

/**
 * WidgetDataStore:
 * Persists focus metrics & daily heatmap minutes synced from React (and updated natively
 * on session completion) so Android Home Screen AppWidgets render accurately offline.
 */
object WidgetDataStore {
    private const val PREFS_NAME = "zero_widget_stats_prefs"
    private const val KEY_TODAY_SAVED_SEC = "today_saved_sec"
    private const val KEY_TODAY_DATE = "today_date"
    private const val KEY_TOTAL_SAVED_SEC = "total_saved_sec"
    private const val KEY_STREAK_DAYS = "streak_days"
    private const val KEY_DAILY_GOAL_HOURS = "daily_goal_hours"
    private const val KEY_HEATMAP_JSON = "heatmap_json"
    private const val HEATMAP_RETENTION_DAYS = 60
    private val DATE_KEY_REGEX = Regex("^\\d{4}-\\d{2}-\\d{2}$")
    private val PREFS_LOCK = Any()

    data class WidgetStatsSnapshot(
        val todaySavedSeconds: Long,
        val totalSavedSeconds: Long,
        val streakDays: Int,
        val dailyGoalHours: Float,
        val heatmapMinutesByDate: Map<String, Int>
    )

    data class WidgetRenderState(
        val stats: WidgetStatsSnapshot,
        val readableAccentColor: Int,
        val timing: LockEngine.LockTimingSnapshot?,
        val nextSessionHeadline: String,
        val nextSessionSubline: String
    )

    private fun todayDateKey(nowMillis: Long = System.currentTimeMillis()): String {
        val cal = Calendar.getInstance().apply { timeInMillis = nowMillis }
        return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cal.time)
    }

    @JvmStatic
    @JvmOverloads
    fun pruneHeatmapJson(
        source: JSONObject,
        retentionDays: Int = HEATMAP_RETENTION_DAYS,
        nowMillis: Long = System.currentTimeMillis()
    ): JSONObject {
        val cutoffCal = Calendar.getInstance().apply {
            timeInMillis = nowMillis
            add(Calendar.DAY_OF_YEAR, -max(1, retentionDays))
        }
        val cutoffKey = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(cutoffCal.time)
        val pruned = JSONObject()
        val keys = source.keys()
        while (keys.hasNext()) {
            val key = keys.next()
            if (!DATE_KEY_REGEX.matches(key) || key < cutoffKey) continue
            val mins = source.optInt(key, 0)
            if (mins > 0) {
                pruned.put(key, mins)
            }
        }
        return pruned
    }

    @JvmStatic
    fun saveFromJson(context: Context, payloadJson: String?) {
        if (payloadJson.isNullOrBlank()) return
        try {
            val obj = JSONObject(payloadJson)
            val todaySec = max(0L, obj.optLong("todaySavedSeconds", 0L))
            val totalSec = max(0L, obj.optLong("totalSavedSeconds", 0L))
            val streak = max(0, obj.optInt("streakDays", 0))
            val goal = obj.optDouble("dailyGoalHours", 2.0).toFloat().coerceIn(0.5f, 16f)
            val heatmapObj = pruneHeatmapJson(obj.optJSONObject("heatmap") ?: JSONObject())

            synchronized(PREFS_LOCK) {
                context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putLong(KEY_TODAY_SAVED_SEC, todaySec)
                    .putString(KEY_TODAY_DATE, todayDateKey())
                    .putLong(KEY_TOTAL_SAVED_SEC, totalSec)
                    .putInt(KEY_STREAK_DAYS, streak)
                    .putFloat(KEY_DAILY_GOAL_HOURS, goal)
                    .putString(KEY_HEATMAP_JSON, heatmapObj.toString())
                    .apply()
            }
        } catch (_: Throwable) {
            // Ignore malformed sync payload
        }
    }

    /**
     * Increments native widget stats immediately when LockEngine completes a session in background
     * even before the React WebView opens.
     */
    @JvmStatic
    fun recordNativeCompletedSeconds(context: Context, seconds: Long) {
        if (seconds <= 0L) return
        synchronized(PREFS_LOCK) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val today = todayDateKey()
            val storedDate = prefs.getString(KEY_TODAY_DATE, "")
            val prevToday = if (storedDate == today) prefs.getLong(KEY_TODAY_SAVED_SEC, 0L) else 0L
            val prevTotal = prefs.getLong(KEY_TOTAL_SAVED_SEC, 0L)

            val rawMapJson = try {
                JSONObject(prefs.getString(KEY_HEATMAP_JSON, "{}") ?: "{}")
            } catch (_: Throwable) {
                JSONObject()
            }
            val mapJson = pruneHeatmapJson(rawMapJson)
            val prevMins = mapJson.optInt(today, 0)
            val addedMins = max(1, (seconds / 60L).toInt())
            mapJson.put(today, prevMins + addedMins)

            prefs.edit()
                .putLong(KEY_TODAY_SAVED_SEC, prevToday + seconds)
                .putString(KEY_TODAY_DATE, today)
                .putLong(KEY_TOTAL_SAVED_SEC, prevTotal + seconds)
                .putString(KEY_HEATMAP_JSON, mapJson.toString())
                .apply()
        }
    }

    @JvmStatic
    fun loadRenderState(context: Context): WidgetRenderState {
        val appCtx = try {
            context.applicationContext ?: context
        } catch (_: Throwable) {
            context
        }
        // Complete any expired session before loading stats so completed seconds are reflected immediately.
        val timing = try {
            LockEngine(appCtx, ParachuteStore(appCtx)).refreshAndCompleteIfExpired()
        } catch (_: Throwable) {
            null
        }
        val stats = load(appCtx)
        val readableAccent = VoidThemeStore.ensureReadableOnBlack(
            VoidThemeStore.loadAccent(appCtx).accentColor
        )
        val (headline, subline) = if (timing != null && timing.isLocked && !timing.isExpired) {
            "" to ""
        } else {
            ScheduleAlarmManager.formatNextSessionLabel(appCtx)
        }
        return WidgetRenderState(
            stats = stats,
            readableAccentColor = readableAccent,
            timing = timing,
            nextSessionHeadline = headline,
            nextSessionSubline = subline
        )
    }

    @JvmStatic
    fun load(context: Context): WidgetStatsSnapshot {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val today = todayDateKey()
        val storedDate = prefs.getString(KEY_TODAY_DATE, "")
        val todaySec = if (storedDate == today) prefs.getLong(KEY_TODAY_SAVED_SEC, 0L) else 0L
        val totalSec = prefs.getLong(KEY_TOTAL_SAVED_SEC, 0L)
        val streak = prefs.getInt(KEY_STREAK_DAYS, 0)
        val goal = prefs.getFloat(KEY_DAILY_GOAL_HOURS, 2.0f).coerceIn(0.5f, 16f)

        val map = mutableMapOf<String, Int>()
        try {
            val raw = prefs.getString(KEY_HEATMAP_JSON, "{}") ?: "{}"
            val obj = JSONObject(raw)
            val keys = obj.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                map[k] = max(0, obj.optInt(k, 0))
            }
        } catch (_: Throwable) {}

        return WidgetStatsSnapshot(
            todaySavedSeconds = todaySec,
            totalSavedSeconds = totalSec,
            streakDays = streak,
            dailyGoalHours = goal,
            heatmapMinutesByDate = map
        )
    }

    @JvmStatic
    fun formatDurationCompact(seconds: Long): String {
        val safe = max(0L, seconds)
        val totalMins = safe / 60L
        if (totalMins <= 0L) return "0m"
        val hrs = totalMins / 60L
        val mins = totalMins % 60L
        return when {
            hrs >= 100L -> "${hrs}h"
            hrs > 0L && mins > 0L -> "${hrs}h ${mins}m"
            hrs > 0L -> "${hrs}h"
            else -> "${mins}m"
        }
    }

    @JvmStatic
    fun formatTotalHours(seconds: Long): String {
        val hrs = max(0L, seconds) / 3600.0
        return if (hrs >= 10.0) {
            String.format(Locale.US, "%.0fh saved", hrs)
        } else {
            String.format(Locale.US, "%.1fh saved", hrs)
        }
    }

    /**
     * Renders a crisp rounded-square GitHub-style activity heatmap Bitmap
     * tinted with the user's active Zero-Noise theme accent.
     */
    @JvmStatic
    @JvmOverloads
    fun renderHeatmapBitmap(
        context: Context,
        minutesByDate: Map<String, Int>,
        dailyGoalHours: Float,
        cols: Int,
        rows: Int,
        widthPx: Int,
        heightPx: Int,
        readableAccentColor: Int? = null
    ): Bitmap {
        val safeCols = max(1, cols)
        val safeRows = max(1, rows)
        val safeW = widthPx.coerceIn(64, 720)
        val safeH = heightPx.coerceIn(20, 180)
        val bmp = Bitmap.createBitmap(safeW, safeH, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)

        val readableAccent = readableAccentColor ?: VoidThemeStore.ensureReadableOnBlack(
            VoidThemeStore.loadAccent(context).accentColor
        )
        val emptyColor = Color.parseColor("#1D1D24")
        val level1 = VoidThemeStore.withAlpha(readableAccent, 72)
        val level2 = VoidThemeStore.withAlpha(readableAccent, 130)
        val level3 = VoidThemeStore.withAlpha(readableAccent, 195)
        val level4 = readableAccent

        val totalCells = safeCols * safeRows
        val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        val goalMins = max(30f, dailyGoalHours * 60f)

        val gapX = max(3f, safeW * 0.012f)
        val gapY = max(3f, safeH * 0.08f)
        val cellW = (safeW - gapX * (safeCols - 1)) / safeCols.toFloat()
        val cellH = (safeH - gapY * (safeRows - 1)) / safeRows.toFloat()
        val cellSize = min(cellW, cellH)
        val gridW = cellSize * safeCols + gapX * (safeCols - 1)
        val gridH = cellSize * safeRows + gapY * (safeRows - 1)
        val offsetX = (safeW - gridW) * 0.5f
        val offsetY = (safeH - gridH) * 0.5f
        val radius = max(2.5f, cellSize * 0.24f)

        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }
        val todayRingPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = max(1.5f, cellSize * 0.11f)
            color = Color.WHITE
        }
        val rect = RectF()

        val cal = Calendar.getInstance()
        cal.add(Calendar.DAY_OF_YEAR, -(totalCells - 1))

        for (index in 0 until totalCells) {
            val dateStr = fmt.format(cal.time)
            val mins = minutesByDate[dateStr] ?: 0
            val ratio = mins / goalMins

            fillPaint.color = when {
                mins <= 0 -> emptyColor
                ratio < 0.25f -> level1
                ratio < 0.55f -> level2
                ratio < 0.90f -> level3
                else -> level4
            }

            // Fill column-major so newest days appear on the right
            val col = index / safeRows
            val row = index % safeRows
            val left = offsetX + col * (cellSize + gapX)
            val top = offsetY + row * (cellSize + gapY)
            rect.set(left, top, left + cellSize, top + cellSize)
            canvas.drawRoundRect(rect, radius, radius, fillPaint)

            // Crisp ring on Today (final cell)
            if (index == totalCells - 1) {
                val inset = todayRingPaint.strokeWidth * 0.5f
                rect.inset(inset, inset)
                canvas.drawRoundRect(rect, radius, radius, todayRingPaint)
            }

            cal.add(Calendar.DAY_OF_YEAR, 1)
        }

        return bmp
    }
}
