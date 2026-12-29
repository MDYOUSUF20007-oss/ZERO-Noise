import type { SessionRecord } from '../types';

export const BETA_UI_STORAGE_KEY = 'zero_beta_ui_enabled';
export const BETA_QUICK_MINUTES_STORAGE_KEY = 'zero_beta_quick_minutes';
export const BETA_MIN_SCROLL_MINUTES = 5;
export const BETA_MAX_SCROLL_MINUTES = 240; // 4 hours max scroll
export const BETA_MAX_MANUAL_MINUTES = 24 * 60; // 24 hours max manual entry

const BETA_UI_CHANGE_EVENT = 'zero:beta-ui-change';
const BETA_QUICK_MINUTES_CHANGE_EVENT = 'zero:beta-quick-minutes-change';
const DEFAULT_QUICK_MINUTES = 45;

function clampQuickMinutes(minutes: number): number {
  if (!Number.isFinite(minutes)) return DEFAULT_QUICK_MINUTES;
  const rounded = Math.round(minutes);
  return Math.max(BETA_MIN_SCROLL_MINUTES, Math.min(BETA_MAX_MANUAL_MINUTES, rounded));
}

export function getBetaUiEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(BETA_UI_STORAGE_KEY);
    return raw === 'true' || raw === '1';
  } catch {
    return false;
  }
}

export function setBetaUiEnabled(enabled: boolean): void {
  const next = Boolean(enabled);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BETA_UI_STORAGE_KEY, next ? 'true' : 'false');
  } catch {
    // Ignore storage write failures (private browsing / quota)
  }
  try {
    window.dispatchEvent(
      new CustomEvent<boolean>(BETA_UI_CHANGE_EVENT, { detail: next })
    );
  } catch {
    // Ignore event dispatch failures
  }
}

export function subscribeBetaUiEnabled(
  listener: (enabled: boolean) => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleCustomEvent = (event: Event) => {
    const customEvent = event as CustomEvent<boolean>;
    if (typeof customEvent.detail === 'boolean') {
      listener(customEvent.detail);
      return;
    }
    listener(getBetaUiEnabled());
  };

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key === null || event.key === BETA_UI_STORAGE_KEY) {
      listener(getBetaUiEnabled());
    }
  };

  window.addEventListener(BETA_UI_CHANGE_EVENT, handleCustomEvent);
  window.addEventListener('storage', handleStorageEvent);

  return () => {
    window.removeEventListener(BETA_UI_CHANGE_EVENT, handleCustomEvent);
    window.removeEventListener('storage', handleStorageEvent);
  };
}

export function getBetaQuickMinutes(): number {
  if (typeof window === 'undefined') return DEFAULT_QUICK_MINUTES;
  try {
    const raw = window.localStorage.getItem(BETA_QUICK_MINUTES_STORAGE_KEY);
    if (!raw) return DEFAULT_QUICK_MINUTES;
    const parsed = Number(raw);
    return clampQuickMinutes(parsed);
  } catch {
    return DEFAULT_QUICK_MINUTES;
  }
}

export function setBetaQuickMinutes(minutes: number): void {
  const clamped = clampQuickMinutes(minutes);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BETA_QUICK_MINUTES_STORAGE_KEY, String(clamped));
  } catch {
    // Ignore storage write failures
  }
  try {
    window.dispatchEvent(
      new CustomEvent<number>(BETA_QUICK_MINUTES_CHANGE_EVENT, { detail: clamped })
    );
  } catch {
    // Ignore event dispatch failures
  }
}

export interface LastSessionSummary {
  durationSeconds: number;
  durationMinutes: number;
  tag: string;
}

export function getLastCompletedSession(
  sessions: SessionRecord[]
): LastSessionSummary | null {
  if (!Array.isArray(sessions) || sessions.length === 0) return null;

  const completed = sessions
    .filter(
      (session) =>
        session &&
        session.status === 'completed' &&
        Number.isFinite(session.durationSeconds) &&
        session.durationSeconds > 0
    )
    .slice()
    .sort((a, b) => {
      const aTime = Number.isFinite(a.endTime) && a.endTime > 0 ? a.endTime : a.startTime || 0;
      const bTime = Number.isFinite(b.endTime) && b.endTime > 0 ? b.endTime : b.startTime || 0;
      return bTime - aTime;
    });

  const latest = completed[0];
  if (!latest) return null;

  return {
    durationSeconds: latest.durationSeconds,
    durationMinutes: Math.max(1, Math.round(latest.durationSeconds / 60)),
    tag: String(latest.tag || 'Focus'),
  };
}

export interface ComparisonPillInfo {
  label: string;
  direction: 'up' | 'same' | 'down' | 'first';
}

export function getEncouragingComparison(
  selectedSeconds: number,
  lastSession: LastSessionSummary | null
): ComparisonPillInfo {
  if (!lastSession || !Number.isFinite(lastSession.durationSeconds) || lastSession.durationSeconds <= 0) {
    return {
      label: 'Ready for your first session',
      direction: 'first',
    };
  }

  const lastSeconds = lastSession.durationSeconds;
  const safeSelected = Number.isFinite(selectedSeconds) ? Math.max(0, selectedSeconds) : 0;
  const diffSeconds = safeSelected - lastSeconds;
  const selectedMinutes = Math.round(safeSelected / 60);
  const lastMinutes = Math.round(lastSeconds / 60);

  if (selectedMinutes === lastMinutes || Math.abs(diffSeconds) / lastSeconds <= 0.01) {
    return {
      label: 'Matching your last session',
      direction: 'same',
    };
  }

  if (diffSeconds > 0) {
    const pct = Math.max(1, Math.round((diffSeconds / lastSeconds) * 100));
    return {
      label: `↗ +${pct}% from last session`,
      direction: 'up',
    };
  }

  return {
    label: 'Every minute counts',
    direction: 'down',
  };
}

