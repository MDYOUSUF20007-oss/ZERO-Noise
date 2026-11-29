import React from 'react';
import { Bookmark, Columns2, Headphones, Pause, Play, RotateCcw, RotateCw, X } from 'lucide-react';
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
          backgroundColor: 'var(--surface-tonal, var(--bg-surface))',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-3xl mx-auto px-3.5 py-2 flex items-center justify-between gap-2">
          {/* Left: Lecture Thumbnail / Audio Badge + Title + Time */}
          <button
            type="button"
            onClick={onExpandToZeroTube}
            title="Expand full ZeroTube video view"
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
          >
            <div
              className="w-11 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center relative"
              style={{
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {audioOnlyMode || !lecture.thumbnailUrl ? (
                <Headphones size={14} style={{ color: 'var(--accent-primary)' }} />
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
                style={{ color: 'var(--text-primary)' }}
              >
                {lecture.title}
              </p>
              <p
                className="text-[10px] font-mono truncate"
                style={{ color: 'var(--accent-primary)' }}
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
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <RotateCcw size={12} />
                </button>
                <button
                  type="button"
                  aria-label={isPlaying ? 'Pause lecture' : 'Play lecture'}
                  onClick={onTogglePlayPause}
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--text-on-accent)',
                  }}
                >
                  {isPlaying ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
                </button>
                <button
                  type="button"
                  aria-label="Forward 10 seconds"
                  onClick={() => onSkipSeconds(10)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hidden sm:flex"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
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
                className="px-2 h-8 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Bookmark size={11} />
                <span className="hidden xs:inline">{pinnedFeedback || `@${formatTimestampTag(currentTime)}`}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSplitView}
              title={splitViewEnabled ? 'Collapse video into mini bar' : 'Dock video above PDF / Notes'}
              className={`px-2 h-8 rounded-lg text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                splitViewEnabled ? 'liquid-pill-active' : 'liquid-pill-inactive'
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
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-muted)',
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
            style={{ backgroundColor: 'var(--border-subtle)' }}
          >
            <div
              className="h-full transition-[width] duration-200"
              style={{
                width: `${progressPct}%`,
                backgroundColor: 'var(--accent-primary)',
              }}
            />
          </div>
        )}
      </div>
    );
  }
);

ZeroSuiteMiniPlayer.displayName = 'ZeroSuiteMiniPlayer';
