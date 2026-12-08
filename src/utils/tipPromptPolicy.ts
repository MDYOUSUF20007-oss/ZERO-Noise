export const TIP_SNOOZE_DAYS = 7;
export const TIP_SNOOZE_MS = TIP_SNOOZE_DAYS * 24 * 60 * 60 * 1000;

export interface TipPromptDecision {
  shouldShow: boolean;
  nextSkipRemaining: number;
}

/**
 * Normalizes a persisted snooze timestamp (ms) to a non-negative integer.
 */
export function normalizeTipSkipCount(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.floor(num);
}

/**
 * Evaluates whether the optional post-session Tip Popup should appear after a COMPLETED session.
 * - If the user already has a supporter/donor badge: never shows the popup.
 * - While snoozeUntilMs > nowMs: suppresses the popup until the snooze expires.
 * - Otherwise: returns shouldShow = true.
 */
export function evaluatePostSessionTipPrompt(
  snoozeUntilMs: number,
  hasSupporterBadge = false,
  nowMs = Date.now()
): TipPromptDecision {
  const safeSnoozeUntil = normalizeTipSkipCount(snoozeUntilMs);
  if (hasSupporterBadge) {
    return {
      shouldShow: false,
      nextSkipRemaining: safeSnoozeUntil,
    };
  }
  if (safeSnoozeUntil > nowMs) {
    return {
      shouldShow: false,
      nextSkipRemaining: safeSnoozeUntil,
    };
  }
  return {
    shouldShow: true,
    nextSkipRemaining: 0,
  };
}
