import type { RecurringSchedule } from '../types';

export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const parts = timeStr.trim().split(':');
  if (parts.length < 2) return 0;
  const hours = Math.max(0, Math.min(23, parseInt(parts[0], 10) || 0));
  const minutes = Math.max(0, Math.min(59, parseInt(parts[1], 10) || 0));
  return hours * 60 + minutes;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const norm = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isOvernightSchedule(startTime: string, endTime: string): boolean {
  const startMins = parseTimeToMinutes(startTime);
  const endMins = parseTimeToMinutes(endTime);
  return startMins > endMins;
}

/**
 * Returns the YYYY-M-D tag for the schedule occurrence's start day.
 * For overnight schedules in their post-midnight window, this anchors to yesterday
 * so escaping early after 00:00 does not flip the dayTag and re-ignite.
 */
export function getScheduleOccurrenceDayTag(
  schedule: RecurringSchedule,
  now: Date = new Date()
): string {
  const anchor = new Date(now);
  const startMins = parseTimeToMinutes(schedule.startTime);
  const endMins = parseTimeToMinutes(schedule.endTime);
  const currentMins = now.getHours() * 60 + now.getMinutes();
  if (startMins > endMins && currentMins < endMins) {
    anchor.setDate(anchor.getDate() - 1);
  }
  return `${anchor.getFullYear()}-${anchor.getMonth() + 1}-${anchor.getDate()}`;
}

export function getScheduleDurationMinutes(startTime: string, endTime: string): number {
  const startMins = parseTimeToMinutes(startTime);
  const endMins = parseTimeToMinutes(endTime);
  if (endMins >= startMins) {
    return endMins - startMins;
  }
  // Crosses midnight
  return 1440 - startMins + endMins;
}

export function isScheduleActiveNow(
  schedule: RecurringSchedule,
  now: Date = new Date()
): boolean {
  if (!schedule || !schedule.isEnabled) return false;
  if (!Array.isArray(schedule.days) || schedule.days.length === 0) return false;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const startMins = parseTimeToMinutes(schedule.startTime);
  const endMins = parseTimeToMinutes(schedule.endTime);
  const todayDay = now.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const yesterdayDay = (todayDay + 6) % 7;

  if (startMins <= endMins) {
    // Normal single-day range (e.g., 09:00 - 17:00)
    const isInTimeRange = currentMins >= startMins && currentMins < endMins;
    return isInTimeRange && schedule.days.includes(todayDay);
  } else {
    // Overnight range (e.g., 22:00 - 02:00)
    // Evening part: from 22:00 to 23:59:59 on the scheduled start day
    const isEveningPart = currentMins >= startMins && schedule.days.includes(todayDay);
    // Morning part: from 00:00 to 02:00 following yesterday's scheduled start day
    const isMorningPart = currentMins < endMins && schedule.days.includes(yesterdayDay);
    return isEveningPart || isMorningPart;
  }
}

export function getScheduleRemainingSeconds(
  schedule: RecurringSchedule,
  now: Date = new Date()
): number {
  if (!isScheduleActiveNow(schedule, now)) return 0;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const currentSecs = currentMins * 60 + now.getSeconds();
  const endMins = parseTimeToMinutes(schedule.endTime);
  const endSecs = endMins * 60;

  if (endSecs > currentSecs) {
    return endSecs - currentSecs;
  } else {
    // Crosses midnight
    return (86400 - currentSecs) + endSecs;
  }
}

export function isScheduleWarningActive(
  schedule: RecurringSchedule,
  warningThresholdMinutes = 5,
  now: Date = new Date()
): boolean {
  if (!schedule || !schedule.isEnabled) return false;
  if (!Array.isArray(schedule.days) || schedule.days.length === 0) return false;
  const todayDay = now.getDay();
  const tomorrowDay = (todayDay + 1) % 7;

  const currentMins = now.getHours() * 60 + now.getMinutes();
  const startMins = parseTimeToMinutes(schedule.startTime);

  const sameDayDiff = startMins - currentMins;
  if (schedule.days.includes(todayDay) && sameDayDiff > 0 && sameDayDiff <= warningThresholdMinutes) {
    return true;
  }

  // Handle midnight wraparound (e.g., 23:57 warning for a 00:01 schedule)
  const nextDayDiff = 1440 - currentMins + startMins;
  return (
    schedule.days.includes(tomorrowDay) &&
    nextDayDiff > 0 &&
    nextDayDiff <= warningThresholdMinutes
  );
}

function sanitizeSchedulesForNative(schedules: RecurringSchedule[]): RecurringSchedule[] {
  if (!Array.isArray(schedules)) return [];
  const out: RecurringSchedule[] = [];
  for (const item of schedules) {
    if (out.length >= 64) break;
    if (!item || typeof item !== 'object') continue;
    if (
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.name !== 'string' ||
      !Array.isArray(item.days) ||
      typeof item.startTime !== 'string' ||
      typeof item.endTime !== 'string'
    ) {
      continue;
    }
    out.push({
      id: item.id.slice(0, 64),
      name: item.name.trim().slice(0, 64) || 'Focus Schedule',
      days: Array.from(
        new Set(
          item.days
            .map((d) => Number(d))
            .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
        )
      ),
      startTime: formatMinutesToTime(parseTimeToMinutes(item.startTime)),
      endTime: formatMinutesToTime(parseTimeToMinutes(item.endTime)),
      tag: typeof item.tag === 'string' && item.tag.trim() ? item.tag.trim().slice(0, 32) : 'Deep Work',
      isEnabled: Boolean(item.isEnabled),
      preLockWarningMinutes:
        typeof item.preLockWarningMinutes === 'number' && Number.isFinite(item.preLockWarningMinutes)
          ? Math.max(0, Math.min(60, Math.round(item.preLockWarningMinutes)))
          : 5,
      ...(typeof item.burnTheBoats === 'boolean' ? { burnTheBoats: item.burnTheBoats } : {}),
    });
  }
  return out;
}

export function syncRoutinesToNative(schedules: RecurringSchedule[]): void {
  try {
    const jsonStr = JSON.stringify(sanitizeSchedulesForNative(schedules));
    if (typeof window !== 'undefined' && window.ZeroNative) {
      if (typeof window.ZeroNative.syncRoutinesToNative === 'function') {
        window.ZeroNative.syncRoutinesToNative(jsonStr);
      } else if (typeof window.ZeroNative.setRoutinesJson === 'function') {
        window.ZeroNative.setRoutinesJson(jsonStr);
      }
    }
  } catch {
    // Silently continue if native interface is not yet attached
  }
}

export function checkAndEnforceRoutines(
  schedules: RecurringSchedule[],
  now: Date = new Date()
): { activeSchedule: RecurringSchedule | null } {
  syncRoutinesToNative(schedules);

  for (const schedule of schedules) {
    if (isScheduleActiveNow(schedule, now)) {
      return { activeSchedule: schedule };
    }
  }
  return { activeSchedule: null };
}
