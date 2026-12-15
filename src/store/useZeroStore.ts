import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  IntegrityEngine,
  SECONDS_PER_PARACHUTE,
  safeJsonParse,
  type ProtectedIntegrityState,
} from '../core/integrity/IntegrityEngine';
import type {
  AppLockRuleConfig,
  SessionTag,
  SessionRecord,
  ParachuteMetrics,
  RecurringSchedule,
  ActiveLockSession,
  ThemeStyle,
  SleepFarmingMode,
  OccasionBag,
  BagApp,
  NativePermissionStatus,
  NativeAppBuildInfo,
  NativeEnvironmentSecurity,
  NativeStateSnapshot,
  ZeroProfile,
  ParachuteRewardEvent,
  ProfileAvatarId,
  ProfileAccent,
  CloudAutoBackupStatus,
  CloudReminderInterval,
  ThemeConfig,
  InterfaceStyle,
  MaterialYouSeed,
  DashboardWidgetsConfig,
  HabitCalibrationProfile,
} from '../types';
import { haptics } from '../utils/haptics';
import { voidAudio } from '../utils/voidAudio';
import {
  TIP_SNOOZE_MS,
  evaluatePostSessionTipPrompt,
  normalizeTipSkipCount,
} from '../utils/tipPromptPolicy';
import {
  FIRST_DONATION_BONUS_INR,
  sanitizeZeroProfile,
} from '../utils/parachuteRewardsPolicy';
import {
  syncRoutinesToNative,
  isScheduleActiveNow,
  isScheduleWarningActive,
  getScheduleRemainingSeconds,
  getScheduleDurationMinutes,
  getScheduleOccurrenceDayTag,
} from '../utils/routineEngine';
import { syncCompulsoryStudyAppsToNative } from '../utils/compulsoryStudyApps';
import {
  DEFAULT_THEME_CONFIG,
  computeDynamicAccentTokens,
  computeThemeRuntime,
  normalizeInterfaceStyle,
  resolveActiveAccentTokens,
  sanitizeThemeConfig,
} from '../utils/themes';
import { normalizeCustomHashtag } from '../utils/bagLayout';
import {
  buildEngageSessionPayload,
  getAllowedBagAppsForNative,
  isCompulsoryDialerPackage,
  isProtectedSystemPackage,
  sanitizeAppRuleConfig,
  sanitizeBagApp,
  sanitizeOccasionBag,
} from '../utils/bagAppConfig';
import {
  startNativeEngageSession,
  stopNativeEngageSession,
} from '../plugins/zeroEngage';
import {
  DEFAULT_WIDGETS_CONFIG,
  sanitizeWidgetsConfig,
} from '../utils/heatmapAnalytics';
import {
  disableUniversalCloudAutoBackup,
  enableUniversalCloudAutoBackup,
  fetchUniversalCloudAutoBackupStatus,
  isNativeAndroidCloudPluginAvailable,
  oneTapSaveZbakToStorage,
  pickCloudBackupFileContent,
  syncCloudReminderSchedule,
  triggerOneTapCloudUpload,
  writeUniversalCloudAutoBackup,
} from '../plugins/cloudAutoBackup';

export { SECONDS_PER_PARACHUTE };

// Strictly UI preferences & non-protected local cache keys.
// Protected stats, donor status, Escape Tickets, sessions, and ledger live inside IntegrityEngine.
const UI_STORAGE_KEYS = {
  ACTIVE_LOCK: 'zero_active_lock_v3',
  PROFILE: 'zero_user_profile_v1',
  DISMISSED_WELCOME_MODAL: 'zero_dismissed_welcome_modal_v1',
  ONBOARDING_COMPLETE: 'onboardingComplete',
  AUTO_BACKUP_ENABLED: 'autoBackupEnabled',
  LAST_BACKUP_TIMESTAMP: 'lastBackupTimestamp',
  LAST_CLOUD_UPLOAD_TIMESTAMP: 'zero_last_cloud_upload_ts_v1',
  CLOUD_REMINDER_INTERVAL: 'zero_cloud_reminder_interval_v1',
  CLOUD_BACKUP_META: 'zero_cloud_backup_meta_v1',
  SCHEDULES: 'zero_recurring_schedules_v3',
  BAGS: 'zero_occasion_bags_v4',
  ACTIVE_BAG_ID: 'zero_active_bag_id_v4',
  THEME: 'zero_active_theme_v3',
  THEME_CONFIG: 'zero_theme_config_v1',
  INTERFACE_STYLE: 'zero_interface_style_v1',
  MATERIAL_YOU_SEED: 'zero_material_you_seed_v1',
  MATERIAL_YOU_AMOLED: 'zero_material_you_amoled_v1',
  CLASSIC_DEFAULT_MIGRATED: 'zero_classic_default_migrated_v1',
  SLEEP_FARMING_MODE: 'zero_sleep_farming_mode_v3',
  TIP_SKIP_REMAINING: 'zero_tip_skip_remaining_v1',
  WIDGET_CONFIG: 'zero_widgets_config_v1',
  CUSTOM_HASHTAGS: 'zero_custom_hashtags_v1',
};

function safeSetStorageItem(key: string, value: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

function safeRemoveStorageItem(key: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function sanitizeSleepFarmingMode(raw: unknown): SleepFarmingMode {
  if (raw === 'quarter_credit' || raw === 'daytime_only' || raw === 'full_credit') {
    return raw;
  }
  return 'quarter_credit';
}

function sanitizeSchedulesList(raw: unknown, fallback: RecurringSchedule[]): RecurringSchedule[] {
  if (!Array.isArray(raw)) return fallback;
  const out: RecurringSchedule[] = [];
  for (const item of raw) {
    if (out.length >= 64) break;
    if (!item || typeof item !== 'object') continue;
    const s = item as Partial<RecurringSchedule>;
    if (
      typeof s.id !== 'string' ||
      !s.id.trim() ||
      typeof s.name !== 'string' ||
      !Array.isArray(s.days) ||
      typeof s.startTime !== 'string' ||
      typeof s.endTime !== 'string'
    ) {
      continue;
    }
    const days = Array.from(
      new Set(s.days.map((d) => Number(d)).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))
    );
    out.push({
      id: s.id.slice(0, 64),
      name: s.name.trim().slice(0, 64) || 'Focus Schedule',
      days,
      startTime: s.startTime.slice(0, 10),
      endTime: s.endTime.slice(0, 10),
      tag: typeof s.tag === 'string' && s.tag.trim() ? s.tag.trim().slice(0, 32) : 'Deep Work',
      isEnabled: Boolean(s.isEnabled),
      preLockWarningMinutes:
        typeof s.preLockWarningMinutes === 'number' && Number.isFinite(s.preLockWarningMinutes)
          ? Math.max(0, Math.min(60, Math.round(s.preLockWarningMinutes)))
          : 5,
      ...(typeof s.burnTheBoats === 'boolean' ? { burnTheBoats: s.burnTheBoats } : {}),
    });
  }
  return out;
}

const IDLE_LOCK: ActiveLockSession = {
  isLocked: false,
  tag: 'Deep Work',
  startTime: 0,
  targetEndTime: 0,
  durationSeconds: 0,
  elapsedSeconds: 0,
  remainingSeconds: 0,
};

const DEFAULT_SCHEDULES: RecurringSchedule[] = [
  {
    id: 'sched-1',
    name: 'Morning Deep Work',
    days: [1, 2, 3, 4, 5],
    startTime: '09:00',
    endTime: '12:00',
    tag: 'Deep Work',
    isEnabled: false,
    preLockWarningMinutes: 5,
  },
  {
    id: 'sched-2',
    name: 'Nightly Wind-Down',
    days: [0, 1, 2, 3, 4, 5, 6],
    startTime: '23:00',
    endTime: '06:30',
    tag: 'Sleep',
    isEnabled: false,
    preLockWarningMinutes: 5,
  },
];

export const DEFAULT_BAGS: OccasionBag[] = [
  {
    id: 'bag-work',
    name: 'Work Bag',
    occasionLabel: 'Deep Focus & Office',
    apps: [],
    allowCalls: true,
    allowSms: false,
  },
  {
    id: 'bag-commute',
    name: 'Commute Bag',
    occasionLabel: 'Travel & Transit',
    apps: [],
    allowCalls: true,
    allowSms: false,
  },
  {
    id: 'bag-study',
    name: 'Study Bag',
    occasionLabel: 'Lectures & Exam Prep',
    apps: [
      {
        packageName: 'app.morphe.android.youtube',
        appName: 'YouTube Morph',
        category: 'custom',
        ruleConfig: {
          mode: 'controlled',
          quotaSeconds: 0,
          maxContinuousSeconds: 0,
          cooldownSeconds: 0,
          frictionEnabled: true,
          frictionDelaySeconds: 3,
          showBreathingCircle: true,
          requireIntentText: true,
          minIntentChars: 16,
          reEntryGraceSeconds: 60,
          blockShortVideos: true,
          shortVideoAction: 'overlay',
          scrollVelocityLimit: 0,
          nudgeIntervalSeconds: 0,
          productiveTubeConfig: {
            enabled: true,
            productiveOnly: true,
            whitelistedChannels: [
              '3Blue1Brown',
              'freeCodeCamp.org',
              'MIT OpenCourseWare',
              'CS50',
              'Fireship',
              'Andrej Karpathy',
              'Huberman Lab',
              'Veritasium',
            ],
            requiredFrictionPhrase: 'I am productive.',
          },
        },
      },
      {
        packageName: 'org.zero.tube',
        appName: 'ZeroTube',
        category: 'custom',
        ruleConfig: {
          mode: 'unrestricted',
          quotaSeconds: 0,
          maxContinuousSeconds: 0,
          cooldownSeconds: 0,
          frictionEnabled: false,
          frictionDelaySeconds: 0,
          showBreathingCircle: false,
          requireIntentText: false,
          minIntentChars: 0,
          reEntryGraceSeconds: 0,
          blockShortVideos: true,
          shortVideoAction: 'overlay',
          scrollVelocityLimit: 0,
          nudgeIntervalSeconds: 0,
          productiveTubeConfig: {
            enabled: true,
            productiveOnly: true,
            whitelistedChannels: [
              '3Blue1Brown',
              'freeCodeCamp.org',
              'MIT OpenCourseWare',
              'CS50',
              'Fireship',
              'Andrej Karpathy',
              'Huberman Lab',
              'Veritasium',
            ],
            requiredFrictionPhrase: 'I am productive.',
          },
        },
      },
    ],
    allowCalls: true,
    allowSms: false,
  },
  {
    id: 'bag-family',
    name: 'Family & Night',
    occasionLabel: 'Home & Urgent Contact',
    apps: [],
    allowCalls: true,
    allowSms: true,
  },
];

const WEB_FALLBACK_APPS: BagApp[] = [
  {
    packageName: 'app.morphe.android.youtube',
    appName: 'YouTube Morph',
    category: 'custom',
    ruleConfig: {
      mode: 'controlled',
      quotaSeconds: 0,
      maxContinuousSeconds: 0,
      cooldownSeconds: 0,
      frictionEnabled: true,
      frictionDelaySeconds: 3,
      showBreathingCircle: true,
      requireIntentText: true,
      minIntentChars: 16,
      reEntryGraceSeconds: 60,
      blockShortVideos: true,
      shortVideoAction: 'overlay',
      scrollVelocityLimit: 0,
      nudgeIntervalSeconds: 0,
      productiveTubeConfig: {
        enabled: true,
        productiveOnly: true,
        whitelistedChannels: [
          '3Blue1Brown',
          'freeCodeCamp.org',
          'MIT OpenCourseWare',
          'CS50',
          'Fireship',
          'Andrej Karpathy',
          'Huberman Lab',
          'Veritasium',
        ],
        requiredFrictionPhrase: 'I am productive.',
      },
    },
  },
  {
    packageName: 'org.zero.tube',
    appName: 'ZeroTube',
    category: 'custom',
    ruleConfig: {
      mode: 'unrestricted',
      quotaSeconds: 0,
      maxContinuousSeconds: 0,
      cooldownSeconds: 0,
      frictionEnabled: false,
      frictionDelaySeconds: 0,
      showBreathingCircle: false,
      requireIntentText: false,
      minIntentChars: 0,
      reEntryGraceSeconds: 0,
      blockShortVideos: true,
      shortVideoAction: 'overlay',
      scrollVelocityLimit: 0,
      nudgeIntervalSeconds: 0,
      productiveTubeConfig: {
        enabled: true,
        productiveOnly: true,
        whitelistedChannels: [
          '3Blue1Brown',
          'freeCodeCamp.org',
          'MIT OpenCourseWare',
          'CS50',
          'Fireship',
          'Andrej Karpathy',
          'Huberman Lab',
          'Veritasium',
        ],
        requiredFrictionPhrase: 'I am productive.',
      },
    },
  },
  { packageName: 'com.google.android.youtube', appName: 'YouTube', category: 'custom' },
  { packageName: 'com.google.android.apps.maps', appName: 'Maps', category: 'custom' },
  { packageName: 'com.spotify.music', appName: 'Spotify', category: 'custom' },
  { packageName: 'com.whatsapp', appName: 'WhatsApp', category: 'custom' },
  { packageName: 'md.obsidian', appName: 'Obsidian', category: 'custom' },
  { packageName: 'com.google.android.calculator', appName: 'Calculator', category: 'custom' },
  { packageName: 'com.android.camera2', appName: 'Camera', category: 'custom' },
  { packageName: 'com.google.android.deskclock', appName: 'Clock & Timer', category: 'custom' },
  { packageName: 'com.ubercab', appName: 'Uber', category: 'custom' },
];

const DEFAULT_WEB_PERMISSIONS: NativePermissionStatus = {
  isNativeAndroid: false,
  isStrictAccessibilityBuild: false,
  isAccessibilityEnabled: false,
  hasOverlayPermission: true,
  hasUsageStatsPermission: true,
  hasNotificationPermission: true,
  hasRestrictedSettingsAllowed: true,
  restrictedSettingsStatus: 'allowed',
  isDeviceOwner: false,
  strictReady: true,
};

function isCapacitorNativeAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string };
  }).Capacitor;
  if (cap?.getPlatform?.() === 'android') return true;
  if (cap?.isNativePlatform?.() && /Android/i.test(navigator.userAgent)) return true;
  return Boolean(window.ZeroNative);
}

