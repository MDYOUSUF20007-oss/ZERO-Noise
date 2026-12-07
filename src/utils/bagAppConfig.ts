import type {
  AppAccessMode,
  AppLockRuleConfig,
  BagApp,
  EngageSessionPayload,
  OccasionBag,
  ShortVideoAction,
} from '../types';

export const COMPULSORY_DIALER_PACKAGES: readonly string[] = [
  'com.android.dialer',
  'com.google.android.dialer',
  'com.google.android.contacts',
  'com.android.incallui',
  'com.android.phone',
  'com.android.server.telecom',
  'com.samsung.android.dialer',
  'com.samsung.android.incallui',
  'com.samsung.android.app.contacts',
  'com.samsung.android.contacts',
  'com.oneplus.dialer',
  'com.oplus.dialer',
  'com.coloros.dialer',
  'com.oppo.dialer',
  'com.realme.dialer',
  'com.miui.phone',
  'com.asus.dialer',
  'com.vivo.dialer',
  'com.bbk.dialer',
  'com.android.contacts',
  'com.motorola.dialer',
  'com.sh.smart.caller',
  'com.transsion.phonemaster',
  'com.transsion.dialer',
  'com.transsion.phone',
  'com.hihonor.contacts',
  'com.huawei.contacts',
  'com.truecaller',
  'com.nothing.hearth',
  'com.sonyericsson.android.socialphonebook',
  'com.sonymobile.android.dialer',
];

export const DEFAULT_SMS_PACKAGES: readonly string[] = [
  'com.android.mms',
  'com.google.android.apps.messaging',
  'com.samsung.android.messaging',
];

export const COMPULSORY_AI_ASSISTANT_PACKAGES: readonly string[] = [
  'com.google.android.apps.bard',
  'com.google.android.googlequicksearchbox',
  'com.openai.chatgpt',
  'com.anthropic.claude',
  'ai.perplexity.app.android',
  'com.microsoft.copilot',
  'com.deepseek.chat',
];

// Samsung Customization, Good Lock, System Gestures & Lockscreen Utilities
// Always whitelisted during lock sessions in background without cluttering Bag selection
export const SYSTEM_CUSTOMIZATION_GESTURE_PACKAGES: readonly string[] = [
  // Samsung One Hand Operation + & Edge Gestures
  'com.samsung.android.sidegesturepad',
  'com.samsung.android.app.cocktailbarservice',
  // Samsung Good Lock Suite & Lock Screen Customization
  'com.samsung.android.goodlock',
  'com.samsung.android.lockstar',
  'com.samsung.android.clockpack',
  'com.samsung.android.dynamiclock',
  'com.samsung.android.app.aodservice',
  'com.samsung.android.wallpaper.res',
  'com.samsung.android.themedesigner',
  'com.samsung.android.soundassistant',
  'com.samsung.android.keyscafe',
  'com.samsung.android.wonderland',
  'com.samsung.android.navstar',
  'com.samsung.android.pentastic',
  'com.samsung.android.quickstar',
  'com.samsung.android.homeup',
  'com.samsung.android.rubin.app',
  'com.samsung.android.honeyboard',
  'com.samsung.android.biometrics.app.setting',
  'com.samsung.android.app.routines',
  'com.samsung.android.app.modes',
  // Android Keyguard, System UI & Customization
  'com.android.keyguard',
  'com.android.systemui',
  'com.google.android.systemui',
  'com.miui.systemui',
  'com.coloros.systemui',
  'com.oplus.systemui',
  'com.google.android.apps.wallpaper',
  'com.android.wallpaper.livepicker',
  'com.oneplus.gesture',
  'com.miui.gesture',
  'com.oppo.gesture',
];

export const PROTECTED_SYSTEM_PACKAGES: readonly string[] = [
  'com.android.settings',
  'com.android.packageinstaller',
  'com.google.android.packageinstaller',
  'com.samsung.android.packageinstaller',
];

const PROTOTYPE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PACKAGE_NAME_REGEX = /^[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+$/;

export function isValidAndroidPackageName(packageName?: string | null): boolean {
  if (typeof packageName !== 'string') return false;
  const trimmed = packageName.trim();
  if (!trimmed || trimmed.length > 160 || PROTOTYPE_KEYS.has(trimmed)) return false;
  return PACKAGE_NAME_REGEX.test(trimmed);
}

const PROTECTED_SYSTEM_SET = new Set(PROTECTED_SYSTEM_PACKAGES);
const COMPULSORY_DIALER_SET = new Set(COMPULSORY_DIALER_PACKAGES);
const COMPULSORY_AI_ASSISTANT_SET = new Set(COMPULSORY_AI_ASSISTANT_PACKAGES);
const DEFAULT_SMS_SET = new Set(DEFAULT_SMS_PACKAGES);
const SYSTEM_CUSTOMIZATION_GESTURE_SET = new Set(SYSTEM_CUSTOMIZATION_GESTURE_PACKAGES);

function clampNonNegativeInt(raw: unknown, maxVal = 86_400 * 7): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(maxVal, Math.round(num));
}

