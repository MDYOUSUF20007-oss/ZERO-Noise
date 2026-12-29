import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { useZeroStore } from '../store/useZeroStore';
import type { CloudReminderScheduleInfo } from '../core/integrity/IntegrityEngine';
import type { SessionTag } from '../types';
import { BetaFocusView } from './BetaFocusView';
import { BetaInsightsView } from './BetaInsightsView';
import { BetaDock, type BetaNavTab } from './BetaDock';
import { BetaMenuModal } from './BetaMenuModal';
import {
  getBetaThemeId,
  getBetaThemePalette,
  setBetaThemeId,
  setBetaUiEnabled,
  subscribeBetaThemeId,
  type BetaThemeId,
} from './betaPrefs';
import { ProfileAvatar } from '../components/ProfileAvatar';
import { haptics } from '../utils/haptics';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  Heart,
  Palette,
  RotateCcw,
  Settings,
  Shield,
  Ticket,
  User,
} from '../icons';

const SchedulesDonateView = lazy(() =>
  import('../components/SchedulesDonateView').then((m) => ({
    default: m.SchedulesDonateView,
  }))
);
const ZeroTubeModal = lazy(() =>
  import('../components/ZeroTubeModal').then((m) => ({
    default: m.ZeroTubeModal,
  }))
);

type OverlaySection = 'schedules' | 'themes' | 'settings' | 'os_security' | 'support';

export type BetaNavigationTarget =
  | 'focus'
  | 'insights'
  | 'profile'
  | 'support'
  | 'settings'
  | 'themes'
  | 'schedules'
  | 'lyceum';

export interface BetaNavigationRequest {
  target: BetaNavigationTarget;
  key: number;
}

export interface BetaControllerProps {
  store: ReturnType<typeof useZeroStore>;
  onOpenProfileModal: () => void;
  onOpenBagDrawer: () => void;
  onOpenTicketModal: () => void;
  onOpenPermissionGate: () => void;
  onRestoreSuccess?: () => void;
  onRecalibrateHabitProfile?: () => void;
  tipSkipRemaining?: number;
  onResetTipPromptBlock?: () => void;
  isDeveloper?: boolean;
  nextCloudReminderInfo?: CloudReminderScheduleInfo | null;
  navigationRequest?: BetaNavigationRequest | null;
}

const SECTION_TITLES: Record<OverlaySection, string> = {
  settings: 'Settings',
  themes: 'Themes & Styles',
  schedules: 'Schedules',
  os_security: 'OS Security',
  support: 'Support Zero',
};

const TAB_LABELS: Record<BetaNavTab, string> = {
  focus: 'Focus',
  insights: 'Insights',
  lyceum: 'Zero Lyceum',
  profile: 'Profile',
};

