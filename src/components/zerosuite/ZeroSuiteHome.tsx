import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Columns2,
  Link2,
  Play,
  Trash2,
} from '../../icons';
import { ZeroSuiteAppBadge } from './ZeroSuiteAppBadge';
import type { ActiveLecturePayload } from '../zerotube/ZeroTubeVideoCard';
import {
  BRUTALIST_SUITE_COLORS,
  ZERO_SUITE_APPS,
  getZeroSuiteAppDescriptor,
  getZeroSuiteThemeTokens,
  type ZeroSuiteAppId,
  type ZeroSuitePairedWorkspace,
} from '../../utils/zeroSuitePolicy';
import type { ZeroDocsRecentItem } from '../../utils/zeroDocsPolicy';
import { formatDurationSeconds, type SavedZeroTubeLecture, type VideoWatchProgress } from '../../utils/zeroTubeWhitelist';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';
import {
  getZeroSuiteShortcuts,
  setZeroSuiteShortcuts,
  toggleZeroSuiteShortcut,
  ZERO_SUITE_SHORTCUTS_EVENT,
  type ZeroSuiteShortcutId,
  type ZeroSuiteShortcutsConfig,
} from '../../utils/zeroSuiteStorage';
import {
  getNativeZeroScorciaState,
  setNativeZeroScorciaEnabled,
} from '../../plugins/zeroBridge';

interface ZeroSuiteHomeProps {
  channelCount: number;
  recentDocs: ZeroDocsRecentItem[];
  savedLectures: SavedZeroTubeLecture[];
  progressMap: Record<string, VideoWatchProgress>;
  activeLecture: ActiveLecturePayload | null;
  noteTimestampCount: number;
  queueCount: number;
  pairedWorkspaces: ZeroSuitePairedWorkspace[];
  onSelectApp: (appId: ZeroSuiteAppId) => void;
  onLaunchSplitStudy: (targetTab?: 'docs' | 'notes') => void;
  onResumeLecture: (lecture: ActiveLecturePayload) => void;
  onPairActiveWithRecentPdf: () => void;
  onOpenPairedWorkspace: (workspace: ZeroSuitePairedWorkspace) => void;
  onRemovePairedWorkspace: (pairId: string) => void;
}

