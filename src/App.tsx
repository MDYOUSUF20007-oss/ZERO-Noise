import { Suspense, lazy, useState, useEffect, useRef, type ReactNode } from 'react';
import { useZeroStore } from './store/useZeroStore';
import { LockDialView } from './components/LockDialView';
import { ObsidianCard } from './components/ObsidianCard';
import { AmbientBackground } from './components/AmbientBackground';
import { LiquidDock, type ZeroNavTab } from './components/LiquidDock';
import { InterfaceStyleProvider } from './context/InterfaceStyleContext';
import { getBetaUiEnabled, subscribeBetaUiEnabled } from './beta-ui/betaPrefs';
import { IntegrityEngine } from './core/integrity/IntegrityEngine';
import { checkForAppUpdate, isUpdatePromptDue, recordUpdatePromptShown } from './utils/autoUpdater';
import { checkAndEnforceRoutines } from './utils/routineEngine';
import { syncYouTubeGuardToNative } from './utils/zeroTubeWhitelist';
import { handleOpenExternalUrl } from './utils/supportLinks';
import { ZeroBridge, consumePendingNativeScorciaLaunch } from './plugins/zeroBridge';
import {
  type ActionReminderConfig,
  getActionReminderConfig,
  shouldTriggerReminder,
  triggerActionReminder,
} from './utils/actionReminders';
import type { BetaNavigationRequest } from './beta-ui/BetaController';
import type { AppUpdateReleaseInfo, HabitCalibrationProfile, RecurringSchedule, OccasionBag } from './types';
import { BellRing, X, AlertTriangle, Download, Upload } from './icons';

const TheVoidView = lazy(() =>
  import('./components/TheVoidView').then((m) => ({ default: m.TheVoidView }))
);
const ParachuteDashboardView = lazy(() =>
  import('./components/ParachuteDashboardView').then((m) => ({ default: m.ParachuteDashboardView }))
);
const SchedulesDonateView = lazy(() =>
  import('./components/SchedulesDonateView').then((m) => ({ default: m.SchedulesDonateView }))
);
const BagDrawerModal = lazy(() =>
  import('./components/BagDrawerModal').then((m) => ({ default: m.BagDrawerModal }))
);
const PermissionGateModal = lazy(() =>
  import('./components/PermissionGateModal').then((m) => ({ default: m.PermissionGateModal }))
);
const TipAfterSessionModal = lazy(() =>
  import('./components/TipAfterSessionModal').then((m) => ({ default: m.TipAfterSessionModal }))
);
const ProfileModal = lazy(() =>
  import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);
const ParachuteRewardAnimation = lazy(() =>
  import('./components/ParachuteRewardAnimation').then((m) => ({ default: m.ParachuteRewardAnimation }))
);
const ShareStatsModal = lazy(() =>
  import('./components/ShareStatsModal').then((m) => ({ default: m.ShareStatsModal }))
);
const EscapeTicketModal = lazy(() =>
  import('./components/EscapeTicketModal').then((m) => ({ default: m.EscapeTicketModal }))
);
const ZeroTubeModal = lazy(() =>
  import('./components/ZeroTubeModal').then((m) => ({ default: m.ZeroTubeModal }))
);
const OnboardingWizard = lazy(() =>
  import('./components/OnboardingWizard').then((m) => ({ default: m.OnboardingWizard }))
);
const InteractiveTour = lazy(() =>
  import('./components/InteractiveTour').then((m) => ({ default: m.InteractiveTour }))
);
const SessionVictoryModal = lazy(() =>
  import('./components/SessionVictoryModal').then((m) => ({ default: m.SessionVictoryModal }))
);
const ActionReminderAlertModal = lazy(() =>
  import('./components/ActionReminderAlertModal').then((m) => ({ default: m.ActionReminderAlertModal }))
);
const AetherialController = lazy(() =>
  import('./aetherial/AetherialController').then((m) => ({ default: m.AetherialController }))
);
const AetherialVoidView = lazy(() =>
  import('./aetherial/AetherialVoidView').then((m) => ({ default: m.AetherialVoidView }))
);
const BetaController = lazy(() =>
  import('./beta-ui/BetaController').then((m) => ({ default: m.BetaController }))
);
const BetaVoidView = lazy(() =>
  import('./beta-ui/BetaVoidView').then((m) => ({ default: m.BetaVoidView }))
);
const BetaEscapeCardModal = lazy(() =>
  import('./beta-ui/BetaEscapeCardModal').then((m) => ({ default: m.BetaEscapeCardModal }))
);

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key++} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="px-1 py-0.5 rounded bg-zinc-800 text-zinc-200 font-mono text-[11px] break-all"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        parts.push(
          <span key={key++} className="underline decoration-zinc-500 underline-offset-2 text-zinc-200">
            {linkMatch[1]}
          </span>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function renderReleaseNotes(notes: string): ReactNode {
  const lines = notes.replace(/\r\n/g, '\n').split('\n');
  return lines.map((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) return <div key={idx} className="h-1" />;
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
    if (headingMatch) {
      return (
        <p key={idx} className="text-[11px] font-bold text-white pt-1.5 first:pt-0 break-words">
          {renderInlineMarkdown(headingMatch[2])}
        </p>
      );
    }
    const bulletMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (bulletMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1 min-w-0">
          <span className="text-zinc-500 shrink-0 leading-relaxed" aria-hidden="true">
            •
          </span>
          <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere] leading-relaxed">
            {renderInlineMarkdown(bulletMatch[1])}
          </span>
        </div>
      );
    }
    return (
      <p key={idx} className="break-words [overflow-wrap:anywhere] leading-relaxed">
        {renderInlineMarkdown(line)}
      </p>
    );
  });
}

const TAB_ORDER: ZeroNavTab[] = ['dial', 'dashboard', 'zerotube', 'schedules', 'support'];