export const BetaController: React.FC<BetaControllerProps> = ({
  store,
  onOpenProfileModal,
  onOpenBagDrawer,
  onOpenTicketModal,
  onOpenPermissionGate,
  onRestoreSuccess,
  onRecalibrateHabitProfile,
  tipSkipRemaining = 0,
  onResetTipPromptBlock,
  isDeveloper = false,
  nextCloudReminderInfo = null,
  navigationRequest = null,
}) => {
  const [activeTab, setActiveTab] = useState<BetaNavTab>('focus');
  const [showMenu, setShowMenu] = useState(false);
  const [overlay, setOverlay] = useState<{
    section: OverlaySection;
    key: number;
  } | null>(null);
  const [showZeroLyceum, setShowZeroLyceum] = useState(false);
  const [betaThemeId, setBetaThemeIdState] = useState<BetaThemeId>(getBetaThemeId);

  // Item 8: Lifted Focus state preserved across tab switches
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [selectedTag, setSelectedTag] = useState<SessionTag>('Deep Work');
  const [burnBoatsArmed, setBurnBoatsArmed] = useState<boolean>(false);

  const rootScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => subscribeBetaThemeId(setBetaThemeIdState), []);
  const betaPalette = getBetaThemePalette(betaThemeId);

  const openSection = (section: OverlaySection) => {
    setOverlay((prev) => ({ section, key: (prev?.key ?? 0) + 1 }));
  };

  // Item 4: Handle external Beta-aware navigation requests (e.g. from BetaEscapeCardModal)
  useEffect(() => {
    if (!navigationRequest) return;
    const { target } = navigationRequest;
    setShowMenu(false);
    if (target === 'lyceum') {
      setOverlay(null);
      setShowZeroLyceum(true);
      return;
    }
    setShowZeroLyceum(false);
    if (target === 'focus' || target === 'insights' || target === 'profile') {
      setOverlay(null);
      setActiveTab(target);
      return;
    }
    openSection(target);
  }, [navigationRequest?.key, navigationRequest?.target]);

  // Item 9: Reset scroll position when switching tabs or opening/closing overlays
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    rootScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, overlay?.section, overlay?.key, showZeroLyceum]);

  const handleSwitchToClassic = () => {
    haptics.tick(720);
    setBetaUiEnabled(false);
  };

  const backLabel = `Back to ${TAB_LABELS[activeTab] ?? 'Focus'}`;

  // Full-screen overlay for Settings / Themes / Schedules / Support
  if (overlay) {
    return (
      <div
        className="min-h-[100dvh] flex flex-col text-white font-sans"
        style={{
          background: `radial-gradient(ellipse 90% 34% at 50% 0%, rgba(${betaPalette.accentRgb}, 0.22) 0%, transparent 70%), ${betaPalette.cardBg}`,
        }}
      >
        <style>{`
          .beta-overlay-embed > div.flex-col {
            padding-top: 0.25rem;
            padding-left: 0;
            padding-right: 0;
          }
          .beta-overlay-embed > div.flex-col > div:first-child {
            display: none;
          }
        `}</style>
        <header
          className="sticky top-0 z-40 border-b border-white/[0.08] backdrop-blur-xl select-none"
          style={{
            background: `linear-gradient(180deg, rgba(${betaPalette.accentRgb}, 0.14) 0%, rgba(10, 12, 18, 0.88) 100%)`,
            paddingTop: 'var(--zero-safe-top, 0px)',
          }}
        >
          <div className="h-14 px-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                haptics.tick(760);
                setOverlay(null);
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white/90 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft size={15} />
              <span>{backLabel}</span>
            </button>
            <span
              className="text-[11px] font-semibold tracking-[0.1em] uppercase truncate"
              style={{ color: `rgba(${betaPalette.accentRgb}, 0.88)` }}
            >
              {SECTION_TITLES[overlay.section]}
            </span>
          </div>
        </header>

        <main
          className="beta-overlay-embed flex-1 px-4 py-4 max-w-xl w-full mx-auto"
          style={{ paddingBottom: 'calc(32px + var(--zero-safe-bottom, 0px))' }}
        >
          <Suspense
            fallback={
              <div
                className="py-16 text-center text-xs"
                style={{ color: `rgba(${betaPalette.accentRgb}, 0.72)` }}
              >
                Loading…
              </div>
            }
          >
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
              sectionOverride={overlay}
              viewMode={overlay.section === 'support' ? 'support' : 'settings_os'}
              sleepFarmingMode={store.sleepFarmingMode}
              onSleepFarmingModeChange={store.setSleepFarmingMode}
              onExportZbakData={store.exportZbakData}
              onOneTapSaveBackup={store.oneTapSaveBackup}
              onImportData={store.importData}
              onResetData={store.resetAllData}
              cloudBackupStatus={store.cloudBackupStatus}
              cloudReminderInterval={store.cloudReminderInterval}
              lastCloudUploadTimestamp={store.lastCloudUploadTimestamp}
              nextCloudReminderInfo={nextCloudReminderInfo ?? undefined}
              onCloudReminderIntervalChange={store.setCloudReminderInterval}
              isCloudBusy={store.isCloudBusy}
              onEnableCloudAutoBackup={store.enableCloudAutoBackup}
              onDisableCloudAutoBackup={store.disableCloudAutoBackup}
              onOneTapCloudUpload={store.oneTapCloudUpload}
              onRestoreFromCloudPicker={store.restoreBackupFromCloudPicker}
              onRestoreSuccess={onRestoreSuccess}
              tipSkipRemaining={tipSkipRemaining}
              onResetTipPromptBlock={onResetTipPromptBlock}
              profile={store.profile}
              isZeroSupporter={store.isZeroSupporter}
              isDeveloper={isDeveloper}
              remainingEscapeTickets={store.parachuteMetrics.currentBalance}
              hasClaimedFirstTimeParachute={store.hasClaimedFirstTimeParachute}
              hasClaimedFirstDonationParachute={store.hasClaimedFirstDonationParachute}
              onOpenProfileModal={onOpenProfileModal}
              onClaimFirstDonationBonus={store.claimFirstDonationBonus}
              onActivateDonorToken={store.activateDonorUnlockToken}
              onBurnAllEscapeTickets={store.burnAllEscapeTickets}
              onRecalibrateHabitProfile={onRecalibrateHabitProfile}
            />
          </Suspense>
        </main>
      </div>
    );
  }

  // Full-screen Zero Lyceum overlay
  if (showZeroLyceum) {
    return (
      <div
        className="min-h-[100dvh]"
        style={{ background: betaPalette.cardBg }}
      >
        <Suspense
          fallback={
            <div
              className="min-h-[100dvh] flex items-center justify-center text-xs"
              style={{ color: `rgba(${betaPalette.accentRgb}, 0.72)` }}
            >
              Opening Zero Lyceum…
            </div>
          }
        >
          <ZeroTubeModal
            isOpen={showZeroLyceum}
            initialTab="suite"
            onClose={() => setShowZeroLyceum(false)}
            onOpenSettingsStudio={() => {
              setShowZeroLyceum(false);
              openSection('settings');
            }}
          />
        </Suspense>
      </div>
    );
  }

  const profileName = store.profile?.displayName?.trim() || 'Zero User';
  const normalizedHandle = store.profile?.handle?.trim().replace(/^@+/, '') ?? '';
  const profileHandle = normalizedHandle ? `@${normalizedHandle}` : 'Minimal UI · Beta';

  const profileActions = [
    {
      id: 'edit-profile',
      label: 'Edit Profile',
      subtitle: 'Name, mission & avatar',
      icon: User,
      onClick: onOpenProfileModal,
    },
    {
      id: 'tickets',
      label: 'Escape Credits',
      subtitle: `${store.parachuteMetrics.currentBalance} available`,
      icon: Ticket,
      onClick: onOpenTicketModal,
    },
    {
      id: 'permissions',
      label: 'Permissions & Guard',
      subtitle: store.permissions.strictReady ? 'Strict guard ready' : 'Review Android access',
      icon: Shield,
      onClick: onOpenPermissionGate,
    },
    {
      id: 'schedules',
      label: 'Schedules',
      subtitle: 'Recurring deep focus locks',
      icon: Calendar,
      onClick: () => openSection('schedules'),
    },
    {
      id: 'themes',
      label: 'Themes & Styles',
      subtitle: 'Colors and classic appearance',
      icon: Palette,
      onClick: () => openSection('themes'),
    },
    {
      id: 'settings',
      label: 'Settings & Backup',
      subtitle: 'Cloud sync, rules & data',
      icon: Settings,
      onClick: () => openSection('settings'),
    },
    {
      id: 'lyceum',
      label: 'Zero Lyceum',
      subtitle: 'Distraction-free study suite',
      icon: GraduationCap,
      onClick: () => setShowZeroLyceum(true),
    },
    {
      id: 'support',
      label: 'Support Zero',
      subtitle: 'Perks, credits & updates',
      icon: Heart,
      onClick: () => openSection('support'),
    },
  ];

  return (
    <div
      ref={rootScrollRef}
      className="min-h-[100dvh] w-full flex flex-col relative text-white font-sans"
      style={{ background: betaPalette.cardBg }}
    >
      {activeTab === 'focus' && (
        <BetaFocusView
          onIgnite={store.igniteSession}
          parachuteMetrics={store.parachuteMetrics}
          activeBag={store.activeBag}
          profile={store.profile}
          sessions={store.sessions}
          customHashtags={store.customHashtags}
          onAddCustomHashtag={store.addCustomHashtag}
          onOpenProfileModal={onOpenProfileModal}
          onOpenBagDrawer={onOpenBagDrawer}
          onOpenTicketModal={onOpenTicketModal}
          onOpenMenu={() => setShowMenu(true)}
          palette={betaPalette}
          durationMinutes={durationMinutes}
          onDurationMinutesChange={setDurationMinutes}
          selectedTag={selectedTag}
          onSelectedTagChange={setSelectedTag}
          burnBoatsArmed={burnBoatsArmed}
          onBurnBoatsArmedChange={setBurnBoatsArmed}
        />
      )}

      {activeTab === 'insights' && (
        <BetaInsightsView
          parachuteMetrics={store.parachuteMetrics}
          sessions={store.sessions}
          profile={store.profile}
          todayReclaimedHours={store.todayReclaimedHours}
          palette={betaPalette}
          onOpenTicketModal={onOpenTicketModal}
        />
      )}

      {activeTab === 'profile' && (
        <div
          className="min-h-[100dvh] w-full px-5 flex flex-col"
          style={{
            background: `linear-gradient(180deg, rgba(${betaPalette.accentRgb}, 0.24) 0%, transparent 38%), ${betaPalette.heroGradient}`,
            paddingTop: 'calc(var(--zero-safe-top, 0px) + 20px)',
            paddingBottom: 'calc(var(--zero-safe-bottom, 0px) + 128px)',
          }}
        >
          <div className="max-w-md w-full mx-auto space-y-5">
            {/* Compact Profile Card */}
            <div
              className="rounded-[28px] border backdrop-blur-xl p-5 flex items-center gap-4"
              style={{
                background: 'rgba(10, 12, 20, 0.36)',
                borderColor: `rgba(${betaPalette.accentRgb}, 0.22)`,
              }}
            >
              <div className="shrink-0">
                <ProfileAvatar
                  avatarId={store.profile?.avatarId ?? 'monk'}
                  accent={store.profile?.accentColor ?? 'emerald'}
                  size="lg"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-white truncate">
                  {profileName}
                </h2>
                <p
                  className="text-xs truncate"
                  style={{ color: `rgba(${betaPalette.accentRgb}, 0.88)` }}
                >
                  {profileHandle}
                </p>
                {store.profile?.motto && (
                  <p className="mt-1 text-[11px] text-white/65 line-clamp-2">
                    {store.profile.motto}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Summary Metrics */}
            <div className="grid grid-cols-3 gap-2.5">
              <div
                className="rounded-2xl border p-3 text-center backdrop-blur-md"
                style={{
                  background: 'rgba(10, 12, 20, 0.34)',
                  borderColor: 'rgba(255, 255, 255, 0.10)',
                }}
              >
                <div
                  className="flex items-center justify-center mb-1"
                  style={{ color: `rgba(${betaPalette.accentRgb}, 0.90)` }}
                >
                  <Clock size={14} />
                </div>
                <div className="text-base font-bold text-white tabular-nums">
                  {store.parachuteMetrics.totalReclaimedHours.toFixed(1)}h
                </div>
                <div className="text-[10px] text-white/60 mt-0.5">Reclaimed</div>
              </div>
              <div
                className="rounded-2xl border p-3 text-center backdrop-blur-md"
                style={{
                  background: 'rgba(10, 12, 20, 0.34)',
                  borderColor: 'rgba(255, 255, 255, 0.10)',
                }}
              >
                <div className="flex items-center justify-center text-amber-200/85 mb-1">
                  <Flame size={14} />
                </div>
                <div className="text-base font-bold text-white tabular-nums">
                  {store.currentStreak}d
                </div>
                <div className="text-[10px] text-white/60 mt-0.5">Streak</div>
              </div>
              <div
                className="rounded-2xl border p-3 text-center backdrop-blur-md"
                style={{
                  background: 'rgba(10, 12, 20, 0.34)',
                  borderColor: 'rgba(255, 255, 255, 0.10)',
                }}
              >
                <div
                  className="flex items-center justify-center mb-1"
                  style={{ color: `rgba(${betaPalette.accentRgb}, 0.90)` }}
                >
                  <Ticket size={14} />
                </div>
                <div className="text-base font-bold text-white tabular-nums">
                  {store.parachuteMetrics.currentBalance}
                </div>
                <div className="text-[10px] text-white/60 mt-0.5">Credits</div>
              </div>
            </div>

            {/* Actions List */}
            <div
              className="rounded-[26px] border backdrop-blur-xl p-2 space-y-1"
              style={{
                background: 'rgba(10, 12, 20, 0.42)',
                borderColor: `rgba(${betaPalette.accentRgb}, 0.16)`,
              }}
            >
              {profileActions.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      haptics.tick(840);
                      item.onClick();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left hover:bg-white/[0.08] active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white/[0.07] border border-white/[0.09] flex items-center justify-center text-white/90 shrink-0">
                      <Icon size={17} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-white">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-white/55 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                    <ChevronRight size={15} className="text-white/35 shrink-0" />
                  </button>
                );
              })}
            </div>

            {/* Switch back to Classic UI */}
            <button
              type="button"
              onClick={handleSwitchToClassic}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-white text-[#101222] text-[13px] font-bold hover:bg-white/90 active:scale-[0.98] transition-all shadow-lg cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>Switch back to Classic UI</span>
            </button>
          </div>
        </div>
      )}

      {/* Subtle bottom fade/scrim beneath the floating dock (Item 11) */}
      <div
        aria-hidden="true"
        className="fixed left-0 right-0 bottom-0 z-30 pointer-events-none"
        style={{
          height: 'calc(92px + var(--zero-safe-bottom, 0px))',
          background: `linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.32) 48%, ${betaPalette.cardBg} 100%)`,
        }}
      />

      {/* 4-Icon Floating Liquid Pill Dock (Focus, Insights, Zero Lyceum, Profile) */}
      <BetaDock
        activeTab={activeTab}
        palette={betaPalette}
        onSelectTab={(tab) => {
          if (tab === 'lyceum') {
            setShowZeroLyceum(true);
            return;
          }
          setActiveTab(tab);
        }}
      />

      {/* Top-right ••• Menu Modal */}
      <BetaMenuModal
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        themeId={betaThemeId}
        palette={betaPalette}
        onSelectTheme={(id) => {
          setBetaThemeId(id);
          setBetaThemeIdState(id);
        }}
        onOpenSettings={() => openSection('settings')}
        onOpenThemes={() => openSection('themes')}
        onOpenSchedules={() => openSection('schedules')}
        onOpenZeroLyceum={() => setShowZeroLyceum(true)}
        onOpenSupport={() => openSection('support')}
        onSwitchToClassicUi={handleSwitchToClassic}
      />
    </div>
  );
};
