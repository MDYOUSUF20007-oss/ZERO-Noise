import React, { useState, useEffect, useId, useMemo, useRef, lazy, Suspense } from 'react';
import type {
  ActiveLockSession,
  ParachuteMetrics,
  OccasionBag,
  ZeroProfile,
  ThemeConfig,
} from '../types';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { isWorkBag } from '../utils/bagLayout';
import { resolveEffectiveAppRuleConfig } from '../utils/bagAppConfig';
import { buildPixelClockLayout } from '../utils/pixelFont';
import { resolveAppBrandVisual, type AppBrandVisual } from '../utils/appBrandColors';
import { haptics } from '../utils/haptics';
import { voidAudio, FOCUS_SOUND_TRACKS, type FocusSoundTrack } from '../utils/voidAudio';
import { getRandomVoidQuote, type VoidQuote } from '../utils/voidQuotes';
import { computeThemeRuntime, DEFAULT_THEME_CONFIG, hexToRgba } from '../utils/themes';
import { AppFrictionModal } from './AppFrictionModal';
import { EscapeTicketDockButton, EscapeTicketModal } from './EscapeTicketSystem';
import { GlassAlarmClock } from './GlassAlarmClock';
import { JitterGlassButton, JitterProgressRing, JitterTraceButton } from './JitterElements';
import { ZeroSuiteAppBadge } from './zerosuite/ZeroSuiteAppBadge';
import {
  getZeroSuiteShortcuts,
  ZERO_SUITE_SHORTCUTS_EVENT,
  type ZeroSuiteShortcutsConfig,
} from '../utils/zeroSuiteStorage';

const ZeroTubeModal = lazy(() =>
  import('./ZeroTubeModal').then((m) => ({ default: m.ZeroTubeModal }))
);
import {
  COMPULSORY_STUDY_APPS_EVENT,
  getCompulsoryStudyAppsConfig,
  type CompulsoryStudyAppsConfig,
} from '../utils/compulsoryStudyApps';
import { ActionReminderModal } from './ActionReminderModal';
import { ExtendSessionConfirmModal } from './ExtendSessionConfirmModal';
import { ActionReminderAlertModal } from './ActionReminderAlertModal';
import {
  type ActionReminderConfig,
  getActionReminderConfig,
  shouldTriggerReminder,
  triggerActionReminder,
} from '../utils/actionReminders';
import {
  Phone,
  AlertTriangle,
  MessageSquare,
  Sparkles,
  Lock,
  Volume2,
  VolumeX,
  Coffee,
  Smartphone,
  CheckCircle2,
  X,
  Quote,
  Flame,
  Moon,
  Bookmark,
  Trash2,
  Plus,
  BellOff,
  Bell,
  CreditCard,
  QrCode,
  ExternalLink,
  GraduationCap,
  Dumbbell,
  Clock,
} from '../icons';

interface PaymentAppOption {
  packageName: string;
  appName: string;
  isInstalled?: boolean;
}

const DEFAULT_PAYMENT_APPS: PaymentAppOption[] = [
  { packageName: 'com.samsung.android.spay', appName: 'Samsung Wallet' },
  { packageName: 'com.navi.finance', appName: 'Navi UPI' },
  { packageName: 'net.one97.paytm', appName: 'Paytm' },
  { packageName: 'com.google.android.apps.nbu.paisa.user', appName: 'Google Pay' },
  { packageName: 'com.phonepe.app', appName: 'PhonePe' },
  { packageName: 'com.dreamplug.androidapp', appName: 'CRED' },
  { packageName: 'in.org.npci.upiapp', appName: 'BHIM UPI' },
];

interface TheVoidViewProps {
  activeLock: ActiveLockSession;
  parachuteMetrics: ParachuteMetrics;
  activeBag: OccasionBag;
  profile?: ZeroProfile | null;
  themeConfig?: ThemeConfig;
  onDeployParachute: () => boolean;
  onExtendLock?: (additionalSeconds: number) => boolean;
}

export type PomodoroMode = 'off' | 'flexible_hourly' | '50_10' | '25_5';
export type VoidClockStyle = 'pixel' | 'stacked' | 'flip' | 'glass';

const VOID_CLOCK_STYLE_ORDER: VoidClockStyle[] = ['pixel', 'stacked', 'flip', 'glass'];
const VOID_CLOCK_STYLE_LABELS: Record<VoidClockStyle, string> = {
  pixel: 'Pixel Matrix',
  stacked: 'Stacked Bands',
  flip: 'Flip Clock',
  glass: 'Glass Alarm',
};

interface PixelMatrixTimerSvgProps {
  layout: ReturnType<typeof buildPixelClockLayout>;
  gradId: string;
  ariaLabel: string;
  className: string;
  topStopColor: string;
  midStopColor?: string;
  midStopOpacity?: number;
  bottomStopColor: string;
  dropShadowColor?: string;
}

const PixelMatrixTimerSvg = React.memo(function PixelMatrixTimerSvg({
  layout,
  gradId,
  ariaLabel,
  className,
  topStopColor,
  midStopColor,
  midStopOpacity = 1,
  bottomStopColor,
  dropShadowColor,
}: PixelMatrixTimerSvgProps) {
  return (
    <svg
      role="img"
      aria-label={ariaLabel}
      viewBox={`0 0 ${layout.totalCols} ${layout.totalRows}`}
      className={className}
      style={
        dropShadowColor
          ? { filter: `drop-shadow(0 2px 12px ${dropShadowColor})` }
          : undefined
      }
      shapeRendering="crispEdges"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={topStopColor} stopOpacity={1} />
          <stop
            offset="65%"
            stopColor={midStopColor ?? topStopColor}
            stopOpacity={midStopOpacity}
          />
          <stop offset="100%" stopColor={bottomStopColor} stopOpacity={1} />
        </linearGradient>
      </defs>
      {layout.rects.map((rect, idx) => (
        <rect
          key={idx}
          x={rect.x}
          y={rect.y}
          width={rect.w}
          height={rect.h}
          fill={`url(#${gradId})`}
        />
      ))}
    </svg>
  );
});

interface FlipDigitTileProps {
  digit: string;
  topBg: string;
  bottomBg: string;
  digitColor: string;
  seamColor: string;
  hingeColor: string;
  borderClass: string;
  roundedClass: string;
}