export const ZeroSuiteHome: React.FC<ZeroSuiteHomeProps> = React.memo(
  ({
    channelCount,
    recentDocs,
    savedLectures,
    progressMap,
    activeLecture,
    noteTimestampCount,
    queueCount,
    pairedWorkspaces,
    onSelectApp,
    onLaunchSplitStudy,
    onResumeLecture,
    onPairActiveWithRecentPdf,
    onOpenPairedWorkspace,
    onRemovePairedWorkspace,
  }) => {
    const { isBrutalist, isMaterial, materialMode, isAero, isDusk } = useInterfaceStyle();
    const isLightMaterial = isMaterial && materialMode === 'light';
    const isFluentGlass = !(isBrutalist || isMaterial || isAero || isDusk);
    const [shortcuts, setShortcuts] = React.useState<ZeroSuiteShortcutsConfig>(() =>
      getZeroSuiteShortcuts()
    );

    React.useEffect(() => {
      const sync = () => setShortcuts(getZeroSuiteShortcuts());
      window.addEventListener(ZERO_SUITE_SHORTCUTS_EVENT, sync);
      void getNativeZeroScorciaState().then((nativeState) => {
        if (nativeState) {
          setShortcuts(setZeroSuiteShortcuts(nativeState));
        }
      });
      return () => window.removeEventListener(ZERO_SUITE_SHORTCUTS_EVENT, sync);
    }, []);
    const suiteTokens = getZeroSuiteThemeTokens('suite', isBrutalist, isMaterial, isLightMaterial);
    const catalogTokens = getZeroSuiteThemeTokens('catalog', isBrutalist, isMaterial, isLightMaterial);
    const coreApps = ZERO_SUITE_APPS.filter((a) => a.id !== 'suite');
    const latestDoc = recentDocs[0] || null;
    const latestLecture = activeLecture || savedLectures[0] || null;
    const latestProg = latestLecture && !latestLecture.isLive ? progressMap[latestLecture.videoId] : undefined;

    const getAppStatusLabel = (appId: ZeroSuiteAppId): string => {
      if (appId === 'catalog') {
        if (queueCount > 0) return `${channelCount} ch • ${queueCount} queued`;
        return channelCount > 0
          ? `${channelCount} ${channelCount === 1 ? 'channel' : 'channels'} locked`
          : 'Add channels to unlock';
      }
      if (appId === 'docs') {
        return recentDocs.length > 0
          ? `${recentDocs.length} cached ${recentDocs.length === 1 ? 'PDF' : 'PDFs'}`
          : 'Open offline PDFs';
      }
      if (appId === 'notes') {
        return noteTimestampCount > 0
          ? `${noteTimestampCount} timestamp ${noteTimestampCount === 1 ? 'pin' : 'pins'}`
          : 'Markdown & @mm:ss pins';
      }
      return 'Study Hub';
    };

    return (
      <div className="space-y-4 animate-fadeIn">
        {/* Hero ZERO Lyceum Overview Card */}
        <div
          className={`liquid-glass p-5 sm:p-6 relative overflow-hidden space-y-4 ${
            isBrutalist ? 'rounded-2xl' : 'rounded-[28px]'
          }`}
          style={{
            borderColor: isFluentGlass ? 'rgba(255,255,255,0.12)' : 'var(--border-strong)',
          }}
        >
          {!isBrutalist && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-25 blur-3xl"
              style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #FB923C 55%, #FBBF24 100%)',
              }}
            />
          )}
          <div className="relative flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3.5 min-w-0">
              <ZeroSuiteAppBadge appId="suite" size="lg" />
              <div className="min-w-0">
                <h2
                  className="text-lg font-display font-bold tracking-tight leading-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  ZERO Lyceum
                </h2>
                <p className="text-xs mt-1 leading-relaxed max-w-md" style={{ color: 'var(--text-secondary)' }}>
                  Lectures, offline textbooks, and timestamped notes unified in one calm workspace.
                </p>
              </div>
            </div>
          </div>

          {/* Compact Pill Metadata Strip */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1.5 ${
                isBrutalist ? 'rounded-[8px] font-bold' : 'rounded-full'
              }`}
              style={{
                backgroundColor: isFluentGlass ? 'rgba(255,255,255,0.06)' : 'var(--bg-surface-hover, rgba(128,128,128,0.10))',
                color: 'var(--text-secondary)',
                border: isBrutalist ? '1.5px solid var(--nb-border-color)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span>{channelCount} {channelCount === 1 ? 'channel' : 'channels'}</span>
            </span>
            <span
              className={`px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1.5 ${
                isBrutalist ? 'rounded-[8px] font-bold' : 'rounded-full'
              }`}
              style={{
                backgroundColor: isFluentGlass ? 'rgba(255,255,255,0.06)' : 'var(--bg-surface-hover, rgba(128,128,128,0.10))',
                color: 'var(--text-secondary)',
                border: isBrutalist ? '1.5px solid var(--nb-border-color)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span>{recentDocs.length} {recentDocs.length === 1 ? 'PDF' : 'PDFs'}</span>
            </span>
            <span
              className={`px-2.5 py-1 text-[11px] font-medium inline-flex items-center gap-1.5 ${
                isBrutalist ? 'rounded-[8px] font-bold' : 'rounded-full'
              }`}
              style={{
                backgroundColor: isFluentGlass ? 'rgba(255,255,255,0.06)' : 'var(--bg-surface-hover, rgba(128,128,128,0.10))',
                color: 'var(--text-secondary)',
                border: isBrutalist ? '1.5px solid var(--nb-border-color)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <span>{noteTimestampCount} {noteTimestampCount === 1 ? 'pin' : 'pins'}</span>
            </span>
          </div>

          {/* Primary Suite Quick Actions */}
          <div
            className="flex items-center gap-2.5 flex-wrap pt-3 border-t"
            style={{
              borderColor: isBrutalist ? 'var(--nb-border-color)' : 'rgba(255,255,255,0.08)',
            }}
          >
            {latestLecture ? (
              <button
                type="button"
                onClick={() => onLaunchSplitStudy('docs')}
                className={`px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer liquid-spring ${
                  isBrutalist
                    ? 'rounded-[10px] font-extrabold'
                    : isFluentGlass
                    ? 'rounded-full font-bold bg-white text-slate-950 hover:bg-white/90 active:scale-95 shadow-sm'
                    : 'rounded-full font-bold'
                }`}
                style={
                  isBrutalist
                    ? {
                        backgroundColor: 'var(--nb-pop)',
                        color: 'var(--nb-pop-ink)',
                        border: '2px solid var(--nb-border-color)',
                        boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
                      }
                    : isFluentGlass
                    ? {
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                      }
                    : {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        boxShadow: '0 4px 16px -3px var(--liquid-accent-soft-glow)',
                      }
                }
              >
                <Columns2 size={13} strokeWidth={isBrutalist ? 2.4 : 2} />
                <span>Split Lyceum: Video + PDF</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectApp('catalog')}
                data-force-white={isBrutalist ? 'true' : undefined}
                className={`px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer liquid-spring ${
                  isBrutalist
                    ? 'rounded-[10px] font-extrabold'
                    : isFluentGlass
                    ? 'rounded-full font-bold bg-white text-slate-950 hover:bg-white/90 active:scale-95 shadow-sm'
                    : 'rounded-full font-bold'
                }`}
                style={
                  isBrutalist
                    ? {
                        backgroundColor: BRUTALIST_SUITE_COLORS.catalog.bg,
                        color: BRUTALIST_SUITE_COLORS.catalog.ink,
                        border: '2px solid var(--nb-border-color)',
                        boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
                      }
                    : isFluentGlass
                    ? {
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                      }
                    : {
                        backgroundColor: isMaterial ? catalogTokens.solidBg : 'var(--accent-primary)',
                        color: isMaterial ? catalogTokens.onSolid : 'var(--text-on-accent)',
                      }
                }
              >
                <Play size={13} fill="currentColor" strokeWidth={isBrutalist ? 2.4 : 2} />
                <span>Open ZeroTube</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectApp('docs')}
              className="px-3.5 py-2 liquid-spring text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 liquid-pill-inactive rounded-full"
            >
              <BookOpen
                size={13}
                strokeWidth={isBrutalist ? 2.4 : 2}
                style={
                  isBrutalist
                    ? { color: BRUTALIST_SUITE_COLORS.docs.paperText }
                    : undefined
                }
              />
              <span>
                {latestDoc
                  ? `Resume ${latestDoc.name.length > 18 ? `${latestDoc.name.slice(0, 18)}…` : latestDoc.name}`
                  : 'Open PDF Textbook'}
              </span>
            </button>
          </div>
        </div>

        {/* Adobe Creative Cloud-Inspired Suite Apps Launcher Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <span
              className="text-[10px] font-mono tracking-wider uppercase"
              style={{ color: 'var(--text-muted)' }}
            >
              SUITE APPS
            </span>
            <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
              Tap any app or Split mode
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {coreApps.map((app) => {
              const appTokens = getZeroSuiteThemeTokens(app.id, isBrutalist, isMaterial, isLightMaterial);
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onSelectApp(app.id)}
                  className={`group liquid-glass p-4 text-left cursor-pointer liquid-spring zn-hover-float flex flex-col justify-between gap-3.5 relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                    isBrutalist ? 'rounded-2xl' : 'rounded-[22px]'
                  }`}
                  style={
                    isFluentGlass
                      ? {
                          borderColor: 'rgba(255,255,255,0.12)',
                        }
                      : undefined
                  }
                >
                  {!isBrutalist && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full opacity-20 group-hover:opacity-35 transition-opacity duration-300 blur-2xl"
                      style={{ background: app.coverGradient }}
                    />
                  )}
                  <div className="relative flex items-start justify-between gap-2">
                    <ZeroSuiteAppBadge appId={app.id} size="md" />
                    <span
                      className={`w-7 h-7 inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5 ${
                        isBrutalist ? 'rounded-lg' : 'rounded-full'
                      }`}
                      style={{
                        backgroundColor: isFluentGlass ? 'rgba(255,255,255,0.07)' : 'rgba(128,128,128,0.10)',
                        color: isBrutalist ? 'var(--nb-ink)' : 'var(--text-muted)',
                      }}
                    >
                      <ArrowRight size={13} strokeWidth={isBrutalist ? 2.4 : 2} />
                    </span>
                  </div>
                  <div className="relative space-y-1.5">
                    <h3
                      className="text-sm font-display font-bold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {app.name}
                    </h3>
                    <p className="text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {app.tagline}
                    </p>
                    <div className="pt-1">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-mono ${
                          isBrutalist ? 'rounded-md font-bold' : 'rounded-full font-semibold'
                        }`}
                        style={{
                          backgroundColor: isBrutalist ? 'transparent' : appTokens.softBg,
                          border: isBrutalist ? 'none' : `1px solid ${appTokens.border}`,
                          color: appTokens.text,
                          paddingLeft: isBrutalist ? 0 : undefined,
                        }}
                      >
                        {getAppStatusLabel(app.id)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Continuity Pair Row (Lecture + Latest PDF) */}
        {(latestLecture || latestDoc) && (
          <div
            className={`liquid-inset p-4 space-y-3 ${
              isBrutalist ? 'rounded-2xl' : 'rounded-[22px]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span
                className="text-[10px] font-mono tracking-wider uppercase font-bold"
                style={{
                  color: isBrutalist
                    ? 'var(--nb-pop-secondary)'
                    : suiteTokens.text,
                }}
              >
                CURRENT WORKSPACE CONTINUITY
              </span>
              {latestLecture && latestDoc && (
                <button
                  type="button"
                  onClick={onPairActiveWithRecentPdf}
                  className={`px-2.5 py-1 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive ${
                    isBrutalist ? 'rounded-[8px]' : 'rounded-full'
                  }`}
                >
                  <Link2 size={10} strokeWidth={isBrutalist ? 2.4 : 2} />
                  <span>Pin Lecture + PDF Pair</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {latestLecture && (
                <button
                  type="button"
                  onClick={() =>
                    onResumeLecture({
                      videoId: latestLecture.videoId,
                      url: latestLecture.url,
                      title: latestLecture.title,
                      uploaderName: latestLecture.uploaderName,
                      uploaderChannelId: latestLecture.uploaderChannelId,
                      uploaderHandle: latestLecture.uploaderHandle,
                      duration: latestLecture.duration,
                      thumbnailUrl: latestLecture.thumbnailUrl,
                      isLive: Boolean(latestLecture.isLive),
                    })
                  }
                  className="liquid-row rounded-xl p-2.5 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <ZeroSuiteAppBadge appId="catalog" size="sm" />
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {latestLecture.title}
                    </p>
                    <p className="text-[10px] font-mono truncate" style={{ color: 'var(--text-muted)' }}>
                      {latestLecture.uploaderName} •{' '}
                      {latestProg && latestProg.currentTime >= 3
                        ? `Resume ${formatDurationSeconds(latestProg.currentTime)}`
                        : formatDurationSeconds(latestLecture.duration, latestLecture.isLive)}
                    </p>
                  </div>
                </button>
              )}

              {latestDoc && (
                <button
                  type="button"
                  onClick={() => onSelectApp('docs')}
                  className="liquid-row rounded-xl p-2.5 flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <ZeroSuiteAppBadge appId="docs" size="sm" />
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {latestDoc.name}
                    </p>
                    <p className="text-[10px] font-mono truncate" style={{ color: 'var(--text-muted)' }}>
                      Page {latestDoc.lastPage} / {latestDoc.pageCount} • Offline Ready
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Saved Paired Workspaces (Course Lecture <-> Textbook PDF) */}
        {pairedWorkspaces.length === 0 ? (
          <div
            className={`liquid-row p-5 text-center space-y-1.5 ${
              isBrutalist ? 'rounded-2xl' : 'rounded-[22px]'
            }`}
            style={{ color: 'var(--text-muted)' }}
          >
            <p className="text-xs font-display font-semibold" style={{ color: 'var(--text-secondary)' }}>
              No pinned split workspaces yet
            </p>
            <p className="text-[11px] leading-relaxed max-w-sm mx-auto">
              Pair a lecture video with a textbook PDF in split view for instant one-tap study sessions.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <span
              className="text-[10px] font-mono tracking-wider uppercase px-0.5"
              style={{ color: 'var(--text-muted)' }}
            >
              PINNED SPLIT WORKSPACES ({pairedWorkspaces.length})
            </span>
            <div className="space-y-2">
              {pairedWorkspaces.map((pair) => (
                <div
                  key={pair.pairId}
                  className={`liquid-row p-3 flex items-center justify-between gap-2.5 ${
                    isBrutalist ? 'rounded-xl' : 'rounded-[16px]'
                  }`}
                >
                  <button
                    type="button"
                    data-no-rim="true"
                    onClick={() => onOpenPairedWorkspace(pair)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      <ZeroSuiteAppBadge appId="catalog" size="xs" />
                      <ZeroSuiteAppBadge appId="docs" size="xs" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-xs font-semibold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {pair.videoTitle}
                      </p>
                      <p
                        className="text-[10px] font-mono truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        + {pair.docName} (p.{pair.docLastPage})
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label="Remove paired workspace"
                    onClick={() => onRemovePairedWorkspace(pair.pairId)}
                    className="p-1.5 rounded-lg cursor-pointer opacity-70 hover:opacity-100 transition-opacity shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
                    style={
                      isFluentGlass
                        ? ({
                            color: 'var(--text-muted)',
                            '--btn-rim-color': '#F43F5E',
                          } as React.CSSProperties)
                        : { color: 'var(--text-muted)' }
                    }
                  >
                    <Trash2 size={12} strokeWidth={isBrutalist ? 2.4 : 2} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ZERO Scorcia — Home Screen Shortcuts */}
        <div
          className={`liquid-glass p-4 sm:p-5 space-y-3 relative overflow-hidden ${
            isBrutalist ? 'rounded-2xl' : 'rounded-[24px]'
          }`}
          style={{
            background: isBrutalist
              ? undefined
              : 'linear-gradient(135deg, rgba(16, 185, 129, 0.10) 0%, rgba(6, 182, 212, 0.06) 55%, rgba(255, 255, 255, 0.02) 100%)',
            borderColor: isBrutalist
              ? 'var(--nb-border-color)'
              : 'rgba(16, 185, 129, 0.24)',
            boxShadow: isBrutalist
              ? undefined
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 0 24px rgba(16, 185, 129, 0.06)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-display font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  ZERO Scorcia
                </h3>
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                    isBrutalist ? 'rounded-md border' : 'rounded-full'
                  }`}
                  style={{
                    backgroundColor: isBrutalist ? 'var(--surface-elevated, rgba(245, 158, 11, 0.16))' : 'rgba(245, 158, 11, 0.16)',
                    borderColor: isBrutalist ? 'var(--nb-border-color)' : 'rgba(245, 158, 11, 0.35)',
                    color: '#f59e0b',
                  }}
                >
                  Beta
                </span>
              </div>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Home screen shortcuts for quick access — toggle which apps appear on your home screen and apps list.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                { id: 'catalog', label: 'ZeroTube', desc: 'Study player' },
                { id: 'docs', label: 'ZeroDocs', desc: 'Offline PDFs' },
                { id: 'notes', label: 'ZeroPad', desc: 'Scratchpad' },
              ] as { id: ZeroSuiteShortcutId; label: string; desc: string }[]
            ).map((item) => {
              const enabled = shortcuts[item.id];
              const appMeta = getZeroSuiteAppDescriptor(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => {
                    const next = toggleZeroSuiteShortcut(item.id);
                    setShortcuts(next);
                    void setNativeZeroScorciaEnabled(item.id, next[item.id]);
                  }}
                  className={`zero-scorcia-squircle flex items-center justify-between gap-2.5 px-3 py-2.5 transition-all cursor-pointer text-left shadow-none ${
                    isBrutalist ? 'rounded-xl border-2' : 'rounded-2xl border'
                  }`}
                  style={{
                    background: enabled
                      ? isBrutalist
                        ? 'var(--surface-elevated, rgba(255,255,255,0.06))'
                        : `linear-gradient(135deg, ${appMeta.softBg} 0%, rgba(255,255,255,0.03) 100%)`
                      : 'transparent',
                    borderColor: enabled
                      ? isBrutalist
                        ? 'var(--nb-border-color)'
                        : appMeta.borderHex
                      : 'var(--border-subtle, rgba(255,255,255,0.08))',
                    boxShadow:
                      enabled && !isBrutalist
                        ? `inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 16px ${appMeta.softBg}`
                        : 'none',
                    filter: 'none',
                    opacity: enabled ? 1 : 0.65,
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ZeroSuiteAppBadge appId={item.id} size="xs" noOuterGlow />
                    <div className="min-w-0">
                      <p
                        className="text-xs font-semibold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.label}
                      </p>
                      <p
                        className="text-[10px] truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-8 h-4.5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                      enabled ? 'bg-emerald-500 justify-end' : 'bg-white/15 justify-start'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-white shadow-sm" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

ZeroSuiteHome.displayName = 'ZeroSuiteHome';