export function isProtectedSystemPackage(packageName?: string | null): boolean {
  if (!packageName) return false;
  return PROTECTED_SYSTEM_SET.has(packageName.trim());
}

export function isSystemCustomizationPackage(appOrPkg: BagApp | string | null | undefined): boolean {
  if (!appOrPkg) return false;
  const pkg = typeof appOrPkg === 'string' ? appOrPkg.trim() : appOrPkg.packageName.trim();
  return SYSTEM_CUSTOMIZATION_GESTURE_SET.has(pkg);
}

export function isCompulsoryDialerPackage(appOrPkg: BagApp | string | null | undefined): boolean {
  if (!appOrPkg) return false;
  const pkg = typeof appOrPkg === 'string' ? appOrPkg.trim() : (appOrPkg.packageName || '').trim();
  if (!pkg) return false;
  return COMPULSORY_DIALER_SET.has(pkg) || COMPULSORY_AI_ASSISTANT_SET.has(pkg);
}

export function isCompulsoryAiAssistantPackage(appOrPkg: BagApp | string | null | undefined): boolean {
  if (!appOrPkg) return false;
  const pkg = typeof appOrPkg === 'string' ? appOrPkg.trim() : (appOrPkg.packageName || '').trim();
  if (!pkg) return false;
  return COMPULSORY_AI_ASSISTANT_SET.has(pkg);
}

export function createDefaultAppRuleConfig(mode: AppAccessMode = 'unrestricted'): AppLockRuleConfig {
  return {
    mode,
    quotaSeconds: 0,
    maxContinuousSeconds: 0,
    cooldownSeconds: 0,
    frictionEnabled: false,
    frictionDelaySeconds: 0,
    showBreathingCircle: false,
    requireIntentText: false,
    minIntentChars: 0,
    reEntryGraceSeconds: 0,
    blockShortVideos: false,
    shortVideoAction: 'overlay',
    scrollVelocityLimit: 0,
    nudgeIntervalSeconds: 0,
  };
}

export function sanitizeAccessMode(raw: unknown, fallback: AppAccessMode = 'unrestricted'): AppAccessMode {
  if (raw === 'hard_block' || raw === 'controlled' || raw === 'unrestricted') {
    return raw;
  }
  return fallback;
}

export function sanitizeShortVideoAction(
  raw: unknown,
  fallback: ShortVideoAction = 'overlay'
): ShortVideoAction {
  if (raw === 'back_action' || raw === 'overlay') {
    return raw;
  }
  return fallback;
}

export function sanitizeAppRuleConfig(
  raw: Partial<AppLockRuleConfig> | null | undefined,
  options?: { isCompulsory?: boolean; isProtectedSystem?: boolean; defaultMode?: AppAccessMode }
): AppLockRuleConfig {
  const defaultMode = options?.defaultMode ?? 'unrestricted';
  if (options?.isProtectedSystem) {
    return createDefaultAppRuleConfig('hard_block');
  }
  if (options?.isCompulsory) {
    return createDefaultAppRuleConfig('unrestricted');
  }

  const mode = sanitizeAccessMode(raw?.mode, defaultMode);
  const shortVideoAction = sanitizeShortVideoAction(raw?.shortVideoAction, 'overlay');
  const rawTube = raw?.productiveTubeConfig;
  const productiveTubeConfig =
    rawTube && typeof rawTube === 'object'
      ? {
          enabled: Boolean(rawTube.enabled),
          productiveOnly: Boolean(rawTube.productiveOnly),
          whitelistedChannels: Array.isArray(rawTube.whitelistedChannels)
            ? rawTube.whitelistedChannels
                .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
                .map((c) => c.trim().slice(0, 80))
                .slice(0, 200)
            : [],
          requiredFrictionPhrase:
            typeof rawTube.requiredFrictionPhrase === 'string' && rawTube.requiredFrictionPhrase.trim()
              ? rawTube.requiredFrictionPhrase.trim().slice(0, 120)
              : 'I am productive.',
        }
      : undefined;

  return {
    mode,
    quotaSeconds: clampNonNegativeInt(raw?.quotaSeconds, 86_400 * 30),
    maxContinuousSeconds: clampNonNegativeInt(raw?.maxContinuousSeconds, 86_400),
    cooldownSeconds: clampNonNegativeInt(raw?.cooldownSeconds, 86_400),
    frictionEnabled: Boolean(raw?.frictionEnabled),
    frictionDelaySeconds: clampNonNegativeInt(raw?.frictionDelaySeconds, 3600),
    showBreathingCircle: Boolean(raw?.showBreathingCircle),
    requireIntentText: Boolean(raw?.requireIntentText),
    minIntentChars: clampNonNegativeInt(raw?.minIntentChars, 500),
    reEntryGraceSeconds: clampNonNegativeInt(raw?.reEntryGraceSeconds, 86_400),
    blockShortVideos: Boolean(raw?.blockShortVideos),
    shortVideoAction,
    scrollVelocityLimit: clampNonNegativeInt(raw?.scrollVelocityLimit, 5000),
    nudgeIntervalSeconds: clampNonNegativeInt(raw?.nudgeIntervalSeconds, 86_400),
    ...(productiveTubeConfig ? { productiveTubeConfig } : {}),
  };
}