function readPermissionsFromNative(): NativePermissionStatus {
  if (typeof window === 'undefined') {
    return DEFAULT_WEB_PERMISSIONS;
  }
  if (!window.ZeroNative) {
    if (isCapacitorNativeAndroid()) {
      return {
        isNativeAndroid: true,
        isStrictAccessibilityBuild: false,
        isAccessibilityEnabled: false,
        hasOverlayPermission: false,
        hasUsageStatsPermission: false,
        hasNotificationPermission: false,
        hasRestrictedSettingsAllowed: false,
        restrictedSettingsStatus: 'check_app_info',
        isDeviceOwner: false,
        strictReady: false,
      };
    }
    return DEFAULT_WEB_PERMISSIONS;
  }
  try {
    const raw = window.ZeroNative.getPermissionStatusJson();
    const parsed = safeJsonParse<NativePermissionStatus>(raw);
    const coreGranted = parsed.isStrictAccessibilityBuild
      ? parsed.isAccessibilityEnabled
      : parsed.hasUsageStatsPermission;
    const status =
      parsed.restrictedSettingsStatus ||
      (parsed.hasRestrictedSettingsAllowed || coreGranted ? 'allowed' : 'check_app_info');
    return {
      ...parsed,
      hasRestrictedSettingsAllowed:
        parsed.hasRestrictedSettingsAllowed ?? status === 'allowed',
      restrictedSettingsStatus: status,
    };
  } catch {
    return {
      ...DEFAULT_WEB_PERMISSIONS,
      isNativeAndroid: isCapacitorNativeAndroid(),
      hasRestrictedSettingsAllowed: !isCapacitorNativeAndroid(),
      restrictedSettingsStatus: isCapacitorNativeAndroid() ? 'check_app_info' : 'allowed',
      strictReady: !isCapacitorNativeAndroid(),
    };
  }
}

function readAppBuildInfoFromNative(): NativeAppBuildInfo | null {
  if (typeof window === 'undefined' || !window.ZeroNative?.getAppBuildInfoJson) {
    return null;
  }
  try {
    const raw = window.ZeroNative.getAppBuildInfoJson();
    if (!raw) return null;
    const parsed = safeJsonParse<Partial<NativeAppBuildInfo>>(raw);
    if (!parsed.packageName) return null;
    return {
      packageName: parsed.packageName,
      versionName: parsed.versionName || 'unknown',
      versionCode: Number(parsed.versionCode || 0),
      edition: parsed.edition === 'strict' ? 'strict' : 'standard',
      signingSha256: parsed.signingSha256 || '',
      isOfficialReleaseKey: Boolean(parsed.isOfficialReleaseKey),
      installerPackageName: parsed.installerPackageName || '',
    };
  } catch {
    return null;
  }
}

function readEnvironmentSecurityFromNative(): NativeEnvironmentSecurity {
  if (typeof window === 'undefined' || !window.ZeroNative?.getEnvironmentSecurityJson) {
    return IntegrityEngine.DEFAULT_SAFE_ENVIRONMENT_SECURITY;
  }
  try {
    return IntegrityEngine.parseEnvironmentSecurityJson(
      window.ZeroNative.getEnvironmentSecurityJson()
    );
  } catch {
    return IntegrityEngine.parseEnvironmentSecurityJson('invalid');
  }
}