const FlipDigitTile = React.memo(function FlipDigitTile({
  digit,
  topBg,
  bottomBg,
  digitColor,
  seamColor,
  hingeColor,
  borderClass,
  roundedClass,
}: FlipDigitTileProps) {
  const [displayState, setDisplayState] = useState<{
    curr: string;
    prev: string;
    flipId: number;
    isFlipping: boolean;
  }>({ curr: digit, prev: digit, flipId: 0, isFlipping: false });

  useEffect(() => {
    if (digit === displayState.curr) return;
    setDisplayState((s) => ({
      curr: digit,
      prev: s.curr,
      flipId: s.flipId + 1,
      isFlipping: true,
    }));
    const timer = window.setTimeout(() => {
      setDisplayState((s) => ({ ...s, prev: s.curr, isFlipping: false }));
    }, 390);
    return () => window.clearTimeout(timer);
  }, [digit, displayState.curr]);

  const digitTextClass =
    'font-sans font-bold tabular-nums text-[30px] sm:text-[36px] leading-none select-none';

  return (
    <div
      className={`relative w-[34px] h-[48px] sm:w-[40px] sm:h-[56px] ${roundedClass} ${borderClass} overflow-hidden shadow-sm`}
      style={{ perspective: '420px' }}
    >
      {/* Static Top Half (new digit) */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 overflow-hidden flex items-end justify-center"
        style={{ backgroundColor: topBg }}
      >
        <span className={`${digitTextClass} translate-y-1/2`} style={{ color: digitColor }}>
          {displayState.curr}
        </span>
      </div>

      {/* Static Bottom Half (previous digit during flip, current digit when idle) */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden flex items-start justify-center"
        style={{ backgroundColor: bottomBg }}
      >
        <span className={`${digitTextClass} -translate-y-1/2`} style={{ color: digitColor }}>
          {displayState.isFlipping ? displayState.prev : displayState.curr}
        </span>
      </div>

      {/* Animated Top Flap (flips down away) */}
      {displayState.isFlipping && (
        <div
          key={`top-${displayState.flipId}`}
          className="zero-flip-top-anim absolute inset-x-0 top-0 h-1/2 overflow-hidden flex items-end justify-center z-10"
          style={{ backgroundColor: topBg }}
        >
          <span className={`${digitTextClass} translate-y-1/2`} style={{ color: digitColor }}>
            {displayState.prev}
          </span>
        </div>
      )}

      {/* Animated Bottom Flap (flips down into place) */}
      {displayState.isFlipping && (
        <div
          key={`bot-${displayState.flipId}`}
          className="zero-flip-bottom-anim absolute inset-x-0 bottom-0 h-1/2 overflow-hidden flex items-start justify-center z-10"
          style={{ backgroundColor: bottomBg }}
        >
          <span className={`${digitTextClass} -translate-y-1/2`} style={{ color: digitColor }}>
            {displayState.curr}
          </span>
        </div>
      )}

      {/* Center Split Seam */}
      <div
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] z-20 pointer-events-none"
        style={{ backgroundColor: seamColor }}
      />

      {/* Mechanical Hinge Pins */}
      <div
        className="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] h-[7px] rounded-r-[1px] z-30 pointer-events-none"
        style={{ backgroundColor: hingeColor }}
      />
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[2.5px] h-[7px] rounded-l-[1px] z-30 pointer-events-none"
        style={{ backgroundColor: hingeColor }}
      />
    </div>
  );
});

function format12HourClock(date: Date): string {
  const rawHours = date.getHours();
  const suffix = rawHours >= 12 ? 'PM' : 'AM';
  const hour12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const mins = date.getMinutes().toString().padStart(2, '0');
  return `${hour12}:${mins} ${suffix}`;
}

export const TheVoidView: React.FC<TheVoidViewProps> = ({
  activeLock,
  parachuteMetrics,
  activeBag,
  profile = null,
  themeConfig,
  onDeployParachute,
  onExtendLock,
}) => {
  const {
    theme,
    accent,
    fluentOrbIntensity,
    gpuThermalSafeguard,
    isMaterial,
    materialMode,
    aeroPalette,
    isDusk,
    isBrutalist,
    brutalistMode,
    brutalistPalette,
  } = useInterfaceStyle();
  const isMaterialDark = isMaterial && materialMode === 'dark';
  const isBrutalistPaper = isBrutalist && brutalistMode !== 'night';
  const isBrutalistNight = isBrutalist && brutalistMode === 'night';
  const themeRuntime = useMemo(
    () => computeThemeRuntime(themeConfig ?? DEFAULT_THEME_CONFIG),
    [themeConfig]
  );
  const activeAccent = useMemo(() => {
    void themeConfig;
    void theme;
    void accent;
    void materialMode;
    void aeroPalette;
    void brutalistMode;
    void brutalistPalette;
    if (typeof document !== 'undefined') {
      const style = getComputedStyle(document.documentElement);
      if (isBrutalist) {
        const nbAccent = isBrutalistPaper
          ? style.getPropertyValue('--nb-pop-secondary').trim()
          : style.getPropertyValue('--nb-pop').trim();
        if (nbAccent) return nbAccent;
      }
      const computedAccent =
        style.getPropertyValue('--accent-primary').trim() ||
        style.getPropertyValue('--aero-palette-color').trim() ||
        style.getPropertyValue('--accent-hex').trim();
      if (computedAccent) return computedAccent;
    }
    return isBrutalist ? '#FF4D2E' : '#0ea5e9';
  }, [
    isBrutalist,
    isBrutalistPaper,
    themeConfig,
    theme,
    accent,
    materialMode,
    aeroPalette,
    brutalistMode,
    brutalistPalette,
  ]);

  const voidBackgroundImage = useMemo(() => {
    if (isBrutalist) {
      return isBrutalistNight
        ? 'radial-gradient(rgba(247, 244, 234, 0.12) 1.2px, transparent 1.2px)'
        : 'radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px)';
    }
    return 'none';
  }, [isBrutalist, isBrutalistNight]);
  const isLightMode = isBrutalistPaper || (!isBrutalist && themeRuntime.mode === 'light');
  const [clockText, setClockText] = useState<string>(() => format12HourClock(new Date()));
  const [batteryPct, setBatteryPct] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.ZeroNative) {
      try {
        return window.ZeroNative.getBatteryPercentage();
      } catch {
        return 100;
      }
    }
    return 100;
  });

  // Modals & warnings
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);
  const [showEscapeTicketModal, setShowEscapeTicketModal] = useState<boolean>(false);
  const [emergencyNumber, setEmergencyNumber] = useState<string>('');
  const [tamperWarning, setTamperWarning] = useState<string | null>(null);
  const [pendingExtension, setPendingExtension] = useState<{ label: string; sec: number } | null>(null);

  const effectiveTicketCount = activeLock.burnTheBoats ? 0 : (parachuteMetrics.currentBalance || 0);

  // Quotes under Chronometer
  const [currentQuote, setCurrentQuote] = useState<VoidQuote>(() =>
    getRandomVoidQuote(profile?.motto)
  );

  // Feature 1: Built-in Offline Focus Audio
  const [activeSound, setActiveSound] = useState<FocusSoundTrack>('none');
  const [soundVolume, setSoundVolume] = useState<number>(0.5);
  const [showAudioDrawer, setShowAudioDrawer] = useState<boolean>(false);

  // Feature 4: Flip-to-Focus AMOLED Blackout Sensor
  const [flipToFocusEnabled, setFlipToFocusEnabled] = useState<boolean>(true);
  const [isDeviceFaceDown, setIsDeviceFaceDown] = useState<boolean>(false);
  const wasFaceDownRef = useRef<boolean>(false);

  // Mindful Micro-Friction Interstitial state
  const [frictionTarget, setFrictionTarget] = useState<{
    appName: string;
    packageName: string;
    visual: AppBrandVisual;
  } | null>(null);

  // ZERO Studio (ZeroTube & ZeroDocs) Distraction-Free Study Suite state
  const [studyHubTab, setStudyHubTab] = useState<'closed' | 'suite' | 'catalog' | 'docs' | 'notes'>('closed');
  const [suiteShortcuts, setSuiteShortcuts] = useState<ZeroSuiteShortcutsConfig>(() =>
    getZeroSuiteShortcuts()
  );

  useEffect(() => {
    const sync = () => setSuiteShortcuts(getZeroSuiteShortcuts());
    window.addEventListener(ZERO_SUITE_SHORTCUTS_EVENT, sync);
    return () => window.removeEventListener(ZERO_SUITE_SHORTCUTS_EVENT, sync);
  }, []);
  const [studyAppsConfig, setStudyAppsConfig] = useState<CompulsoryStudyAppsConfig>(() =>
    getCompulsoryStudyAppsConfig()
  );

  useEffect(() => {
    const syncStudy = () => setStudyAppsConfig(getCompulsoryStudyAppsConfig());
    window.addEventListener(COMPULSORY_STUDY_APPS_EVENT, syncStudy);
    return () => window.removeEventListener(COMPULSORY_STUDY_APPS_EVENT, syncStudy);
  }, []);


  // Feature: AOD Glanceable Pixel Clock Mode
  const [isAodMode, setIsAodMode] = useState<boolean>(false);

  // Feature: Selectable Void Clock Style (Pixel Matrix / Stacked Bands / Flip Clock)
  const [voidClockStyle, setVoidClockStyle] = useState<VoidClockStyle>(() => {
    try {
      const saved = localStorage.getItem('zero_void_clock_style_v1');
      if (saved === 'pixel' || saved === 'stacked' || saved === 'flip' || saved === 'glass') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'pixel';
  });

  const cycleVoidClockStyle = () => {
    haptics.tick(720);
    setVoidClockStyle((prev) => {
      const next =
        VOID_CLOCK_STYLE_ORDER[
          (VOID_CLOCK_STYLE_ORDER.indexOf(prev) + 1) % VOID_CLOCK_STYLE_ORDER.length
        ];
      try {
        localStorage.setItem('zero_void_clock_style_v1', next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  // Feature: Distraction Parking Lot (Mental RAM Discharge)
  const [parkedThoughts, setParkedThoughts] = useState<
    Array<{ id: string; text: string; timestamp: number }>
  >(() => {
    try {
      return JSON.parse(localStorage.getItem('zero_parked_thoughts_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [showParkingLot, setShowParkingLot] = useState<boolean>(false);
  const [newThoughtInput, setNewThoughtInput] = useState<string>('');

  // Feature: Movement & Action Reminders (Zero-Guilt Nudges)
  const [actionReminderConfig, setActionReminderConfig] = useState<ActionReminderConfig>(getActionReminderConfig);
  const [showReminderModal, setShowReminderModal] = useState<boolean>(false);
  const [activeAlertReminder, setActiveAlertReminder] = useState<string | null>(null);

  useEffect(() => {
    const handleConfigUpdate = (e: CustomEvent<ActionReminderConfig>) => {
      if (e.detail) setActionReminderConfig(e.detail);
    };
    const handleAlert = (e: CustomEvent<{ text: string }>) => {
      if (e.detail?.text) {
        setActiveAlertReminder(e.detail.text);
      }
    };
    window.addEventListener('zero:action_reminder_config_updated', handleConfigUpdate as EventListener);
    window.addEventListener('zero:action_reminder_alert', handleAlert as EventListener);

    const interval = setInterval(() => {
      const current = getActionReminderConfig();
      if (shouldTriggerReminder(current)) {
        triggerActionReminder(undefined, current);
      }
    }, 20000);

    return () => {
      window.removeEventListener('zero:action_reminder_config_updated', handleConfigUpdate as EventListener);
      window.removeEventListener('zero:action_reminder_alert', handleAlert as EventListener);
      clearInterval(interval);
    };
  }, []);

  // Silence Mode / Optional DND state (Phone is silent, Calls & WhatsApp unblocked)
  const [isDndEnabled, setIsDndEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.ZeroNative?.isDoNotDisturbActive) {
      try {
        return Boolean(window.ZeroNative.isDoNotDisturbActive());
      } catch {
        return false;
      }
    }
    return false;
  });

  // Payment and Wallet Launch Modal & Detected Packages
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [installedPaymentApps] = useState<PaymentAppOption[]>(() => {
    if (typeof window !== 'undefined' && window.ZeroNative?.getInstalledPaymentAppsJson) {
      try {
        const raw = window.ZeroNative.getInstalledPaymentAppsJson();
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (err) {
        console.warn('Failed to parse installed payment apps', err);
      }
    }
    return [];
  });

  // AOD & Void AMOLED Burn-in Protection Pixel Drift (+/- 2-4px periodically)
  const [aodDrift, setAodDrift] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [voidPixelShift, setVoidPixelShift] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (!isAodMode) return;
    const driftTimer = setInterval(() => {
      setAodDrift({
        x: Math.floor(Math.random() * 9) - 4,
        y: Math.floor(Math.random() * 9) - 4,
      });
    }, 60000);
    return () => clearInterval(driftTimer);
  }, [isAodMode]);

  // Periodic subtle pixel shift for main Void display to guard against AMOLED/OLED burn-in
  useEffect(() => {
    const shiftTimer = setInterval(() => {
      setVoidPixelShift({
        x: Math.floor(Math.random() * 7) - 3,
        y: Math.floor(Math.random() * 7) - 3,
      });
    }, 90000);
    return () => clearInterval(shiftTimer);
  }, []);

  // On session exit / component unmount, cleanly restore normal notification policy
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.ZeroNative?.setDoNotDisturb) {
        try {
          window.ZeroNative.setDoNotDisturb(false);
        } catch {}
      }
    };
  }, []);

  const handleParkThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThoughtInput.trim()) return;
    haptics.tick(700);
    const updated = [
      ...parkedThoughts,
      { id: `thought-${Date.now()}`, text: newThoughtInput.trim(), timestamp: Date.now() },
    ];
    setParkedThoughts(updated);
    try {
      localStorage.setItem('zero_parked_thoughts_v1', JSON.stringify(updated));
    } catch {}
    setNewThoughtInput('');
  };

  const handleDeleteThought = (id: string) => {
    haptics.thud();
    const updated = parkedThoughts.filter((t) => t.id !== id);
    setParkedThoughts(updated);
    try {
      localStorage.setItem('zero_parked_thoughts_v1', JSON.stringify(updated));
    } catch {}
  };

  const hasPlayedCompletionChimeRef = useRef(false);

  const gradId = useId().replace(/:/g, '');
  const clockGradId = `${gradId}-clock`;
  const timerGradId = `${gradId}-timer`;

  const workBagActive = isWorkBag(activeBag?.id, activeBag?.name);
  const visibleBagApps = useMemo(
    () =>
      (activeBag?.apps || []).filter(
        (app) => resolveEffectiveAppRuleConfig(app).mode !== 'hard_block'
      ),
    [activeBag]
  );

  const paymentOptions = useMemo(() => {
    if (installedPaymentApps.length > 0) {
      const seen = new Set(installedPaymentApps.map((a) => a.packageName));
      const combined = [...installedPaymentApps];
      for (const def of DEFAULT_PAYMENT_APPS) {
        if (!seen.has(def.packageName) && combined.length < 8) {
          combined.push(def);
        }
      }
      return combined;
    }
    return DEFAULT_PAYMENT_APPS;
  }, [installedPaymentApps]);

  const formatCountdown = (totalSec: number) => {
    const safeSec = Math.max(0, Math.floor(totalSec));
    const hours = Math.floor(safeSec / 3600);
    const mins = Math.floor((safeSec % 3600) / 60);
    const secs = safeSec % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  const timerText = formatCountdown(activeLock.remainingSeconds);
  const clockPixelLayout = useMemo(() => buildPixelClockLayout(clockText, 1, 0.16), [clockText]);
  const timerPixelLayout = useMemo(() => buildPixelClockLayout(timerText, 1, 0.16), [timerText]);

  const normalizedWorkTag =
    (activeLock.tag || 'Deep Work').replace(/^#+/, '').trim() || 'Deep Work';
  const workTagDisplay = `#${normalizedWorkTag.toUpperCase()}`;

  const progressPct =
    activeLock.durationSeconds > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((activeLock.elapsedSeconds / activeLock.durationSeconds) * 100))
        )
      : 0;

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  const targetEndTimeFormatted = useMemo(() => {
    const finishDate = new Date(nowMs + activeLock.remainingSeconds * 1000);
    return format12HourClock(finishDate);
  }, [nowMs, activeLock.remainingSeconds]);

  // Hide Android top notification/status bar while inside The Void (Immersive Fullscreen)
  useEffect(() => {
    try {
      window.ZeroNative?.setImmersiveVoidMode?.(true);
      window.ZeroNative?.resetVoidBagSession?.();
    } catch {}
    return () => {
      try {
        window.ZeroNative?.setImmersiveVoidMode?.(false);
      } catch {}
    };
  }, []);

  // Auto-cycle time-saving & productivity quote every 3 minutes
  useEffect(() => {
    const quoteTimer = setInterval(() => {
      setCurrentQuote((prev) => getRandomVoidQuote(profile?.motto, prev.quote));
    }, 180_000);
    return () => clearInterval(quoteTimer);
  }, [profile?.motto]);

  // Real-time 12-hour clock updater & battery monitor
  useEffect(() => {
    const syncClock = () => {
      const next = format12HourClock(new Date());
      setClockText((prev) => (prev === next ? prev : next));
    };

    const syncBattery = () => {
      if (typeof window !== 'undefined' && window.ZeroNative) {
        try {
          const pct = window.ZeroNative.getBatteryPercentage();
          setBatteryPct((prev) => (prev === pct ? prev : pct));
        } catch {}
      }
    };

    const clockTimer = setInterval(syncClock, 1000);
    const batteryTimer = setInterval(syncBattery, 30_000);

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        syncClock();
        syncBattery();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    const checkNavBattery = async () => {
      if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
        try {
          const b = await (navigator as unknown as { getBattery: () => Promise<{ level: number }> }).getBattery();
          setBatteryPct(Math.round(b.level * 100));
        } catch {}
      }
    };
    checkNavBattery();

    return () => {
      clearInterval(clockTimer);
      clearInterval(batteryTimer);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
    };
  }, []);

  // Keyboard anti-tamper listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'F11' || e.key === 'F12') {
        e.preventDefault();
        haptics.thud();
        setTamperWarning('The Void is sealed. Escape key intercepts are blocked.');
        setTimeout(() => setTamperWarning(null), 3500);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Completion Tibetan Singing Bowl Acoustic Reward
  useEffect(() => {
    if (activeLock.remainingSeconds <= 0 && !hasPlayedCompletionChimeRef.current) {
      hasPlayedCompletionChimeRef.current = true;
      voidAudio.playZenBowl();
    }
  }, [activeLock.remainingSeconds]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      voidAudio.stop();
    };
  }, []);

  // Feature 4: Flip-to-Focus Orientation Sensor
  useEffect(() => {
    if (!flipToFocusEnabled || typeof window === 'undefined') return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const beta = event.beta;
      if (beta === null) return;

      const isFaceDown = Math.abs(beta) > 140;

      if (isFaceDown && !wasFaceDownRef.current) {
        wasFaceDownRef.current = true;
        setIsDeviceFaceDown(true);
        haptics.tick(900);
      } else if (!isFaceDown && wasFaceDownRef.current) {
        wasFaceDownRef.current = false;
        setIsDeviceFaceDown(false);
        haptics.tick(600);
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [flipToFocusEnabled]);

  // Feature 3: Flexible Hourly Pomodoro Break Bank (10 minutes total per hour, usable in any increments)
  const currentHourBlock = Math.floor(activeLock.elapsedSeconds / 3600);
  const lastHourBlockRef = useRef<number>(currentHourBlock);
  const [hourlyBreakBankSecondsLeft, setHourlyBreakBankSecondsLeft] = useState<number>(600);
  const [pomodoroMode, setPomodoroMode] = useState<PomodoroMode>('flexible_hourly');
  const [pomodoroIsBreak, setPomodoroIsBreak] = useState<boolean>(false);
  const [showPomodoroBreakModal, setShowPomodoroBreakModal] = useState<boolean>(false);
  const lastAutoTriggeredCycleRef = useRef<number>(-1);
  const breakSessionRemainingRef = useRef<number>(0);
  const breakSessionDurationRef = useRef<number>(0);
  const breakBankAtStartRef = useRef<number>(600);

  // New hour rollover: replenishes the 10-minute break bank
  useEffect(() => {
    if (currentHourBlock === lastHourBlockRef.current) return;
    const timer = window.setTimeout(() => {
      lastHourBlockRef.current = currentHourBlock;
      breakSessionRemainingRef.current = 0;
      breakSessionDurationRef.current = 0;
      breakBankAtStartRef.current = 600;
      setHourlyBreakBankSecondsLeft(600);
      setPomodoroIsBreak(false);
      setShowPomodoroBreakModal(false);
      if (typeof window !== 'undefined' && window.ZeroNative?.endPomodoroBreak) {
        window.ZeroNative.endPomodoroBreak();
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [currentHourBlock]);

  // Start or resume break using remaining bank seconds
  const handleStartPomodoroBreak = (customDuration?: number) => {
    if (pomodoroIsBreak) {
      setShowPomodoroBreakModal(true);
      return;
    }
    const maxSpan =
      pomodoroMode === '25_5'
        ? 5 * 60
        : pomodoroMode === '50_10'
          ? 10 * 60
          : hourlyBreakBankSecondsLeft;
    const duration = customDuration ?? Math.min(maxSpan, hourlyBreakBankSecondsLeft);
    if (duration <= 0) return;
    breakBankAtStartRef.current = hourlyBreakBankSecondsLeft;
    breakSessionDurationRef.current = duration;
    breakSessionRemainingRef.current = duration;
    haptics.tick(900);
    setPomodoroIsBreak(true);
    setShowPomodoroBreakModal(true);

    if (typeof window !== 'undefined' && window.ZeroNative?.startPomodoroBreak) {
      window.ZeroNative.startPomodoroBreak(duration);
    }
  };

  // Pause break: saves remaining bank time and re-arms focus protection
  const handlePausePomodoroBreak = () => {
    if (!pomodoroIsBreak && !showPomodoroBreakModal) return;
    haptics.tick(600);
    breakSessionRemainingRef.current = 0;
    breakSessionDurationRef.current = 0;
    setPomodoroIsBreak(false);
    setShowPomodoroBreakModal(false);

    if (typeof window !== 'undefined' && window.ZeroNative?.endPomodoroBreak) {
      window.ZeroNative.endPomodoroBreak();
    }
  };

  // Timer countdown while break is active
  useEffect(() => {
    if (!pomodoroIsBreak) return;

    const interval = setInterval(() => {
      breakSessionRemainingRef.current = Math.max(0, breakSessionRemainingRef.current - 1);
      const sessionDone = breakSessionRemainingRef.current <= 0;
      setHourlyBreakBankSecondsLeft((prev) => Math.max(0, prev - 1));
      if (sessionDone) {
        clearInterval(interval);
        breakSessionDurationRef.current = 0;
        setPomodoroIsBreak(false);
        setShowPomodoroBreakModal(false);
        if (typeof window !== 'undefined' && window.ZeroNative?.endPomodoroBreak) {
          window.ZeroNative.endPomodoroBreak();
        }
        haptics.tick(950);
        voidAudio.playZenBowl();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [pomodoroIsBreak]);

  // Synchronize remaining break seconds when app returns to foreground
  useEffect(() => {
    const handleSyncFromNative = () => {
      if (typeof window !== 'undefined' && window.ZeroNative?.isPomodoroBreakActive) {
        const isActive = window.ZeroNative.isPomodoroBreakActive();
        const nativeSecs = Number(window.ZeroNative.getPomodoroBreakSecondsLeft?.() ?? 0);

        if (isActive && nativeSecs > 0) {
          const syncedBank =
            breakSessionDurationRef.current > 0
              ? Math.max(
                  0,
                  breakBankAtStartRef.current -
                    Math.max(0, breakSessionDurationRef.current - nativeSecs)
                )
              : Math.min(600, nativeSecs);
          breakSessionRemainingRef.current = nativeSecs;
          setPomodoroIsBreak(true);
          setHourlyBreakBankSecondsLeft(syncedBank);
        } else if (pomodoroIsBreak && (!isActive || nativeSecs <= 0)) {
          const remainingBank =
            breakSessionDurationRef.current > 0
              ? Math.max(0, breakBankAtStartRef.current - breakSessionDurationRef.current)
              : 0;
          breakSessionRemainingRef.current = 0;
          breakSessionDurationRef.current = 0;
          setPomodoroIsBreak(false);
          setHourlyBreakBankSecondsLeft(remainingBank);
          setShowPomodoroBreakModal(false);
          voidAudio.playZenBowl();
        }
      }
    };

    window.addEventListener('focus', handleSyncFromNative);
    document.addEventListener('visibilitychange', handleSyncFromNative);
    return () => {
      window.removeEventListener('focus', handleSyncFromNative);
      document.removeEventListener('visibilitychange', handleSyncFromNative);
    };
  }, [pomodoroIsBreak]);

  // Automatic break trigger for fixed presets (50_10 or 25_5)
  useEffect(() => {
    if (pomodoroMode === 'off' || pomodoroMode === 'flexible_hourly' || pomodoroIsBreak) return;

    const focusSpan = pomodoroMode === '25_5' ? 25 * 60 : 50 * 60;
    const breakSpan = pomodoroMode === '25_5' ? 5 * 60 : 10 * 60;
    const cycleSpan = focusSpan + breakSpan;

    const cycleIndex = Math.floor(activeLock.elapsedSeconds / cycleSpan);
    const cyclePos = activeLock.elapsedSeconds % cycleSpan;

    if (
      cyclePos >= focusSpan &&
      hourlyBreakBankSecondsLeft > 0 &&
      lastAutoTriggeredCycleRef.current !== cycleIndex
    ) {
      const breakDuration = Math.min(breakSpan, hourlyBreakBankSecondsLeft);
      const timer = window.setTimeout(() => {
        lastAutoTriggeredCycleRef.current = cycleIndex;
        breakBankAtStartRef.current = hourlyBreakBankSecondsLeft;
        breakSessionDurationRef.current = breakDuration;
        breakSessionRemainingRef.current = breakDuration;
        haptics.tick(900);
        setPomodoroIsBreak(true);
        setShowPomodoroBreakModal(true);
        if (typeof window !== 'undefined' && window.ZeroNative?.startPomodoroBreak) {
          window.ZeroNative.startPomodoroBreak(breakDuration);
        }
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [pomodoroMode, activeLock.elapsedSeconds, hourlyBreakBankSecondsLeft, pomodoroIsBreak]);

  // Sound player helpers
  const handleSelectSound = (trackId: FocusSoundTrack) => {
    haptics.thud();
    if (trackId === activeSound) {
      voidAudio.stop();
      setActiveSound('none');
    } else {
      voidAudio.play(trackId);
      setActiveSound(trackId);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setSoundVolume(newVol);
    voidAudio.setVolume(newVol);
  };

  const handleEmergencyCall = (num: string) => {
    haptics.thud();
    window.location.href = `tel:${num}`;
  };


  const handleTogglePomodoro = () => {
    haptics.thud();
    if (pomodoroIsBreak) {
      setShowPomodoroBreakModal(true);
      return;
    }
    const markCurrentCycleIfInBreakWindow = (nextMode: '50_10' | '25_5') => {
      const focusSpan = nextMode === '25_5' ? 25 * 60 : 50 * 60;
      const breakSpan = nextMode === '25_5' ? 5 * 60 : 10 * 60;
      const cycleSpan = focusSpan + breakSpan;
      const cycleIndex = Math.floor(activeLock.elapsedSeconds / cycleSpan);
      const cyclePos = activeLock.elapsedSeconds % cycleSpan;
      if (cyclePos >= focusSpan) {
        lastAutoTriggeredCycleRef.current = cycleIndex;
      } else {
        lastAutoTriggeredCycleRef.current = -1;
      }
    };

    if (pomodoroMode === 'off') {
      setPomodoroMode('flexible_hourly');
    } else if (pomodoroMode === 'flexible_hourly') {
      markCurrentCycleIfInBreakWindow('50_10');
      setPomodoroMode('50_10');
    } else if (pomodoroMode === '50_10') {
      markCurrentCycleIfInBreakWindow('25_5');
      setPomodoroMode('25_5');
    } else {
      lastAutoTriggeredCycleRef.current = -1;
      setPomodoroMode('off');
    }
  };

  const handleNextQuote = () => {
    haptics.tick(850);
    setCurrentQuote((prev) => getRandomVoidQuote(profile?.motto, prev.quote));
  };

  const handleOpenDialer = () => {
    haptics.tick(700);
    if (typeof window !== 'undefined' && window.ZeroNative?.launchDialerApp) {
      const launched = window.ZeroNative.launchDialerApp();
      if (launched) return;
    }
    window.location.href = 'tel:';
  };

  const handleOpenPaymentApp = (packageName?: string, _appName?: string) => {
    haptics.thud();
    setShowPaymentModal(false);
    if (typeof window !== 'undefined' && window.ZeroNative?.launchPaymentApp) {
      const targetPkg = packageName || '';
      const launched = window.ZeroNative.launchPaymentApp(targetPkg);
      if (launched) return;
    }
    if (packageName && !packageName.startsWith('upi:')) {
      window.location.href = `intent:#Intent;package=${packageName};end`;
    } else {
      window.location.href = 'upi://pay';
    }
  };

  const handleRequestAppOpen = (appName: string, packageName: string, visual: AppBrandVisual) => {
    haptics.tick(700);
    setFrictionTarget({ appName, packageName, visual });
  };

  const handleExecuteAppOpen = () => {
    if (!frictionTarget) return;
    const { packageName, appName } = frictionTarget;
    setFrictionTarget(null);

    if (packageName === 'org.zero.tube') {
      setStudyHubTab('catalog');
      return;
    }

    if (packageName.startsWith('tel:') || packageName.startsWith('sms:')) {
      window.location.href = packageName;
      return;
    }

    if (typeof window !== 'undefined' && (window.ZeroNative as any)?.launchBagApp) {
      const launched = (window.ZeroNative as any).launchBagApp(packageName);
      if (launched) {
        haptics.thud();
        return;
      }
    }

    if (typeof window !== 'undefined' && window.ZeroNative?.openExternalUrl) {
      window.ZeroNative.openExternalUrl(`intent:#Intent;package=${packageName};end`);
    } else {
      window.location.href = `intent:#Intent;package=${packageName};end`;
    }
    haptics.thud();
    alert(`Simulation Mode: Launching ${appName} (${packageName})`);
  };

  return (
    <div
      data-void-terminal="true"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-x-hidden overflow-y-auto select-none px-4 py-3 sm:px-6 transition-colors duration-300 ${
        isBrutalist
          ? 'text-[var(--nb-ink)]'
          : isMaterial
          ? 'text-[var(--md-sys-color-on-surface)]'
          : isLightMode
          ? 'text-stone-900'
          : 'text-white'
      }`}
      style={
        isBrutalist
          ? {
              backgroundColor: 'var(--nb-canvas)',
              backgroundImage: voidBackgroundImage,
              backgroundSize: '22px 22px',
              color: 'var(--nb-ink)',
              paddingTop: 'calc(0.75rem + var(--zero-safe-top))',
              paddingBottom: 'calc(0.75rem + var(--zero-safe-bottom))',
            }
          : isMaterial
          ? {
              backgroundColor: 'var(--md-sys-color-surface)',
              backgroundImage: voidBackgroundImage,
              color: 'var(--md-sys-color-on-surface)',
              paddingTop: 'calc(0.75rem + var(--zero-safe-top))',
              paddingBottom: 'calc(0.75rem + var(--zero-safe-bottom))',
            }
          : ({
              backgroundColor: themeRuntime.cssVars['--zero-bg-primary'] || '#08090c',
              backgroundImage: voidBackgroundImage,
              backgroundSize: themeRuntime.cssVars['--zero-bg-size'],
              color: themeRuntime.cssVars['--zero-ink-primary'] || '#f8fafc',
              paddingTop: 'calc(0.75rem + var(--zero-safe-top))',
              paddingBottom: 'calc(0.75rem + var(--zero-safe-bottom))',
              ...themeRuntime.cssVars,
              '--zero-accent': activeAccent,
              '--accent-primary': activeAccent,
              '--accent-soft': hexToRgba(activeAccent, 0.25),
              '--zero-dial-stroke': activeAccent,
            } as React.CSSProperties)
      }
    >
      {/* FEATURE 4: FLIP-TO-FOCUS PURE AMOLED BLACKOUT OVERLAY */}
      {isDeviceFaceDown && (
        <div
          role="presentation"
          className="fixed inset-0 z-[250] bg-black flex flex-col items-center justify-center p-6 text-center select-none"
        >
          <div className="w-2 h-2 rounded-full animate-ping mb-3" style={{ backgroundColor: activeAccent, opacity: 0.5 }} />
          <p className="text-[11px] font-sans tracking-widest uppercase text-zinc-600">
            FLIP-TO-FOCUS • RESTING IN THE VOID
          </p>
        </div>
      )}

      {/* FEATURE: AOD GLANCEABLE PIXEL TIMER OVERLAY (AMOLED BURN-IN DRIFT) */}
      {isAodMode && (
        <div
          role="presentation"
          onClick={() => {
            haptics.tick(700);
            setIsAodMode(false);
          }}
          className="fixed inset-0 z-[255] bg-black flex flex-col items-center justify-center p-6 text-center select-none cursor-pointer"
        >
          {/* Subtle Ambient Depth Halo */}
          <div
            aria-hidden="true"
            className="w-56 h-56 rounded-full pointer-events-none blur-3xl absolute -z-10 transition-all duration-1000"
            style={{
              background: `radial-gradient(circle, ${hexToRgba(activeAccent, 0.16)} 0%, transparent 70%)`,
            }}
          />

          <div
            className="flex flex-col items-center transition-transform duration-1000"
            style={{
              transform: `translate(${aodDrift.x}px, ${aodDrift.y}px)`,
            }}
          >
            <span
              className="text-[10px] font-mono tracking-widest uppercase mb-3 flex items-center gap-2 font-semibold"
              style={{ color: activeAccent }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: activeAccent, boxShadow: `0 0 10px ${activeAccent}` }}
              />
              <span>AOD GLANCEABLE // {workTagDisplay}</span>
            </span>

            {/* High-Contrast 5x7 Dot-Matrix Pixel Countdown: Crisp Emissive Body & Theme Accent Rim */}
            <PixelMatrixTimerSvg
              layout={timerPixelLayout}
              gradId={`${gradId}-aod`}
              ariaLabel={`AOD Remaining lock time ${timerPixelLayout.normalizedText}`}
              className="h-16 sm:h-20 w-auto max-w-full overflow-visible transition-opacity duration-300"
              topStopColor="#FFFFFF"
              midStopColor="#F3EDE8"
              midStopOpacity={0.98}
              bottomStopColor={activeAccent}
              dropShadowColor={`${activeAccent}88`}
            />

            {/* Dim system clock, battery indicator & finish target */}
            <div className="mt-4 flex flex-col items-center gap-1.5 font-mono text-zinc-400">
              <div className="flex items-center gap-3 text-xs tabular-nums font-medium">
                <span className="text-zinc-300">{clockText}</span>
                <span style={{ color: activeAccent }}>•</span>
                <span className="text-zinc-300">{batteryPct}%</span>
              </div>
              <div className="text-[10px] tracking-wider uppercase text-zinc-500">
                Target Finish {targetEndTimeFormatted}
              </div>
            </div>

            <p className="mt-8 text-[10px] font-mono tracking-widest uppercase animate-pulse text-zinc-500">
              TAP ANYWHERE TO RETURN TO THE VOID
            </p>
          </div>
        </div>
      )}

      {/* Dynamic Sub-Surface Ambient Glow Orbs */}
      {themeRuntime.family !== 'kindle' && !isMaterial && !isBrutalist && (
        <>
          {/* Primary Celestial Anchor Glow (Upper Left) */}
          <div
            aria-hidden="true"
            className="ambient-mesh-node-1 fixed -top-24 -left-20 w-84 h-84 rounded-full pointer-events-none blur-3xl transition-all duration-700"
            style={{
              background: `radial-gradient(circle at 45% 45%, ${hexToRgba(activeAccent, 0.42)} 0%, ${hexToRgba(activeAccent, 0.14)} 45%, transparent 72%)`,
              opacity: gpuThermalSafeguard ? 0.15 : Math.max(0.2, fluentOrbIntensity * 0.75),
            }}
          />
          {/* Secondary Atmospheric Depth Glow (Lower Right) */}
          <div
            aria-hidden="true"
            className="ambient-mesh-node-2 fixed -bottom-28 -right-20 w-80 h-80 rounded-full pointer-events-none blur-3xl transition-all duration-700"
            style={{
              background: `radial-gradient(circle at 55% 55%, ${hexToRgba(activeAccent, 0.35)} 0%, ${hexToRgba(activeAccent, 0.10)} 42%, transparent 70%)`,
              opacity: gpuThermalSafeguard ? 0.12 : Math.max(0.15, fluentOrbIntensity * 0.55),
            }}
          />
        </>
      )}

      {/* TOP STATUS BAR: Live Clock, Status, Battery, Controls */}
      <div className="relative z-10 w-full max-w-md mx-auto flex items-center justify-between text-xs font-sans tabular-nums pt-1 pb-2 shrink-0">
        <div className="flex items-center gap-2">
          <span
            className={`font-semibold tracking-wide ${
              isBrutalist
                ? 'text-[var(--nb-ink)] font-extrabold'
                : isMaterial
                ? 'text-[var(--md-sys-color-on-surface)] font-bold'
                : isLightMode
                ? 'text-stone-800'
                : 'text-zinc-200'
            }`}
          >
            {clockText}
          </span>
          <div
            className={`flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              isBrutalist ? 'rounded-[7px] font-extrabold' : 'rounded-full'
            }`}
            style={
              isBrutalist
                ? {
                    backgroundColor: 'var(--nb-pop, #FFE500)',
                    color: 'var(--nb-pop-ink, #111111)',
                    border: '2px solid var(--nb-border-color, #111111)',
                    boxShadow: '2px 2px 0 0 var(--nb-shadow-color, #111111)',
                  }
                : isMaterial
                ? {
                    backgroundColor: 'var(--md-sys-color-primary-container)',
                    color: 'var(--md-sys-color-on-primary-container)',
                    border: '1px solid var(--md-sys-color-outline-variant)',
                  }
                : {
                    backgroundColor: isLightMode ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)',
                    color: activeAccent,
                    border: `1px solid ${activeAccent}40`,
                  }
            }
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{
                backgroundColor: isBrutalist
                  ? 'var(--nb-pop-ink, #111111)'
                  : isMaterial
                  ? 'var(--md-sys-color-on-primary-container)'
                  : activeAccent,
              }}
            />
            <span>VOID ARMED</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Movement & Action Reminders button (Left of Parking Lot) */}
          <button
            type="button"
            onClick={() => {
              haptics.tick(700);
              setShowReminderModal(true);
            }}
            title="Action & Movement Reminders (Zero Guilt)"
            className={`p-1.5 rounded-lg liquid-spring cursor-pointer relative ${
              isMaterial
                ? actionReminderConfig.enabled
                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-primary)]'
                  : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]'
                : actionReminderConfig.enabled
                ? 'liquid-pill-active'
                : 'liquid-pill-inactive text-zinc-400 hover:text-white'
            }`}
          >
            <Dumbbell size={13} strokeWidth={isBrutalist ? 2.4 : 1.75} />
            {actionReminderConfig.enabled && (
              <span
                className={`absolute -top-1 -right-1 w-2 h-2 rounded-full animate-pulse ${
                  isBrutalist
                    ? 'bg-[var(--nb-pop-ink)] border border-[var(--nb-border-color)]'
                    : isMaterial
                    ? 'bg-[var(--md-sys-color-primary)]'
                    : ''
                }`}
                style={!isMaterial && !isBrutalist ? { backgroundColor: activeAccent } : undefined}
              />
            )}
          </button>

          {/* Distraction Parking Lot button */}
          <button
            type="button"
            onClick={() => {
              haptics.tick(700);
              setShowParkingLot(true);
            }}
            title="Distraction Parking Lot (Discharge Mental RAM)"
            className={`p-1.5 rounded-lg liquid-spring cursor-pointer relative ${
              isMaterial
                ? parkedThoughts.length > 0
                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-primary)]'
                  : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]'
                : parkedThoughts.length > 0
                ? 'liquid-pill-active'
                : 'liquid-pill-inactive text-zinc-400 hover:text-white'
            }`}
          >
            <Bookmark size={13} strokeWidth={isBrutalist ? 2.4 : 1.75} />
            {parkedThoughts.length > 0 && (
              <span
                className={`absolute -top-1 -right-1 w-3.5 h-3.5 text-[10px] font-bold flex items-center justify-center ${
                  isBrutalist
                    ? 'rounded-[4px] bg-[var(--nb-pop-secondary)] text-[#111111] border border-[var(--nb-border-color)]'
                    : 'rounded-full bg-amber-500 text-black shadow'
                }`}
              >
                {parkedThoughts.length}
              </span>
            )}
          </button>

          {/* Void Clock Style Switcher */}
          <button
            type="button"
            onClick={cycleVoidClockStyle}
            title={`Clock Style: ${VOID_CLOCK_STYLE_LABELS[voidClockStyle]} (Tap to switch)`}
            className={`p-1.5 rounded-lg liquid-spring cursor-pointer ${
              isMaterial
                ? 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]'
                : 'liquid-pill-inactive text-zinc-400 hover:text-white'
            }`}
          >
            <Clock size={13} strokeWidth={isBrutalist ? 2.4 : 1.75} />
          </button>

          {/* Glanceable Pixel AOD Mode button */}
          <button
            type="button"
            onClick={() => {
              haptics.tick(700);
              setIsAodMode(true);
            }}
            title="AOD Glanceable Pixel Clock"
            className={`p-1.5 rounded-lg liquid-spring cursor-pointer ${
              isMaterial
                ? 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]'
                : 'liquid-pill-inactive text-zinc-400 hover:text-white'
            }`}
          >
            <Moon size={13} strokeWidth={isBrutalist ? 2.4 : 1.75} />
          </button>

          {/* Flip to focus sensor status pill */}
          <button
            type="button"
            onClick={() => {
              haptics.tick(700);
              setFlipToFocusEnabled(!flipToFocusEnabled);
            }}
            title="Toggle Flip-To-Focus AMOLED Dimming"
            className={`p-1.5 rounded-lg liquid-spring cursor-pointer ${
              isMaterial
                ? flipToFocusEnabled
                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-primary)]'
                  : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)] opacity-75'
                : flipToFocusEnabled
                ? 'liquid-pill-active'
                : 'liquid-pill-inactive text-zinc-500'
            }`}
          >
            <Smartphone size={13} strokeWidth={isBrutalist ? 2.4 : 1.75} />
          </button>

          {/* Sound drawer trigger */}
          <button
            type="button"
            onClick={() => {
              haptics.thud();
              setShowAudioDrawer(!showAudioDrawer);
            }}
            title="Offline Focus Audio Soundscapes"
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg liquid-spring cursor-pointer ${
              isMaterial
                ? activeSound !== 'none'
                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-primary)] font-bold'
                  : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]'
                : activeSound !== 'none'
                ? 'liquid-pill-active font-semibold'
                : 'liquid-pill-inactive text-zinc-400'
            }`}
          >
            {activeSound !== 'none' ? (
              <>
                <Volume2 size={12} strokeWidth={isBrutalist ? 2.4 : 2} className="animate-pulse" />
                <span className="text-[10px] uppercase">{activeSound}</span>
              </>
            ) : (
              <>
                <VolumeX size={12} strokeWidth={isBrutalist ? 2.4 : 2} />
                <span className="text-[10px] uppercase">Audio</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ANTI-TAMPER / BURN THE BOATS ACTIVE BANNER */}
      {tamperWarning && (
        <div
          role="alert"
          aria-live="assertive"
          className={`fixed left-4 right-4 sm:left-6 sm:right-6 max-w-md mx-auto z-[80] text-xs px-4 py-3 font-sans flex items-center gap-3 animate-fadeIn pointer-events-auto ${
            isBrutalist
              ? 'bg-[var(--nb-danger)] border-2 border-[var(--nb-border-color)] text-[#111111] rounded-[12px] shadow-[4px_4px_0_0_var(--nb-shadow-color)] font-bold'
              : 'bg-red-950/95 border border-red-500/70 text-red-100 rounded-2xl backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.70)]'
          }`}
          style={{
            top: 'calc(var(--zero-safe-top, 0px) + 4.25rem)',
          }}
        >
          <div
            className={`w-7 h-7 flex items-center justify-center shrink-0 ${
              isBrutalist
                ? 'rounded-[8px] bg-[var(--nb-surface)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)]'
                : 'rounded-xl bg-red-500/20 border border-red-500/40 text-red-400'
            }`}
          >
            {tamperWarning.toLowerCase().includes('boat') || tamperWarning.toLowerCase().includes('burn') ? (
              <Flame size={15} strokeWidth={isBrutalist ? 2.4 : 2} />
            ) : (
              <AlertTriangle size={15} strokeWidth={isBrutalist ? 2.4 : 2} />
            )}
          </div>
          <span className="font-medium leading-relaxed flex-1">{tamperWarning}</span>
        </div>
      )}

      {/* FEATURE 1: OFFLINE FOCUS AUDIO SOUNDSCAPE DRAWER */}
      {showAudioDrawer && (
        <div className="relative z-20 w-full max-w-md mx-auto mb-2 p-3.5 rounded-2xl liquid-glass border border-white/10 shadow-2xl animate-fadeIn">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles size={13} className="theme-text-accent" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white">
                Offline Focus Soundscapes
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAudioDrawer(false)}
              className="text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded-md liquid-pill-inactive cursor-pointer"
            >
              Done
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-3">
            {FOCUS_SOUND_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => handleSelectSound(track.id)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left liquid-spring cursor-pointer transition-all ${
                  activeSound === track.id
                    ? 'liquid-pill-active font-semibold'
                    : 'liquid-pill-inactive text-zinc-300 hover:text-white'
                }`}
              >
                <span className="text-sm">{track.emoji}</span>
                <div className="min-w-0">
                  <div className="text-[11px] font-sans truncate">{track.name}</div>
                  <div className="text-[10px] text-zinc-400 truncate">
                    {track.id === 'gamma40' ? '40Hz Beats' : track.id === 'none' ? 'Mute' : 'Noise'}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {activeSound !== 'none' && (
            <div className="flex items-center gap-3 pt-1 border-t border-white/5">
              <Volume2 size={13} className="text-zinc-400 shrink-0" />
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={soundVolume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                style={{ accentColor: activeAccent }}
              />
              <span className="text-[10px] font-mono text-zinc-400 tabular-nums shrink-0">
                {Math.round(soundVolume * 100)}%
              </span>
            </div>
          )}
        </div>
      )}

      {/* MAIN BODY AREA */}
      <div className="relative z-10 flex-1 w-full max-w-md mx-auto flex flex-col justify-center py-2 space-y-3">
        {/* HERO CHRONOMETER CARD */}
        <div
          data-void-inverted-timer="true"
          className={`relative w-full p-5 sm:p-6 text-center overflow-hidden transition-colors duration-200 ${
            isBrutalist
              ? 'rounded-[14px] bg-[var(--nb-surface)] border-[2.5px] border-[var(--nb-border-color)] text-[var(--nb-ink)] shadow-[5px_5px_0_0_var(--nb-shadow-color)]'
              : isMaterial
              ? 'rounded-[24px] bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)]'
              : isLightMode
              ? 'rounded-[24px] bg-amber-50/70 border border-stone-300 shadow-stone-300/30'
              : 'rounded-[24px] liquid-glass border border-white/10 shadow-2xl'
          }`}
          style={
            !isMaterial && !isBrutalist && themeRuntime.family === 'matte'
              ? { backgroundColor: themeRuntime.cssVars['--zero-surface-1'] || '#1c1c22' }
              : undefined
          }
        >
          {/* Top specular highlight rim */}
          {!isMaterial && !isBrutalist && (
            <div
              aria-hidden="true"
              className="absolute top-0 left-6 right-6 h-[1.5px] pointer-events-none z-20"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.70) 50%, transparent 100%)',
                opacity: 'var(--glass-specular-opacity, 0.60)',
              }}
            />
          )}

          {/* Mission Tag & Pomodoro Indicator */}
          <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
            <span
              data-void-work-hashtag="true"
              className={
                isBrutalist
                  ? 'bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] px-2.5 py-1 rounded-[7px] text-xs font-extrabold tracking-wide flex items-center gap-1.5'
                  : isMaterial
                  ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] px-3 py-1 rounded-full text-xs font-bold tracking-wide flex items-center gap-1.5'
                  : 'text-xs font-bold uppercase tracking-wider truncate flex items-center gap-1.5'
              }
              style={isMaterial || isBrutalist ? undefined : { color: activeAccent }}
            >
              <Sparkles size={12} style={{ color: isBrutalist ? 'var(--nb-pop-ink)' : isMaterial ? 'var(--md-sys-color-on-primary-container)' : activeAccent }} />
              {workBagActive ? `MISSION ${workTagDisplay}` : `LOCKED IN ${workTagDisplay}`}
            </span>

            {/* Pomodoro Mode Trigger / Break Indicator */}
            <div className="flex items-center gap-1.5">
              {pomodoroIsBreak ? (
                <button
                  type="button"
                  onClick={() => setShowPomodoroBreakModal(true)}
                  className="flex items-center gap-1 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border bg-amber-500/25 text-amber-200 border-amber-400/50 animate-pulse cursor-pointer shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                >
                  <Coffee size={10} />
                  <span>Break: {formatCountdown(hourlyBreakBankSecondsLeft)}</span>
                </button>
              ) : (
                <>
                  {pomodoroMode !== 'off' && hourlyBreakBankSecondsLeft > 0 && (
                    <button
                      type="button"
                      onClick={() => handleStartPomodoroBreak()}
                      className={`flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 border transition-all cursor-pointer active:scale-95 ${
                        isBrutalist
                          ? 'rounded-[8px] bg-[#FDE047] text-[#111111] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] font-extrabold hover:brightness-95'
                          : isMaterial
                          ? 'rounded-full bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] border-[var(--md-sys-color-outline-variant)]'
                          : isLightMode
                          ? 'rounded-full bg-amber-500/20 text-amber-950 border-amber-600/40 hover:bg-amber-500/30'
                          : 'rounded-full bg-amber-500/20 text-amber-200 border-amber-400/40 hover:bg-amber-500/30'
                      }`}
                      title="Take or resume your 10-minute freedom break bank anytime this hour"
                    >
                      <Coffee size={10} />
                      <span>
                        {hourlyBreakBankSecondsLeft >= 600
                          ? 'Take 10m Break'
                          : `Take Break (${Math.ceil(hourlyBreakBankSecondsLeft / 60)}m left)`}
                      </span>
                    </button>
                  )}
                  {pomodoroMode !== 'off' && hourlyBreakBankSecondsLeft <= 0 && (
                    <span
                      className={`flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 cursor-not-allowed ${
                        isBrutalist
                          ? 'rounded-[8px] border-2 border-[var(--nb-border-color)] bg-[var(--nb-surface)] text-[var(--nb-ink)] opacity-55 font-bold'
                          : 'rounded-full border border-white/5 bg-white/[0.02] text-zinc-500'
                      }`}
                      title="10-minute break bank used for this hour. Refreshes next hour."
                    >
                      <Coffee size={10} className={isBrutalist ? 'text-[var(--nb-ink)]' : 'text-zinc-600'} />
                      <span>0m left this hr</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleTogglePomodoro}
                    className={`flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 border transition-all cursor-pointer ${
                      isBrutalist
                        ? pomodoroMode !== 'off'
                          ? 'rounded-[8px] font-extrabold bg-[var(--nb-pop-soft)] text-[#111111] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                          : 'rounded-[8px] font-bold bg-[var(--nb-surface)] text-[var(--nb-ink)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                        : isMaterial
                        ? pomodoroMode !== 'off'
                          ? 'rounded-full font-medium bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border-[var(--md-sys-color-primary)]'
                          : 'rounded-full font-medium bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border-[var(--md-sys-color-outline-variant)]'
                        : pomodoroMode !== 'off'
                        ? 'rounded-full font-medium border-transparent'
                        : isLightMode
                        ? 'rounded-full font-medium text-stone-600 bg-black/[0.04] border-stone-300'
                        : 'rounded-full font-medium text-zinc-400 bg-white/[0.05] border-white/10 hover:text-white'
                    }`}
                    style={
                      !isBrutalist && !isMaterial && pomodoroMode !== 'off'
                        ? { color: activeAccent, borderColor: `${activeAccent}50`, backgroundColor: `${activeAccent}15` }
                        : undefined
                    }
                  >
                    <Coffee size={10} />
                    <span>
                      {pomodoroMode === 'off'
                        ? 'Continuous'
                        : pomodoroMode === 'flexible_hourly'
                        ? 'Hourly 10m'
                        : pomodoroMode === '25_5'
                        ? 'Pomo 25/5'
                        : 'Pomo 50/10'}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* UNIQUE 5x7 DOT-MATRIX PIXELATED TIME DISPLAY (AMOLED Burn-In Shift Protected) */}
          <div
            className="relative z-10 py-1 my-1 transition-transform duration-1000 ease-in-out"
            style={{
              transform: `translate3d(${voidPixelShift.x}px, ${voidPixelShift.y}px, 0)`,
            }}
          >
            {/* System Clock (5x7 Dot-Matrix Pixel Layout) */}
            <div className="flex flex-col items-center justify-center pt-0.5 pb-2">
              <span className={`text-[10px] font-mono tracking-widest uppercase mb-1 ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)] font-bold' : isLightMode ? 'text-stone-500' : 'text-zinc-400'}`}>
                SYSTEM TIME // SYNCED
              </span>
              <svg
                role="img"
                aria-label={`System Time ${clockPixelLayout.normalizedText}`}
                viewBox={`0 0 ${clockPixelLayout.totalCols} ${clockPixelLayout.totalRows}`}
                className="h-6 sm:h-7 w-auto max-w-full overflow-visible"
                shapeRendering="crispEdges"
              >
                <defs>
                  <linearGradient id={clockGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={
                        isBrutalist
                          ? isBrutalistNight
                            ? '#F7F4EA'
                            : '#111111'
                          : isMaterial
                          ? isMaterialDark
                            ? '#F3EDE8'
                            : '#353B5B'
                          : isLightMode
                          ? (themeRuntime.cssVars['--zero-ink-primary'] || '#353B5B')
                          : '#FFFFFF'
                      }
                    />
                    <stop
                      offset="100%"
                      stopColor={
                        isBrutalist
                          ? isBrutalistNight
                            ? '#E4E1D6'
                            : '#27272A'
                          : isMaterial
                          ? isMaterialDark
                            ? 'rgba(243, 237, 232, 0.72)'
                            : 'rgba(53, 59, 91, 0.72)'
                          : isLightMode
                          ? (themeRuntime.cssVars['--zero-ink-secondary'] || '#353B5B')
                          : 'rgba(255,255,255,0.72)'
                      }
                    />
                  </linearGradient>
                </defs>
                {clockPixelLayout.rects.map((rect, idx) => (
                  <rect
                    key={idx}
                    x={rect.x}
                    y={rect.y}
                    width={rect.w}
                    height={rect.h}
                    fill={`url(#${clockGradId})`}
                  />
                ))}
              </svg>
            </div>

            {/* Accent Divider */}
            <div
              className={`w-24 mx-auto my-1 ${isBrutalist ? 'h-[2px]' : 'h-[1px]'}`}
              style={{
                backgroundColor: isBrutalist
                  ? 'var(--nb-border-color)'
                  : isMaterial
                  ? 'var(--md-sys-color-outline)'
                  : activeAccent,
              }}
            />

            {/* Countdown Timer (5x7 Dot-Matrix Pixel Layout) */}
            <div className="flex flex-col items-center justify-center pt-2 pb-1">
              <span
                className={`text-[10px] font-mono tracking-widest uppercase mb-1.5 flex items-center gap-1.5 ${
                  isBrutalist
                    ? 'text-[var(--nb-ink-secondary)] font-extrabold'
                    : isMaterial
                    ? 'text-[var(--md-sys-color-on-surface-variant)] font-bold'
                    : ''
                }`}
                style={isMaterial || isBrutalist ? undefined : { color: activeAccent }}
              >
                <Lock size={10} style={{ color: isBrutalist ? 'var(--nb-pop-secondary)' : isMaterial ? 'var(--md-sys-color-primary)' : activeAccent }} />
                <span>COUNTDOWN TIMER // SEALED</span>
              </span>
              {voidClockStyle === 'glass' && (
                <GlassAlarmClock
                  remainingSeconds={activeLock.remainingSeconds}
                  activeAccent={activeAccent}
                  isLightMode={isLightMode}
                  isBrutalist={isBrutalist}
                  isBrutalistNight={isBrutalistNight}
                  isMaterial={isMaterial}
                  isMaterialDark={isMaterialDark}
                />
              )}

              {voidClockStyle === 'pixel' && (
                <PixelMatrixTimerSvg
                  layout={timerPixelLayout}
                  gradId={timerGradId}
                  ariaLabel={`Remaining lock time ${timerPixelLayout.normalizedText}`}
                  className="h-12 sm:h-14 w-auto max-w-full overflow-visible"
                  topStopColor={
                    isBrutalist
                      ? isBrutalistNight
                        ? '#F7F4EA'
                        : '#111111'
                      : isMaterial
                      ? isMaterialDark
                        ? '#F3EDE8'
                        : '#353B5B'
                      : isLightMode
                      ? (themeRuntime.cssVars['--zero-ink-primary'] || '#353B5B')
                      : '#FFFFFF'
                  }
                  bottomStopColor={
                    isBrutalist
                      ? isBrutalistNight
                        ? '#F7F4EA'
                        : '#111111'
                      : isMaterial
                      ? '#E69F86'
                      : activeAccent
                  }
                  dropShadowColor={isMaterial || isBrutalist ? undefined : `${activeAccent}88`}
                />
              )}

              {voidClockStyle === 'stacked' && (() => {
                const safeSec = Math.max(0, Math.floor(activeLock.remainingSeconds));
                const hours = Math.floor(safeSec / 3600).toString().padStart(2, '0');
                const mins = Math.floor((safeSec % 3600) / 60).toString().padStart(2, '0');
                const secs = (safeSec % 60).toString().padStart(2, '0');

                const isDarkStacked = !isLightMode && !(isBrutalist && !isBrutalistNight);

                const bands = [
                  {
                    value: hours,
                    unit: 'H',
                    clipped: true,
                    bg: isBrutalist
                      ? isBrutalistNight
                        ? '#1C1C1E'
                        : '#E5E2D7'
                      : isMaterial
                      ? 'var(--md-sys-color-surface-container-low)'
                      : isDarkStacked
                      ? 'rgba(255, 255, 255, 0.05)'
                      : 'rgba(255, 255, 255, 0.45)',
                    digitColor: isBrutalist
                      ? isBrutalistNight
                        ? 'rgba(247, 244, 234, 0.55)'
                        : 'rgba(17, 17, 17, 0.55)'
                      : isMaterial
                      ? 'var(--md-sys-color-on-surface-variant)'
                      : isDarkStacked
                      ? 'rgba(255, 255, 255, 0.48)'
                      : 'rgba(20, 20, 20, 0.48)',
                    unitColor: isBrutalist
                      ? isBrutalistNight
                        ? 'rgba(247, 244, 234, 0.55)'
                        : 'rgba(17, 17, 17, 0.55)'
                      : isMaterial
                      ? 'var(--md-sys-color-on-surface-variant)'
                      : isDarkStacked
                      ? 'rgba(255, 255, 255, 0.42)'
                      : 'rgba(20, 20, 20, 0.42)',
                    zIndex: 10,
                  },
                  {
                    value: mins,
                    unit: 'Min',
                    clipped: true,
                    bg: isBrutalist
                      ? isBrutalistNight
                        ? '#252529'
                        : '#FFFFFF'
                      : isMaterial
                      ? 'var(--md-sys-color-surface-container)'
                      : isDarkStacked
                      ? 'rgba(255, 255, 255, 0.10)'
                      : 'rgba(255, 255, 255, 0.65)',
                    digitColor: isBrutalist
                      ? isBrutalistNight
                        ? 'rgba(247, 244, 234, 0.85)'
                        : '#111111'
                      : isMaterial
                      ? 'var(--md-sys-color-on-surface)'
                      : isDarkStacked
                      ? 'rgba(255, 255, 255, 0.82)'
                      : 'rgba(20, 20, 20, 0.80)',
                    unitColor: isBrutalist
                      ? isBrutalistNight
                        ? 'rgba(247, 244, 234, 0.72)'
                        : 'rgba(17, 17, 17, 0.72)'
                      : isMaterial
                      ? 'var(--md-sys-color-on-surface-variant)'
                      : isDarkStacked
                      ? 'rgba(255, 255, 255, 0.68)'
                      : 'rgba(20, 20, 20, 0.65)',
                    zIndex: 20,
                  },
                  {
                    value: secs,
                    unit: 'Sec',
                    clipped: false,
                    bg: isBrutalist
                      ? 'var(--nb-pop-secondary)'
                      : isMaterial
                      ? 'var(--md-sys-color-primary-container)'
                      : isDarkStacked
                      ? `linear-gradient(135deg, ${activeAccent}33, ${activeAccent}18)`
                      : `linear-gradient(135deg, ${activeAccent}2B, rgba(255, 255, 255, 0.78))`,
                    digitColor: isBrutalist
                      ? '#111111'
                      : isMaterial
                      ? 'var(--md-sys-color-on-primary-container)'
                      : isDarkStacked
                      ? '#FFFFFF'
                      : '#141414',
                    unitColor: isBrutalist
                      ? '#111111'
                      : isMaterial
                      ? 'var(--md-sys-color-on-primary-container)'
                      : activeAccent,
                    zIndex: 30,
                  },
                ];

                return (
                  <div
                    role="img"
                    aria-label={`Remaining lock time ${timerText}`}
                    className={`w-full max-w-[250px] sm:max-w-[272px] my-1.5 overflow-hidden select-none flex flex-col ${
                      isBrutalist
                        ? 'rounded-[6px] border-2 border-[var(--nb-border-color)] shadow-[4px_4px_0px_0px_var(--nb-border-color)]'
                        : isMaterial
                        ? `rounded-[24px] border border-[var(--md-sys-color-outline-variant)] ${
                            isMaterialDark
                              ? 'shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
                              : 'shadow-[0_8px_24px_rgba(0,0,0,0.10)]'
                          }`
                        : `rounded-2xl backdrop-blur-xl backdrop-saturate-150 border ${
                            isDarkStacked
                              ? 'shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
                              : 'shadow-[0_8px_24px_rgba(0,0,0,0.08)]'
                          }`
                    }`}
                    style={
                      !isBrutalist && !isMaterial
                        ? { borderColor: `${activeAccent}40` }
                        : undefined
                    }
                  >
                    {bands.map((band, idx) => (
                      <div
                        key={band.unit}
                        className={`relative w-full overflow-hidden flex justify-center ${
                          band.clipped
                            ? 'h-[52px] sm:h-[58px] items-end'
                            : 'h-[62px] sm:h-[68px] items-center'
                        } ${
                          isBrutalist && idx > 0
                            ? 'border-t-2 border-[var(--nb-border-color)]'
                            : ''
                        }`}
                        style={{
                          background: band.bg,
                          zIndex: band.zIndex,
                          boxShadow:
                            !isBrutalist && idx > 0
                              ? isMaterial
                                ? isMaterialDark
                                  ? '0 -4px 12px rgba(0, 0, 0, 0.25)'
                                  : '0 -4px 12px rgba(0, 0, 0, 0.05)'
                                : isDarkStacked
                                ? '0 -4px 14px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.16)'
                                : '0 -4px 14px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.65)'
                              : undefined,
                        }}
                      >
                        <div
                          className={`w-[152px] sm:w-[168px] flex items-start justify-between ${
                            band.clipped ? 'translate-y-[8px] sm:translate-y-[9px]' : ''
                          }`}
                        >
                          <span
                            className="font-sans font-semibold tabular-nums tracking-[-0.04em] text-[52px] sm:text-[58px] leading-[0.84]"
                            style={{ color: band.digitColor }}
                          >
                            {band.value}
                          </span>
                          <span
                            className="font-sans font-medium text-[11px] sm:text-[12px] tracking-wide pt-1"
                            style={{ color: band.unitColor }}
                          >
                            {band.unit}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {voidClockStyle === 'flip' && (() => {
                const safeSec = Math.max(0, Math.floor(activeLock.remainingSeconds));
                const hours = Math.floor(safeSec / 3600).toString().padStart(2, '0');
                const mins = Math.floor((safeSec % 3600) / 60).toString().padStart(2, '0');
                const secs = (safeSec % 60).toString().padStart(2, '0');

                const isDarkFlip = !isLightMode && !(isBrutalist && !isBrutalistNight);

                const topBg = isBrutalist
                  ? isBrutalistNight
                    ? '#27272B'
                    : '#FFFFFF'
                  : isMaterial
                  ? isMaterialDark
                    ? '#2E2A28'
                    : '#FFFFFF'
                  : isDarkFlip
                  ? '#1E242D'
                  : '#FFFFFF';

                const bottomBg = isBrutalist
                  ? isBrutalistNight
                    ? '#1C1C20'
                    : '#EAE6DA'
                  : isMaterial
                  ? isMaterialDark
                    ? '#23201E'
                    : '#EFEAE4'
                  : isDarkFlip
                  ? '#151920'
                  : '#F0EEE9';

                const digitColor = isBrutalist
                  ? isBrutalistNight
                    ? '#F7F4EA'
                    : '#111111'
                  : isMaterial
                  ? isMaterialDark
                    ? '#F3EDE8'
                    : '#353B5B'
                  : isDarkFlip
                  ? '#FFFFFF'
                  : '#1C1917';

                const seamColor = isDarkFlip ? 'rgba(0, 0, 0, 0.55)' : 'rgba(0, 0, 0, 0.14)';
                const hingeColor = isDarkFlip ? 'rgba(255, 255, 255, 0.24)' : 'rgba(0, 0, 0, 0.28)';
                const borderClass = isBrutalist
                  ? 'border-2 border-[var(--nb-border-color)]'
                  : isDarkFlip
                  ? 'border border-white/10'
                  : 'border border-black/10';
                const roundedClass = isBrutalist ? 'rounded-[6px]' : 'rounded-[8px]';
                const labelClass = `text-[10px] sm:text-[10px] font-mono uppercase tracking-[0.16em] mt-1.5 ${
                  isBrutalist
                    ? 'text-[var(--nb-ink-muted)] font-bold'
                    : isMaterial
                    ? 'text-[var(--md-sys-color-on-surface-variant)]'
                    : isDarkFlip
                    ? 'text-zinc-400'
                    : 'text-stone-500'
                }`;

                const groups = [
                  { digits: hours, label: 'HOURS' },
                  { digits: mins, label: 'MINUTES' },
                  { digits: secs, label: 'SECONDS' },
                ];

                return (
                  <div
                    role="img"
                    aria-label={`Remaining lock time ${timerText}`}
                    className="flex items-center justify-center gap-3 sm:gap-4 py-2 select-none"
                  >
                    {groups.map((group) => (
                      <div key={group.label} className="flex flex-col items-center">
                        <div className="flex items-center gap-1">
                          <FlipDigitTile
                            digit={group.digits[0]}
                            topBg={topBg}
                            bottomBg={bottomBg}
                            digitColor={digitColor}
                            seamColor={seamColor}
                            hingeColor={hingeColor}
                            borderClass={borderClass}
                            roundedClass={roundedClass}
                          />
                          <FlipDigitTile
                            digit={group.digits[1]}
                            topBg={topBg}
                            bottomBg={bottomBg}
                            digitColor={digitColor}
                            seamColor={seamColor}
                            hingeColor={hingeColor}
                            borderClass={borderClass}
                            roundedClass={roundedClass}
                          />
                        </div>
                        <span className={labelClass}>{group.label}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}
              <div className={`flex items-center gap-1.5 text-[10px] uppercase font-semibold tracking-widest mt-2 ${isBrutalist ? 'text-[var(--nb-ink-muted)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : isLightMode ? 'text-stone-500' : 'text-zinc-400'}`}>
                <span>Target Finish {targetEndTimeFormatted}</span>
              </div>

              {/* Session Extension Controls: +15m, +30m, +1h */}
              <ExtendSessionConfirmModal
                pendingExtension={pendingExtension}
                onConfirm={(sec) => {
                  haptics.tick(850);
                  onExtendLock?.(sec);
                  setPendingExtension(null);
                }}
                onCancel={() => setPendingExtension(null)}
                accentColor={activeAccent}
              />
              <div className="flex items-center justify-center gap-2 mt-2.5">
                {[
                  { label: '+15m', sec: 15 * 60 },
                  { label: '+30m', sec: 30 * 60 },
                  { label: '+1h', sec: 60 * 60 },
                ].map(({ label, sec }) => {
                  const wouldExceedBurnBoats =
                    activeLock.burnTheBoats && activeLock.durationSeconds + sec > 14400;
                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={wouldExceedBurnBoats}
                      onClick={() => {
                        if (wouldExceedBurnBoats) {
                          haptics.reject();
                          setTamperWarning('Monk Mode sessions cannot exceed 4 hours.');
                          setTimeout(() => setTamperWarning(null), 3000);
                          return;
                        }
                        haptics.tick(600);
                        setPendingExtension({ label, sec });
                      }}
                      title={
                        wouldExceedBurnBoats
                          ? 'Monk Mode limit is 4 hours'
                          : `Add ${label.replace('+', '')} to current session`
                      }
                      className={`px-3 py-1 text-xs font-mono font-semibold transition-all cursor-pointer ${
                        isBrutalist ? 'rounded-[7px]' : 'rounded-full'
                      } ${
                        wouldExceedBurnBoats
                          ? 'opacity-35 cursor-not-allowed bg-white/5 text-zinc-600 border border-white/5'
                          : isBrutalist
                          ? 'bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] hover:bg-[var(--nb-pop)] hover:text-[var(--nb-pop-ink)] font-extrabold active:translate-x-[1px] active:translate-y-[1px]'
                          : isMaterial
                          ? 'bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] active:scale-95'
                          : isLightMode
                          ? 'bg-amber-100/70 border border-amber-300 text-amber-900 hover:bg-amber-100 shadow-xs active:scale-95'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-white border transition-colors active:scale-95 shadow-sm'
                      }`}
                      style={
                        !isMaterial && !isBrutalist && !isLightMode && !wouldExceedBurnBoats
                          ? { borderColor: `${activeAccent}40`, color: '#FFFFFF' }
                          : undefined
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Smooth Progress Track */}
          <div className={`relative z-10 mt-3.5 pt-2 ${isBrutalist ? 'border-t-2 border-[var(--nb-border-color)]' : isMaterial ? 'border-t border-[var(--md-sys-color-outline-variant)]' : 'border-t border-white/[0.08]'}`}>
            <div className={`flex items-center justify-between text-[11px] font-sans font-medium mb-1.5 tabular-nums ${isBrutalist ? 'text-[var(--nb-ink-secondary)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : isLightMode ? 'text-stone-600' : 'text-zinc-400'}`}>
              <span>{Math.floor(activeLock.elapsedSeconds / 60)}m completed</span>
              <span className="inline-flex items-center gap-1.5">
                <JitterProgressRing
                  value={progressPct}
                  max={100}
                  size={18}
                  strokeWidth={2.5}
                  color={isBrutalist ? 'var(--nb-ink, #111111)' : isMaterial ? 'var(--md-sys-color-primary)' : activeAccent}
                  trackColor={isBrutalist ? 'rgba(17,17,17,0.18)' : isMaterial ? 'var(--md-sys-color-surface-container-highest)' : isLightMode ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.16)'}
                  label="Focus session progress"
                />
                <span className={`font-semibold ${isBrutalist ? 'text-[var(--nb-ink)] font-extrabold' : isMaterial ? 'text-[var(--md-sys-color-on-surface)]' : isLightMode ? 'text-stone-900' : 'text-zinc-200'}`}>{progressPct}%</span>
              </span>
              <span>{Math.ceil(activeLock.remainingSeconds / 60)}m left</span>
            </div>
            <div className={`w-full overflow-hidden ${isBrutalist ? 'h-2.5 rounded-[5px] bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)]' : `h-1.5 rounded-full p-0.5 ${isMaterial ? 'bg-[var(--md-sys-color-surface-container-highest)]' : isLightMode ? 'bg-stone-300/60' : 'bg-white/[0.08]'}`}`}>
              <div
                className={`h-full w-full transition-transform duration-1000 ease-out ${isBrutalist ? '' : 'rounded-full'}`}
                style={
                  isBrutalist
                    ? {
                        transform: `scaleX(${progressPct / 100})`,
                        transformOrigin: 'left',
                        background: 'var(--nb-pop, #FFE500)',
                        borderRight: progressPct > 0 && progressPct < 100 ? '2px solid var(--nb-border-color)' : undefined,
                      }
                    : isMaterial
                    ? {
                        transform: `scaleX(${progressPct / 100})`,
                        transformOrigin: 'left',
                        background: 'var(--md-sys-color-primary)',
                      }
                    : {
                        transform: `scaleX(${progressPct / 100})`,
                        transformOrigin: 'left',
                        background: activeAccent,
                        boxShadow: 'none',
                      }
                }
              />
            </div>
          </div>
        </div>

        {/* STOIC / MINDFUL FOCUS QUOTE UNDERNEATH THE CHRONOMETER */}
        <div
          onClick={handleNextQuote}
          title="Tap to cycle focus wisdom"
          className={`relative w-full px-4 py-3 flex items-start gap-3 cursor-pointer liquid-spring hover:brightness-105 active:scale-[0.99] transition-all ${
            isBrutalist
              ? 'rounded-[12px] bg-[var(--nb-surface)] border-2 border-[var(--nb-border-color)] shadow-[4px_4px_0_0_var(--nb-shadow-color)] text-[var(--nb-ink)]'
              : `rounded-2xl border ${
                  isMaterial
                    ? 'bg-[var(--md-sys-color-surface-container-low)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)]'
                    : isLightMode
                    ? 'bg-amber-50/70 border-stone-300 text-stone-900'
                    : 'liquid-glass border-white/10 text-white shadow-lg'
                }`
          }`}
          style={
            !isMaterial && !isBrutalist && themeRuntime.family === 'matte'
              ? { backgroundColor: themeRuntime.cssVars['--zero-surface-1'] || '#1c1c22' }
              : undefined
          }
        >
          <div
            className={`w-7 h-7 flex items-center justify-center shrink-0 mt-0.5 ${
              isBrutalist ? 'rounded-[7px] border-2 border-[var(--nb-border-color)]' : 'rounded-xl'
            }`}
            style={
              isBrutalist
                ? { backgroundColor: 'var(--nb-pop)', color: 'var(--nb-pop-ink)' }
                : isMaterial
                ? { backgroundColor: 'var(--md-sys-color-surface-container)', color: 'var(--md-sys-color-primary)' }
                : {
                    backgroundColor: isLightMode ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)',
                    color: activeAccent,
                  }
            }
          >
            <Quote size={13} style={{ color: isBrutalist ? 'var(--nb-pop-ink)' : isMaterial ? 'var(--md-sys-color-primary)' : activeAccent }} />
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-[13px] font-medium leading-relaxed line-clamp-3 ${isBrutalist ? 'text-[var(--nb-ink)] font-semibold' : isMaterial ? 'text-[var(--md-sys-color-on-surface)]' : isLightMode ? 'text-stone-800' : 'text-zinc-100'}`}>
              &ldquo;{currentQuote.quote}&rdquo;
            </p>
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <span
                className={`text-[10px] font-mono font-semibold uppercase tracking-wider ${isBrutalist ? 'text-[var(--nb-pop-secondary)] font-extrabold' : isMaterial ? 'text-[var(--md-sys-color-primary)]' : ''}`}
                style={isMaterial || isBrutalist ? undefined : { color: activeAccent }}
              >
                — {currentQuote.author}
              </span>
              <span className={`text-[10px] font-mono uppercase tracking-widest ${isBrutalist ? 'text-[var(--nb-ink-muted)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : isLightMode ? 'text-stone-500' : 'text-zinc-500'}`}>
                Tap for next
              </span>
            </div>
          </div>
        </div>

        {/* Status Anti-Tamper, Phone Silence Shield & OLED Protection Indicator */}
        <div className={`flex items-center justify-between px-1 text-[11px] font-sans ${isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-zinc-400'}`}>
          <div className="flex items-center gap-1.5 min-w-0">
            <CheckCircle2 size={12} style={{ color: isMaterial ? 'var(--md-sys-color-primary)' : activeAccent }} className="shrink-0" />
            <span className="truncate">Calls Live • OLED Protected</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeLock.burnTheBoats ? (
              <span className={`font-semibold flex items-center gap-1 text-[10px] uppercase ${isMaterial ? 'text-[var(--md-sys-color-tertiary)]' : 'text-amber-400'}`}>
                <Flame size={11} />
                <span>Monk Mode</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  haptics.thud();
                  if (typeof window !== 'undefined' && window.ZeroNative?.hasNotificationPolicyAccess) {
                    if (!window.ZeroNative.hasNotificationPolicyAccess()) {
                      window.ZeroNative.requestNotificationPolicyAccess?.();
                      return;
                    }
                    const next = !isDndEnabled;
                    const success = window.ZeroNative.setDoNotDisturb?.(next);
                    if (success !== false) {
                      setIsDndEnabled(next);
                    }
                  } else {
                    setIsDndEnabled(!isDndEnabled);
                  }
                }}
                title={
                  isDndEnabled
                    ? 'Strict DND Active (Notification shade & rings silenced)'
                    : 'Turn on Optional Strict DND via Android OS'
                }
                className={`flex items-center gap-1 text-[10px] px-2 py-0.5 cursor-pointer transition-colors ${
                  isBrutalist
                    ? isDndEnabled
                      ? 'rounded-[8px] border-2 bg-[var(--nb-danger)] text-[#111111] border-[var(--nb-border-color)] font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                      : 'rounded-[8px] border-2 bg-[var(--nb-surface)] text-[var(--nb-ink)] border-[var(--nb-border-color)] font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)] hover:bg-[var(--nb-pop-soft)]'
                    : isDndEnabled
                    ? 'rounded-full border bg-red-500/20 text-red-400 border-red-500/40 font-semibold'
                    : isMaterial
                    ? 'rounded-full border bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border-[var(--md-sys-color-outline-variant)]'
                    : 'rounded-full border bg-white/[0.04] text-zinc-500 border-white/5 hover:text-zinc-300'
                }`}
              >
                {isDndEnabled ? (
                  <BellOff size={10} strokeWidth={isBrutalist ? 2.4 : 2} />
                ) : (
                  <Bell size={10} strokeWidth={isBrutalist ? 2.4 : 2} />
                )}
                <span>{isDndEnabled ? 'DND On' : 'DND Off'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FLOATING BOTTOM ALLOWED APPS DOCK (NOT A LIST, ICONS AT BOTTOM) */}
      <div
        className={
          isMaterial
            ? 'relative z-10 w-full max-w-md mx-auto mb-2 p-4 bg-[var(--md-sys-color-surface-container-low)] rounded-[24px] border border-[var(--md-sys-color-outline-variant)] flex flex-col gap-3 shrink-0'
            : 'relative z-10 w-full max-w-md mx-auto mb-2 shrink-0'
        }
      >
        <div className={`text-[10px] font-sans font-semibold tracking-wider uppercase px-1 mb-1.5 flex items-center justify-between ${isMaterial ? 'text-[var(--md-sys-color-on-surface)]' : 'text-zinc-400'}`}>
          <span className="flex items-center gap-1.5">
            <Lock size={10} className={isMaterial ? 'text-[var(--md-sys-color-primary)]' : 'theme-text-accent'} />
            <span className={isMaterial ? 'font-bold text-[var(--md-sys-color-on-surface)]' : ''}>Bag: {activeBag.name}</span>
          </span>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {suiteShortcuts.catalog && (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(600);
                  setStudyHubTab('catalog');
                }}
                title="Open ZeroTube Distraction-Free Study Player"
                aria-label="Open ZeroTube Distraction-Free Study Player"
                className="p-0.5 rounded-xl hover:scale-105 active:scale-95 cursor-pointer transition-transform shrink-0"
              >
                <ZeroSuiteAppBadge appId="catalog" size="md" />
              </button>
            )}
            {suiteShortcuts.docs && (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(620);
                  setStudyHubTab('docs');
                }}
                title="Open ZeroDocs Built-In Study PDF Reader"
                aria-label="Open ZeroDocs Built-In Study PDF Reader"
                className="p-0.5 rounded-xl hover:scale-105 active:scale-95 cursor-pointer transition-transform shrink-0"
              >
                <ZeroSuiteAppBadge appId="docs" size="md" />
              </button>
            )}
            {suiteShortcuts.notes && (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(580);
                  setStudyHubTab('notes');
                }}
                title="Open ZeroPad Study Scratchpad"
                aria-label="Open ZeroPad Study Scratchpad"
                className="p-0.5 rounded-xl hover:scale-105 active:scale-95 cursor-pointer transition-transform shrink-0"
              >
                <ZeroSuiteAppBadge appId="notes" size="md" />
              </button>
            )}
            <span className={isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)] font-medium' : 'text-cyan-300'}>
              {pomodoroIsBreak
                ? 'Mindful Break'
                : visibleBagApps.length === 0
                ? 'Monk Mode'
                : `${visibleBagApps.length} Apps Allowed`}
            </span>
          </div>
        </div>

        <div
          className={`w-full p-2 flex items-center justify-center gap-3 overflow-x-auto no-scrollbar ${
            isBrutalist
              ? 'rounded-[12px] bg-[var(--nb-surface)] border-2 border-[var(--nb-border-color)] shadow-[4px_4px_0_0_var(--nb-shadow-color)]'
              : isMaterial
              ? 'rounded-[20px] border bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)]'
              : isLightMode
              ? 'rounded-[20px] border bg-amber-50/80 border-stone-300'
              : 'rounded-[20px] border liquid-glass border-white/10 shadow-2xl'
          }`}
          style={
            !isMaterial && !isBrutalist && themeRuntime.family === 'matte'
              ? { backgroundColor: themeRuntime.cssVars['--zero-surface-1'] || '#1c1c22' }
              : undefined
          }
        >
          <div className="flex items-center justify-start sm:justify-center gap-2.5 sm:gap-3 w-full overflow-x-auto no-scrollbar py-0.5 px-1">
            {/* Compulsory Phone Dialer */}
            <button
              type="button"
              onClick={handleOpenDialer}
              title="Open Phone Dialer"
              className="flex flex-col items-center gap-1 p-1 rounded-xl liquid-spring hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            >
              <div
                data-force-white={isBrutalist ? 'true' : undefined}
                className={`w-12 h-12 flex items-center justify-center bg-emerald-600 text-white ${
                  isBrutalist
                    ? 'rounded-[10px] border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                    : 'rounded-2xl shadow-md border border-emerald-400/40'
                }`}
              >
                <Phone size={20} strokeWidth={isBrutalist ? 2.5 : 2.2} />
              </div>
              <span className={`text-[10px] font-sans font-medium max-w-[54px] truncate text-center ${isBrutalist ? 'text-[var(--nb-ink)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-zinc-300'}`}>
                Phone
              </span>
            </button>

            {/* Compulsory Verified Study / Online Class Apps (Toggleable — no Bag required) */}
            {studyAppsConfig.enabled &&
              studyAppsConfig.apps
                .filter((sa) => !visibleBagApps.some((b) => b.packageName === sa.packageName))
                .map((studyApp) => {
                  const brand = resolveAppBrandVisual({
                    packageName: studyApp.packageName,
                    appName: studyApp.appName,
                    category: 'custom',
                  });
                  return (
                    <button
                      key={`study_${studyApp.packageName}`}
                      type="button"
                      onClick={() => {
                        haptics.tick(700);
                        try {
                          if (window.ZeroNative?.launchStudyApp?.(studyApp.packageName)) return;
                          window.ZeroNative?.launchBagApp?.(studyApp.packageName);
                        } catch {
                          // Web preview
                        }
                      }}
                      title={`${studyApp.appName} (${studyApp.categoryLabel})`}
                      className="flex flex-col items-center gap-1 p-1 rounded-xl liquid-spring hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                    >
                      <div
                        className={`w-12 h-12 flex items-center justify-center text-base font-bold select-none relative ${
                          isBrutalist
                            ? 'rounded-[10px] shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                            : 'rounded-2xl shadow-md'
                        }`}
                        style={{
                          backgroundColor: brand.bgColor,
                          color: brand.textColor,
                          border: isBrutalist
                            ? '2px solid var(--nb-border-color)'
                            : isMaterial
                            ? '1.5px solid var(--md-sys-color-primary)'
                            : '1.5px solid var(--accent-primary, #00f0ff)',
                        }}
                      >
                        {brand.initial}
                        <span
                          className={`absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center ${
                            isBrutalist
                              ? 'rounded-[4px] border-[1.5px] border-[var(--nb-border-color)]'
                              : 'rounded-full'
                          }`}
                          style={{
                            backgroundColor: isBrutalist
                              ? 'var(--nb-pop)'
                              : isMaterial
                              ? 'var(--md-sys-color-primary)'
                              : 'var(--accent-primary, #00f0ff)',
                            color: isBrutalist
                              ? 'var(--nb-pop-ink)'
                              : isMaterial
                              ? 'var(--md-sys-color-on-primary)'
                              : '#021a1f',
                          }}
                        >
                          <GraduationCap size={10} strokeWidth={isBrutalist ? 2.5 : 2} />
                        </span>
                      </div>
                      <span className={`text-[10px] font-sans font-medium max-w-[54px] truncate text-center ${isBrutalist ? 'text-[var(--nb-ink)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface)] font-semibold' : 'text-cyan-200'}`}>
                        {studyApp.appName}
                      </span>
                    </button>
                  );
                })}

            {/* Allowed Bag Apps (up to 3 apps) */}
            {visibleBagApps.map((app) => {
              const brand = resolveAppBrandVisual(app);
              return (
                <button
                  key={app.packageName}
                  type="button"
                  onClick={() => handleRequestAppOpen(app.appName, app.packageName, brand)}
                  className="flex flex-col items-center gap-1 p-1 rounded-xl liquid-spring hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >
                  <div
                    className={`w-12 h-12 flex items-center justify-center text-base font-bold select-none transition-transform ${
                      isBrutalist
                        ? 'rounded-[10px] shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                        : 'rounded-2xl shadow-md'
                    }`}
                    style={{
                      backgroundColor: brand.bgColor,
                      color: brand.textColor,
                      border: isBrutalist ? '2px solid var(--nb-border-color)' : `1px solid ${brand.borderColor}`,
                    }}
                  >
                    {brand.initial}
                  </div>
                  <span className={`text-[10px] font-sans font-medium max-w-[54px] truncate text-center ${isBrutalist ? 'text-[var(--nb-ink)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-zinc-300'}`}>
                    {app.appName}
                  </span>
                </button>
              );
            })}

            {/* SMS Messaging if enabled */}
            {activeBag.allowSms && (
              <button
                type="button"
                onClick={() =>
                  handleRequestAppOpen('SMS Messaging', 'sms:', {
                    bgColor: '#0284C7',
                    textColor: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.2)',
                    initial: 'S',
                  })
                }
                className="flex flex-col items-center gap-1 p-1 rounded-xl liquid-spring hover:scale-105 active:scale-95 cursor-pointer shrink-0"
              >
                <div
                  data-force-white={isBrutalist ? 'true' : undefined}
                  className={`w-12 h-12 flex items-center justify-center bg-sky-600 text-white ${
                    isBrutalist
                      ? 'rounded-[10px] border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                      : 'rounded-2xl border border-sky-400/30 shadow-md'
                  }`}
                >
                  <MessageSquare size={18} strokeWidth={isBrutalist ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] font-sans font-medium ${isBrutalist ? 'text-[var(--nb-ink)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)]' : 'text-zinc-300'}`}>SMS</span>
              </button>
            )}

            {/* Compulsory Payment / UPI Launcher */}
            <button
              type="button"
              onClick={() => {
                haptics.tick(700);
                setShowPaymentModal(true);
              }}
              title="Open Payment / UPI Apps"
              className="flex flex-col items-center gap-1 p-1 rounded-xl liquid-spring hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            >
              <div
                data-force-white={isBrutalist ? 'true' : undefined}
                className={`w-12 h-12 flex items-center justify-center text-white ${
                  isBrutalist
                    ? 'rounded-[10px] bg-emerald-600 border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                    : 'rounded-2xl shadow-md bg-gradient-to-br from-emerald-500/90 to-teal-700/90 border border-emerald-300/40'
                }`}
              >
                <CreditCard size={20} strokeWidth={isBrutalist ? 2.5 : 2.2} />
              </div>
              <span className={`text-[10px] font-sans font-medium max-w-[54px] truncate text-center ${isBrutalist ? 'text-[var(--nb-ink)] font-bold' : isMaterial ? 'text-[var(--md-sys-color-on-surface-variant)] font-semibold' : 'text-emerald-300'}`}>
                Pay
              </span>
            </button>
          </div>
        </div>

        {/* In Material Dusk UI, the Emergency Call & Escape Ticket sit cleanly inside the bottom tonal card */}
        {isMaterial && (
          <div
            className={`relative z-10 w-full pt-1 shrink-0 flex items-center gap-3 ${
              effectiveTicketCount > 0 ? 'justify-between' : 'justify-center'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                haptics.thud();
                setShowEmergencyModal(true);
              }}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs font-sans font-semibold transition-all cursor-pointer active:scale-95 bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] ${
                effectiveTicketCount > 0 ? 'flex-1' : 'w-full max-w-xs'
              }`}
            >
              <Phone size={14} className="text-[#D87255]" />
              <span>Emergency Call</span>
            </button>

            {activeLock.burnTheBoats ? (
              <button
                type="button"
                onClick={() => {
                  haptics.thud();
                  setTamperWarning('Monk Mode is active. Escape Card credits are strictly disabled for this session.');
                  setTimeout(() => setTamperWarning(null), 3500);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--md-sys-color-tertiary-container)] border border-[var(--md-sys-color-tertiary)] text-[var(--md-sys-color-on-tertiary-container)] text-xs font-sans font-semibold cursor-pointer active:scale-95"
                title="Monk Mode is active. Escape Card credits are strictly locked."
              >
                <Flame size={13} />
                <span>Monk Mode</span>
              </button>
            ) : effectiveTicketCount > 0 ? (
              <EscapeTicketDockButton
                ticketCount={effectiveTicketCount}
                isAero={isMaterial}
                onOpen={() => setShowEscapeTicketModal(true)}
              />
            ) : null}
          </div>
        )}
      </div>

      {/* BOTTOM ACTION BAR: For non-Material modes */}
      {!isMaterial && (
        <div
          className={`relative z-10 w-full max-w-md mx-auto pt-1 pb-1 shrink-0 flex items-center gap-3 ${
            effectiveTicketCount > 0 || activeLock.burnTheBoats ? 'justify-between' : 'justify-center'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              haptics.thud();
              setShowEmergencyModal(true);
            }}
            className={`flex items-center justify-center gap-2 py-3 px-4 text-xs font-sans font-semibold transition-all cursor-pointer active:scale-95 ${
              isBrutalist
                ? 'rounded-[10px] bg-[var(--nb-surface)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)] font-extrabold shadow-[3px_3px_0_0_var(--nb-shadow-color)] hover:bg-[var(--nb-pop-soft)]'
                : isDusk
                ? 'rounded-2xl bg-[#2C314C] border border-[rgba(243,237,232,0.10)] text-[#F3EDE8] hover:bg-[#333957]'
                : 'rounded-2xl liquid-pill text-zinc-300 hover:text-white'
            } ${
              effectiveTicketCount > 0 || activeLock.burnTheBoats ? 'flex-1' : 'w-full max-w-xs'
            }`}
          >
            <Phone size={14} className={isBrutalist ? 'text-[var(--nb-pop-secondary)]' : 'text-[#D87255]'} />
            <span>Emergency Call</span>
          </button>

          {activeLock.burnTheBoats ? (
            <button
              type="button"
              onClick={() => {
                haptics.thud();
                setTamperWarning('Monk Mode is active. Escape Card credits are strictly disabled for this session.');
                setTimeout(() => setTamperWarning(null), 3500);
              }}
              className={`flex items-center justify-center gap-2 py-3 px-4 text-xs font-sans font-semibold transition-all cursor-pointer active:scale-95 flex-1 ${
                isBrutalist
                  ? 'rounded-[10px] bg-[var(--nb-pop-secondary)] border-2 border-[var(--nb-border-color)] text-[#111111] font-extrabold shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                  : 'rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300'
              }`}
              title="Monk Mode is active. Escape Card credits are strictly disabled."
            >
              <Flame size={14} className={isBrutalist ? 'text-[#111111]' : 'text-amber-400'} />
              <span>Monk Mode • Locked</span>
            </button>
          ) : effectiveTicketCount > 0 ? (
            <EscapeTicketDockButton
              ticketCount={effectiveTicketCount}
              onOpen={() => setShowEscapeTicketModal(true)}
            />
          ) : null}
        </div>
      )}

      {/* MINDFUL MICRO-FRICTION INTERSTITIAL BEFORE OPENING BAG APP */}
      {frictionTarget && (
        <AppFrictionModal
          appName={frictionTarget.appName}
          packageName={frictionTarget.packageName}
          visual={frictionTarget.visual}
          onConfirm={handleExecuteAppOpen}
          onCancel={() => setFrictionTarget(null)}
        />
      )}

      {/* EMERGENCY CALL MODAL */}
      {showEmergencyModal && (
        <div
          role="dialog"
          aria-modal="true"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn ${
            isBrutalist
              ? 'bg-black/65'
              : isMaterial
              ? 'bg-black/50 backdrop-blur-sm'
              : 'bg-black/85 backdrop-blur-sm'
          }`}
        >
          <div
            className={`relative w-full max-w-sm p-5 space-y-4 font-sans select-none ${
              isBrutalist
                ? 'rounded-[14px] bg-[var(--nb-surface)] border-[2.5px] border-[var(--nb-border-color)] shadow-[6px_6px_0_0_var(--nb-shadow-color)] text-[var(--nb-ink)]'
                : isMaterial
                ? 'rounded-[24px] shadow-2xl border bg-[var(--md-sys-color-surface-container-low)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)]'
                : 'rounded-[24px] shadow-2xl border bg-[#2C314C] border-[rgba(243,237,232,0.10)] text-[#F3EDE8]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone
                  size={16}
                  strokeWidth={isBrutalist ? 2.4 : 2}
                  className={isBrutalist ? 'text-[var(--nb-danger)]' : 'text-[#D87255]'}
                />
                <h3
                  className={`text-sm font-bold uppercase tracking-wider ${
                    isBrutalist
                      ? 'text-[var(--nb-ink)]'
                      : isMaterial
                      ? 'text-[var(--md-sys-color-on-surface)]'
                      : 'text-[#F3EDE8]'
                  }`}
                >
                  Emergency Protocol
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className={`w-7 h-7 flex items-center justify-center cursor-pointer transition-colors ${
                  isBrutalist
                    ? 'rounded-[8px] bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)] hover:bg-[var(--nb-pop)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                    : isMaterial
                    ? 'rounded-full bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]'
                    : 'rounded-full bg-[#202438] text-[#F3EDE8] hover:bg-[#282E47]'
                }`}
              >
                <X size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
              </button>
            </div>

            <p
              className={`text-xs leading-relaxed ${
                isBrutalist
                  ? 'text-[var(--nb-ink-secondary)]'
                  : isMaterial
                  ? 'text-[var(--md-sys-color-on-surface-variant)]'
                  : 'text-[rgba(243,237,232,0.75)]'
              }`}
            >
              If you are facing an urgent safety situation, you can immediately initiate a call to
              emergency services or your emergency ICE contacts.
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleEmergencyCall('911')}
                className={`py-2.5 px-3 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  isBrutalist
                    ? 'rounded-[10px] bg-[var(--nb-danger)] hover:opacity-95 text-[#111111] border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)] font-extrabold'
                    : 'rounded-xl bg-[#D87255] hover:bg-[#C85A3F] text-[#F3EDE8]'
                }`}
              >
                Call 911
              </button>
              <button
                type="button"
                onClick={() => handleEmergencyCall('112')}
                className={`py-2.5 px-3 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  isBrutalist
                    ? 'rounded-[10px] bg-[var(--nb-danger)] hover:opacity-95 text-[#111111] border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)] font-extrabold'
                    : 'rounded-xl bg-[#D87255] hover:bg-[#C85A3F] text-[#F3EDE8]'
                }`}
              >
                Call 112 (EU/Global)
              </button>
            </div>

            <div className="pt-1">
              <div
                className={`text-[11px] font-semibold mb-1.5 uppercase tracking-wider ${
                  isBrutalist
                    ? 'text-[var(--nb-ink-muted)]'
                    : isMaterial
                    ? 'text-[var(--md-sys-color-on-surface-variant)]'
                    : 'text-[rgba(243,237,232,0.60)]'
                }`}
              >
                Or Dial Specific ICE Number:
              </div>
              <div className="flex gap-2">
                <input
                  type="tel"
                  placeholder="Enter phone number..."
                  value={emergencyNumber}
                  onChange={(e) => setEmergencyNumber(e.target.value)}
                  className={`flex-1 px-3 py-2 text-xs outline-none ${
                    isBrutalist
                      ? 'rounded-[8px] bg-[var(--nb-surface)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)] placeholder-[var(--nb-ink-muted)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                      : isMaterial
                      ? 'rounded-xl focus:ring-1 focus:ring-[#D87255] bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface)]'
                      : 'rounded-xl focus:ring-1 focus:ring-[#D87255] bg-[#202438] border border-[rgba(243,237,232,0.12)] text-[#F3EDE8] placeholder-[rgba(243,237,232,0.45)]'
                  }`}
                />
                {isBrutalist ? (
                  <button
                    type="button"
                    disabled={!emergencyNumber.trim()}
                    onClick={() => handleEmergencyCall(emergencyNumber)}
                    className="px-4 py-2 disabled:opacity-40 text-xs font-extrabold uppercase transition-colors cursor-pointer rounded-[8px] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]"
                  >
                    Dial
                  </button>
                ) : (
                  <JitterTraceButton
                    size="sm"
                    variant="accent"
                    active
                    disabled={!emergencyNumber.trim()}
                    traceColor="#D87255"
                    onClick={() => handleEmergencyCall(emergencyNumber)}
                  >
                    Dial
                  </JitterTraceButton>
                )}
              </div>
            </div>

            {isBrutalist ? (
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="w-full py-2.5 text-xs cursor-pointer transition-colors rounded-[10px] bg-[var(--nb-surface-alt)] text-[var(--nb-ink)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] hover:bg-[var(--nb-pop-soft)] font-bold"
              >
                Dismiss
              </button>
            ) : (
              <JitterGlassButton
                size="sm"
                variant="default"
                onClick={() => setShowEmergencyModal(false)}
                className="w-full py-2.5 text-xs"
              >
                Dismiss
              </JitterGlassButton>
            )}
          </div>
        </div>
      )}

      {/* FULL-SIZE INTERACTIVE ESCAPE TICKET MODAL */}
      <EscapeTicketModal
        isOpen={showEscapeTicketModal}
        ticketCount={effectiveTicketCount}
        isAero={isMaterial}
        onClose={() => setShowEscapeTicketModal(false)}
        onEscapeConfirmed={() => {
          setShowEscapeTicketModal(false);
          haptics.parachuteDeploy();
          onDeployParachute();
        }}
      />

      {/* DISTRACTION PARKING LOT MODAL (MENTAL RAM DISCHARGE) */}
      {showParkingLot && (
        <div
          role="dialog"
          aria-modal="true"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn ${
            isBrutalist ? 'bg-black/65' : 'bg-black/85 backdrop-blur-xl'
          }`}
        >
          <div className="relative w-full max-w-sm rounded-[24px] modal-glass p-5 shadow-2xl border border-white/10 space-y-3 font-sans select-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark
                  size={16}
                  strokeWidth={isBrutalist ? 2.4 : 2}
                  className={isBrutalist ? 'text-[var(--nb-ink)]' : undefined}
                  style={!isBrutalist ? { color: activeAccent } : undefined}
                />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Distraction Parking Lot
                  </h3>
                  <p className="text-[10px] text-zinc-400">Clear mental RAM in 3 seconds</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowParkingLot(false)}
                className="w-7 h-7 rounded-full liquid-pill-inactive flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                <X size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Got an intrusive thought? Park it here so you don&apos;t lose it or act on it. It stays sealed until your session ends.
            </p>

            <form onSubmit={handleParkThought} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Look up that book, email Alex..."
                value={newThoughtInput}
                onChange={(e) => setNewThoughtInput(e.target.value)}
                maxLength={100}
                className={`flex-1 px-3 py-2 rounded-xl liquid-inset text-xs outline-none ${
                  isBrutalist
                    ? 'text-[var(--nb-ink)] placeholder-[var(--nb-ink-muted)]'
                    : 'text-white placeholder-zinc-500 focus:ring-1 focus:ring-cyan-400'
                }`}
                autoFocus
              />
              <button
                type="submit"
                disabled={!newThoughtInput.trim()}
                className="px-3.5 py-2 rounded-xl liquid-pill-active liquid-spring disabled:opacity-40 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
              >
                <Plus size={13} strokeWidth={isBrutalist ? 2.5 : 2} />
                <span>Park</span>
              </button>
            </form>

            {/* List of parked thoughts */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {parkedThoughts.length === 0 ? (
                <div className="py-4 text-center text-zinc-500 text-xs italic">
                  No parked thoughts yet. Mental RAM is clear.
                </div>
              ) : (
                parkedThoughts.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-2.5 text-xs ${
                      isBrutalist
                        ? 'rounded-[8px] bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                        : 'rounded-xl bg-white/[0.04] border border-white/5 text-zinc-200'
                    }`}
                  >
                    <span className="truncate pr-2">{item.text}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteThought(item.id)}
                      className={`p-1 cursor-pointer shrink-0 transition-colors ${
                        isBrutalist
                          ? 'text-[var(--nb-ink-muted)] hover:text-[var(--nb-danger)]'
                          : 'text-zinc-500 hover:text-red-400'
                      }`}
                      title="Discard thought"
                    >
                      <Trash2 size={13} strokeWidth={isBrutalist ? 2.3 : 2} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2">
              <JitterGlassButton
                size="sm"
                variant="default"
                onClick={() => setShowParkingLot(false)}
                className="w-full py-2.5 text-xs"
              >
                Close &amp; Keep Flowing
              </JitterGlassButton>
            </div>
          </div>
        </div>
      )}

      {/* ACTION & MOVEMENT REMINDER MODAL */}
      <ActionReminderModal
        isOpen={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        config={actionReminderConfig}
        onConfigChange={setActionReminderConfig}
      />

      {/* IN-APP POPUP NUDGE ALERT */}
      {activeAlertReminder && (
        <ActionReminderAlertModal
          text={activeAlertReminder}
          voiceEnabled={actionReminderConfig.voiceEnabled}
          onDismiss={() => setActiveAlertReminder(null)}
        />
      )}

      {/* QUICK PAYMENT & UPI MODAL */}
      {showPaymentModal && (
        <div
          role="dialog"
          aria-modal="true"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn ${
            isBrutalist ? 'bg-black/65' : 'bg-black/85 backdrop-blur-xl'
          }`}
        >
          <div className="relative w-full max-w-sm rounded-[28px] modal-glass p-5 shadow-2xl border border-white/10 space-y-4 font-sans select-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 flex items-center justify-center ${
                    isBrutalist
                      ? 'rounded-[10px] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                      : 'rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  <CreditCard size={18} strokeWidth={isBrutalist ? 2.4 : 2} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    Quick Pay &amp; UPI
                  </h3>
                  <p className="text-[10px] text-zinc-400">Real-world transactions unlocked</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="w-7 h-7 rounded-full liquid-pill-inactive flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                <X size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Pay at stores, scan merchant QR codes, or access Samsung Wallet &amp; UPI apps without breaking your focus lock.
            </p>

            {/* Universal Scan & Pay Button */}
            <button
              type="button"
              onClick={() => handleOpenPaymentApp('', 'Scan & Pay')}
              className={`w-full flex items-center justify-between p-3 text-xs transition-transform active:scale-95 cursor-pointer ${
                isBrutalist
                  ? 'rounded-[12px] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] border-2 border-[var(--nb-border-color)] shadow-[4px_4px_0_0_var(--nb-shadow-color)] font-bold'
                  : 'rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium shadow-lg'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 flex items-center justify-center ${
                    isBrutalist
                      ? 'rounded-[8px] bg-[var(--nb-surface)] text-[var(--nb-ink)] border-2 border-[var(--nb-border-color)]'
                      : 'rounded-xl bg-white/20 text-white'
                  }`}
                >
                  <QrCode size={18} strokeWidth={isBrutalist ? 2.4 : 2} />
                </div>
                <div className="text-left">
                  <div className="font-bold text-sm">Scan &amp; Pay (Any UPI)</div>
                  <div className={`text-[10px] ${isBrutalist ? 'text-[var(--nb-ink-secondary)] font-semibold' : 'text-emerald-100'}`}>
                    Launches universal UPI scanner
                  </div>
                </div>
              </div>
              <ExternalLink
                size={16}
                strokeWidth={isBrutalist ? 2.4 : 2}
                className={isBrutalist ? 'text-[var(--nb-pop-ink)]' : 'text-emerald-200'}
              />
            </button>

            {/* Specific Payment & Wallet Apps */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Direct App Launch
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-0.5 no-scrollbar">
                {paymentOptions.map((opt) => {
                  const brand = resolveAppBrandVisual({ appName: opt.appName, packageName: opt.packageName });
                  return (
                    <button
                      key={opt.packageName}
                      type="button"
                      onClick={() => handleOpenPaymentApp(opt.packageName, opt.appName)}
                      className={`flex items-center gap-2 p-2 text-left transition-colors cursor-pointer active:scale-95 ${
                        isBrutalist
                          ? 'rounded-[10px] bg-[var(--nb-surface-alt)] hover:bg-[var(--nb-pop-soft)] border-2 border-[var(--nb-border-color)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                          : 'rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 flex items-center justify-center text-xs font-bold shrink-0 ${
                          isBrutalist ? 'rounded-[6px]' : 'rounded-lg shadow-sm'
                        }`}
                        style={{
                          backgroundColor: brand.bgColor,
                          color: brand.textColor,
                          border: isBrutalist ? '2px solid var(--nb-border-color)' : `1px solid ${brand.borderColor}`,
                        }}
                      >
                        {brand.initial}
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-zinc-200 truncate">{opt.appName}</div>
                        <div className="text-[10px] text-zinc-400">Open App</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <JitterGlassButton
              size="sm"
              variant="default"
              onClick={() => setShowPaymentModal(false)}
              className="w-full py-2.5 text-xs"
            >
              Back to Void
            </JitterGlassButton>
          </div>
        </div>
      )}

      {/* POMODORO FREEDOM BREAK MODAL (PAUSES BLOCKADE - ALLOWS ANY APP) */}
      {showPomodoroBreakModal && (
        <div
          role="dialog"
          aria-modal="true"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn ${
            isBrutalist ? 'bg-black/65' : 'bg-black/85 backdrop-blur-xl'
          }`}
        >
          <div className="relative w-full max-w-sm rounded-[24px] modal-glass p-6 shadow-2xl border border-amber-500/30 space-y-4 font-sans select-none text-center">
            <div
              className={`w-12 h-12 flex items-center justify-center mx-auto ${
                isBrutalist
                  ? 'rounded-[10px] bg-[var(--nb-pop)] border-2 border-[var(--nb-border-color)] text-[var(--nb-pop-ink)] shadow-[3px_3px_0_0_var(--nb-shadow-color)]'
                  : 'rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300'
              }`}
            >
              <Coffee size={24} strokeWidth={isBrutalist ? 2.4 : 2} />
            </div>

            <div>
              <span
                className={`text-[10px] font-mono uppercase tracking-widest font-bold block mb-1 ${
                  isBrutalist ? 'text-[var(--nb-ink-muted)]' : 'text-amber-400'
                }`}
              >
                Flexible Break Window ({Math.ceil(hourlyBreakBankSecondsLeft / 60)}m Left)
              </span>
              <h3 className="text-3xl font-black font-mono text-white tracking-wider tabular-nums">
                {formatCountdown(hourlyBreakBankSecondsLeft)}
              </h3>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Blockade is <strong className={isBrutalist ? 'text-[var(--nb-ink)] underline' : 'text-amber-200'}>temporarily paused</strong>. Use any app or home screen freely. When you return, pause the break &mdash; any unused time is preserved for later this hour!
            </p>

            <div
              className={`p-3 text-[11px] text-left ${
                isBrutalist
                  ? 'rounded-[10px] bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)] text-[var(--nb-ink)] font-semibold shadow-[2px_2px_0_0_var(--nb-shadow-color)]'
                  : 'rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200'
              }`}
            >
              <span>⏱️ Use 1 minute now, 5 minutes later, 3 minutes later &mdash; up to 10 minutes total this hour.</span>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  haptics.tick(700);
                  if (typeof window !== 'undefined' && window.ZeroNative?.launchHomeScreen) {
                    window.ZeroNative.launchHomeScreen();
                  }
                }}
                className={`w-full py-3 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-95 ${
                  isBrutalist
                    ? 'rounded-[10px] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)] font-extrabold'
                    : 'rounded-xl bg-amber-500 hover:bg-amber-400 text-black shadow-lg'
                }`}
              >
                <ExternalLink size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
                <span>Open Any App / Home Screen</span>
              </button>

              <button
                type="button"
                onClick={handlePausePomodoroBreak}
                className={`w-full py-2.5 rounded-xl liquid-pill font-semibold text-xs tracking-wider transition-colors cursor-pointer ${
                  isBrutalist ? 'text-[var(--nb-ink)]' : 'text-amber-300 hover:text-white'
                }`}
              >
                <span>Pause Break &amp; Save Remaining Time</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ZEROTUBE & ZERODOCS DISTRACTION-FREE STUDY HUB */}
      <Suspense fallback={null}>
        {studyHubTab !== 'closed' && (
          <ZeroTubeModal
            isOpen
            initialTab={studyHubTab}
            onClose={() => setStudyHubTab('closed')}
            onLaunchMorphApp={() => {
              setStudyHubTab('closed');
              const pkg = 'app.morphe.android.youtube';
              if (typeof window !== 'undefined' && (window.ZeroNative as any)?.launchYouTubeOrMorphApp) {
                const launched = (window.ZeroNative as any).launchYouTubeOrMorphApp();
                if (launched) {
                  haptics.thud();
                  return;
                }
              }
              if (typeof window !== 'undefined' && (window.ZeroNative as any)?.launchBagApp) {
                const launched = (window.ZeroNative as any).launchBagApp(pkg);
                if (launched) {
                  haptics.thud();
                  return;
                }
              }
              window.location.href = `intent:#Intent;package=${pkg};end`;
              haptics.thud();
            }}
          />
        )}
      </Suspense>
    </div>
  );
};