function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('.zero-dial-surface, input, textarea, select')) return true;
  let el: Element | null = target;
  while (el && el !== document.body) {
    if (el.scrollWidth > el.clientWidth + 4) {
      const overflowX = window.getComputedStyle(el).overflowX;
      if (overflowX === 'auto' || overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export function App() {
  const store = useZeroStore();
  const [betaUiEnabled, setBetaUiEnabled] = useState<boolean>(getBetaUiEnabled);
  const [betaNavigationRequest, setBetaNavigationRequest] = useState<BetaNavigationRequest | null>(null);
  const [activeTab, setActiveTab] = useState<ZeroNavTab>('dial');
  const [showZeroTubeModal, setShowZeroTubeModal] = useState(false);
  const [rulesSectionOverride, setRulesSectionOverride] = useState<{
    section: 'schedules' | 'themes' | 'settings' | 'os_security' | 'support';
    key: number;
  } | null>(null);
  const [showBagModal, setShowBagModal] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [profileModalMode, setProfileModalMode] = useState<'welcome' | 'edit'>('welcome');
  const [showSessionFlexModal, setShowSessionFlexModal] = useState(false);
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(!store.onboardingComplete);
  const [suppressOnboardingForRestore, setSuppressOnboardingForRestore] = useState(false);
  const [showInteractiveTour, setShowInteractiveTour] = useState(false);
  const [exitToast, setExitToast] = useState(false);
  const [integrityViolation] = useState<string | null>(() => {
    const check = IntegrityEngine.verifyAuthorIntegrity();
    if (!check.ok || !check.signatureValid) {
      return (
        check.error ||
        'CRITICAL INTEGRITY VIOLATION: Author credits or support endpoints have been modified.'
      );
    }
    return null;
  });
  const [updateInfo, setUpdateInfo] = useState<AppUpdateReleaseInfo | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [backupNudgeDismissed, setBackupNudgeDismissed] = useState(false);
  const [globalReminderAlert, setGlobalReminderAlert] = useState<string | null>(null);
  const [globalReminderConfig, setGlobalReminderConfig] = useState<ActionReminderConfig>(getActionReminderConfig);
  const lastBackPressRef = useRef<number>(0);
  const hasAutoPromptedRef = useRef(false);
  const onBackActionRef = useRef<() => void>(() => {});
  const shellRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const swipeBlockedRef = useRef<boolean>(false);
  const activeTabRef = useRef<ZeroNavTab>(activeTab);
  const isLockedRef = useRef<boolean>(store.activeLock.isLocked);
  const isOnboardingActive =
    (showOnboardingWizard || !store.onboardingComplete) && !suppressOnboardingForRestore;
  const isReminderSuppressedRef = useRef<boolean>(
    store.activeLock.isLocked || isOnboardingActive || showInteractiveTour
  );
  useEffect(() => {
    return subscribeBetaUiEnabled(setBetaUiEnabled);
  }, []);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);
  useEffect(() => {
    swipeBlockedRef.current =
      store.activeLock.isLocked ||
      showZeroTubeModal ||
      showBagModal ||
      showPermissionModal ||
      showProfileModal ||
      showTicketModal ||
      showSessionFlexModal ||
      showOnboardingWizard ||
      showInteractiveTour ||
      Boolean(globalReminderAlert) ||
      showUpdateModal;
  }, [
    store.activeLock.isLocked,
    showZeroTubeModal,
    showBagModal,
    showPermissionModal,
    showProfileModal,
    showTicketModal,
    showSessionFlexModal,
    showOnboardingWizard,
    showInteractiveTour,
    globalReminderAlert,
    showUpdateModal,
  ]);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    const startGesture = (x: number, y: number, target: EventTarget | null) => {
      if (swipeBlockedRef.current || shouldIgnoreSwipeTarget(target)) {
        swipeStartRef.current.active = false;
        return;
      }
      swipeStartRef.current = { x, y, active: true };
    };

    const endGesture = (x: number, y: number) => {
      if (!swipeStartRef.current.active) return;
      const dx = x - swipeStartRef.current.x;
      const dy = y - swipeStartRef.current.y;
      swipeStartRef.current.active = false;
      if (swipeBlockedRef.current) return;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (absDx >= 64 && absDx > absDy * 1.4) {
        const currentIdx = TAB_ORDER.indexOf(activeTabRef.current);
        if (currentIdx === -1) return;
        const nextIdx = dx < 0 ? currentIdx + 1 : currentIdx - 1;
        if (nextIdx >= 0 && nextIdx < TAB_ORDER.length) {
          setActiveTab(TAB_ORDER[nextIdx]);
        }
      }
    };

    const cancelGesture = () => {
      swipeStartRef.current.active = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        cancelGesture();
        return;
      }
      const t = e.touches[0];
      startGesture(t.clientX, t.clientY, e.target);
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      endGesture(t.clientX, t.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      startGesture(e.clientX, e.clientY, e.target);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      endGesture(e.clientX, e.clientY);
    };

    shell.addEventListener('touchstart', onTouchStart, { passive: true });
    shell.addEventListener('touchend', onTouchEnd, { passive: true });
    shell.addEventListener('touchcancel', cancelGesture, { passive: true });
    shell.addEventListener('pointerdown', onPointerDown, { passive: true });
    shell.addEventListener('pointerup', onPointerUp, { passive: true });
    shell.addEventListener('pointercancel', cancelGesture, { passive: true });

    return () => {
      shell.removeEventListener('touchstart', onTouchStart);
      shell.removeEventListener('touchend', onTouchEnd);
      shell.removeEventListener('touchcancel', cancelGesture);
      shell.removeEventListener('pointerdown', onPointerDown);
      shell.removeEventListener('pointerup', onPointerUp);
      shell.removeEventListener('pointercancel', cancelGesture);
    };
  }, []);
  useEffect(() => {
    isLockedRef.current = store.activeLock.isLocked;
    isReminderSuppressedRef.current =
      store.activeLock.isLocked || isOnboardingActive || showInteractiveTour;
    if ((store.activeLock.isLocked || isOnboardingActive || showInteractiveTour) && globalReminderAlert) {
      setGlobalReminderAlert(null);
    }
  }, [store.activeLock.isLocked, isOnboardingActive, showInteractiveTour, globalReminderAlert]);

  useEffect(() => {
    if (!showProfileModal && suppressOnboardingForRestore) {
      setSuppressOnboardingForRestore(false);
    }
  }, [showProfileModal, suppressOnboardingForRestore]);

  const backupNudgeVisible =
    !backupNudgeDismissed &&
    !store.autoBackupEnabled &&
    IntegrityEngine.isWeeklyBackupDue(false, store.lastBackupTimestamp);

  useEffect(() => {
    const handleConfigUpdate = (e: CustomEvent<ActionReminderConfig>) => {
      if (e.detail) setGlobalReminderConfig(e.detail);
    };
    const handleAlert = (e: CustomEvent<{ text: string }>) => {
      if (isLockedRef.current || isReminderSuppressedRef.current) return;
      if (e.detail?.text) {
        setGlobalReminderAlert(e.detail.text);
      }
    };
    window.addEventListener('zero:action_reminder_config_updated', handleConfigUpdate as EventListener);
    window.addEventListener('zero:action_reminder_alert', handleAlert as EventListener);

    const interval = setInterval(() => {
      if (!isReminderSuppressedRef.current) {
        const current = getActionReminderConfig();
        if (shouldTriggerReminder(current)) {
          triggerActionReminder(undefined, current);
        }
      }
    }, 20000);

    return () => {
      window.removeEventListener('zero:action_reminder_config_updated', handleConfigUpdate as EventListener);
      window.removeEventListener('zero:action_reminder_alert', handleAlert as EventListener);
      clearInterval(interval);
    };
  }, [store.activeLock.isLocked]);

  // Native YouTube guard whitelist sync on startup
  useEffect(() => {
    void syncYouTubeGuardToNative();
  }, []);

  // Auto-updater check on launch (throttled to 24h)
  useEffect(() => {
    let active = true;
    checkForAppUpdate(false, store.appBuildInfo).then((info) => {
      if (active && info && isUpdatePromptDue()) {
        setUpdateInfo(info);
        setShowUpdateModal(true);
      }
    });
    return () => {
      active = false;
    };
  }, [store.appBuildInfo]);

  // Routine execution engine synchronization
  useEffect(() => {
    checkAndEnforceRoutines(store.schedules);
  }, [store.schedules]);

  useEffect(() => {
    const onResume = () => {
      checkAndEnforceRoutines(store.schedules);
    };
    window.addEventListener('focus', onResume);
    document.addEventListener('visibilitychange', onResume);
    return () => {
      window.removeEventListener('focus', onResume);
      document.removeEventListener('visibilitychange', onResume);
    };
  }, [store.schedules]);

  // Keep latest back-action callback fresh without re-registering listeners or history entries
  useEffect(() => {
    onBackActionRef.current = () => {
      if (globalReminderAlert) {
        setGlobalReminderAlert(null);
        return;
      }
      if (showTicketModal) {
        setShowTicketModal(false);
        return;
      }
      if (showProfileModal) {
        setShowProfileModal(false);
        return;
      }
      if (showBagModal) {
        setShowBagModal(false);
        return;
      }
      if (showPermissionModal) {
        setShowPermissionModal(false);
        return;
      }
      if (showSessionFlexModal) {
        setShowSessionFlexModal(false);
        return;
      }
      if (showUpdateModal) {
        setShowUpdateModal(false);
        return;
      }
      if (showZeroTubeModal || activeTab === 'zerotube') {
        setShowZeroTubeModal(false);
        if (activeTab === 'zerotube') {
          setActiveTab('dial');
        }
        return;
      }
      if (showInteractiveTour) {
        setShowInteractiveTour(false);
        return;
      }
      if (showOnboardingWizard) {
        return;
      }

      if (activeTab !== 'dial') {
        setActiveTab('dial');
        return;
      }

      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        try {
          ZeroBridge.exitApp();
        } catch {}
      } else {
        lastBackPressRef.current = now;
        setExitToast(true);
        setTimeout(() => setExitToast(false), 2000);
      }
    };
  }, [
    globalReminderAlert,
    showTicketModal,
    showProfileModal,
    showBagModal,
    showPermissionModal,
    showSessionFlexModal,
    showUpdateModal,
    showZeroTubeModal,
    showInteractiveTour,
    showOnboardingWizard,
    activeTab,
  ]);

  // ZERO Scorcia — handle native launcher shortcut deep-links
  useEffect(() => {
    const openScorciaApp = (appId: string | null | undefined) => {
      if (appId === 'catalog' || appId === 'docs' || appId === 'notes') {
        (window as unknown as { __pendingScorciaApp?: string }).__pendingScorciaApp = appId;
        setActiveTab('zerotube');
        window.dispatchEvent(new CustomEvent('zero-scorcia-open-tab', { detail: { appId } }));
      }
    };
    const onScorciaLaunch = (e: Event) => {
      const detail = (e as CustomEvent<{ appId?: string }>).detail;
      openScorciaApp(detail?.appId);
    };
    window.addEventListener('zero-scorcia-launch', onScorciaLaunch);
    void consumePendingNativeScorciaLaunch().then(openScorciaApp);
    return () => window.removeEventListener('zero-scorcia-launch', onScorciaLaunch);
  }, []);

  // Android Back Gesture & Navigation Stack Hierarchical Popping (registered once)
  useEffect(() => {
    const dispatchBack = () => onBackActionRef.current();

    const capApp = (
      window as unknown as {
        Capacitor?: {
          Plugins?: {
            App?: {
              addListener?: (
                ev: string,
                cb: () => void
              ) => Promise<{ remove?: () => void }>;
            };
          };
        };
      }
    ).Capacitor?.Plugins?.App;
    let removeListener: (() => void) | undefined;
    if (capApp?.addListener) {
      capApp.addListener('backButton', dispatchBack).then((sub) => {
        if (sub?.remove) removeListener = () => sub.remove?.();
      });
    }

    document.addEventListener('backbutton', dispatchBack);

    if (typeof window !== 'undefined') {
      window.history.pushState({ page: 'zero_root' }, '');
      const onPopState = () => {
        window.history.pushState({ page: 'zero_root' }, '');
        dispatchBack();
      };
      window.addEventListener('popstate', onPopState);
      return () => {
        if (removeListener) removeListener();
        document.removeEventListener('backbutton', dispatchBack);
        window.removeEventListener('popstate', onPopState);
      };
    }

    return () => {
      if (removeListener) removeListener();
      document.removeEventListener('backbutton', dispatchBack);
    };
  }, []);

  const handleOnboardingComplete = (
    profile: HabitCalibrationProfile,
    recommendedSchedules: RecurringSchedule[],
    recommendedBags: OccasionBag[]
  ) => {
    store.completeOnboarding({
      schedules: recommendedSchedules,
      bags: recommendedBags,
      profile,
    });
    localStorage.setItem('zero_habit_calibration_profile_v1', JSON.stringify(profile));

    if (!store.profile) {
      store.saveProfileAndClaimGift({
        displayName: 'Zero User',
        handle: 'focus',
        primaryMission: 'Deep Work',
        dailyGoalHours: profile.dailyReclaimTargetHours || 3,
        motto: profile.primaryGoal,
        avatarId: 'monk',
        accentColor: 'emerald',
      });
    }

    setShowOnboardingWizard(false);
    setShowInteractiveTour(true);
  };

  // Ask for required Android permissions upfront once onboarding & tour are finished (never stacked over Wizard/Tour)
  useEffect(() => {
    if (
      !hasAutoPromptedRef.current &&
      !showOnboardingWizard &&
      !showInteractiveTour &&
      store.onboardingComplete &&
      !store.activeLock.isLocked &&
      store.permissions.isNativeAndroid &&
      !store.permissions.strictReady
    ) {
      hasAutoPromptedRef.current = true;
      const timer = window.setTimeout(() => setShowPermissionModal(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, [
    showOnboardingWizard,
    showInteractiveTour,
    store.onboardingComplete,
    store.activeLock.isLocked,
    store.permissions.isNativeAndroid,
    store.permissions.strictReady,
  ]);

  const [restoreToast, setRestoreToast] = useState<string>('');

  const handleCloudRestoreSuccess = () => {
    setShowProfileModal(false);
    setActiveTab('dashboard');
    setRestoreToast('Cloud Backup Restored — Welcome back to Zero-Noise!');
    setTimeout(() => setRestoreToast(''), 4200);
  };

  const openInteractiveProfile = () => {
    setProfileModalMode(!store.profile && !store.hasClaimedFirstTimeParachute ? 'welcome' : 'edit');
    setShowProfileModal(true);
  };

  const isBespoke = store.interfaceStyle === 'bespoke' || store.interfaceStyle === 'minimalist' || store.interfaceStyle === 'minimal';
  const isFluentGlass = store.interfaceStyle === 'fluent_glass' || store.interfaceStyle === 'fluent';
  const isAetherial = store.interfaceStyle === 'aetherial';

  // If Lock is active, THE VOID takes over everything
  if (store.activeLock.isLocked) {
    return (
      <InterfaceStyleProvider
        interfaceStyle={store.interfaceStyle}
        setInterfaceStyle={store.setInterfaceStyle}
        materialYouSeed={store.materialYouSeed}
        setMaterialYouSeed={store.setMaterialYouSeed}
        materialYouAmoled={store.materialYouAmoled}
        setMaterialYouAmoled={store.setMaterialYouAmoled}
        themeConfig={store.themeConfig}
        setThemeConfig={store.setThemeConfig}
      >
        <Suspense fallback={<div className="min-h-screen bg-black" />}>
          {betaUiEnabled ? (
            <BetaVoidView
              activeLock={store.activeLock}
              parachuteMetrics={store.parachuteMetrics}
              activeBag={store.activeBag}
              profile={store.profile}
              onDeployParachute={store.deployParachute}
              onExtendLock={store.extendLock}
            />
          ) : isAetherial ? (
            <AetherialVoidView
              activeLock={store.activeLock}
              parachuteMetrics={store.parachuteMetrics}
              activeBag={store.activeBag}
              profile={store.profile}
              onDeployParachute={store.deployParachute}
              onExtendLock={store.extendLock}
            />
          ) : (
            <TheVoidView
              activeLock={store.activeLock}
              parachuteMetrics={store.parachuteMetrics}
              activeBag={store.activeBag}
              profile={store.profile}
              themeConfig={store.themeConfig}
              onDeployParachute={store.deployParachute}
              onExtendLock={store.extendLock}
            />
          )}
        </Suspense>
        {store.parachuteRewardEvent && (
        <ParachuteRewardAnimation
          reward={store.parachuteRewardEvent}
          onDismiss={store.dismissParachuteRewardAnimation}
        />
      )}
    </InterfaceStyleProvider>
    );
  }

  return (
    <InterfaceStyleProvider
      interfaceStyle={store.interfaceStyle}
      setInterfaceStyle={store.setInterfaceStyle}
      materialYouSeed={store.materialYouSeed}
      setMaterialYouSeed={store.setMaterialYouSeed}
      materialYouAmoled={store.materialYouAmoled}
      setMaterialYouAmoled={store.setMaterialYouAmoled}
      themeConfig={store.themeConfig}
      setThemeConfig={store.setThemeConfig}
    >
      {betaUiEnabled ? (
        <Suspense fallback={<div className="min-h-screen bg-[#0c1028]" />}>
          <BetaController
            store={store}
            navigationRequest={betaNavigationRequest}
            onOpenProfileModal={openInteractiveProfile}
            onOpenBagDrawer={() => {
              store.refreshInstalledApps();
              setShowBagModal(true);
            }}
            onOpenTicketModal={() => setShowTicketModal(true)}
            onOpenPermissionGate={() => {
              store.refreshPermissions();
              setShowPermissionModal(true);
            }}
            onRestoreSuccess={handleCloudRestoreSuccess}
            onRecalibrateHabitProfile={() => setShowOnboardingWizard(true)}
            tipSkipRemaining={store.tipSkipRemaining}
            onResetTipPromptBlock={store.resetTipPromptBlock}
            isDeveloper={store.isDeveloper}
            nextCloudReminderInfo={store.nextCloudReminderInfo}
          />
        </Suspense>
      ) : isAetherial ? (
        <Suspense fallback={<div className="min-h-screen bg-[#11131b]" />}>
          <AetherialController
            store={store}
            onOpenProfileModal={openInteractiveProfile}
            onOpenBagDrawer={() => {
              store.refreshInstalledApps();
              setShowBagModal(true);
            }}
            onRestoreSuccess={handleCloudRestoreSuccess}
            onRecalibrateHabitProfile={() => setShowOnboardingWizard(true)}
            tipSkipRemaining={store.tipSkipRemaining}
            onResetTipPromptBlock={store.resetTipPromptBlock}
            isDeveloper={store.isDeveloper}
            nextCloudReminderInfo={store.nextCloudReminderInfo}
          />
        </Suspense>
      ) : (
        <div ref={shellRef} className="min-h-screen zero-app-shell flex flex-col justify-between relative selection:bg-white selection:text-black">
          <AmbientBackground />

          {/* Top Status Bar Safe-Area Scrim */}
          <div
            aria-hidden="true"
            data-frosted-chrome="true"
            className={`fixed top-0 left-0 right-0 z-40 zero-top-scrim pointer-events-none ${
              isBespoke ? '' : 'backdrop-blur-md'
            }`}
            style={{ height: 'var(--zero-safe-top)' }}
          />

          {/* Main Content Area */}
          <main
            className="relative z-10 flex-1 flex flex-col justify-start"
            style={{
              paddingTop: 'var(--zero-safe-top)',
              paddingBottom: 'var(--zero-safe-bottom)',
            }}
          >
            <div key={activeTab} className="zn-view-enter flex-1 flex flex-col">
            {activeTab === 'dial' && (
              <LockDialView
                onIgnite={integrityViolation ? () => false : store.igniteSession}
                parachuteMetrics={store.parachuteMetrics}
                activeBag={store.activeBag}
                permissions={store.permissions}
                profile={store.profile}
                customHashtags={store.customHashtags}
                onAddCustomHashtag={store.addCustomHashtag}
                isZeroSupporter={store.isZeroSupporter}
                sessions={store.sessions}
                hasClaimedFirstTimeParachute={store.hasClaimedFirstTimeParachute}
                todayReclaimedHours={store.todayReclaimedHours}
                justEarnedParachute={store.justEarnedParachute}
                showWeeklyBackupBanner={store.weeklyBackupDue}
                cloudReminderInterval={store.cloudReminderInterval}
                isCloudBusy={store.isCloudBusy}
                onOneTapUpload={store.oneTapCloudUpload}
                onOneTapSave={store.oneTapSaveBackup}
                onExportZbakData={store.exportZbakData}
                onOpenTicketModal={() => setShowTicketModal(true)}
                onOpenBagDrawer={() => {
                  store.refreshInstalledApps();
                  setShowBagModal(true);
                }}
                onOpenPermissionGate={() => {
                  store.refreshPermissions();
                  setShowPermissionModal(true);
                }}
                onOpenProfileModal={openInteractiveProfile}
                onOpenThemes={() => {
                  setRulesSectionOverride({ section: 'themes', key: Date.now() });
                  setActiveTab('schedules');
                }}
                onOpenManualBackup={() => {
                  setRulesSectionOverride({ section: 'settings', key: Date.now() });
                  setActiveTab('schedules');
                }}
              />
            )}

            {activeTab === 'dashboard' && (
              <Suspense fallback={null}>
                <ParachuteDashboardView
                  parachuteMetrics={store.parachuteMetrics}
                  ledger={store.ledger}
                  sessions={store.sessions}
                  profile={store.profile}
                  themeConfig={store.themeConfig}
                  widgetsConfig={store.widgetsConfig}
                  onWidgetsConfigChange={store.setWidgetsConfig}
                  isZeroSupporter={store.isZeroSupporter}
                  hasClaimedFirstTimeParachute={store.hasClaimedFirstTimeParachute}
                  todayReclaimedHours={store.todayReclaimedHours}
                  justEarnedParachute={store.justEarnedParachute}
                  onOpenProfileModal={openInteractiveProfile}
                  onOpenTicketModal={() => setShowTicketModal(true)}
                />
              </Suspense>
            )}

            {(activeTab === 'schedules' || activeTab === 'support') && (
              <Suspense fallback={null}>
                <SchedulesDonateView
                  schedules={store.schedules}
                  permissions={store.permissions}
                  appBuildInfo={store.appBuildInfo}
                  environmentSecurity={store.environmentSecurity}
                  onRefreshPermissions={store.refreshPermissions}
                  onToggleSchedule={store.toggleSchedule}
                  onToggleScheduleBurnTheBoats={store.toggleScheduleBurnTheBoats}
                  onAddSchedule={store.addSchedule}
                  onUpdateSchedule={store.updateSchedule}
                  onDeleteSchedule={store.deleteSchedule}
                  onTriggerTestWarning={store.triggerTestWarning}
                  themeConfig={store.themeConfig}
                  onThemeConfigChange={store.setThemeConfig}
                  interfaceStyle={store.interfaceStyle}
                  onInterfaceStyleChange={store.setInterfaceStyle}
                  materialYouSeed={store.materialYouSeed}
                  onMaterialYouSeedChange={store.setMaterialYouSeed}
                  materialYouAmoled={store.materialYouAmoled}
                  onMaterialYouAmoledChange={store.setMaterialYouAmoled}
                  sectionOverride={rulesSectionOverride}
                  viewMode={activeTab === 'support' ? 'support' : 'settings_os'}
                  sleepFarmingMode={store.sleepFarmingMode}
                  onSleepFarmingModeChange={store.setSleepFarmingMode}
                  onExportZbakData={store.exportZbakData}
                  onOneTapSaveBackup={store.oneTapSaveBackup}
                  onImportData={store.importData}
                  onResetData={store.resetAllData}
                  cloudBackupStatus={store.cloudBackupStatus}
                  cloudReminderInterval={store.cloudReminderInterval}
                  lastCloudUploadTimestamp={store.lastCloudUploadTimestamp}
                  nextCloudReminderInfo={store.nextCloudReminderInfo}
                  onCloudReminderIntervalChange={store.setCloudReminderInterval}
                  isCloudBusy={store.isCloudBusy}
                  onEnableCloudAutoBackup={store.enableCloudAutoBackup}
                  onDisableCloudAutoBackup={store.disableCloudAutoBackup}
                  onOneTapCloudUpload={store.oneTapCloudUpload}
                  onRestoreFromCloudPicker={store.restoreBackupFromCloudPicker}
                  onRestoreSuccess={handleCloudRestoreSuccess}
                  tipSkipRemaining={store.tipSkipRemaining}
                  onResetTipPromptBlock={store.resetTipPromptBlock}
                  profile={store.profile}
                  isZeroSupporter={store.isZeroSupporter}
                  isDeveloper={store.isDeveloper}
                  remainingEscapeTickets={store.parachuteMetrics.currentBalance}
                  hasClaimedFirstTimeParachute={store.hasClaimedFirstTimeParachute}
                  hasClaimedFirstDonationParachute={store.hasClaimedFirstDonationParachute}
                  onOpenProfileModal={openInteractiveProfile}
                  onClaimFirstDonationBonus={store.claimFirstDonationBonus}
                  onActivateDonorToken={store.activateDonorUnlockToken}
                  onBurnAllEscapeTickets={store.burnAllEscapeTickets}
                  onRecalibrateHabitProfile={() => setShowOnboardingWizard(true)}
                />
              </Suspense>
            )}
            </div>
          </main>

          {/* Bottom Navigation Dock */}
          <LiquidDock
            activeTab={activeTab}
            ticketCount={store.parachuteMetrics.currentBalance}
            onSelectTab={setActiveTab}
          />
        </div>
      )}

      {/* 5-Minute Pre-Lock Heads-Up Warning Banner */}
      {store.preLockAlert && (
        <div
          className="fixed left-4 right-4 z-50 max-w-md mx-auto zn-modal-enter"
          style={{ top: 'calc(0.75rem + var(--zero-safe-top))' }}
        >
          <ObsidianCard
            ambientGlow={!isBespoke}
            className={isBespoke || isFluentGlass ? 'font-sans' : 'font-mono shadow-2xl'}
            headerClassName={
              isBespoke
                ? 'p-3.5 flex items-center justify-between gap-3'
                : 'p-3 flex items-center justify-between gap-2.5'
            }
            headerContent={
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={
                      isFluentGlass
                        ? 'liquid-squircle'
                        : `w-9 h-9 obsidian-icon-box flex items-center justify-center shrink-0 ${
                            isBespoke ? 'rounded-md' : 'rounded-xl'
                          }`
                    }
                    style={
                      isFluentGlass
                        ? undefined
                        : { color: isBespoke ? '#3B82F6' : 'var(--accent-hex, #FFFFFF)' }
                    }
                  >
                    <BellRing size={17} strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`text-xs uppercase tracking-wider ${
                        isBespoke || isFluentGlass ? 'font-semibold' : 'font-black'
                      }`}
                      style={{
                        color: isFluentGlass
                          ? 'var(--liquid-accent-tint, var(--accent-primary))'
                          : isBespoke
                          ? '#60A5FA'
                          : 'var(--accent-hex, #FFFFFF)',
                      }}
                    >
                      Heads-up: Lock Starts in{' '}
                      <span className="font-mono tabular-nums">
                        {store.preLockAlert.minutesLeft}m
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-300 truncate">
                      &ldquo;{store.preLockAlert.scheduleName}&rdquo; is about to engage The Void.
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => store.triggerTestWarning('')}
                  className={`p-1.5 border text-zinc-400 hover:text-white shrink-0 ${
                    isFluentGlass
                      ? 'rounded-xl liquid-pill border-transparent'
                      : isBespoke
                      ? 'rounded-md bg-neutral-950 border-neutral-800 transition-colors duration-75'
                      : 'rounded-xl bg-zinc-900 border-white/10'
                  }`}
                  aria-label="Dismiss Heads-up Warning"
                >
                  <X size={15} strokeWidth={1.75} />
                </button>
              </>
            }
          />
        </div>
      )}

      {/* Cloud Restore Confirmation Toast */}
      {restoreToast && (
        <div
          className="fixed left-4 right-4 z-50 max-w-md mx-auto zn-modal-enter"
          style={{ top: 'calc(0.75rem + var(--zero-safe-top))' }}
        >
          <ObsidianCard
            data-amoled-banner="true"
            accentOverride={{ hex: '#8B5CF6', rgb: '139, 92, 246' }}
            ambientGlow={!isBespoke}
            className={
              isBespoke || isFluentGlass ? 'font-sans text-xs' : 'font-mono text-xs shadow-2xl'
            }
            headerClassName="p-3 flex items-center justify-between gap-2"
            style={
              isBespoke || isFluentGlass
                ? undefined
                : {
                    backgroundColor: '#000000',
                    borderColor: 'rgba(139, 92, 246, 0.7)',
                    color: '#FFFFFF',
                  }
            }
            headerContent={
              <>
                <span className="amoled-banner-title font-bold">{restoreToast}</span>
                <button
                  type="button"
                  onClick={() => setRestoreToast('')}
                  className="p-1 text-zinc-400 hover:text-white shrink-0"
                  aria-label="Dismiss Cloud Restore Notification"
                >
                  <X size={14} strokeWidth={1.75} />
                </button>
              </>
            }
          />
        </div>
      )}

      {/* Shared Modals (Available across all interface styles including Aetherial Focus) */}
      <Suspense fallback={null}>
        {showBagModal && (
          <BagDrawerModal
            isOpen={showBagModal}
            bags={store.bags}
            activeBagId={store.activeBagId}
            installedApps={store.installedApps}
            environmentSecurity={store.environmentSecurity}
            onClose={() => setShowBagModal(false)}
            onSelectActiveBag={store.setActiveBagId}
            onUpdateBag={store.updateBag}
            onToggleBagApp={store.toggleBagApp}
            onUpdateBagAppRule={store.updateBagAppRule}
            onCreateCustomBag={store.createCustomBag}
            onDeleteCustomBag={store.deleteCustomBag}
            onRefreshInstalledApps={store.refreshInstalledApps}
          />
        )}

        {showPermissionModal && (
          <PermissionGateModal
            isOpen={showPermissionModal}
            permissions={store.permissions}
            onClose={() => setShowPermissionModal(false)}
            onRefresh={store.refreshPermissions}
            onProceedReady={() => setShowPermissionModal(false)}
          />
        )}

        {store.postSessionTipPrompt && (
          <TipAfterSessionModal
            completedSession={store.postSessionTipPrompt}
            hasClaimedFirstDonationParachute={store.hasClaimedFirstDonationParachute}
            onClaimFirstDonationBonus={store.claimFirstDonationBonus}
            onShareResults={() => {
              store.dismissPostSessionTipPrompt();
              setShowSessionFlexModal(true);
            }}
            onDismiss={store.dismissPostSessionTipPrompt}
            onBlockFiveSessions={store.blockTipPromptForFiveSessions}
          />
        )}

        {showSessionFlexModal && (
          <ShareStatsModal
            isOpen={showSessionFlexModal}
            sessions={store.sessions}
            parachuteMetrics={store.parachuteMetrics}
            currentStreak={store.currentStreak}
            profile={store.profile}
            themeConfig={store.themeConfig}
            isZeroSupporter={store.isZeroSupporter}
            onClose={() => setShowSessionFlexModal(false)}
          />
        )}

        {showProfileModal && (
          <ProfileModal
            isOpen={showProfileModal}
            mode={profileModalMode}
            initialProfile={store.profile}
            hasClaimedFirstTimeParachute={store.hasClaimedFirstTimeParachute}
            isZeroSupporter={store.isZeroSupporter}
            sessions={store.sessions}
            totalReclaimedHours={store.parachuteMetrics.totalReclaimedHours}
            themeConfig={store.themeConfig}
            onThemeConfigChange={store.setThemeConfig}
            customHashtags={store.customHashtags}
            onAddCustomHashtag={store.addCustomHashtag}
            isCloudBusy={store.isCloudBusy}
            environmentSecurity={store.environmentSecurity}
            onRestoreFromCloud={store.restoreBackupFromCloudPicker}
            onRestoreSuccess={handleCloudRestoreSuccess}
            onSaveProfile={store.saveProfileAndClaimGift}
            onClose={() => {
              setShowProfileModal(false);
              if (profileModalMode === 'welcome') {
                store.dismissWelcomePrompt();
              }
            }}
          />
        )}

        {showTicketModal &&
          (betaUiEnabled ? (
            <BetaEscapeCardModal
              isOpen={showTicketModal}
              ticketCount={store.parachuteMetrics.currentBalance}
              parachuteMetrics={store.parachuteMetrics}
              onClose={() => setShowTicketModal(false)}
              onOpenProfile={() => {
                setShowTicketModal(false);
                openInteractiveProfile();
              }}
              onOpenSupport={() => {
                setShowTicketModal(false);
                setBetaNavigationRequest({ target: 'support', key: Date.now() });
              }}
              onOpenInsights={() => {
                setShowTicketModal(false);
                setBetaNavigationRequest({ target: 'insights', key: Date.now() });
              }}
            />
          ) : (
            <EscapeTicketModal
              isOpen={showTicketModal}
              ticketCount={store.parachuteMetrics.currentBalance}
              parachuteMetrics={store.parachuteMetrics}
              profile={store.profile}
              isZeroSupporter={store.isZeroSupporter}
              hasClaimedFirstTimeParachute={store.hasClaimedFirstTimeParachute}
              hasClaimedFirstDonationParachute={store.hasClaimedFirstDonationParachute}
              onClose={() => setShowTicketModal(false)}
              onOpenProfile={() => {
                setShowTicketModal(false);
                openInteractiveProfile();
              }}
              onOpenSupport={() => {
                setShowTicketModal(false);
                setActiveTab('support');
              }}
              onOpenInsights={() => {
                setShowTicketModal(false);
                setActiveTab('dashboard');
              }}
            />
          ))}

        {(showZeroTubeModal || activeTab === 'zerotube') && (
          <ZeroTubeModal
            isOpen={showZeroTubeModal || activeTab === 'zerotube'}
            initialTab={activeTab === 'zerotube' ? 'suite' : 'catalog'}
            onClose={() => {
              setShowZeroTubeModal(false);
              if (activeTab === 'zerotube') {
                setActiveTab('dial');
              }
            }}
            onOpenSettingsStudio={() => {
              setShowZeroTubeModal(false);
              setRulesSectionOverride({ section: 'settings', key: Date.now() });
              setActiveTab('schedules');
            }}
          />
        )}

        {/* Integrity Violation Unremovable Banner */}
        {integrityViolation && (
          <div className="fixed top-0 left-0 right-0 z-50 p-4 bg-red-950 border-b border-red-500 text-white flex items-center justify-between gap-3 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={20} className="text-red-400 shrink-0" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-200">
                  Tamper Alert: Integrity Verification Failed
                </h4>
                <p className="text-[11px] text-red-300">
                  Official author constants or support endpoints have been modified. Focus blocking actions are locked.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* FTUE Theme-First & Habit Calibration Wizard */}
        {(showOnboardingWizard || !store.onboardingComplete) && !suppressOnboardingForRestore && (
          <OnboardingWizard
            themeConfig={store.themeConfig}
            setThemeConfig={store.setThemeConfig}
            interfaceStyle={store.interfaceStyle}
            setInterfaceStyle={store.setInterfaceStyle}
            installedApps={store.installedApps}
            onComplete={handleOnboardingComplete}
            onOpenRestore={() => {
              setSuppressOnboardingForRestore(true);
              setShowOnboardingWizard(false);
              openInteractiveProfile();
            }}
            onRestoreFromCloudPicker={async () => {
              const res = await store.restoreBackupFromCloudPicker();
              if (res.ok) {
                setSuppressOnboardingForRestore(false);
                setShowOnboardingWizard(false);
              }
              return res;
            }}
            onRestoreFromFile={async (content: string) => {
              const res = store.importData(content);
              if (res.ok) {
                setSuppressOnboardingForRestore(false);
                setShowOnboardingWizard(false);
              }
              return res;
            }}
          />
        )}

        {/* 4-Step Interactive Tour */}
        {showInteractiveTour && (
          <InteractiveTour
            onComplete={() => setShowInteractiveTour(false)}
            onNavigateTab={setActiveTab}
          />
        )}

        {/* Mindful Closure: What Did You Build? Victory Card */}
        {store.victorySession && (
          <SessionVictoryModal
            durationSeconds={store.victorySession.durationSeconds}
            sessionTag={store.victorySession.tag}
            onSave={(note, rating) => {
              store.saveSessionReflection(store.victorySession!.id, note, rating);
            }}
            onDismiss={() => {
              store.dismissVictoryModal();
            }}
          />
        )}

        {/* Global In-App Movement Reminder Alert */}
        {globalReminderAlert && !isOnboardingActive && !showInteractiveTour && (
          <ActionReminderAlertModal
            text={globalReminderAlert}
            voiceEnabled={globalReminderConfig.voiceEnabled}
            onDismiss={() => setGlobalReminderAlert(null)}
          />
        )}
      </Suspense>

      {/* 2-Second Swipe Again to Exit Toast */}
      {exitToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="px-4 py-2 rounded-full bg-zinc-900/95 border border-zinc-700 text-xs font-medium text-white shadow-xl flex items-center gap-2 zn-modal-enter">
            <span>Swipe back again to exit Zero-Noise</span>
          </div>
        </div>
      )}

      {/* 7-Day Recurring Local Backup Reminder Nudge */}
      {backupNudgeVisible && (
        <div className="fixed bottom-24 right-4 z-40 max-w-sm pointer-events-auto zn-modal-enter">
          <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-700 shadow-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Upload size={14} className="text-blue-400" />
                Backup Due (7 Days)
              </span>
              <button
                type="button"
                onClick={() => setBackupNudgeDismissed(true)}
                className="text-zinc-500 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-[11px] text-zinc-300 leading-snug">
              Your discipline stats and Escape Tickets are stored locally. Export a .zbak backup to prevent data loss.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setBackupNudgeDismissed(true);
                  store.exportZbakData();
                }}
                className="flex-1 py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold text-center"
              >
                Save .zbak
              </button>
              <button
                type="button"
                onClick={() => setBackupNudgeDismissed(true)}
                className="py-1.5 px-3 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white text-xs"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auto-Updater Release Prompt Modal */}
      {showUpdateModal && updateInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="max-w-md w-full bg-zinc-950 border border-zinc-700 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 overflow-hidden">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-800">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 shrink-0">
                  <Download size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">Update Available: v{updateInfo.latestVersion}</h3>
                  <p className="text-[11px] text-zinc-400 truncate">Current version: v{updateInfo.currentVersion}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  recordUpdatePromptShown();
                  setShowUpdateModal(false);
                }}
                aria-label="Close update modal"
                className="p-1 text-zinc-400 hover:text-white shrink-0"
              >
                <X size={16} />
              </button>
            </div>
            <div className="text-xs text-zinc-300 max-h-44 overflow-y-auto overflow-x-hidden space-y-1 p-3 rounded-xl bg-zinc-900 border border-zinc-800 font-sans break-words">
              {renderReleaseNotes(updateInfo.releaseNotes || '')}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  recordUpdatePromptShown();
                  setShowUpdateModal(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
              >
                Remind Me in 7 Days
              </button>
              <a
                href={updateInfo.apkDownloadUrl || updateInfo.htmlUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  handleOpenExternalUrl(e, updateInfo.apkDownloadUrl || updateInfo.htmlUrl);
                  recordUpdatePromptShown();
                  setShowUpdateModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Download size={14} />
                <span>Download APK</span>
              </a>
            </div>
          </div>
        </div>
      )}
      {store.parachuteRewardEvent && (
        <ParachuteRewardAnimation
          reward={store.parachuteRewardEvent}
          onDismiss={store.dismissParachuteRewardAnimation}
        />
      )}
    </InterfaceStyleProvider>
  );
}

export default App;