export function resolveEffectiveAppRuleConfig(app: BagApp): AppLockRuleConfig {
  return sanitizeAppRuleConfig(app.ruleConfig, {
    isCompulsory: isCompulsoryDialerPackage(app),
    isProtectedSystem: isProtectedSystemPackage(app.packageName),
    defaultMode: 'unrestricted',
  });
}

export function sanitizeBagApp(app: BagApp): BagApp | null {
  if (!app || typeof app !== 'object') return null;
  const pkg = typeof app.packageName === 'string' ? app.packageName.trim() : '';
  if (!isValidAndroidPackageName(pkg) || isProtectedSystemPackage(pkg)) return null;
  const appName =
    typeof app.appName === 'string' && app.appName.trim()
      ? app.appName.trim().slice(0, 64)
      : pkg;
  const category: BagApp['category'] =
    app.category === 'calls' ||
    app.category === 'messages' ||
    app.category === 'assistant' ||
    app.category === 'custom'
      ? app.category
      : 'custom';
  const iconBgColor =
    typeof app.iconBgColor === 'string' && /^#[0-9A-Fa-f]{3,8}$/.test(app.iconBgColor.trim())
      ? app.iconBgColor.trim()
      : undefined;
  const compulsory = isCompulsoryDialerPackage(pkg);
  return {
    packageName: pkg,
    appName,
    category,
    ...(iconBgColor ? { iconBgColor } : {}),
    ruleConfig: sanitizeAppRuleConfig(app.ruleConfig, {
      isCompulsory: compulsory,
      defaultMode: 'unrestricted',
    }),
  };
}

export function sanitizeOccasionBag(raw: Partial<OccasionBag>, index = 0): OccasionBag {
  const safeRaw = raw && typeof raw === 'object' ? raw : {};
  const cleanApps: BagApp[] = [];
  const seen = new Set<string>();
  const rawApps = Array.isArray(safeRaw.apps) ? safeRaw.apps : [];
  for (const item of rawApps) {
    if (cleanApps.length >= 500) break;
    const sanitized = sanitizeBagApp(item);
    if (!sanitized || seen.has(sanitized.packageName)) continue;
    seen.add(sanitized.packageName);
    cleanApps.push(sanitized);
  }
  const cleanId =
    typeof safeRaw.id === 'string' && safeRaw.id.trim()
      ? safeRaw.id.trim().slice(0, 64)
      : `bag-${index + 1}`;
  const cleanName =
    typeof safeRaw.name === 'string' && safeRaw.name.trim()
      ? safeRaw.name.trim().slice(0, 28)
      : `Bag ${index + 1}`;
  const cleanLabel =
    typeof safeRaw.occasionLabel === 'string' && safeRaw.occasionLabel.trim()
      ? safeRaw.occasionLabel.trim().slice(0, 40)
      : 'Custom Occasion';

  return {
    id: cleanId,
    name: cleanName,
    occasionLabel: cleanLabel,
    apps: cleanApps,
    allowCalls: true,
    allowSms: Boolean(safeRaw.allowSms),
    isCustom: Boolean(safeRaw.isCustom),
  };
}

