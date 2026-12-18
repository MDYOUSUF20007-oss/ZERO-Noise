import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import type { ActiveLockSession, ParachuteMetrics, OccasionBag, ZeroProfile } from '../types';
import { resolveAppBrandVisual } from '../utils/appBrandColors';
import { voidAudio } from '../utils/voidAudio';
import { getRandomVoidQuote, type VoidQuote } from '../utils/voidQuotes';
import { haptics } from '../utils/haptics';
import { hexToRgba } from '../utils/themes';
import { AmbientBackground } from '../components/AmbientBackground';
import { EscapeTicketDockButton, EscapeTicketModal } from '../components/EscapeTicketSystem';
import { ZeroSuiteAppBadge } from '../components/zerosuite/ZeroSuiteAppBadge';
import {
  getZeroSuiteShortcuts,
  ZERO_SUITE_SHORTCUTS_EVENT,
  type ZeroSuiteShortcutsConfig,
} from '../utils/zeroSuiteStorage';
import { ExtendSessionConfirmModal } from '../components/ExtendSessionConfirmModal';

const ZeroTubeModal = lazy(() =>
  import('../components/ZeroTubeModal').then((m) => ({ default: m.ZeroTubeModal }))
);
import {
  COMPULSORY_STUDY_APPS_EVENT,
  getCompulsoryStudyAppsConfig,
  type CompulsoryStudyAppsConfig,
} from '../utils/compulsoryStudyApps';
import {
  Phone,
  CreditCard,
  QrCode,
  ExternalLink,
  X,
  Play,
  Pause,
  Headphones,
  MessageSquare,
  Coffee,
  Quote,
  GraduationCap,
  Flame,
  AlertTriangle,
  Moon,
} from '../icons';

interface AetherialVoidViewProps {
  activeLock: ActiveLockSession;
  parachuteMetrics: ParachuteMetrics;
  activeBag: OccasionBag;
  profile?: ZeroProfile | null;
  onDeployParachute: () => boolean;
  onExtendLock?: (additionalSeconds: number) => boolean;
}

interface PaymentAppOption {
  packageName: string;
  appName: string;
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

export const AetherialVoidView: React.FC<AetherialVoidViewProps> = ({
  activeLock,
  parachuteMetrics,
  activeBag,
  profile,
  onDeployParachute,
  onExtendLock,
}) => {
  const activeAccent = (() => {
    if (typeof document !== 'undefined') {
      const docAccent = document.documentElement.style.getPropertyValue('--accent-primary')?.trim();
      if (docAccent && docAccent.startsWith('#')) return docAccent;
    }
    return '#E69F86';
  })();

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showEscapeTicketModal, setShowEscapeTicketModal] = useState(false);
  const [studyHubTab, setStudyHubTab] = useState<'closed' | 'notes' | 'catalog' | 'docs'>('closed');
  const [suiteShortcuts, setSuiteShortcuts] = useState<ZeroSuiteShortcutsConfig>(() =>
    getZeroSuiteShortcuts()
  );

  useEffect(() => {
    const sync = () => setSuiteShortcuts(getZeroSuiteShortcuts());
    window.addEventListener(ZERO_SUITE_SHORTCUTS_EVENT, sync);
    return () => window.removeEventListener(ZERO_SUITE_SHORTCUTS_EVENT, sync);
  }, []);
  const [tamperWarning, setTamperWarning] = useState<string | null>(null);
  const [pendingExtension, setPendingExtension] = useState<{ label: string; sec: number } | null>(null);

