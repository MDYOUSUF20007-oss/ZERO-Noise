import React from 'react';
import { Bookmark, Columns2, Headphones, Pause, Play, RotateCcw, RotateCw, X } from '../../icons';
import type { ActiveLecturePayload } from '../zerotube/ZeroTubeVideoCard';
import { formatDurationSeconds } from '../../utils/zeroTubeWhitelist';
import { formatTimestampTag } from '../../utils/zeroDocsPolicy';

interface ZeroSuiteMiniPlayerProps {
  lecture: ActiveLecturePayload;
  isNative: boolean;
  isPlaying: boolean;
  audioOnlyMode: boolean;
  currentTime: number;
  mediaDuration: number;
  activeChapterTitle?: string;
  splitViewEnabled: boolean;
  pinnedFeedback?: string;
  onTogglePlayPause: () => void;
  onSkipSeconds: (delta: number) => void;
  onPinTimestamp: () => void;
  onToggleSplitView: () => void;
  onExpandToZeroTube: () => void;
  onClosePlayer: () => void;
}

export const ZeroSuiteMiniPlayer: React.FC<ZeroSuiteMiniPlayerProps> = React.memo(
  ({
    lecture,
    isNative,
    isPlaying,
    audioOnlyMode,
    currentTime,
    mediaDuration,
    activeChapterTitle,
    splitViewEnabled,
    pinnedFeedback,
    onTogglePlayPause,
    onSkipSeconds,
    onPinTimestamp,
    onToggleSplitView,
    onExpandToZeroTube,
    onClosePlayer,
  }) => {
    const totalDur = mediaDuration || lecture.duration || 0;
    const progressPct =
      !lecture.isLive && totalDur > 0
        ? Math.min(100, Math.max(0, Math.round((currentTime / totalDur) * 100)))
        : 0;

    return (
      <div
        className="w-full shrink-0 relative overflow-hidden"
        style={{
          backgroundColor: 'var(--zn-surface-glass-strong, rgba(16, 16, 21, 0.88))',
          borderBottom: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
        }}
      >
        <div className="max-w-3xl mx-auto px-3.5 py-2 flex items-center justify-between gap-2">
          {/* Left: Lecture Thumbnail / Audio Badge + Title + Time */}
          <button
            type="button"
            onClick={onExpandToZeroTube}
            title="Expand full ZeroTube video view"
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer rounded-xl px-1.5 py-1 -mx-1.5 -my-1"
          >
            <div
              className="w-11 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center relative"
              style={{
                backgroundColor: 'var(--zn-bg-void, #060608)',
                border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
              }}
            >
              {audioOnlyMode || !lecture.thumbnailUrl ? (
                <Headphones
                  size={14}
                  style={{ color: 'var(--zn-text-primary, #F7F7FA)' }}
                />
              ) : (
                <img
                  src={lecture.thumbnailUrl}
                  alt={lecture.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="text-[11px] font-semibold truncate"
                style={{ color: 'var(--zn-text-primary, #F7F7FA)' }}
              >
                {lecture.title}
              </p>
              <p
                className="text-[10px] font-mono truncate"
                style={{ color: 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))' }}
              >
                {activeChapterTitle
                  ? `${activeChapterTitle} • ${formatTimestampTag(currentTime)}`
                  : lecture.isLive
                  ? `${lecture.uploaderName} • LIVE`
                  : `${formatTimestampTag(currentTime)} / ${formatDurationSeconds(totalDur)}`}
              </p>
            </div>
          </button>

          {/* Right: Compact Study Controls */}
          <div className="flex items-center gap-1 shrink-0">
            {isNative && !lecture.isLive && (
              <>
                <button
                  type="button"
                  aria-label="Rewind 10 seconds"
                  onClick={() => onSkipSeconds(-10)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--zn-surface-pill, rgba(255, 255, 255, 0.055))',
                    border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
                    color: 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))',
                  }}
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  aria-label={isPlaying ? 'Pause lecture' : 'Play lecture'}
                  onClick={onTogglePlayPause}
                  className="zn-btn-pearl w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                >
                  {isPlaying ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
                </button>
                <button
                  type="button"
                  aria-label="Forward 10 seconds"
                  onClick={() => onSkipSeconds(10)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hidden sm:flex"
                  style={{
                    backgroundColor: 'var(--zn-surface-pill, rgba(255, 255, 255, 0.055))',
                    border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
                    color: 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))',
                  }}
                >
                  <RotateCw size={12} />
                </button>
              </>
            )}

            {!lecture.isLive && (
              <button
                type="button"
                onClick={onPinTimestamp}
                title="Pin current timestamp to Study Notes"
                className="px-2 h-8 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer liquid-pill-inactive"
              >
                <Bookmark size={11} />
                <span className="hidden xs:inline">{pinnedFeedback || `@${formatTimestampTag(currentTime)}`}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSplitView}
              title={splitViewEnabled ? 'Collapse video into mini bar' : 'Dock video above PDF / Notes'}
              className={`px-2 h-8 rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                splitViewEnabled ? 'zn-chip-active' : 'liquid-pill-inactive'
              }`}
            >
              <Columns2 size={11} />
              <span>{splitViewEnabled ? 'Dock' : 'Split'}</span>
            </button>

            <button
              type="button"
              aria-label="Close active lecture"
              onClick={onClosePlayer}
              className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--zn-surface-pill, rgba(255, 255, 255, 0.055))',
                border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
                color: 'var(--zn-text-muted, rgba(247, 247, 250, 0.40))',
              }}
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Hairline Live Progress Track */}
        {progressPct > 0 && (
          <div
            aria-hidden="true"
            className="w-full h-[2px]"
            style={{ backgroundColor: 'var(--zn-border-hairline, rgba(255, 255, 255, 0.09))' }}
          >
            <div
              className="h-full transition-[width] duration-200"
              style={{
                width: `${progressPct}%`,
                background: 'var(--zn-aurora-gradient-primary)',
              }}
            />
          </div>
        )}
      </div>
    );
  }
);

ZeroSuiteMiniPlayer.displayName = 'ZeroSuiteMiniPlayer';