export function useZeroStore() {
  // Protected Integrity State — strictly loaded & mutated only through frozen IntegrityEngine
  const [integrityState, setIntegrityState] = useState<ProtectedIntegrityState>(() =>
    IntegrityEngine.loadState()
  );
  const integrityStateRef = useRef<ProtectedIntegrityState>(integrityState);
  useEffect(() => {
    integrityStateRef.current = integrityState;
  }, [integrityState]);

  const {
    cumulativeSeconds,
    totalReclaimedSeconds,
    usedParachutes,
    bonusParachutes,
    hasClaimedFirstTimeParachute,
    hasClaimedFirstDonationParachute,
    isZeroSupporter,
    isDeveloper,
    sessions,
    ledger,
  } = integrityState;

  const [theme, setThemeState] = useState<ThemeStyle>(() => {
    return (localStorage.getItem(UI_STORAGE_KEYS.THEME) as ThemeStyle) || 'amoled';
  });

  const [interfaceStyle, setInterfaceStyleState] = useState<InterfaceStyle>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.INTERFACE_STYLE);
      if (saved) {
        return normalizeInterfaceStyle(saved);
      }
      localStorage.setItem(UI_STORAGE_KEYS.INTERFACE_STYLE, 'fluent_glass');
      return 'fluent_glass';
    } catch {
      return 'fluent_glass';
    }
  });
  const interfaceStyleRef = useRef<InterfaceStyle>(interfaceStyle);
  useEffect(() => {
    interfaceStyleRef.current = interfaceStyle;
  }, [interfaceStyle]);

  const setInterfaceStyle = useCallback((nextStyle: InterfaceStyle) => {
    const normalized = normalizeInterfaceStyle(nextStyle);
    setInterfaceStyleState(normalized);
    try {
      localStorage.setItem(UI_STORAGE_KEYS.INTERFACE_STYLE, normalized);
      window.ZeroNative?.setInterfaceStyle?.(normalized);
    } catch {
      // Ignore web preview
    }
  }, []);

  const [materialYouSeed, setMaterialYouSeedState] = useState<MaterialYouSeed>(() => {
    const saved = localStorage.getItem(UI_STORAGE_KEYS.MATERIAL_YOU_SEED);
    if (saved === 'cyan') return 'crimson';
    return saved === 'emerald' ||
      saved === 'indigo' ||
      saved === 'purple' ||
      saved === 'amber' ||
      saved === 'crimson' ||
      saved === 'lime' ||
      saved === 'silver'
      ? (saved as MaterialYouSeed)
      : 'crimson';
  });

  const setMaterialYouSeed = useCallback((nextSeed: MaterialYouSeed) => {
    const validSeed: MaterialYouSeed =
      nextSeed === 'emerald' ||
      nextSeed === 'indigo' ||
      nextSeed === 'purple' ||
      nextSeed === 'amber' ||
      nextSeed === 'crimson' ||
      nextSeed === 'lime' ||
      nextSeed === 'silver'
        ? nextSeed
        : 'crimson';
    setMaterialYouSeedState(validSeed);
    safeSetStorageItem(UI_STORAGE_KEYS.MATERIAL_YOU_SEED, validSeed);
  }, []);

  const [materialYouAmoled, setMaterialYouAmoledState] = useState<boolean>(() => {
    return localStorage.getItem(UI_STORAGE_KEYS.MATERIAL_YOU_AMOLED) === 'true';
  });

  const setMaterialYouAmoled = useCallback((nextAmoled: boolean) => {
    setMaterialYouAmoledState(nextAmoled);
    safeSetStorageItem(UI_STORAGE_KEYS.MATERIAL_YOU_AMOLED, String(nextAmoled));
  }, []);

  const [themeConfig, setThemeConfigState] = useState<ThemeConfig>(() => {
    const legacy = (localStorage.getItem(UI_STORAGE_KEYS.THEME) as ThemeStyle) || 'amoled';
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.THEME_CONFIG);
      if (saved) {
        return sanitizeThemeConfig(safeJsonParse<Partial<ThemeConfig>>(saved), legacy);
      }
    } catch {
      // Ignore malformed stored theme
    }
    return sanitizeThemeConfig(DEFAULT_THEME_CONFIG, legacy);
  });

  const setThemeConfig = useCallback((next: ThemeConfig) => {
    const sanitized = sanitizeThemeConfig(next);
    setThemeConfigState(sanitized);
    setThemeState(sanitized.family);
  }, []);

  const setTheme = useCallback((nextStyle: ThemeStyle) => {
    setThemeState(nextStyle);
    setThemeConfigState((prev) =>
      sanitizeThemeConfig(
        {
          ...prev,
          family:
            nextStyle === 'kindle' ? 'kindle' : nextStyle === 'matte' ? 'matte' : 'amoled',
        },
        nextStyle
      )
    );
  }, []);

  const [sleepFarmingMode, setSleepFarmingMode] = useState<SleepFarmingMode>(() => {
    return sanitizeSleepFarmingMode(localStorage.getItem(UI_STORAGE_KEYS.SLEEP_FARMING_MODE));
  });

  const [tipSkipRemaining, setTipSkipRemaining] = useState<number>(() => {
    return normalizeTipSkipCount(localStorage.getItem(UI_STORAGE_KEYS.TIP_SKIP_REMAINING));
  });
  const [postSessionTipPrompt, setPostSessionTipPrompt] = useState<SessionRecord | null>(null);
  const [victorySession, setVictorySession] = useState<SessionRecord | null>(null);

  const [widgetsConfig, setWidgetsConfigState] = useState<DashboardWidgetsConfig>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.WIDGET_CONFIG);
      if (saved) {
        return sanitizeWidgetsConfig(safeJsonParse<Partial<DashboardWidgetsConfig>>(saved));
      }
    } catch {
      // Fallback
    }
    return DEFAULT_WIDGETS_CONFIG;
  });

  const setWidgetsConfig = useCallback((next: DashboardWidgetsConfig) => {
    const sanitized = sanitizeWidgetsConfig(next);
    setWidgetsConfigState(sanitized);
  }, []);

  const [hasDismissedWelcomeModal, setHasDismissedWelcomeModal] = useState<boolean>(() => {
    return localStorage.getItem(UI_STORAGE_KEYS.DISMISSED_WELCOME_MODAL) === '1';
  });

  const [profile, setProfile] = useState<ZeroProfile | null>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.PROFILE);
      return saved ? sanitizeZeroProfile(safeJsonParse<Partial<ZeroProfile>>(saved)) : null;
    } catch {
      return null;
    }
  });

  const [customHashtags, setCustomHashtags] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.CUSTOM_HASHTAGS);
      if (!saved) return [];
      const parsed = safeJsonParse<unknown>(saved);
      if (!Array.isArray(parsed)) return [];
      const seen = new Set<string>();
      const out: string[] = [];
      for (const item of parsed) {
        const clean = normalizeCustomHashtag(typeof item === 'string' ? item : null);
        if (clean && !seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          out.push(clean);
        }
      }
      return out.slice(0, 24);
    } catch {
      return [];
    }
  });

  const addCustomHashtag = useCallback((rawTag: string): string | null => {
    const clean = normalizeCustomHashtag(rawTag);
    if (!clean) return null;
    setCustomHashtags((prev) => {
      if (prev.some((t) => t.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return [...prev, clean].slice(-24);
    });
    return clean;
  }, []);

  const removeCustomHashtag = useCallback((targetTag: string) => {
    const targetLower = targetTag.trim().toLowerCase();
    setCustomHashtags((prev) => prev.filter((t) => t.toLowerCase() !== targetLower));
  }, []);

  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => {
    const saved = localStorage.getItem(UI_STORAGE_KEYS.ONBOARDING_COMPLETE);
    if (saved === 'true' || saved === '1') return true;
    const hasProfile = Boolean(localStorage.getItem(UI_STORAGE_KEYS.PROFILE));
    const hasDismissed = localStorage.getItem(UI_STORAGE_KEYS.DISMISSED_WELCOME_MODAL) === '1';
    const initialIntegrity = IntegrityEngine.loadState();
    return (
      hasProfile ||
      hasDismissed ||
      initialIntegrity.hasClaimedFirstTimeParachute ||
      initialIntegrity.cumulativeSeconds > 0
    );
  });

  const [autoBackupEnabled, setAutoBackupEnabled] = useState<boolean>(() => {
    return localStorage.getItem(UI_STORAGE_KEYS.AUTO_BACKUP_ENABLED) === 'true';
  });

  const [lastBackupTimestamp, setLastBackupTimestamp] = useState<number>(() => {
    const raw = localStorage.getItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP);
    if (raw !== null && raw !== '') {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
    const initialIntegrity = IntegrityEngine.loadState();
    const hasExistingStats =
      initialIntegrity.cumulativeSeconds > 0 ||
      initialIntegrity.hasClaimedFirstDonationParachute;
    const initialTs = hasExistingStats ? 0 : Date.now();
    safeSetStorageItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(initialTs));
    return initialTs;
  });

  const [cloudReminderInterval, setCloudReminderIntervalState] = useState<CloudReminderInterval>(
    () =>
      IntegrityEngine.sanitizeCloudReminderInterval(
        localStorage.getItem(UI_STORAGE_KEYS.CLOUD_REMINDER_INTERVAL)
      )
  );

  const [lastCloudUploadTimestamp, setLastCloudUploadTimestamp] = useState<number>(() => {
    const raw = localStorage.getItem(UI_STORAGE_KEYS.LAST_CLOUD_UPLOAD_TIMESTAMP);
    if (raw !== null && raw !== '') {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
    const inheritedRaw = localStorage.getItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP);
    const inherited = Number(inheritedRaw);
    const initialCloudTs =
      inheritedRaw !== null && Number.isFinite(inherited) && inherited >= 0
        ? inherited
        : Date.now();
    safeSetStorageItem(UI_STORAGE_KEYS.LAST_CLOUD_UPLOAD_TIMESTAMP, String(initialCloudTs));
    return initialCloudTs;
  });

  const [weeklyCheckNowMs, setWeeklyCheckNowMs] = useState<number>(() => Date.now());
  const setCloudReminderInterval = useCallback((next: CloudReminderInterval) => {
    const safe = IntegrityEngine.sanitizeCloudReminderInterval(next);
    setCloudReminderIntervalState(safe);
    safeSetStorageItem(UI_STORAGE_KEYS.CLOUD_REMINDER_INTERVAL, safe);
    setWeeklyCheckNowMs(Date.now());
  }, []);

  const [cloudBackupMeta, setCloudBackupMeta] = useState<{
    uri: string | null;
    displayName: string | null;
    providerLabel: string | null;
    hasPersistedPermission: boolean;
    lastError: string | null;
  }>(() => {
    try {
      const raw = localStorage.getItem(UI_STORAGE_KEYS.CLOUD_BACKUP_META);
      if (raw) {
        const parsed = safeJsonParse<Partial<CloudAutoBackupStatus>>(raw);
        return {
          uri: parsed.uri || null,
          displayName: parsed.displayName || null,
          providerLabel: parsed.providerLabel || null,
          hasPersistedPermission: Boolean(parsed.hasPersistedPermission),
          lastError: parsed.lastError || null,
        };
      }
    } catch {
      // Fallback
    }
    return {
      uri: null,
      displayName: null,
      providerLabel: null,
      hasPersistedPermission: false,
      lastError: null,
    };
  });

  const [isCloudBusy, setIsCloudBusy] = useState<boolean>(false);
  const [parachuteRewardEvent, setParachuteRewardEvent] = useState<ParachuteRewardEvent | null>(
    null
  );
  const [justEarnedParachute, setJustEarnedParachute] = useState<boolean>(false);

  const [schedules, setSchedules] = useState<RecurringSchedule[]>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.SCHEDULES);
      return saved ? sanitizeSchedulesList(safeJsonParse<unknown>(saved), DEFAULT_SCHEDULES) : DEFAULT_SCHEDULES;
    } catch {
      return DEFAULT_SCHEDULES;
    }
  });

  // Default + Unlimited Custom Occasion Bags (with granular Phase 2 per-app rules; Phone Calls always ON)
  const [bags, setBags] = useState<OccasionBag[]>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.BAGS);
      if (saved) {
        const parsed = safeJsonParse<unknown>(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validBags = parsed.filter((b): b is Partial<OccasionBag> => Boolean(b && typeof b === 'object'));
          if (validBags.length > 0) {
            return validBags.slice(0, 100).map((b, idx) => sanitizeOccasionBag(b, idx));
          }
        }
      }
    } catch {
      // Fallback
    }
    return DEFAULT_BAGS;
  });

  const [activeBagId, setActiveBagIdState] = useState<string>(() => {
    return localStorage.getItem(UI_STORAGE_KEYS.ACTIVE_BAG_ID) || DEFAULT_BAGS[0].id;
  });

  const [permissions, setPermissions] = useState<NativePermissionStatus>(() =>
    readPermissionsFromNative()
  );
  const [appBuildInfo, setAppBuildInfo] = useState<NativeAppBuildInfo | null>(() =>
    readAppBuildInfoFromNative()
  );
  const [environmentSecurity, setEnvironmentSecurity] = useState<NativeEnvironmentSecurity>(() =>
    readEnvironmentSecurityFromNative()
  );

  const [installedApps, setInstalledApps] = useState<BagApp[]>(() => {
    if (typeof window !== 'undefined' && window.ZeroNative) {
      try {
        const parsed = safeJsonParse<unknown>(window.ZeroNative.getInstalledAppsJson());
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed
            .filter((a): a is BagApp => Boolean(a && typeof a === 'object'))
            .map((a) => sanitizeBagApp(a))
            .filter((a): a is BagApp => Boolean(a));
          if (valid.length > 0) return valid;
        }
      } catch {
        // Fallback
      }
    }
    return WEB_FALLBACK_APPS;
  });

  const [activeLock, setActiveLock] = useState<ActiveLockSession>(() => {
    try {
      const saved = localStorage.getItem(UI_STORAGE_KEYS.ACTIVE_LOCK);
      if (saved) {
        const parsed = safeJsonParse<Partial<ActiveLockSession>>(saved);
        const now = Date.now();
        if (
          parsed &&
          parsed.isLocked &&
          typeof parsed.targetEndTime === 'number' &&
          Number.isFinite(parsed.targetEndTime) &&
          typeof parsed.durationSeconds === 'number' &&
          Number.isFinite(parsed.durationSeconds) &&
          parsed.durationSeconds > 0 &&
          parsed.targetEndTime > now
        ) {
          const remaining = Math.max(0, Math.floor((parsed.targetEndTime - now) / 1000));
          const start =
            typeof parsed.startTime === 'number' && Number.isFinite(parsed.startTime)
              ? parsed.startTime
              : now;
          const elapsed = Math.max(0, Math.floor((now - start) / 1000));
          return {
            isLocked: true,
            tag: typeof parsed.tag === 'string' && parsed.tag.trim() ? parsed.tag.trim().slice(0, 32) : 'Deep Work',
            startTime: start,
            targetEndTime: parsed.targetEndTime,
            durationSeconds: Math.min(86_400 * 30, Math.round(parsed.durationSeconds)),
            elapsedSeconds: elapsed,
            remainingSeconds: remaining,
            ...(typeof parsed.burnTheBoats === 'boolean' ? { burnTheBoats: parsed.burnTheBoats } : {}),
          };
        }
      }
    } catch {
      // Fallback
    }
    return IDLE_LOCK;
  });

  const [preLockAlert, setPreLockAlert] = useState<{
    show: boolean;
    scheduleName: string;
    minutesLeft: number;
  } | null>(null);

  const activeBag = useMemo(
    () => bags.find((b) => b.id === activeBagId) || bags[0],
    [bags, activeBagId]
  );
  const webStartPerfMsRef = useRef<number | null>(null);
  const justEarnedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDeployingParachuteRef = useRef<boolean>(false);
  const queueSilentCloudWriteRef = useRef<(() => void) | null>(null);
  const activeAccentTokensRef = useRef<{ hex: string; rgb: string; badgeText: string } | null>(null);
  const [todayStr, setTodayStr] = useState<string>(() => new Date().toISOString().split('T')[0]);

  const activeLockRef = useRef(activeLock);
  useEffect(() => {
    activeLockRef.current = activeLock;
  }, [activeLock]);
  const sleepFarmingModeRef = useRef(sleepFarmingMode);
  useEffect(() => {
    sleepFarmingModeRef.current = sleepFarmingMode;
  }, [sleepFarmingMode]);
  const tipSkipRemainingRef = useRef(tipSkipRemaining);
  useEffect(() => {
    tipSkipRemainingRef.current = tipSkipRemaining;
  }, [tipSkipRemaining]);

  useEffect(() => {
    return () => {
      if (justEarnedTimerRef.current) clearTimeout(justEarnedTimerRef.current);
    };
  }, []);

  const refreshPermissions = useCallback(() => {
    setPermissions(readPermissionsFromNative());
    setAppBuildInfo(readAppBuildInfoFromNative());
    setEnvironmentSecurity(readEnvironmentSecurityFromNative());
  }, []);

  const refreshInstalledApps = useCallback(() => {
    if (typeof window !== 'undefined' && window.ZeroNative) {
      try {
        const parsed = safeJsonParse<unknown>(window.ZeroNative.getInstalledAppsJson());
        if (Array.isArray(parsed)) {
          const valid = parsed
            .filter((a): a is BagApp => Boolean(a && typeof a === 'object'))
            .map((a) => sanitizeBagApp(a))
            .filter((a): a is BagApp => Boolean(a));
          setInstalledApps(valid);
        }
      } catch {
        // Ignore
      }
    }
  }, []);

  const refreshCloudBackupStatus = useCallback(async () => {
    setWeeklyCheckNowMs(Date.now());
    setTodayStr(new Date().toISOString().split('T')[0]);
    const nativeStatus = await fetchUniversalCloudAutoBackupStatus();
    if (!nativeStatus) return;

    setAutoBackupEnabled(Boolean(nativeStatus.enabled));
    setCloudBackupMeta((prev) => ({
      uri: nativeStatus.uri ?? null,
      displayName: nativeStatus.displayName ?? null,
      providerLabel: nativeStatus.providerLabel ?? null,
      hasPersistedPermission: Boolean(nativeStatus.hasPersistedPermission),
      lastError:
        nativeStatus.enabled && nativeStatus.uri && !nativeStatus.hasPersistedPermission
          ? 'Storage write permission lost for this cloud folder. Tap Change Cloud File to relink.'
          : prev.lastError,
    }));
    if (
      typeof nativeStatus.lastBackupTimestamp === 'number' &&
      nativeStatus.lastBackupTimestamp > 0
    ) {
      setLastBackupTimestamp((prev) =>
        Math.max(prev, nativeStatus.lastBackupTimestamp || 0)
      );
    }
    if (
      typeof nativeStatus.lastCloudUploadTimestamp === 'number' &&
      nativeStatus.lastCloudUploadTimestamp > 0
    ) {
      setLastCloudUploadTimestamp((prev) =>
        Math.max(prev, nativeStatus.lastCloudUploadTimestamp || 0)
      );
    }
  }, []);

  const syncNativeLedger = useCallback(
    (cumSecs: number, usedCount: number, bonusCount: number) => {
      try {
        if (window.ZeroNative?.syncLedgerStateWithBonus) {
          window.ZeroNative.syncLedgerStateWithBonus(cumSecs, usedCount, bonusCount);
        } else {
          window.ZeroNative?.syncLedgerState(cumSecs, usedCount);
        }
      } catch {
        // Web mode
      }
    },
    []
  );

  const emitParachuteReward = useCallback((event: Omit<ParachuteRewardEvent, 'id'>) => {
    haptics.milestoneChime();
    const activeHex = activeAccentTokensRef.current?.hex || '#FFFFFF';
    void import('canvas-confetti')
      .then((mod) => {
        const fire = mod.default.create(undefined, {
          resize: true,
          useWorker: false,
          disableForReducedMotion: true,
        });
        fire({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#FFFFFF', activeHex, '#E4E4E7'],
        });
      })
      .catch(() => {
        // Ignore confetti errors
      });
    setParachuteRewardEvent({
      id: `rew_${Date.now()}`,
      ...event,
    });
    setJustEarnedParachute(true);
    if (justEarnedTimerRef.current) clearTimeout(justEarnedTimerRef.current);
    justEarnedTimerRef.current = setTimeout(() => {
      setJustEarnedParachute(false);
    }, 4500);
  }, []);

  const dismissParachuteRewardAnimation = useCallback(() => {
    setParachuteRewardEvent(null);
  }, []);

  const applyPostCompletionSideEffects = useCallback(
    (
      committedSessions: SessionRecord[],
      rewards: Omit<ParachuteRewardEvent, 'id'>[]
    ) => {
      if (committedSessions.length === 0) return;
      haptics.milestoneChime();
      try {
        voidAudio.playZenBowl();
      } catch {}

      const latestCompleted = committedSessions[committedSessions.length - 1];
      setVictorySession(latestCompleted);

      for (const reward of rewards) {
        emitParachuteReward(reward);
      }

      try {
        window.ZeroNative?.stopLockTaskMode();
      } catch {
        // Ignore
      }

      const hasDonorBadge = Boolean(
        integrityStateRef.current.isZeroSupporter ||
          integrityStateRef.current.isDeveloper ||
          integrityStateRef.current.hasClaimedFirstDonationParachute
      );
      const tipDecision = evaluatePostSessionTipPrompt(
        tipSkipRemainingRef.current,
        hasDonorBadge
      );
      tipSkipRemainingRef.current = tipDecision.nextSkipRemaining;
      setTipSkipRemaining(tipDecision.nextSkipRemaining);
      safeSetStorageItem(
        UI_STORAGE_KEYS.TIP_SKIP_REMAINING,
        String(tipDecision.nextSkipRemaining)
      );
      if (tipDecision.shouldShow) {
        setPostSessionTipPrompt(committedSessions[committedSessions.length - 1]);
      }
    },
    [emitParachuteReward]
  );

  /**
   * Authoritative Native Android State & Verified Completion Consumer:
   * Only accepts HMAC-signed VerifiedCompletionEvents produced via SystemClock.elapsedRealtime().
   */
  const syncWithNativeState = useCallback((): NativeStateSnapshot | null => {
    if (typeof window === 'undefined' || !window.ZeroNative) return null;
    try {
      const raw = window.ZeroNative.getNativeStateJson();
      const nativeState = safeJsonParse<NativeStateSnapshot>(raw);

      const pending = Array.isArray(nativeState.pendingCompletions)
        ? nativeState.pendingCompletions
        : [];
      if (pending.length > 0) {
        const result = IntegrityEngine.commitNativeSessionCompletions(
          integrityStateRef.current,
          pending,
          sleepFarmingModeRef.current,
          true
        );

        if (result.acceptedEventIds.length > 0) {
          integrityStateRef.current = result.state;
          setIntegrityState(result.state);
          syncNativeLedger(
            result.state.cumulativeSeconds,
            result.state.usedParachutes,
            result.state.bonusParachutes
          );
          try {
            window.ZeroNative.acknowledgeVerifiedCompletions?.(
              JSON.stringify(result.acceptedEventIds)
            );
          } catch {
            // Ignore ack bridge issues; dedup guard also prevents replay
          }
        }

        if (result.committedSessions.length > 0) {
          if (!nativeState.isLocked) {
            setActiveLock(IDLE_LOCK);
            localStorage.removeItem(UI_STORAGE_KEYS.ACTIVE_LOCK);
            stopNativeEngageSession();
          }
          applyPostCompletionSideEffects(result.committedSessions, result.rewards);
          return nativeState;
        }
      }

      const currentLock = activeLockRef.current;
      const curIntegrity = integrityStateRef.current;

      // Detect native Escape Ticket deployment (aborted inside TheVoidActivity)
      if (!nativeState.isLocked && !isDeployingParachuteRef.current && nativeState.deployedCount > curIntegrity.usedParachutes) {
        const delta = Math.min(20, nativeState.deployedCount - curIntegrity.usedParachutes);
        let workingState = curIntegrity;
        let anyApplied = false;
        for (let i = 0; i < delta; i++) {
          const aborted = IntegrityEngine.commitEscapeTicketAbort(
            workingState,
            {
              tag: currentLock.tag || nativeState.sessionTag || 'Deep Work',
              startTime: currentLock.startTime || nativeState.startTime || Date.now(),
              durationSeconds: currentLock.durationSeconds || nativeState.durationSeconds || 0,
              elapsedSeconds: currentLock.elapsedSeconds || nativeState.elapsedSeconds || 0,
            },
            i === delta - 1
          );
          if (!aborted.ok) break;
          workingState = aborted.state;
          anyApplied = true;
        }
        if (anyApplied) {
          haptics.parachuteDeploy();
          integrityStateRef.current = workingState;
          setIntegrityState(workingState);
        }
        setActiveLock(IDLE_LOCK);
        safeRemoveStorageItem(UI_STORAGE_KEYS.ACTIVE_LOCK);
        stopNativeEngageSession();
        return nativeState;
      }

      if (nativeState.isLocked) {
        const isBurn = nativeState.burnTheBoats !== undefined
          ? Boolean(nativeState.burnTheBoats)
          : Boolean(currentLock.burnTheBoats);
        const nextLock: ActiveLockSession = {
          isLocked: true,
          tag: nativeState.sessionTag || currentLock.tag || 'Deep Work',
          startTime: nativeState.startTime || currentLock.startTime || Date.now(),
          targetEndTime: nativeState.targetEndTime || currentLock.targetEndTime || Date.now(),
          durationSeconds: nativeState.durationSeconds || currentLock.durationSeconds || 0,
          elapsedSeconds: Math.max(0, Number(nativeState.elapsedSeconds ?? currentLock.elapsedSeconds)),
          remainingSeconds: Math.max(0, Number(nativeState.remainingSeconds ?? currentLock.remainingSeconds)),
          burnTheBoats: isBurn,
        };
        setActiveLock(nextLock);
      } else if (currentLock.isLocked) {
        // Native engine is unlocked with no verified completion and no abort — reset UI lock safely (0 free credit)
        setActiveLock(IDLE_LOCK);
        localStorage.removeItem(UI_STORAGE_KEYS.ACTIVE_LOCK);
        stopNativeEngageSession();
      }

      return nativeState;
    } catch {
      return null;
    }
  }, [applyPostCompletionSideEffects, syncNativeLedger]);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      refreshPermissions();
      syncWithNativeState();
      void refreshCloudBackupStatus();
    }, 0);
    let tries = 0;
    const bootPoll = setInterval(() => {
      tries++;
      if (window.ZeroNative || tries >= 20) {
        refreshPermissions();
        refreshInstalledApps();
        syncWithNativeState();
        if (window.ZeroNative && activeAccentTokensRef.current) {
          try {
            window.ZeroNative.setInterfaceStyle?.(interfaceStyleRef.current);
            window.ZeroNative.setActiveThemeAccent?.(
              activeAccentTokensRef.current.hex,
              activeAccentTokensRef.current.rgb,
              activeAccentTokensRef.current.badgeText
            );
          } catch {
            // Ignore bridge error during boot poll
          }
        }
        clearInterval(bootPoll);
      }
    }, 150);

    const onFocus = () => {
      refreshPermissions();
      syncWithNativeState();
      void refreshCloudBackupStatus();
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        refreshPermissions();
        syncWithNativeState();
        void refreshCloudBackupStatus();
      }
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('zero-permissions-updated', onFocus);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearTimeout(initTimer);
      clearInterval(bootPoll);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('zero-permissions-updated', onFocus);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [refreshPermissions, refreshInstalledApps, refreshCloudBackupStatus, syncWithNativeState]);

  useEffect(() => {
    safeSetStorageItem(
      UI_STORAGE_KEYS.ONBOARDING_COMPLETE,
      onboardingComplete ? 'true' : 'false'
    );
  }, [onboardingComplete]);

  useEffect(() => {
    safeSetStorageItem(
      UI_STORAGE_KEYS.AUTO_BACKUP_ENABLED,
      autoBackupEnabled ? 'true' : 'false'
    );
  }, [autoBackupEnabled]);

  useEffect(() => {
    safeSetStorageItem(
      UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP,
      String(lastBackupTimestamp)
    );
  }, [lastBackupTimestamp]);

  useEffect(() => {
    safeSetStorageItem(
      UI_STORAGE_KEYS.LAST_CLOUD_UPLOAD_TIMESTAMP,
      String(lastCloudUploadTimestamp)
    );
  }, [lastCloudUploadTimestamp]);

  useEffect(() => {
    safeSetStorageItem(
      UI_STORAGE_KEYS.CLOUD_REMINDER_INTERVAL,
      cloudReminderInterval
    );
    void syncCloudReminderSchedule(cloudReminderInterval, lastCloudUploadTimestamp);
  }, [cloudReminderInterval, lastCloudUploadTimestamp]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.CLOUD_BACKUP_META, JSON.stringify(cloudBackupMeta));
  }, [cloudBackupMeta]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    if (profile) {
      safeSetStorageItem(UI_STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } else {
      safeRemoveStorageItem(UI_STORAGE_KEYS.PROFILE);
    }
  }, [profile]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.WIDGET_CONFIG, JSON.stringify(widgetsConfig));
  }, [widgetsConfig]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.CUSTOM_HASHTAGS, JSON.stringify(customHashtags));
  }, [customHashtags]);

  const derivedAccentTokens = useMemo(() => {
    const runtime = computeThemeRuntime(themeConfig);
    const activeTokens = resolveActiveAccentTokens(themeConfig);
    const derived = computeDynamicAccentTokens(runtime.cssVars['--zero-accent'] || activeTokens.hex);
    return {
      hex: derived.hex,
      rgb: derived.rgb,
      badgeText: derived.badgeText,
      metaThemeColor: runtime.metaThemeColor || '#000000',
    };
  }, [themeConfig]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.THEME_CONFIG, JSON.stringify(themeConfig));
    safeSetStorageItem(UI_STORAGE_KEYS.INTERFACE_STYLE, interfaceStyle);
    activeAccentTokensRef.current = {
      hex: derivedAccentTokens.hex,
      rgb: derivedAccentTokens.rgb,
      badgeText: derivedAccentTokens.badgeText,
    };

    try {
      window.ZeroNative?.setInterfaceStyle?.(interfaceStyle);
      window.ZeroNative?.setActiveThemeAccent?.(
        derivedAccentTokens.hex,
        derivedAccentTokens.rgb,
        derivedAccentTokens.badgeText
      );
    } catch {
      // Ignore on web preview
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', derivedAccentTokens.metaThemeColor);
    }
  }, [themeConfig, interfaceStyle, materialYouSeed, materialYouAmoled, derivedAccentTokens]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.SLEEP_FARMING_MODE, sleepFarmingMode);
  }, [sleepFarmingMode]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.TIP_SKIP_REMAINING, String(tipSkipRemaining));
  }, [tipSkipRemaining]);

  useEffect(() => {
    safeSetStorageItem(
      UI_STORAGE_KEYS.DISMISSED_WELCOME_MODAL,
      hasDismissedWelcomeModal ? '1' : '0'
    );
  }, [hasDismissedWelcomeModal]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
    syncRoutinesToNative(schedules);
  }, [schedules]);

  useEffect(() => {
    void syncCompulsoryStudyAppsToNative();
  }, []);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.BAGS, JSON.stringify(bags));
  }, [bags]);

  useEffect(() => {
    safeSetStorageItem(UI_STORAGE_KEYS.ACTIVE_BAG_ID, activeBagId);
  }, [activeBagId]);

  useEffect(() => {
    const persistActiveLock = () => {
      safeSetStorageItem(UI_STORAGE_KEYS.ACTIVE_LOCK, JSON.stringify(activeLockRef.current));
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistActiveLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', persistActiveLock);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', persistActiveLock);
    };
  }, []);

  // Keep native BagStore & ParachuteStore synchronized seamlessly
  useEffect(() => {
    if (environmentSecurity.restrictions.presetBagEditingDisabled) {
      return;
    }
    try {
      if (window.ZeroNative && activeBag) {
        const allowedApps = getAllowedBagAppsForNative(activeBag);
        const appsJson = JSON.stringify(allowedApps);
        if (window.ZeroNative.setBagStateWithIdJson) {
          window.ZeroNative.setBagStateWithIdJson(
            activeBag.id,
            activeBag.name,
            appsJson,
            true,
            activeBag.allowSms
          );
        } else {
          window.ZeroNative.setBagStateJson(
            activeBag.name,
            appsJson,
            true,
            activeBag.allowSms
          );
        }
      }
    } catch {
      // Web mode
    }
  }, [activeBag, environmentSecurity.restrictions.presetBagEditingDisabled]);

  useEffect(() => {
    syncNativeLedger(cumulativeSeconds, usedParachutes, bonusParachutes);
  }, [cumulativeSeconds, usedParachutes, bonusParachutes, syncNativeLedger]);

  const parachuteMetrics: ParachuteMetrics = useMemo(
    () => IntegrityEngine.computeParachuteMetrics(integrityState, sleepFarmingMode),
    [integrityState, sleepFarmingMode]
  );

  const todayReclaimedHours = useMemo(
    () =>
      Number(
        (
          sessions
            .filter((s) => s.status === 'completed' && s.dateStr === todayStr)
            .reduce((acc, s) => acc + s.durationSeconds, 0) / 3600
        ).toFixed(1)
      ),
    [sessions, todayStr]
  );

  // Active Lock Polling Loop:
  // - Native Android: strictly tracks Android SystemClock.elapsedRealtime() via ZeroNative bridge.
  // - Web Browser Preview: tracks browser monotonic performance.now() via IntegrityEngine (never wall-clock Date.now()).
  useEffect(() => {
    if (!activeLock.isLocked) return;

    const tick = () => {
      if (typeof window !== 'undefined' && (window.ZeroNative || isCapacitorNativeAndroid())) {
        syncWithNativeState();
        return;
      }

      const current = activeLockRef.current;
      if (!current.isLocked) return;

      const nowPerf = performance.now();
      if (webStartPerfMsRef.current === null) {
        webStartPerfMsRef.current = nowPerf - Math.max(0, current.elapsedSeconds || 0) * 1000;
      }
      const startPerf = webStartPerfMsRef.current;
      const nowWall = Date.now();
      const elapsedSec = Math.max(0, Math.floor((nowPerf - startPerf) / 1000));
      const remainingSec = Math.max(0, current.durationSeconds - elapsedSec);

      if (remainingSec <= 0) {
        const res = IntegrityEngine.commitWebPreviewSessionCompletion(
          integrityStateRef.current,
          {
            lock: current,
            sleepFarmingMode: sleepFarmingModeRef.current,
            isNativeAndroid: false,
            startPerfMs: startPerf,
            nowPerfMs: nowPerf,
            nowWallMs: nowWall,
          },
          true
        );
        if (res.ok) {
          webStartPerfMsRef.current = null;
          integrityStateRef.current = res.state;
          setIntegrityState(res.state);
          setActiveLock(IDLE_LOCK);
          safeRemoveStorageItem(UI_STORAGE_KEYS.ACTIVE_LOCK);
          applyPostCompletionSideEffects([res.committedSession], res.rewards);
          return;
        }
      }

      setActiveLock((prev) => ({
        ...prev,
        elapsedSeconds: elapsedSec,
        remainingSeconds: remainingSec,
      }));
    };

    const interval = setInterval(tick, 1000);
    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', tick);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', tick);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [activeLock.isLocked, syncWithNativeState, applyPostCompletionSideEffects]);

  const MAX_BURN_THE_BOATS_SECONDS = 4 * 3600; // 4-hour hard ceiling

  const igniteSession = (
    durationSeconds: number,
    tag: SessionTag,
    burnTheBoatsOverride?: boolean
  ): boolean => {
    const latestPerms = readPermissionsFromNative();
    const latestSecurity = readEnvironmentSecurityFromNative();
    setPermissions(latestPerms);
    setEnvironmentSecurity(latestSecurity);

    if (latestPerms.isNativeAndroid && !latestPerms.strictReady) {
      window.ZeroNative?.requestNextMissingPermission();
      return false;
    }

    const safeDuration = Math.max(60, Math.round(durationSeconds));
    const isBurnTheBoats = (() => {
      if (burnTheBoatsOverride !== undefined) {
        return burnTheBoatsOverride && safeDuration <= MAX_BURN_THE_BOATS_SECONDS;
      }
      return false;
    })();

    try {
      if (window.ZeroNative && activeBag) {
        const allowedApps = getAllowedBagAppsForNative(activeBag);
        if (!latestSecurity.restrictions.presetBagEditingDisabled) {
          const appsJson = JSON.stringify(allowedApps);
          if (window.ZeroNative.setBagStateWithIdJson) {
            window.ZeroNative.setBagStateWithIdJson(
              activeBag.id,
              activeBag.name,
              appsJson,
              true,
              activeBag.allowSms
            );
          } else {
            window.ZeroNative.setBagStateJson(
              activeBag.name,
              appsJson,
              true,
              activeBag.allowSms
            );
          }
          const engagePayload = buildEngageSessionPayload({
            bag: activeBag,
            masterTimerSeconds: safeDuration,
            installedApps,
          });
          startNativeEngageSession(engagePayload);
        }
        syncNativeLedger(
          integrityStateRef.current.cumulativeSeconds,
          integrityStateRef.current.usedParachutes,
          integrityStateRef.current.bonusParachutes
        );
        const activeTokensNow = resolveActiveAccentTokens(themeConfig);
        window.ZeroNative.setInterfaceStyle?.(interfaceStyleRef.current);
        if (interfaceStyleRef.current === 'bespoke' || interfaceStyleRef.current === 'minimalist') {
          window.ZeroNative.setActiveThemeAccent?.('#3B82F6', '59, 130, 246', '#FFFFFF');
        } else {
          // fluent_glass and classic both pass the live Theme Studio accent to native
          window.ZeroNative.setActiveThemeAccent?.(
            activeTokensNow.hex,
            activeTokensNow.rgb,
            activeTokensNow.badgeText
          );
        }

        const started = window.ZeroNative.igniteSessionWithBurnBoats
          ? window.ZeroNative.igniteSessionWithBurnBoats(safeDuration, tag, isBurnTheBoats)
          : window.ZeroNative.igniteSession(safeDuration, tag);
        if (started === false) {
          stopNativeEngageSession();
          refreshPermissions();
          return false;
        }
      } else if (latestPerms.isNativeAndroid) {
        return false;
      }
    } catch {
      stopNativeEngageSession();
      if (latestPerms.isNativeAndroid) return false;
    }

    const now = Date.now();
    const targetEndTime = now + safeDuration * 1000;
    webStartPerfMsRef.current = performance.now();

    haptics.lockEngaged();

    const newLock: ActiveLockSession = {
      isLocked: true,
      tag,
      startTime: now,
      targetEndTime,
      durationSeconds: safeDuration,
      elapsedSeconds: 0,
      remainingSeconds: safeDuration,
      burnTheBoats: isBurnTheBoats,
    };

    setActiveLock(newLock);
    safeSetStorageItem(UI_STORAGE_KEYS.ACTIVE_LOCK, JSON.stringify(newLock));
    queueSilentCloudWriteRef.current?.();
    return true;
  };

  const deployParachute = (): boolean => {
    if (isDeployingParachuteRef.current) return false;
    const currentLock = activeLockRef.current;
    const curIntegrity = integrityStateRef.current;
    if (currentLock.burnTheBoats || !currentLock.isLocked) return false;

    const currentBalance = IntegrityEngine.computeParachuteBalance({
      cumulativeSeconds: curIntegrity.cumulativeSeconds,
      bonusParachutes: curIntegrity.bonusParachutes,
      usedParachutes: curIntegrity.usedParachutes,
      isDeveloper: curIntegrity.isDeveloper,
    }).currentBalance;
    if (currentBalance < 1) return false;

    isDeployingParachuteRef.current = true;
    try {
      if (typeof window !== 'undefined' && window.ZeroNative) {
        try {
          const nativeReleased = window.ZeroNative.deployParachute();
          if (nativeReleased === false) {
            return false;
          }
          window.ZeroNative.stopLockTaskMode();
        } catch {
          return false;
        }
      }
      stopNativeEngageSession();

      const aborted = IntegrityEngine.commitEscapeTicketAbort(
        curIntegrity,
        {
          tag: currentLock.tag,
          startTime: currentLock.startTime,
          durationSeconds: currentLock.durationSeconds,
          elapsedSeconds: currentLock.elapsedSeconds,
        },
        true
      );
      if (!aborted.ok) return false;

      haptics.parachuteDeploy();
      webStartPerfMsRef.current = null;
      integrityStateRef.current = aborted.state;
      setIntegrityState(aborted.state);
      activeLockRef.current = IDLE_LOCK;
      setActiveLock(IDLE_LOCK);
      safeRemoveStorageItem(UI_STORAGE_KEYS.ACTIVE_LOCK);

      return true;
    } finally {
      isDeployingParachuteRef.current = false;
    }
  };

  const extendLock = useCallback(
    (additionalSeconds: number): boolean => {
      const current = activeLockRef.current;
      if (!current.isLocked) return false;
      const addSec = Math.max(0, Math.floor(additionalSeconds));
      if (addSec === 0) return true;

      const newDuration = current.durationSeconds + addSec;
      if (current.burnTheBoats && newDuration > MAX_BURN_THE_BOATS_SECONDS) {
        return false;
      }

      const newTarget = current.targetEndTime + addSec * 1000;
      const newRemaining = current.remainingSeconds + addSec;

      const updatedLock: ActiveLockSession = {
        ...current,
        durationSeconds: newDuration,
        targetEndTime: newTarget,
        remainingSeconds: newRemaining,
      };

      activeLockRef.current = updatedLock;
      setActiveLock(updatedLock);
      try {
        localStorage.setItem(UI_STORAGE_KEYS.ACTIVE_LOCK, JSON.stringify(updatedLock));
      } catch {}

      try {
        if (window.ZeroNative?.extendSession) {
          window.ZeroNative.extendSession(addSec);
        }
      } catch {}

      haptics.thud();
      queueSilentCloudWriteRef.current?.();
      return true;
    },
    [MAX_BURN_THE_BOATS_SECONDS]
  );

  const setActiveBagId = (bagId: string) => {
    if (activeLock.isLocked || environmentSecurity.restrictions.presetBagEditingDisabled) return;
    setActiveBagIdState(bagId);
  };

  const updateBag = (bagId: string, updater: (bag: OccasionBag) => OccasionBag) => {
    if (activeLock.isLocked || environmentSecurity.restrictions.presetBagEditingDisabled) return; // Anti-tamper: Bags locked mid-session & on rooted/emulator envs
    setBags((prev) =>
      prev.map((b, idx) => {
        if (b.id !== bagId) return b;
        const next = updater(b);
        return sanitizeOccasionBag(
          {
            ...next,
            allowCalls: true,
          },
          idx
        );
      })
    );
  };

  const toggleBagApp = (bagId: string, app: BagApp) => {
    if (isProtectedSystemPackage(app.packageName)) return;
    updateBag(bagId, (bag) => {
      const exists = bag.apps.some((a) => a.packageName === app.packageName);
      if (exists) {
        return { ...bag, apps: bag.apps.filter((a) => a.packageName !== app.packageName) };
      }
      const sanitized = sanitizeBagApp(app);
      if (!sanitized) return bag;
      return { ...bag, apps: [...bag.apps, sanitized] };
    });
  };

  const updateBagAppRule = (
    bagId: string,
    app: BagApp,
    ruleConfig: AppLockRuleConfig
  ): boolean => {
    if (activeLock.isLocked || environmentSecurity.restrictions.presetBagEditingDisabled) {
      return false;
    }
    if (isProtectedSystemPackage(app.packageName)) {
      return false;
    }
    const cleanRule = sanitizeAppRuleConfig(ruleConfig, {
      isCompulsory: isCompulsoryDialerPackage(app),
      defaultMode: 'controlled',
    });
    const cleanApp = sanitizeBagApp({ ...app, ruleConfig: cleanRule });
    if (!cleanApp) return false;

    updateBag(bagId, (bag) => {
      const idx = bag.apps.findIndex((a) => a.packageName === cleanApp.packageName);
      if (idx >= 0) {
        const updatedApps = bag.apps.map((a, i) => (i === idx ? cleanApp : a));
        return { ...bag, apps: updatedApps };
      }
      return { ...bag, apps: [...bag.apps, cleanApp] };
    });
    return true;
  };

  const createCustomBag = (name: string, occasionLabel?: string): OccasionBag | null => {
    if (activeLock.isLocked || environmentSecurity.restrictions.presetBagEditingDisabled) {
      return null;
    }
    const cleanName = name.trim().slice(0, 28);
    if (!cleanName) return null;
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 20);
    const id = `bag-${slug || 'custom'}-${Date.now().toString(36)}`;
    const newBag = sanitizeOccasionBag(
      {
        id,
        name: cleanName,
        occasionLabel: occasionLabel?.trim() || 'Custom Rules & Quotas',
        apps: [],
        allowCalls: true,
        allowSms: false,
        isCustom: true,
      },
      bags.length
    );
    setBags((prev) => [...prev.slice(0, 99), newBag]);
    setActiveBagIdState(newBag.id);
    return newBag;
  };

  const deleteCustomBag = (bagId: string): boolean => {
    if (activeLock.isLocked || environmentSecurity.restrictions.presetBagEditingDisabled) {
      return false;
    }
    const target = bags.find((b) => b.id === bagId);
    if (!target || !target.isCustom || bags.length <= 1) {
      return false;
    }
    const remaining = bags.filter((b) => b.id !== bagId);
    setBags(remaining);
    if (activeBagId === bagId && remaining[0]) {
      setActiveBagIdState(remaining[0].id);
    }
    return true;
  };

  const toggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isEnabled: !s.isEnabled } : s))
    );
  };

  const toggleScheduleBurnTheBoats = (id: string): { ok: boolean; message?: string } => {
    let result: { ok: boolean; message?: string } = { ok: true };
    setSchedules((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const willEnable = !s.burnTheBoats;
        if (willEnable) {
          const durationMins = getScheduleDurationMinutes(s.startTime, s.endTime);
          if (durationMins > 240) {
            result = {
              ok: false,
              message: 'Burn the Boats is limited to sessions under 4 hours (240 min).',
            };
            return s;
          }
        }
        return { ...s, burnTheBoats: willEnable };
      })
    );
    return result;
  };

  const addSchedule = (sched: Omit<RecurringSchedule, 'id'>) => {
    const newSched: RecurringSchedule = {
      ...sched,
      id: `sched_${Date.now()}`,
    };
    setSchedules((prev) => [...prev, newSched]);
  };

  const updateSchedule = (id: string, updates: Partial<Omit<RecurringSchedule, 'id'>>) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const deleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  };

  const triggerTestWarning = (scheduleName: string) => {
    setPreLockAlert({
      show: true,
      scheduleName: scheduleName || 'Focus Sprint',
      minutesLeft: 5,
    });
    haptics.tick(600);
    setTimeout(() => {
      setPreLockAlert(null);
    }, 6000);
  };

  const saveProfileAndClaimGift = useCallback(
    (draft: {
      displayName: string;
      handle: string;
      avatarId: ProfileAvatarId;
      accentColor: ProfileAccent;
      primaryMission: string;
      dailyGoalHours: number;
      motto: string;
    }): { grantedFreeParachute: boolean } => {
      const sanitized = sanitizeZeroProfile({
        ...draft,
        createdAt: profile?.createdAt,
      });
      if (!sanitized) {
        return { grantedFreeParachute: false };
      }

      setProfile(sanitized);
      setHasDismissedWelcomeModal(true);
      setOnboardingComplete(true);
      localStorage.setItem(UI_STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');

      const gift = IntegrityEngine.claimFirstTimerProfileGift(
        integrityStateRef.current,
        sanitized,
        true
      );
      if (gift.granted) {
        integrityStateRef.current = gift.state;
        setIntegrityState(gift.state);
        syncNativeLedger(
          gift.state.cumulativeSeconds,
          gift.state.usedParachutes,
          gift.state.bonusParachutes
        );
        if (gift.reward) {
          emitParachuteReward(gift.reward);
        }
      }

      return { grantedFreeParachute: gift.granted };
    },
    [profile?.createdAt, emitParachuteReward, syncNativeLedger]
  );

  const activateDonorUnlockToken = useCallback(
    (rawToken: string): { ok: boolean; message: string; grantedNewPerks: boolean } => {
      const res = IntegrityEngine.activateDonorUnlockToken(
        integrityStateRef.current,
        rawToken,
        true
      );
      if (!res.ok) {
        return { ok: false, message: res.message, grantedNewPerks: false };
      }

      integrityStateRef.current = res.state;
      setIntegrityState(res.state);
      syncNativeLedger(
        res.state.cumulativeSeconds,
        res.state.usedParachutes,
        res.state.bonusParachutes
      );
      setPostSessionTipPrompt(null);

      if (res.reward) {
        emitParachuteReward(res.reward);
      }

      return {
        ok: true,
        message: res.message,
        grantedNewPerks: res.grantedNewPerks,
      };
    },
    [emitParachuteReward, syncNativeLedger]
  );

  const claimFirstDonationBonus = useCallback(
    (rawToken?: string): boolean => {
      if (!rawToken || !rawToken.trim()) {
        return false;
      }
      const res = activateDonorUnlockToken(rawToken.trim());
      return res.ok;
    },
    [activateDonorUnlockToken]
  );

  const dismissWelcomePrompt = useCallback(() => {
    setHasDismissedWelcomeModal(true);
  }, []);

  const burnAllEscapeTickets = useCallback((): { ok: boolean; burnedCount: number; message: string } => {
    const res = IntegrityEngine.burnAllEscapeTickets(integrityStateRef.current, true);
    if (!res.ok) {
      return { ok: false, burnedCount: 0, message: res.message };
    }
    integrityStateRef.current = res.state;
    setIntegrityState(res.state);
    syncNativeLedger(
      res.state.cumulativeSeconds,
      res.state.usedParachutes,
      res.state.bonusParachutes
    );
    return { ok: true, burnedCount: res.burnedTickets, message: res.message };
  }, [syncNativeLedger]);

  const badgeSummary = useMemo(
    () =>
      IntegrityEngine.evaluateBadges({
        sessions,
        totalReclaimedHours: parachuteMetrics.totalReclaimedHours,
        isZeroSupporter: Boolean(isZeroSupporter || isDeveloper),
      }),
    [sessions, parachuteMetrics.totalReclaimedHours, isZeroSupporter, isDeveloper]
  );

  const currentStreak = useMemo(
    () => IntegrityEngine.computeCurrentStreak(sessions),
    [sessions]
  );

  // Sync Home Screen Widget stats & 45-day focus heatmap to Android AppWidgets
  useEffect(() => {
    try {
      if (!window.ZeroNative?.syncWidgetStatsJson) return;
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const localTodayKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const utcTodayKey = now.toISOString().split('T')[0];

      const heatmap: Record<string, number> = {};
      let todaySavedSeconds = 0;

      for (const s of sessions) {
        if (s.status !== 'completed') continue;
        const dKey = s.dateStr || new Date(s.endTime || s.startTime).toISOString().split('T')[0];
        if (dKey === localTodayKey || dKey === utcTodayKey) {
          todaySavedSeconds += Math.max(0, Math.round(s.durationSeconds));
        }
        const mins = Math.max(1, Math.round(s.durationSeconds / 60));
        heatmap[dKey] = (heatmap[dKey] || 0) + mins;
      }

      const payload = {
        todaySavedSeconds,
        totalSavedSeconds: Math.round(parachuteMetrics.totalReclaimedHours * 3600),
        streakDays: currentStreak,
        dailyGoalHours: profile?.dailyGoalHours ?? 2,
        heatmap,
      };
      window.ZeroNative.syncWidgetStatsJson(JSON.stringify(payload));
    } catch {
      // Ignore on web preview
    }
  }, [sessions, parachuteMetrics.totalReclaimedHours, currentStreak, profile?.dailyGoalHours]);

  // Foreground recurring schedule watchdog (complements native AlarmManager/WorkManager)
  const igniteSessionRef = useRef(igniteSession);
  useEffect(() => {
    igniteSessionRef.current = igniteSession;
  });

  useEffect(() => {
    const checkSchedules = () => {
      if (activeLockRef.current.isLocked) return;
      const now = new Date();

      for (const sched of schedules) {
        if (!sched.isEnabled) continue;
        const dayTag = getScheduleOccurrenceDayTag(sched, now);

        // 1. Pre-lock heads-up banner inside app
        if (isScheduleWarningActive(sched, sched.preLockWarningMinutes || 5, now)) {
          const warnKey = `warn_${sched.id}_${dayTag}_${sched.startTime}`;
          try {
            if (sessionStorage.getItem('zero_last_warn_key') !== warnKey) {
              sessionStorage.setItem('zero_last_warn_key', warnKey);
              setPreLockAlert({
                show: true,
                scheduleName: sched.name,
                minutesLeft: sched.preLockWarningMinutes || 5,
              });
              haptics.tick(600);
              setTimeout(() => setPreLockAlert(null), 8000);
            }
          } catch {
            // Ignore sessionStorage errors
          }
        }

        // 2. Auto-ignite lock when inside an active schedule window
        if (isScheduleActiveNow(sched, now)) {
          const fireKey = `fire_${sched.id}_${dayTag}_${sched.startTime}`;
          let firedMap: Record<string, string> = {};
          let alreadyFired = false;
          try {
            const raw = localStorage.getItem('zero_sched_auto_fired_v1');
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                firedMap = parsed as Record<string, string>;
                alreadyFired = firedMap[sched.id] === fireKey;
              }
            }
          } catch {
            firedMap = {};
            alreadyFired = false;
          }
          if (!alreadyFired) {
            const remSecs = getScheduleRemainingSeconds(sched, now);
            if (remSecs >= 60) {
              try {
                firedMap[sched.id] = fireKey;
                localStorage.setItem('zero_sched_auto_fired_v1', JSON.stringify(firedMap));
              } catch {
                // Ignore
              }
              igniteSessionRef.current(remSecs, sched.tag || sched.name, Boolean(sched.burnTheBoats));
              break;
            }
          }
        }
      }
    };

    checkSchedules();
    const timer = window.setInterval(checkSchedules, 15000);
    return () => window.clearInterval(timer);
  }, [schedules]);

  const buildBackupJson = (): string =>
    IntegrityEngine.buildLegacyBackupJson({
      state: integrityState,
      bags,
      activeBagId,
      schedules,
      sleepFarmingMode,
      theme,
      themeConfig,
      profile,
    });

  const buildZbakString = useCallback(
    (): string =>
      IntegrityEngine.encodeVerifiedZbakBackup({
        state: integrityState,
        bags,
        activeBagId,
        schedules,
        sleepFarmingMode,
        theme,
        themeConfig,
        profile,
      }),
    [
      integrityState,
      bags,
      activeBagId,
      schedules,
      sleepFarmingMode,
      theme,
      themeConfig,
      profile,
    ]
  );

  const exportData = (): string => {
    const json = buildBackupJson();
    const fileName = `zero-backup-${new Date().toISOString().split('T')[0]}.json`;
    const exportedTs = Date.now();
    setLastBackupTimestamp(exportedTs);
    localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(exportedTs));

    if (typeof window !== 'undefined' && window.ZeroNative) {
      window.ZeroNative.exportBackupJson(json, fileName);
      return json;
    }

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    return json;
  };

  const exportZbakData = (): string => {
    const zbak = buildZbakString();
    const fileName = `zero-backup-${new Date().toISOString().split('T')[0]}.zbak`;
    const exportedTs = Date.now();
    setLastBackupTimestamp(exportedTs);
    localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(exportedTs));

    if (typeof window !== 'undefined' && window.ZeroNative) {
      window.ZeroNative.exportBackupJson(zbak, fileName);
      return zbak;
    }

    const blob = new Blob([zbak], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    return zbak;
  };

  const importData = useCallback(
    (rawInput: string): { ok: boolean; message: string } => {
      const latestSecurity = readEnvironmentSecurityFromNative();
      setEnvironmentSecurity(latestSecurity);
      if (latestSecurity.restrictions.backupRestoreDisabled || latestSecurity.isCompromised) {
        return {
          ok: false,
          message:
            'Backup restore is disabled on rooted devices, custom test-keys ROMs, or debug emulators to protect ZERO integrity.',
        };
      }

      const outcome = IntegrityEngine.applyVerifiedRestore(
        {
          rawInput,
          defaultSchedules: DEFAULT_SCHEDULES,
          defaultBags: DEFAULT_BAGS,
          sanitizeProfile: sanitizeZeroProfile,
          sanitizeThemeConfig,
          environmentSecurity: latestSecurity,
        },
        true
      );

      if (!outcome.ok || !outcome.state) {
        return { ok: false, message: outcome.message };
      }

      const nextState = outcome.state;
      const nextThemeConfig = outcome.themeConfig || DEFAULT_THEME_CONFIG;
      const nextSleepMode = outcome.sleepFarmingMode || 'quarter_credit';
      const nextBags = (outcome.bags || DEFAULT_BAGS).map((b, idx) =>
        sanitizeOccasionBag(
          {
            ...b,
            allowCalls: true,
          },
          idx
        )
      );
      const nextActiveBagId = outcome.activeBagId || nextBags[0].id;
      const nextSchedules = outcome.schedules || DEFAULT_SCHEDULES;
      const restoredNow = outcome.restoredAtMs || Date.now();

      integrityStateRef.current = nextState;
      setIntegrityState(nextState);
      setProfile(outcome.profile ?? null);
      setSchedules(nextSchedules);
      setBags(nextBags);
      setActiveBagIdState(nextActiveBagId);
      setThemeState(nextThemeConfig.family);
      setThemeConfigState(nextThemeConfig);
      setSleepFarmingMode(nextSleepMode);
      setHasDismissedWelcomeModal(true);
      setOnboardingComplete(true);
      setLastBackupTimestamp(restoredNow);
      setLastCloudUploadTimestamp(restoredNow);
      setWeeklyCheckNowMs(restoredNow);

      localStorage.setItem(UI_STORAGE_KEYS.THEME, nextThemeConfig.family);
      localStorage.setItem(UI_STORAGE_KEYS.THEME_CONFIG, JSON.stringify(nextThemeConfig));
      localStorage.setItem(UI_STORAGE_KEYS.SLEEP_FARMING_MODE, nextSleepMode);
      if (outcome.profile) {
        localStorage.setItem(UI_STORAGE_KEYS.PROFILE, JSON.stringify(outcome.profile));
      } else {
        localStorage.removeItem(UI_STORAGE_KEYS.PROFILE);
      }
      localStorage.setItem(UI_STORAGE_KEYS.SCHEDULES, JSON.stringify(nextSchedules));
      localStorage.setItem(UI_STORAGE_KEYS.BAGS, JSON.stringify(nextBags));
      localStorage.setItem(UI_STORAGE_KEYS.ACTIVE_BAG_ID, nextActiveBagId);
      localStorage.setItem(UI_STORAGE_KEYS.DISMISSED_WELCOME_MODAL, '1');
      localStorage.setItem(UI_STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
      localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(restoredNow));
      localStorage.setItem(UI_STORAGE_KEYS.LAST_CLOUD_UPLOAD_TIMESTAMP, String(restoredNow));

      syncNativeLedger(
        nextState.cumulativeSeconds,
        nextState.usedParachutes,
        nextState.bonusParachutes
      );
      haptics.milestoneChime();

      return { ok: true, message: outcome.message };
    },
    [syncNativeLedger]
  );

  // Mode A: Serialized background writeAutoBackup() trigger on key state mutations
  const autoWriteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const autoSyncMountedRef = useRef<boolean>(false);
  const prevAutoSyncDigestRef = useRef<string>('');
  const buildZbakStringRef = useRef(buildZbakString);
  const cloudUriRef = useRef<string | null>(cloudBackupMeta.uri);

  useEffect(() => {
    buildZbakStringRef.current = buildZbakString;
    cloudUriRef.current = cloudBackupMeta.uri;
  }, [buildZbakString, cloudBackupMeta.uri]);

  const autoSyncDigest = useMemo(
    () =>
      JSON.stringify({
        cumulativeSeconds,
        totalReclaimedSeconds,
        usedParachutes,
        bonusParachutes,
        hasClaimedFirstTimeParachute,
        hasClaimedFirstDonationParachute,
        bags,
        activeBagId,
        sessionsCount: sessions.length,
        ledgerCount: ledger.length,
        schedules,
        sleepFarmingMode,
        themeConfig,
        profile,
      }),
    [
      cumulativeSeconds,
      totalReclaimedSeconds,
      usedParachutes,
      bonusParachutes,
      hasClaimedFirstTimeParachute,
      hasClaimedFirstDonationParachute,
      bags,
      activeBagId,
      sessions.length,
      ledger.length,
      schedules,
      sleepFarmingMode,
      themeConfig,
      profile,
    ]
  );

  const performSilentCloudWrite = useCallback(async () => {
    const payload = buildZbakStringRef.current();
    const res = await writeUniversalCloudAutoBackup(payload, cloudUriRef.current);
    if (res.ok) {
      const ts = res.timestamp || Date.now();
      setLastBackupTimestamp(ts);
      setCloudBackupMeta((prev) => ({
        ...prev,
        hasPersistedPermission: true,
        lastError: null,
      }));
    } else if (res.error) {
      setCloudBackupMeta((prev) => ({
        ...prev,
        hasPersistedPermission: res.permissionRevoked ? false : prev.hasPersistedPermission,
        lastError: res.error || null,
      }));
    }
    return res;
  }, []);

  useEffect(() => {
    queueSilentCloudWriteRef.current = () => {
      if (!autoBackupEnabled) return;
      autoWriteQueueRef.current = autoWriteQueueRef.current
        .catch(() => {})
        .then(async () => {
          await performSilentCloudWrite();
        });
    };
  }, [autoBackupEnabled, performSilentCloudWrite]);

  useEffect(() => {
    if (!autoSyncMountedRef.current) {
      autoSyncMountedRef.current = true;
      prevAutoSyncDigestRef.current = autoSyncDigest;
      return;
    }
    if (autoSyncDigest === prevAutoSyncDigestRef.current) return;
    prevAutoSyncDigestRef.current = autoSyncDigest;
    if (!autoBackupEnabled) return;

    const timer = setTimeout(() => {
      queueSilentCloudWriteRef.current?.();
    }, 400);

    return () => clearTimeout(timer);
  }, [autoSyncDigest, autoBackupEnabled]);

  const enableCloudAutoBackup = useCallback(async (): Promise<{
    ok: boolean;
    cancelled?: boolean;
    message: string;
  }> => {
    setIsCloudBusy(true);
    try {
      const payload = buildZbakStringRef.current();
      const res = await enableUniversalCloudAutoBackup(payload);
      if (res.ok && res.status) {
        const ts = res.status.lastBackupTimestamp || Date.now();
        setAutoBackupEnabled(true);
        setLastBackupTimestamp(ts);
        setCloudBackupMeta({
          uri: res.status.uri || null,
          displayName: res.status.displayName || null,
          providerLabel: res.status.providerLabel || null,
          hasPersistedPermission: Boolean(res.status.hasPersistedPermission),
          lastError: null,
        });
        localStorage.setItem(UI_STORAGE_KEYS.AUTO_BACKUP_ENABLED, 'true');
        localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(ts));
        haptics.milestoneChime();
      }
      return { ok: res.ok, cancelled: res.cancelled, message: res.message };
    } finally {
      setIsCloudBusy(false);
    }
  }, []);

  const disableCloudAutoBackup = useCallback(async () => {
    setIsCloudBusy(true);
    try {
      await disableUniversalCloudAutoBackup();
      setAutoBackupEnabled(false);
      localStorage.setItem(UI_STORAGE_KEYS.AUTO_BACKUP_ENABLED, 'false');
      setCloudBackupMeta({
        uri: null,
        displayName: null,
        providerLabel: null,
        hasPersistedPermission: false,
        lastError: null,
      });
    } finally {
      setIsCloudBusy(false);
    }
  }, []);

  const syncCloudBackupNow = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    setIsCloudBusy(true);
    try {
      const res = await performSilentCloudWrite();
      if (res.ok) {
        haptics.thud();
        return { ok: true, message: 'Synced latest zero-backup.zbak to your storage backup file.' };
      }
      return { ok: false, message: res.error || 'Could not sync zero-backup.zbak.' };
    } finally {
      setIsCloudBusy(false);
    }
  }, [performSilentCloudWrite]);

  const oneTapSaveBackup = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    setIsCloudBusy(true);
    try {
      const payload = buildZbakStringRef.current();
      const res = await oneTapSaveZbakToStorage(payload);
      if (res.ok) {
        const ts = res.timestamp || Date.now();
        setLastBackupTimestamp(ts);
        localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(ts));
        setCloudBackupMeta((prev) => ({ ...prev, lastError: null }));
        haptics.thud();
      }
      return { ok: res.ok, message: res.message };
    } finally {
      setIsCloudBusy(false);
    }
  }, []);

  const oneTapCloudUpload = useCallback(async (): Promise<{
    ok: boolean;
    cancelled?: boolean;
    message: string;
  }> => {
    setIsCloudBusy(true);
    try {
      const payload = buildZbakStringRef.current();
      const res = await triggerOneTapCloudUpload(payload);
      if (res.ok) {
        const uploadTs = res.lastCloudUploadTimestamp || res.timestamp || Date.now();
        const backupTs = res.timestamp || uploadTs;
        setLastBackupTimestamp(backupTs);
        setLastCloudUploadTimestamp(uploadTs);
        setWeeklyCheckNowMs(uploadTs);
        localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(backupTs));
        localStorage.setItem(UI_STORAGE_KEYS.LAST_CLOUD_UPLOAD_TIMESTAMP, String(uploadTs));
        setCloudBackupMeta((prev) => ({ ...prev, lastError: null }));
        void syncCloudReminderSchedule(cloudReminderInterval, uploadTs);
        haptics.milestoneChime();
      }
      return { ok: res.ok, cancelled: res.cancelled, message: res.message };
    } finally {
      setIsCloudBusy(false);
    }
  }, [cloudReminderInterval]);

  const restoreBackupFromCloudPicker = useCallback(async (): Promise<{
    ok: boolean;
    cancelled?: boolean;
    message: string;
  }> => {
    const latestSecurity = readEnvironmentSecurityFromNative();
    setEnvironmentSecurity(latestSecurity);
    if (latestSecurity.restrictions.backupRestoreDisabled || latestSecurity.isCompromised) {
      return {
        ok: false,
        message:
          'Backup restore is disabled on rooted devices, custom test-keys ROMs, or debug emulators to protect ZERO integrity.',
      };
    }

    setIsCloudBusy(true);
    try {
      const pick = await pickCloudBackupFileContent();
      if (!pick.ok || !pick.data) {
        return {
          ok: false,
          cancelled: pick.cancelled,
          message: pick.message || 'Cloud backup file selection cancelled.',
        };
      }
      const imported = importData(pick.data);
      return { ok: imported.ok, message: imported.message };
    } finally {
      setIsCloudBusy(false);
    }
  }, [importData]);

  const cloudBackupStatus: CloudAutoBackupStatus = useMemo(
    () => ({
      supported:
        isNativeAndroidCloudPluginAvailable() ||
        (typeof window !== 'undefined' && 'showSaveFilePicker' in window),
      enabled: autoBackupEnabled,
      uri: cloudBackupMeta.uri,
      displayName: cloudBackupMeta.displayName,
      providerLabel: cloudBackupMeta.providerLabel,
      lastBackupTimestamp,
      lastCloudUploadTimestamp,
      reminderInterval: cloudReminderInterval,
      hasPersistedPermission: cloudBackupMeta.hasPersistedPermission,
      lastError: cloudBackupMeta.lastError,
    }),
    [
      autoBackupEnabled,
      cloudBackupMeta,
      lastBackupTimestamp,
      lastCloudUploadTimestamp,
      cloudReminderInterval,
    ]
  );

  const nextCloudReminderInfo = useMemo(
    () =>
      IntegrityEngine.getNextCloudReminderInfo(
        cloudReminderInterval,
        lastCloudUploadTimestamp,
        weeklyCheckNowMs
      ),
    [cloudReminderInterval, lastCloudUploadTimestamp, weeklyCheckNowMs]
  );

  const weeklyBackupDue = nextCloudReminderInfo.isDue;

  const resetAllData = () => {
    void disableUniversalCloudAutoBackup();
    const emptyState = IntegrityEngine.resetProtectedState(true);
    integrityStateRef.current = emptyState;
    setIntegrityState(emptyState);

    Object.values(UI_STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    const freshNow = Date.now();
    localStorage.setItem(UI_STORAGE_KEYS.ONBOARDING_COMPLETE, 'false');
    localStorage.setItem(UI_STORAGE_KEYS.AUTO_BACKUP_ENABLED, 'false');
    localStorage.setItem(UI_STORAGE_KEYS.LAST_BACKUP_TIMESTAMP, String(freshNow));
    localStorage.setItem(UI_STORAGE_KEYS.LAST_CLOUD_UPLOAD_TIMESTAMP, String(freshNow));
    localStorage.setItem(UI_STORAGE_KEYS.CLOUD_REMINDER_INTERVAL, 'weekly');

    webStartPerfMsRef.current = null;
    setHasDismissedWelcomeModal(false);
    setOnboardingComplete(false);
    setAutoBackupEnabled(false);
    setLastBackupTimestamp(freshNow);
    setLastCloudUploadTimestamp(freshNow);
    setCloudReminderIntervalState('weekly');
    setWeeklyCheckNowMs(freshNow);
    void syncCloudReminderSchedule('weekly', freshNow);
    setCloudBackupMeta({
      uri: null,
      displayName: null,
      providerLabel: null,
      hasPersistedPermission: false,
      lastError: null,
    });
    setProfile(null);
    setCustomHashtags([]);
    setParachuteRewardEvent(null);
    setJustEarnedParachute(false);
    setSchedules(DEFAULT_SCHEDULES);
    setBags(DEFAULT_BAGS);
    setActiveBagIdState(DEFAULT_BAGS[0].id);
    setThemeState('amoled');
    setThemeConfigState(DEFAULT_THEME_CONFIG);
    setInterfaceStyleState('fluent_glass');
    localStorage.setItem(UI_STORAGE_KEYS.INTERFACE_STYLE, 'fluent_glass');
    setWidgetsConfigState(DEFAULT_WIDGETS_CONFIG);
    setTipSkipRemaining(0);
    tipSkipRemainingRef.current = 0;
    setPostSessionTipPrompt(null);
    setActiveLock(IDLE_LOCK);
    syncNativeLedger(0, 0, 0);
  };

  const dismissPostSessionTipPrompt = () => {
    setPostSessionTipPrompt(null);
  };

  const blockTipPromptForFiveSessions = () => {
    const snoozeUntil = Date.now() + TIP_SNOOZE_MS;
    tipSkipRemainingRef.current = snoozeUntil;
    setTipSkipRemaining(snoozeUntil);
    localStorage.setItem(UI_STORAGE_KEYS.TIP_SKIP_REMAINING, String(snoozeUntil));
    setPostSessionTipPrompt(null);
  };

  const resetTipPromptBlock = () => {
    tipSkipRemainingRef.current = 0;
    setTipSkipRemaining(0);
    localStorage.setItem(UI_STORAGE_KEYS.TIP_SKIP_REMAINING, '0');
  };

  const saveSessionReflection = useCallback(
    (sessionId: string, note: string, rating: 'deep_flow' | 'steady' | 'challenging') => {
      setVictorySession(null);
      const nextState = IntegrityEngine.updateSessionReflection(
        integrityStateRef.current,
        sessionId,
        note,
        rating,
        true
      );
      integrityStateRef.current = nextState;
      setIntegrityState(nextState);
    },
    []
  );

  const dismissVictoryModal = useCallback(() => {
    setVictorySession(null);
  }, []);

  const completeOnboarding = useCallback((options?: {
    schedules?: RecurringSchedule[];
    bags?: OccasionBag[];
    profile?: HabitCalibrationProfile;
  }) => {
    setOnboardingComplete(true);
    localStorage.setItem(UI_STORAGE_KEYS.ONBOARDING_COMPLETE, 'true');
    if (options?.schedules) {
      setSchedules(options.schedules);
      localStorage.setItem(UI_STORAGE_KEYS.SCHEDULES, JSON.stringify(options.schedules));
    }
    if (options?.bags) {
      setBags(options.bags);
      localStorage.setItem(UI_STORAGE_KEYS.BAGS, JSON.stringify(options.bags));
    }
  }, []);

  // NOTE: Notice ZERO direct setters for focus stats, Escape Tickets, or donor badges are exported!
  return useMemo(
    () => ({
      theme,
      setTheme,
      themeConfig,
      setThemeConfig,
      interfaceStyle,
      setInterfaceStyle,
      materialYouSeed,
      setMaterialYouSeed,
      materialYouAmoled,
      setMaterialYouAmoled,
      widgetsConfig,
      setWidgetsConfig,
      sleepFarmingMode,
      setSleepFarmingMode,
      profile,
      customHashtags,
      addCustomHashtag,
      removeCustomHashtag,
      isZeroSupporter,
      isDeveloper: Boolean(isDeveloper),
      activateDonorUnlockToken,
      burnAllEscapeTickets,
      badgeSummary,
      currentStreak,
      hasClaimedFirstTimeParachute,
      hasClaimedFirstDonationParachute,
      hasDismissedWelcomeModal,
      onboardingComplete,
      setOnboardingComplete,
      completeOnboarding,
      todayReclaimedHours,
      parachuteRewardEvent,
      justEarnedParachute,
      dismissParachuteRewardAnimation,
      dismissWelcomePrompt,
      saveProfileAndClaimGift,
      claimFirstDonationBonus,
      activeLock,
      parachuteMetrics,
      ledger,
      sessions,
      schedules,
      bags,
      activeBag,
      activeBagId,
      setActiveBagId,
      updateBag,
      toggleBagApp,
      updateBagAppRule,
      createCustomBag,
      deleteCustomBag,
      installedApps,
      refreshInstalledApps,
      permissions,
      appBuildInfo,
      environmentSecurity,
      refreshPermissions,
      preLockAlert,
      postSessionTipPrompt,
      victorySession,
      saveSessionReflection,
      dismissVictoryModal,
      tipSkipRemaining,
      dismissPostSessionTipPrompt,
      blockTipPromptForFiveSessions,
      resetTipPromptBlock,
      igniteSession,
      extendLock,
      deployParachute,
      toggleSchedule,
      toggleScheduleBurnTheBoats,
      addSchedule,
      updateSchedule,
      deleteSchedule,
      triggerTestWarning,
      buildBackupJson,
      buildZbakString,
      exportData,
      exportZbakData,
      importData,
      resetAllData,
      autoBackupEnabled,
      lastBackupTimestamp,
      lastCloudUploadTimestamp,
      cloudReminderInterval,
      setCloudReminderInterval,
      nextCloudReminderInfo,
      cloudBackupStatus,
      weeklyBackupDue,
      isCloudBusy,
      enableCloudAutoBackup,
      disableCloudAutoBackup,
      syncCloudBackupNow,
      oneTapSaveBackup,
      oneTapCloudUpload,
      restoreBackupFromCloudPicker,
      FIRST_DONATION_BONUS_INR,
    }),
    [
      theme,
      setTheme,
      themeConfig,
      setThemeConfig,
      interfaceStyle,
      setInterfaceStyle,
      materialYouSeed,
      setMaterialYouSeed,
      materialYouAmoled,
      setMaterialYouAmoled,
      widgetsConfig,
      setWidgetsConfig,
      sleepFarmingMode,
      setSleepFarmingMode,
      profile,
      customHashtags,
      addCustomHashtag,
      removeCustomHashtag,
      isZeroSupporter,
      isDeveloper,
      activateDonorUnlockToken,
      burnAllEscapeTickets,
      badgeSummary,
      currentStreak,
      hasClaimedFirstTimeParachute,
      hasClaimedFirstDonationParachute,
      hasDismissedWelcomeModal,
      onboardingComplete,
      setOnboardingComplete,
      completeOnboarding,
      todayReclaimedHours,
      parachuteRewardEvent,
      justEarnedParachute,
      dismissParachuteRewardAnimation,
      dismissWelcomePrompt,
      saveProfileAndClaimGift,
      claimFirstDonationBonus,
      activeLock,
      parachuteMetrics,
      ledger,
      sessions,
      schedules,
      bags,
      activeBag,
      activeBagId,
      setActiveBagId,
      updateBag,
      toggleBagApp,
      updateBagAppRule,
      createCustomBag,
      deleteCustomBag,
      installedApps,
      refreshInstalledApps,
      permissions,
      appBuildInfo,
      environmentSecurity,
      refreshPermissions,
      preLockAlert,
      postSessionTipPrompt,
      victorySession,
      saveSessionReflection,
      dismissVictoryModal,
      tipSkipRemaining,
      dismissPostSessionTipPrompt,
      blockTipPromptForFiveSessions,
      resetTipPromptBlock,
      igniteSession,
      extendLock,
      deployParachute,
      toggleSchedule,
      toggleScheduleBurnTheBoats,
      addSchedule,
      updateSchedule,
      deleteSchedule,
      triggerTestWarning,
      buildBackupJson,
      buildZbakString,
      exportData,
      exportZbakData,
      importData,
      resetAllData,
      autoBackupEnabled,
      lastBackupTimestamp,
      lastCloudUploadTimestamp,
      cloudReminderInterval,
      setCloudReminderInterval,
      nextCloudReminderInfo,
      cloudBackupStatus,
      weeklyBackupDue,
      isCloudBusy,
      enableCloudAutoBackup,
      disableCloudAutoBackup,
      syncCloudBackupNow,
      oneTapSaveBackup,
      oneTapCloudUpload,
      restoreBackupFromCloudPicker,
    ]
  );
}