export function formatBetaDurationParts(totalMinutes: number): {
  primary: string;
  label: string;
  isHoursMode: boolean;
  hours: number;
  minutes: number;
  compact: string;
} {
  const safeMinutes = Number.isFinite(totalMinutes)
    ? Math.max(1, Math.round(totalMinutes))
    : DEFAULT_QUICK_MINUTES;

  if (safeMinutes <= 60) {
    return {
      primary: `${safeMinutes}`,
      label: safeMinutes === 1 ? 'Minute' : 'Minutes',
      isHoursMode: false,
      hours: 0,
      minutes: safeMinutes,
      compact: `${safeMinutes}m`,
    };
  }

  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  const label =
    minutes > 0
      ? `${hours} hr ${minutes} min`
      : `${hours} hr${hours > 1 ? 's' : ''}`;
  const compact = minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;

  return {
    primary: `${hours}:${String(minutes).padStart(2, '0')}`,
    label,
    isHoursMode: true,
    hours,
    minutes,
    compact,
  };
}


export type BetaThemeId = 'indigo' | 'teal' | 'rose' | 'amber' | 'emerald';

export interface BetaThemePalette {
  id: BetaThemeId;
  name: string;
  swatch: string;
  heroGradient: string;
  cardBg: string;
  accentRgb: string;
  glowColor: string;
}

export const BETA_THEME_STORAGE_KEY = 'zero_beta_theme_id';
const BETA_THEME_CHANGE_EVENT = 'zero:beta-theme-change';

export const BETA_THEMES: readonly BetaThemePalette[] = [
  {
    id: 'indigo',
    name: 'Indigo',
    swatch: '#6e72c8',
    heroGradient: 'linear-gradient(180deg, #7478dc 0%, #5256b6 48%, #2e316e 100%)',
    cardBg: '#090b1a',
    accentRgb: '129, 140, 248',
    glowColor: 'rgba(108, 118, 240, 0.28)',
  },
  {
    id: 'teal',
    name: 'Aurora Teal',
    swatch: '#2ea7b8',
    heroGradient: 'linear-gradient(180deg, #35b4c4 0%, #1e7488 48%, #103b48 100%)',
    cardBg: '#071217',
    accentRgb: '56, 189, 248',
    glowColor: 'rgba(45, 212, 191, 0.28)',
  },
  {
    id: 'rose',
    name: 'Rose Dusk',
    swatch: '#c45f8c',
    heroGradient: 'linear-gradient(180deg, #d16896 0%, #8f3d65 48%, #411b30 100%)',
    cardBg: '#130912',
    accentRgb: '244, 114, 182',
    glowColor: 'rgba(236, 72, 153, 0.26)',
  },
  {
    id: 'amber',
    name: 'Solar Amber',
    swatch: '#cf873c',
    heroGradient: 'linear-gradient(180deg, #db9244 0%, #965722 48%, #432510 100%)',
    cardBg: '#130d07',
    accentRgb: '251, 191, 36',
    glowColor: 'rgba(245, 158, 11, 0.26)',
  },
  {
    id: 'emerald',
    name: 'Emerald Mist',
    swatch: '#2fa37c',
    heroGradient: 'linear-gradient(180deg, #38b38a 0%, #1e7055 48%, #0e382b 100%)',
    cardBg: '#07130f',
    accentRgb: '52, 211, 153',
    glowColor: 'rgba(16, 185, 129, 0.26)',
  },
] as const;

export function getBetaThemeId(): BetaThemeId {
  if (typeof window === 'undefined') return 'indigo';
  try {
    const raw = window.localStorage.getItem(BETA_THEME_STORAGE_KEY);
    if (BETA_THEMES.some((t) => t.id === raw)) return raw as BetaThemeId;
    return 'indigo';
  } catch {
    return 'indigo';
  }
}

export function getBetaThemePalette(id?: BetaThemeId): BetaThemePalette {
  const target = id ?? getBetaThemeId();
  return BETA_THEMES.find((t) => t.id === target) ?? BETA_THEMES[0];
}

export function setBetaThemeId(id: BetaThemeId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BETA_THEME_STORAGE_KEY, id);
  } catch {
    // Ignore storage write failures
  }
  try {
    window.dispatchEvent(new CustomEvent<BetaThemeId>(BETA_THEME_CHANGE_EVENT, { detail: id }));
  } catch {
    // Ignore event dispatch failures
  }
}

export function subscribeBetaThemeId(listener: (id: BetaThemeId) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (e: Event) => {
    const ce = e as CustomEvent<BetaThemeId>;
    listener(ce.detail && BETA_THEMES.some((t) => t.id === ce.detail) ? ce.detail : getBetaThemeId());
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === BETA_THEME_STORAGE_KEY) {
      listener(getBetaThemeId());
    }
  };
  window.addEventListener(BETA_THEME_CHANGE_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(BETA_THEME_CHANGE_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