export function getAllowedBagAppsForNative(bag: OccasionBag): BagApp[] {
  return bag.apps.filter((app) => resolveEffectiveAppRuleConfig(app).mode !== 'hard_block');
}

export function buildEngageSessionPayload(input: {
  bag: OccasionBag;
  masterTimerSeconds: number;
  installedApps?: BagApp[];
  extraCompulsoryPackages?: string[];
}): EngageSessionPayload {
  const compulsorySet = new Set<string>([
    ...COMPULSORY_DIALER_PACKAGES,
    ...COMPULSORY_AI_ASSISTANT_PACKAGES,
  ]);
  if (input.bag.allowSms) {
    for (const smsPkg of DEFAULT_SMS_PACKAGES) {
      compulsorySet.add(smsPkg);
    }
  }
  if (Array.isArray(input.installedApps)) {
    for (const installed of input.installedApps) {
      const pkg = typeof installed?.packageName === 'string' ? installed.packageName.trim() : '';
      if (!isValidAndroidPackageName(pkg) || isProtectedSystemPackage(pkg)) continue;
      if (COMPULSORY_DIALER_SET.has(pkg) || COMPULSORY_AI_ASSISTANT_SET.has(pkg)) {
        compulsorySet.add(pkg);
      } else if (input.bag.allowSms && DEFAULT_SMS_SET.has(pkg)) {
        compulsorySet.add(pkg);
      }
    }
  }
  if (Array.isArray(input.extraCompulsoryPackages)) {
    for (const pkg of input.extraCompulsoryPackages) {
      const clean = (pkg || '').trim();
      if (isValidAndroidPackageName(clean) && !isProtectedSystemPackage(clean)) {
        compulsorySet.add(clean);
      }
    }
  }

  // System customization, lockscreen widgets, and edge gestures are always compulsory
  for (const pkg of SYSTEM_CUSTOMIZATION_GESTURE_PACKAGES) {
    compulsorySet.add(pkg);
  }

  const appConfigs: Record<string, AppLockRuleConfig> = Object.create(null);
  for (const app of input.bag.apps) {
    const pkg = (app.packageName || '').trim();
    if (!isValidAndroidPackageName(pkg) || isProtectedSystemPackage(pkg)) continue;
    const compulsory = compulsorySet.has(pkg) || isCompulsoryDialerPackage(pkg);
    appConfigs[pkg] = sanitizeAppRuleConfig(app.ruleConfig, {
      isCompulsory: compulsory,
      defaultMode: 'unrestricted',
    });
  }

  return {
    bagId: input.bag.id,
    bagName: input.bag.name,
    masterTimerSeconds: clampNonNegativeInt(input.masterTimerSeconds, 86_400 * 30),
    allowSms: Boolean(input.bag.allowSms),
    compulsoryPackages: Array.from(compulsorySet),
    appConfigs,
  };
}

export function formatCompactDuration(totalSeconds: number, zeroLabel = 'Unlimited'): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe === 0) return zeroLabel;
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 && h === 0) parts.push(`${s}s`);
  return parts.join(' ') || `${safe}s`;
}

export function formatRuleSummary(rule: AppLockRuleConfig): string {
  if (rule.mode === 'hard_block') {
    return 'HARD BLOCKED';
  }
  if (rule.mode === 'unrestricted') {
    return 'UNRESTRICTED';
  }
  const bits: string[] = [];
  if (rule.quotaSeconds > 0) {
    bits.push(`${formatCompactDuration(rule.quotaSeconds)} quota`);
  } else {
    bits.push('Unlimited quota');
  }
  if (rule.maxContinuousSeconds > 0) {
    bits.push(`${formatCompactDuration(rule.maxContinuousSeconds, 'Off')} streak`);
  }
  if (rule.frictionEnabled) {
    const delayLabel = rule.frictionDelaySeconds > 0 ? `${rule.frictionDelaySeconds}s` : 'instant';
    bits.push(rule.requireIntentText ? `${delayLabel} + intent` : `${delayLabel} friction`);
  }
  if (rule.blockShortVideos) {
    bits.push(rule.shortVideoAction === 'back_action' ? 'no-shorts (back)' : 'no-shorts (mask)');
  }
  if (rule.scrollVelocityLimit > 0) {
    bits.push(`<=${rule.scrollVelocityLimit} scrolls/10s`);
  }
  if (rule.nudgeIntervalSeconds > 0) {
    bits.push(`nudge ${formatCompactDuration(rule.nudgeIntervalSeconds, 'Off')}`);
  }
  return bits.join(' · ');
}
