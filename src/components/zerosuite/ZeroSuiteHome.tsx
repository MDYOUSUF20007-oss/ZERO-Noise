import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Columns2,
  Link2,
  Play,
  Sparkles,
  Trash2,
} from '../../icons';
import { ZeroSuiteAppBadge } from './ZeroSuiteAppBadge';
import type { ActiveLecturePayload } from '../zerotube/ZeroTubeVideoCard';
import {
  BRUTALIST_SUITE_COLORS,
  ZERO_SUITE_APPS,
  getZeroSuiteThemeTokens,
  type ZeroSuiteAppId,
  type ZeroSuitePairedWorkspace,
} from '../../utils/zeroSuitePolicy';
import type { ZeroDocsRecentItem } from '../../utils/zeroDocsPolicy';
import { formatDurationSeconds, type SavedZeroTubeLecture, type VideoWatchProgress } from '../../utils/zeroTubeWhitelist';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';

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
    const { isBrutalist, isMaterial, materialMode } = useInterfaceStyle();
    const isLightMaterial = isMaterial && materialMode === 'light';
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
        {/* Hero ZERO Studio Overview Card */}
        <div
          className="liquid-glass rounded-3xl p-4 sm:p-5 relative overflow-hidden space-y-3"
          style={{
            borderColor: 'var(--border-strong)',
          }}
        >
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <ZeroSuiteAppBadge appId="suite" size="lg" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    className="text-base font-display font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    ZERO Studio
                  </h2>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                      isBrutalist ? 'rounded-[6px] font-extrabold' : 'rounded-full'
                    }`}
                    style={
                      isBrutalist
                        ? {
                            backgroundColor: BRUTALIST_SUITE_COLORS.suite.bg,
                            color: BRUTALIST_SUITE_COLORS.suite.ink,
                            border: '1.5px solid var(--nb-border-color)',
                          }
                        : {
                            backgroundColor: suiteTokens.badgeBg,
                            color: suiteTokens.badgeInk,
                            border: `1px solid ${suiteTokens.border}`,
                          }
                    }
                  >
                    <Sparkles size={9} strokeWidth={isBrutalist ? 2.4 : 2} />
                    Creative &amp; Study Suite
                  </span>
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Lectures, offline textbooks, and timestamped notes unified in one calm workspace.
                </p>
              </div>
            </div>
          </div>

          {/* Primary Suite Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {latestLecture ? (
              <button
                type="button"
                onClick={() => onLaunchSplitStudy('docs')}
                className={`px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer liquid-spring ${
                  isBrutalist ? 'rounded-[10px] font-extrabold' : 'rounded-full font-bold'
                }`}
                style={
                  isBrutalist
                    ? {
                        backgroundColor: 'var(--nb-pop)',
                        color: 'var(--nb-pop-ink)',
                        border: '2px solid var(--nb-border-color)',
                        boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
                      }
                    : {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        boxShadow: '0 4px 16px -3px var(--liquid-accent-soft-glow)',
                      }
                }
              >
                <Columns2 size={13} strokeWidth={isBrutalist ? 2.4 : 2} />
                <span>Split Studio: Video + PDF</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectApp('catalog')}
                data-force-white={isBrutalist ? 'true' : undefined}
                className={`px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer liquid-spring ${
                  isBrutalist ? 'rounded-[10px] font-extrabold' : 'rounded-full font-bold'
                }`}
                style={
                  isBrutalist
                    ? {
                        backgroundColor: BRUTALIST_SUITE_COLORS.catalog.bg,
                        color: BRUTALIST_SUITE_COLORS.catalog.ink,
                        border: '2px solid var(--nb-border-color)',
                        boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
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
              className="px-3.5 py-2 liquid-pill-inactive liquid-spring text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen
                size={13}
                strokeWidth={isBrutalist ? 2.4 : 2}
                style={isBrutalist ? { color: BRUTALIST_SUITE_COLORS.docs.paperText } : undefined}
              />
              <span>{latestDoc ? `Resume ${latestDoc.name.slice(0, 18)}` : 'Open PDF Textbook'}</span>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {coreApps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectApp(app.id)}
                className="liquid-glass rounded-2xl p-3.5 text-left cursor-pointer liquid-spring zn-hover-float flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <ZeroSuiteAppBadge appId={app.id} size="md" />
                  <ArrowRight
                    size={14}
                    strokeWidth={isBrutalist ? 2.4 : 2}
                    style={{ color: isBrutalist ? 'var(--nb-ink)' : 'var(--text-muted)' }}
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className="text-sm font-display font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {app.name}
                    </h3>
                  </div>
                  <p className="text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {app.tagline}
                  </p>
                  <p
                    className={`text-[10px] font-mono pt-1 ${isBrutalist || isMaterial ? 'font-bold' : ''}`}
                    style={{
                      color: getZeroSuiteThemeTokens(app.id, isBrutalist, isMaterial, isLightMaterial).text,
                    }}
                  >
                    {getAppStatusLabel(app.id)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Active Continuity Pair Row (Lecture + Latest PDF) */}
        {(latestLecture || latestDoc) && (
          <div className="liquid-inset rounded-2xl p-3.5 space-y-2.5">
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
                  className="liquid-row p-2.5 flex items-center gap-2.5 text-left cursor-pointer"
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
                  className="liquid-row p-2.5 flex items-center gap-2.5 text-left cursor-pointer"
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
            className="liquid-row p-4 text-center space-y-1"
            style={{ color: 'var(--text-muted)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              No pinned split workspaces yet
            </p>
            <p className="text-[11px] leading-relaxed">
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
            <div className="space-y-1.5">
              {pairedWorkspaces.map((pair) => (
                <div
                  key={pair.pairId}
                  className="liquid-row p-2.5 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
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
                    className="p-1.5 rounded-lg cursor-pointer opacity-70 hover:opacity-100 shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 size={12} strokeWidth={isBrutalist ? 2.4 : 2} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
);

ZeroSuiteHome.displayName = 'ZeroSuiteHome';