  // AOD Glanceable Clock Mode
  const [isAodMode, setIsAodMode] = useState<boolean>(false);
  const [aodDrift, setAodDrift] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    if (!isAodMode) return;
    const interval = setInterval(() => {
      setAodDrift({
        x: Math.floor(Math.random() * 9) - 4,
        y: Math.floor(Math.random() * 9) - 4,
      });
    }, 45_000);
    return () => clearInterval(interval);
  }, [isAodMode]);

  const [clockNowMs, setClockNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setClockNowMs(Date.now()), 10_000);
    return () => window.clearInterval(interval);
  }, []);

  const clockText = useMemo(() => {
    const d = new Date(clockNowMs);
    const rawH = d.getHours();
    const suf = rawH >= 12 ? 'PM' : 'AM';
    const h12 = rawH % 12 === 0 ? 12 : rawH % 12;
    const m = d.getMinutes().toString().padStart(2, '0');
    return `${h12}:${m} ${suf}`;
  }, [clockNowMs]);

  const [batteryPct] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.ZeroNative) {
      try {
        return window.ZeroNative.getBatteryPercentage();
      } catch {}
    }
    return 100;
  });

  const effectiveTicketCount = activeLock.burnTheBoats ? 0 : (parachuteMetrics.currentBalance || 0);
  const [studyAppsConfig, setStudyAppsConfig] = useState<CompulsoryStudyAppsConfig>(() =>
    getCompulsoryStudyAppsConfig()
  );

  useEffect(() => {
    const syncStudy = () => setStudyAppsConfig(getCompulsoryStudyAppsConfig());
    window.addEventListener(COMPULSORY_STUDY_APPS_EVENT, syncStudy);
    return () => window.removeEventListener(COMPULSORY_STUDY_APPS_EVENT, syncStudy);
  }, []);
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
  const [currentQuote, setCurrentQuote] = useState<VoidQuote>(() =>
    getRandomVoidQuote(profile?.motto)
  );
  const hasPlayedZenChimeRef = useRef(false);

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

  const handleNextQuote = () => {
    haptics.tick(850);
    setCurrentQuote((prev) => getRandomVoidQuote(profile?.motto, prev.quote));
  };

  // Flexible Hourly Pomodoro Break Bank (10 minutes total per hour, usable in any increments)
  const currentHourBlock = Math.floor(activeLock.elapsedSeconds / 3600);
  const lastHourBlockRef = useRef<number>(currentHourBlock);
  const [hourlyBreakBankSecondsLeft, setHourlyBreakBankSecondsLeft] = useState<number>(600);
  const [pomodoroIsBreak, setPomodoroIsBreak] = useState<boolean>(false);
  const [showPomodoroBreakModal, setShowPomodoroBreakModal] = useState<boolean>(false);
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
    const duration = customDuration ?? hourlyBreakBankSecondsLeft;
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

  // Completion chime
  useEffect(() => {
    if (activeLock.remainingSeconds <= 0 && !hasPlayedZenChimeRef.current) {
      hasPlayedZenChimeRef.current = true;
      voidAudio.playZenBowl();
    }
  }, [activeLock.remainingSeconds]);

  // Stop ambient audio on unmount
  useEffect(() => {
    return () => {
      voidAudio.stop();
    };
  }, []);

  const handleToggleAudio = () => {
    haptics.tick(700);
    if (isPlayingAudio) {
      voidAudio.stop();
      setIsPlayingAudio(false);
    } else {
      voidAudio.play('gamma40');
      setIsPlayingAudio(true);
    }
  };

  const handleOpenDialer = () => {
    haptics.tick(700);
    if (typeof window !== 'undefined' && window.ZeroNative?.launchDialerApp) {
      const launched = window.ZeroNative.launchDialerApp();
      if (launched) return;
    }
    window.location.href = 'tel:';
  };

  const handleOpenPaymentApp = (packageName?: string) => {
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

  const handleLaunchBagApp = (packageName: string) => {
    haptics.thud();
    if (typeof window !== 'undefined' && (window.ZeroNative as any)?.launchBagApp) {
      const launched = (window.ZeroNative as any).launchBagApp(packageName);
      if (launched) return;
    }
    window.location.href = `intent:#Intent;package=${packageName};end`;
  };


  const perimeter = 741.4;
  const progressFraction =
    activeLock.durationSeconds > 0
      ? Math.max(0, Math.min(1, activeLock.remainingSeconds / activeLock.durationSeconds))
      : 0;
  const strokeOffset = perimeter - progressFraction * perimeter;

  const formatTime = (totalSec: number) => {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return {
      m: mins.toString().padStart(2, '0'),
      s: secs.toString().padStart(2, '0'),
    };
  };

  const timeDisplay = formatTime(activeLock.remainingSeconds);
  const elapsedMins = Math.floor(activeLock.elapsedSeconds / 60);

  const targetTimeStr = useMemo(() => {
    const finish = new Date(clockNowMs + activeLock.remainingSeconds * 1000);
    const rawH = finish.getHours();
    const suf = rawH >= 12 ? 'PM' : 'AM';
    const h12 = rawH % 12 === 0 ? 12 : rawH % 12;
    const m = finish.getMinutes().toString().padStart(2, '0');
    return `${h12}:${m} ${suf}`;
  }, [clockNowMs, activeLock.remainingSeconds]);

  const paymentOptions = useMemo(() => {
    if (installedPaymentApps.length > 0) return installedPaymentApps;
    return DEFAULT_PAYMENT_APPS;
  }, [installedPaymentApps]);

  const visibleBagApps = (activeBag?.apps || []).slice(0, 3);

  return (
    <div
      data-void-terminal="true"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-x-hidden overflow-y-auto select-none px-4 py-3 sm:px-6 bg-[#11131b] text-[#e2e1ed] font-sans"
      style={
        {
          paddingTop: 'calc(0.75rem + var(--zero-safe-top))',
          paddingBottom: 'calc(0.75rem + var(--zero-safe-bottom))',
          '--accent-primary': activeAccent,
          '--accent-soft': hexToRgba(activeAccent, 0.25),
          '--zero-accent': activeAccent,
        } as React.CSSProperties
      }
    >
      {/* Minimal Living 2-Corner Ambient Mesh Background */}
      <AmbientBackground />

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
          {/* Subtle Ambient Depth Halo (Burn-in Safe 0.16 opacity) */}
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
              <span>AOD GLANCEABLE // {activeLock.tag || activeBag.name || 'DEEP FOCUS'}</span>
            </span>

            {/* Central Digital Timer */}
            <div className="flex items-baseline justify-center tracking-tight text-white my-3">
              <span className="text-6xl sm:text-7xl font-bold font-display tabular-nums">
                {timeDisplay.m}
              </span>
              <span
                className="text-6xl sm:text-7xl font-semibold font-display px-1"
                style={{ color: activeAccent }}
              >
                :
              </span>
              <span className="text-6xl sm:text-7xl font-bold font-display tabular-nums">
                {timeDisplay.s}
              </span>
            </div>

            {/* Dim system clock, battery indicator & finish target */}
            <div className="mt-4 flex flex-col items-center gap-1.5 font-mono text-zinc-400">
              <div className="flex items-center gap-3 text-xs tabular-nums font-medium">
                <span className="text-zinc-300">{clockText}</span>
                <span style={{ color: activeAccent }}>•</span>
                <span className="text-zinc-300">{batteryPct}%</span>
              </div>
              <div className="text-[10px] tracking-wider uppercase text-zinc-500">
                Target Finish {targetTimeStr}
              </div>
            </div>

            <p className="mt-8 text-[10px] font-mono tracking-widest text-zinc-500 uppercase animate-pulse">
              TAP ANYWHERE TO RETURN TO THE VOID
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="relative z-10 w-full flex items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-[#c4e7ff]">ZERO-NOISE</span>
          <span className="text-[10px] text-[#bdc8d1] uppercase px-2 py-0.5 rounded-full bg-[#282a32]/60 font-semibold tracking-wide">
            FOCUS SESSION
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              haptics.tick(700);
              setIsAodMode(true);
            }}
            title="AOD Glanceable Clock"
            className="p-1.5 rounded-full bg-[#1d1f28]/60 backdrop-blur-md border border-white/5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <Moon size={13} strokeWidth={1.75} />
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d1f28]/60 backdrop-blur-md border border-white/5">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activeAccent }} />
            <span className="text-[11px] font-semibold" style={{ color: activeAccent }}>Active Session</span>
          </div>
        </div>
      </header>

      {/* Main Focus Core */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center space-y-4 my-auto">
        {/* Mission Tag & Pomodoro Freedom Break Button */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#282a32]/60 backdrop-blur-xl border border-white/5 shadow-sm">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeAccent, boxShadow: `0 0 8px ${activeAccent}` }} />
            <span className="text-[11px] font-semibold text-[#e2e1ed] tracking-wider uppercase">
              #{activeLock.tag || activeBag.name || 'DEEP FOCUS'}
            </span>
            <span className="text-[#3e484f] text-[11px]">·</span>
            <span className="text-[11px] text-[#c4e7ff]">Shielded Perimeter</span>
          </div>

          {pomodoroIsBreak ? (
            <button
              type="button"
              onClick={() => setShowPomodoroBreakModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/25 text-amber-200 border border-amber-400/50 text-xs font-mono font-bold animate-pulse cursor-pointer shadow-[0_0_12px_rgba(245,158,11,0.5)]"
            >
              <Coffee size={13} />
              <span>Break: {Math.floor(hourlyBreakBankSecondsLeft / 60)}:{String(hourlyBreakBankSecondsLeft % 60).padStart(2, '0')}</span>
            </button>
          ) : hourlyBreakBankSecondsLeft > 0 ? (
            <button
              type="button"
              onClick={() => handleStartPomodoroBreak()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 hover:bg-amber-500/25 text-xs font-semibold cursor-pointer active:scale-95 transition-all shadow-sm"
              title="Take or resume your 10-minute freedom break bank anytime this hour"
            >
              <Coffee size={13} />
              <span>
                {hourlyBreakBankSecondsLeft >= 600
                  ? 'Take 10m Break'
                  : `Take Break (${Math.ceil(hourlyBreakBankSecondsLeft / 60)}m left)`}
              </span>
            </button>
          ) : (
            <span
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.02] text-zinc-500 border border-white/5 text-xs font-mono cursor-not-allowed"
              title="10-minute break bank used for this hour. Refreshes next hour."
            >
              <Coffee size={13} className="text-zinc-600" />
              <span>0m left this hr</span>
            </span>
          )}
        </div>

        {/* Giant Circular Arc Progress Hub */}
        <div className="relative w-[280px] h-[280px] flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 280 280">
            {/* Background Track */}
            <circle
              className="text-[#33343d]/40"
              cx="140"
              cy="140"
              fill="transparent"
              r="118"
              stroke="currentColor"
              strokeWidth="7"
            />
            {/* Active Glow */}
            <circle
              className="opacity-25 blur-sm"
              cx="140"
              cy="140"
              fill="transparent"
              r="118"
              stroke={activeAccent}
              strokeDasharray="741.4"
              strokeDashoffset={strokeOffset}
              strokeLinecap="round"
              strokeWidth="12"
            />
            {/* Foreground Arc */}
            <circle
              className="transition-all duration-1000 ease-out"
              cx="140"
              cy="140"
              fill="transparent"
              r="118"
              stroke="url(#voidTimerGrad)"
              strokeDasharray="741.4"
              strokeDashoffset={strokeOffset}
              strokeLinecap="round"
              strokeWidth="7"
            />
            <defs>
              <linearGradient id="voidTimerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity={1} />
                <stop offset="82%" stopColor="#FFFBEB" stopOpacity={0.98} />
                <stop offset="100%" stopColor={activeAccent} stopOpacity={1} />
              </linearGradient>
            </defs>
          </svg>

          {/* Central Digital Timer */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div
              className="w-2.5 h-2.5 rounded-full mb-2"
              style={{ backgroundColor: activeAccent }}
            />
            <div className="flex items-baseline justify-center tracking-tight text-white">
              <span className="text-5xl sm:text-6xl font-bold font-display tabular-nums">
                {timeDisplay.m}
              </span>
              <span
                className="text-5xl sm:text-6xl font-semibold font-display px-0.5"
                style={{ color: activeAccent }}
              >
                :
              </span>
              <span className="text-5xl sm:text-6xl font-bold font-display tabular-nums">
                {timeDisplay.s}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 mt-2 rounded-full bg-[#0c0e16]/60 backdrop-blur-md border border-white/5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeAccent }} />
              <span className="text-[11px] text-[#bdc8d1] font-medium">
                Target {targetTimeStr} · {elapsedMins}m elapsed
              </span>
            </div>
          </div>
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
        <div className="flex items-center justify-center gap-2">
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
                className={`px-3 py-1 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                  wouldExceedBurnBoats
                    ? 'opacity-35 cursor-not-allowed bg-white/5 text-zinc-600 border border-white/5'
                    : 'bg-white/[0.06] hover:bg-white/[0.12] text-white border transition-colors active:scale-95 shadow-sm'
                }`}
                style={
                  !wouldExceedBurnBoats
                    ? { borderColor: `${activeAccent}40`, color: '#FFFFFF' }
                    : undefined
                }
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Time-Saving & Productivity Quote Card */}
        <button
          type="button"
          onClick={handleNextQuote}
          className="w-full max-w-sm text-left p-3.5 rounded-2xl bg-[#191b24]/75 backdrop-blur-xl border border-white/10 shadow-sm flex items-start gap-2.5 cursor-pointer active:scale-[0.99] transition-transform"
        >
          <div
            className="w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 mt-0.5"
            style={{
              backgroundColor: `${activeAccent}18`,
              borderColor: `${activeAccent}40`,
              color: activeAccent,
            }}
          >
            <Quote size={13} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[#e2e1ed] leading-relaxed line-clamp-3">
              &ldquo;{currentQuote.quote}&rdquo;
            </p>
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <span className="text-[10px] font-mono font-semibold" style={{ color: activeAccent }}>
                — {currentQuote.author}
              </span>
              <span className="text-[10px] font-mono text-[#87929a]">Tap for next</span>
            </div>
          </div>
        </button>

        {/* Ambient Sound Card */}
        <div className="w-full max-w-sm flex items-center justify-between p-3 rounded-2xl bg-[#191b24]/70 backdrop-blur-xl border border-white/5 shadow-sm">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${activeAccent}18`,
                color: activeAccent,
                boxShadow: `0 0 12px ${activeAccent}33`,
              }}
            >
              <Headphones size={18} />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#e2e1ed]">Binaural Alpha Waves (40Hz)</div>
              <div className="text-[10px] text-[#bdc8d1]">Deep Cognitive Synchronization</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggleAudio}
            className="w-8 h-8 rounded-full bg-[#282a32] flex items-center justify-center text-[#e2e1ed] hover:text-white transition-colors active:scale-95 cursor-pointer"
          >
            {isPlayingAudio ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
          </button>
        </div>
      </main>

      {/* Floating Bottom Allowed Apps Dock (Includes Phone & Pay) */}
      <footer className="relative z-10 w-full max-w-md mx-auto pt-2 space-y-2">
        <div className="w-full rounded-[22px] p-2 bg-[#191b24]/90 backdrop-blur-xl border border-white/10 shadow-2xl flex items-center justify-around gap-2">
          {/* 1. Compulsory Phone / Caller */}
          <button
            type="button"
            onClick={handleOpenDialer}
            aria-label="Open Phone Dialer"
            className="flex flex-col items-center gap-1 p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md bg-[#16A34A] text-white border border-[#4edea3]/40">
              <Phone size={20} strokeWidth={2.2} />
            </div>
            <span className="text-[10px] font-medium text-[#bdc8d1]">Phone</span>
          </button>

          {/* 2. Permitted Bag Apps */}
          {visibleBagApps.map((app) => {
            const brand = resolveAppBrandVisual(app);
            return (
              <button
                key={app.packageName}
                type="button"
                onClick={() => handleLaunchBagApp(app.packageName)}
                className="flex flex-col items-center gap-1 p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold shadow-md select-none"
                  style={{
                    backgroundColor: brand.bgColor,
                    color: brand.textColor,
                    border: `1px solid ${brand.borderColor}`,
                  }}
                >
                  {brand.initial}
                </div>
                <span className="text-[10px] font-medium text-[#bdc8d1] max-w-[54px] truncate text-center">
                  {app.appName}
                </span>
              </button>
            );
          })}

          {/* 3. SMS if allowed */}
          {activeBag.allowSms && (
            <button
              type="button"
              onClick={() => (window.location.href = 'sms:')}
              className="flex flex-col items-center gap-1 p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#0284C7] text-white border border-[#38bdf8]/30 shadow-md">
                <MessageSquare size={18} strokeWidth={2} />
              </div>
              <span className="text-[10px] font-medium text-[#bdc8d1]">SMS</span>
            </button>
          )}

          {/* 4. Compulsory Pay / UPI */}
          <button
            type="button"
            onClick={() => {
              haptics.tick(700);
              setShowPaymentModal(true);
            }}
            aria-label="Open Payment or UPI Apps"
            className="flex flex-col items-center gap-1 p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
          >
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md bg-gradient-to-br from-[#00a572] to-[#005236] text-white border border-[#4edea3]/40">
              <CreditCard size={20} strokeWidth={2.2} />
            </div>
            <span className="text-[10px] font-medium text-[#4edea3]">Pay</span>
          </button>

          {/* 5. Zero Notes Study Workspace */}
          {suiteShortcuts.notes && (
            <button
              type="button"
              onClick={() => {
                haptics.tick(580);
                setStudyHubTab('notes');
              }}
              title="Open Zero Notes Study Workspace"
              aria-label="Open Zero Notes Study Workspace"
              className="flex flex-col items-center justify-center p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
            >
              <ZeroSuiteAppBadge appId="notes" size="md" />
            </button>
          )}

          {/* 5b. ZeroTube Study Player */}
          {suiteShortcuts.catalog && (
            <button
              type="button"
              onClick={() => {
                haptics.tick(600);
                setStudyHubTab('catalog');
              }}
              title="Open ZeroTube Distraction-Free Study Player"
              aria-label="Open ZeroTube Distraction-Free Study Player"
              className="flex flex-col items-center justify-center p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
            >
              <ZeroSuiteAppBadge appId="catalog" size="md" />
            </button>
          )}

          {/* 5b. ZeroDocs Offline PDF Reader */}
          {suiteShortcuts.docs && (
            <button
              type="button"
              onClick={() => {
                haptics.tick(620);
                setStudyHubTab('docs');
              }}
              title="Open ZeroDocs Built-In Study PDF Reader"
              aria-label="Open ZeroDocs Built-In Study PDF Reader"
              className="flex flex-col items-center justify-center p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
            >
              <ZeroSuiteAppBadge appId="docs" size="md" />
            </button>
          )}

          {/* 6. Compulsory Verified Study Apps (Toggleable — no Bag required) */}
          {studyAppsConfig.enabled &&
            studyAppsConfig.apps
              .filter((sa) => !activeBag.apps.some((b) => b.packageName === sa.packageName))
              .map((studyApp) => {
                const brand = resolveAppBrandVisual({
                  packageName: studyApp.packageName,
                  appName: studyApp.appName,
                  category: 'custom',
                });
                return (
                  <button
                    key={`aeth_study_${studyApp.packageName}`}
                    type="button"
                    onClick={() => {
                      haptics.tick(700);
                      try {
                        if (window.ZeroNative?.launchStudyApp?.(studyApp.packageName)) return;
                        window.ZeroNative?.launchBagApp?.(studyApp.packageName);
                      } catch {}
                    }}
                    className="flex flex-col items-center gap-1 p-1 rounded-xl hover:scale-105 active:scale-95 cursor-pointer shrink-0 transition-transform"
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold shadow-md select-none relative"
                      style={{
                        backgroundColor: brand.bgColor,
                        color: brand.textColor,
                        border: `1.5px solid ${activeAccent}`,
                      }}
                    >
                      {brand.initial}
                      <span
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-black flex items-center justify-center"
                        style={{ backgroundColor: activeAccent }}
                      >
                        <GraduationCap size={10} />
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-[#7dd3fc] max-w-[54px] truncate text-center">
                      {studyApp.appName}
                    </span>
                  </button>
                );
              })}
        </div>

        {/* Action Controls: Emergency Dial & Escape */}
        <div
          className={`flex items-center gap-2 pt-1 ${
            effectiveTicketCount > 0 || activeLock.burnTheBoats ? 'justify-between' : 'justify-center'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              haptics.thud();
              setShowEmergencyModal(true);
            }}
            className={`py-3 px-4 rounded-xl bg-[#282a32]/80 hover:bg-[#33343d] text-xs font-semibold text-[#bdc8d1] hover:text-white transition-all cursor-pointer flex items-center justify-center gap-2 border border-white/5 active:scale-95 ${
              effectiveTicketCount > 0 || activeLock.burnTheBoats ? 'flex-1' : 'w-full max-w-xs'
            }`}
          >
            <Phone size={14} className="text-[#ffb4ab]" />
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
              className="py-3 px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-xs font-semibold text-amber-300 transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-amber-500/30 active:scale-95 flex-1"
              title="Monk Mode is active. Escape Card credits are strictly disabled."
            >
              <Flame size={14} className="text-amber-400" />
              <span>Monk Mode • Locked</span>
            </button>
          ) : effectiveTicketCount > 0 ? (
            <EscapeTicketDockButton
              ticketCount={effectiveTicketCount}
              onOpen={() => {
                setShowEscapeTicketModal(true);
              }}
            />
          ) : null}
        </div>
      </footer>

      {/* ANTI-TAMPER / BURN THE BOATS ACTIVE BANNER */}
      {tamperWarning && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed left-4 right-4 sm:left-6 sm:right-6 max-w-md mx-auto z-[80] bg-red-950/95 border border-red-500/70 text-red-100 text-xs px-4 py-3 rounded-2xl font-sans backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.70)] flex items-center gap-3 animate-fadeIn pointer-events-auto"
          style={{
            top: 'calc(var(--zero-safe-top, 0px) + 4.25rem)',
          }}
        >
          <div className="w-7 h-7 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center shrink-0 text-red-400">
            {tamperWarning.toLowerCase().includes('boat') || tamperWarning.toLowerCase().includes('burn') ? (
              <Flame size={15} />
            ) : (
              <AlertTriangle size={15} />
            )}
          </div>
          <span className="font-medium leading-relaxed flex-1">{tamperWarning}</span>
        </div>
      )}

      {/* QUICK PAYMENT & UPI MODAL */}
      {showPaymentModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fadeIn"
        >
          <div className="relative w-full max-w-sm rounded-[28px] bg-[#191b24] p-5 shadow-2xl border border-white/10 space-y-4 font-sans select-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#00a572]/20 flex items-center justify-center text-[#4edea3] border border-[#00a572]/30">
                  <CreditCard size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Quick Pay &amp; UPI</h3>
                  <p className="text-[10px] text-[#bdc8d1]">Real-world transactions unlocked</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="w-7 h-7 rounded-full bg-[#282a32] flex items-center justify-center text-[#bdc8d1] hover:text-white cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <p className="text-xs text-[#bdc8d1] leading-relaxed">
              Pay at stores, scan merchant QR codes, or access Samsung Wallet &amp; UPI apps without breaking your focus lock.
            </p>

            {/* Universal Scan & Pay */}
            <button
              type="button"
              onClick={() => handleOpenPaymentApp('')}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-[#00a572] to-[#005236] text-white font-medium text-xs shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
                  <QrCode size={18} />
                </div>
                <div className="text-left">
                  <div className="font-bold text-sm">Scan &amp; Pay (Any UPI)</div>
                  <div className="text-[10px] text-[#4edea3]">Launches universal UPI scanner</div>
                </div>
              </div>
              <ExternalLink size={16} className="text-[#4edea3]" />
            </button>

            {/* Apps Grid */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[10px] font-semibold text-[#87929a] uppercase tracking-wider">
                Direct App Launch
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-0.5 no-scrollbar">
                {paymentOptions.map((opt) => {
                  const brand = resolveAppBrandVisual({ appName: opt.appName, packageName: opt.packageName });
                  return (
                    <button
                      key={opt.packageName}
                      type="button"
                      onClick={() => handleOpenPaymentApp(opt.packageName)}
                      className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-left transition-colors cursor-pointer active:scale-95"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 shadow-sm"
                        style={{
                          backgroundColor: brand.bgColor,
                          color: brand.textColor,
                          border: `1px solid ${brand.borderColor}`,
                        }}
                      >
                        {brand.initial}
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-[#e2e1ed] truncate">{opt.appName}</div>
                        <div className="text-[10px] text-[#87929a]">Open App</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#282a32] text-[#bdc8d1] font-semibold text-xs hover:text-white cursor-pointer"
            >
              Back to Void
            </button>
          </div>
        </div>
      )}

      {/* Emergency Dial Modal */}
      {showEmergencyModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fadeIn"
        >
          <div className="relative w-full max-w-sm rounded-[24px] bg-[#191b24] p-5 shadow-2xl border border-white/10 space-y-4 font-sans select-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Phone size={16} className="text-[#ffb4ab]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Emergency Protocol
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="w-7 h-7 rounded-full bg-[#282a32] flex items-center justify-center text-[#bdc8d1] hover:text-white cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <p className="text-xs text-[#bdc8d1] leading-relaxed">
              If you face an urgent situation, initiate a call immediately:
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => (window.location.href = 'tel:911')}
                className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Call 911
              </button>
              <button
                type="button"
                onClick={() => (window.location.href = 'tel:112')}
                className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Call 112
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowEmergencyModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#282a32] text-[#bdc8d1] text-xs font-semibold hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Full-Size Interactive Escape Ticket Modal */}
      <EscapeTicketModal
        isOpen={showEscapeTicketModal}
        ticketCount={effectiveTicketCount}
        onClose={() => setShowEscapeTicketModal(false)}
        onEscapeConfirmed={() => {
          setShowEscapeTicketModal(false);
          haptics.parachuteDeploy();
          onDeployParachute();
        }}
      />

      {/* POMODORO FREEDOM BREAK MODAL (PAUSES BLOCKADE - ALLOWS ANY APP) */}
      {showPomodoroBreakModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fadeIn"
        >
          <div className="relative w-full max-w-sm rounded-[24px] bg-[#191b24] p-6 shadow-2xl border border-amber-500/30 space-y-4 font-sans select-none text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-300">
              <Coffee size={24} />
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold block mb-1">
                Flexible Break Window ({Math.ceil(hourlyBreakBankSecondsLeft / 60)}m Left)
              </span>
              <h3 className="text-3xl font-black font-mono text-white tracking-wider tabular-nums">
                {Math.floor(hourlyBreakBankSecondsLeft / 60)}:{String(hourlyBreakBankSecondsLeft % 60).padStart(2, '0')}
              </h3>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Blockade is <strong className="text-amber-200">temporarily paused</strong>. Use any app or home screen freely. When you return, pause the break &mdash; any unused time is preserved for later this hour!
            </p>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200 text-left">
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
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg active:scale-95"
              >
                <ExternalLink size={14} />
                <span>Open Any App / Home Screen</span>
              </button>

              <button
                type="button"
                onClick={handlePausePomodoroBreak}
                className="w-full py-2.5 rounded-xl bg-[#282a32] text-amber-300 hover:text-white font-semibold text-xs tracking-wider transition-colors cursor-pointer"
              >
                <span>Pause Break &amp; Save Remaining Time</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ZEROTUBE & ZERODOCS DISTRACTION-FREE STUDY HUB MODAL */}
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
