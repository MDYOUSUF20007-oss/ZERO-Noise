import React from 'react';
import { Check, ListPlus, Play, Radio } from '../../icons';
import type { ZeroTubeSearchVideo } from '../../plugins/zeroTube';
import { formatDurationSeconds, type VideoWatchProgress } from '../../utils/zeroTubeWhitelist';

export interface ActiveLecturePayload {
  videoId: string;
  url: string;
  title: string;
  uploaderName: string;
  uploaderChannelId: string;
  uploaderHandle: string;
  duration: number;
  thumbnailUrl: string;
  isLive: boolean;
}

interface ZeroTubeVideoCardProps {
  video: ZeroTubeSearchVideo;
  isCurrent: boolean;
  isQueued?: boolean;
  savedProgress?: VideoWatchProgress;
  avatarUrl?: string;
  staggerIndex?: number;
  onSelect: (lecture: ActiveLecturePayload) => void;
  onEnqueue?: (lecture: ActiveLecturePayload) => void;
}

function formatCompactViews(views?: number): string {
  if (typeof views !== 'number' || !Number.isFinite(views) || views <= 0) return '';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, '')}M views`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1).replace(/\.0$/, '')}K views`;
  return `${views} views`;
}

export const ZeroTubeVideoCard: React.FC<ZeroTubeVideoCardProps> = React.memo(
  ({
    video,
    isCurrent,
    isQueued = false,
    savedProgress,
    avatarUrl,
    staggerIndex = 0,
    onSelect,
    onEnqueue,
  }) => {
    const progressPct =
      savedProgress && savedProgress.currentTime >= 3 && (savedProgress.duration || video.duration) > 0
        ? Math.min(
            100,
            Math.round((savedProgress.currentTime / (savedProgress.duration || video.duration)) * 100)
          )
        : 0;
    const viewsText = formatCompactViews(video.viewCount);
    const metaParts = [video.uploaderName, viewsText, video.textualUploadDate].filter(Boolean);
    const chInitial = (video.uploaderName || 'Z').charAt(0).toUpperCase();

    const payload: ActiveLecturePayload = {
      videoId: video.videoId,
      url: video.url,
      title: video.title,
      uploaderName: video.uploaderName,
      uploaderChannelId: video.uploaderChannelId,
      uploaderHandle: video.uploaderHandle,
      duration: video.duration,
      thumbnailUrl: video.thumbnailUrl,
      isLive: video.isLive,
    };

    return (
      <div
        className={`w-full rounded-2xl overflow-hidden liquid-spring zn-hover-float flex flex-col zn-stagger-item ${
          isCurrent ? 'liquid-inset shadow-[0_0_16px_var(--liquid-accent-soft-glow)]' : 'liquid-glass'
        }`}
        style={
          {
            '--zn-stagger-idx': Math.min(staggerIndex, 8),
            ...(isCurrent ? { borderColor: 'var(--accent-border)' } : {}),
          } as React.CSSProperties
        }
      >
        <button
          type="button"
          data-no-rim="true"
          onClick={() => onSelect(payload)}
          className={`w-full text-left cursor-pointer flex-1 flex flex-col focus-visible:outline-none ${
            onEnqueue ? 'rounded-t-2xl' : 'rounded-2xl'
          }`}
        >
          {/* 16:9 Thumbnail */}
          <div
            className="w-full aspect-video relative overflow-hidden flex items-center justify-center"
            style={{ backgroundColor: 'var(--bg-primary)' }}
          >
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <Play size={28} style={{ color: 'var(--accent-primary)' }} />
            )}

            {isCurrent ? (
              <span
                className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--text-on-accent)',
                }}
              >
                PLAYING
              </span>
            ) : (
              savedProgress &&
              savedProgress.currentTime >= 3 && (
                <span
                  className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--accent-border)',
                  }}
                >
                  RESUME {formatDurationSeconds(savedProgress.currentTime)}
                </span>
              )
            )}

            {progressPct > 0 && (
              <div
                className="absolute bottom-0 left-0 right-0 h-1"
                style={{ backgroundColor: 'var(--border-subtle)' }}
              >
                <div
                  className="h-full"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: 'var(--accent-primary)',
                  }}
                />
              </div>
            )}

            <span
              className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold"
              style={{
                backgroundColor: 'var(--bg-primary)',
                color: video.isLive ? 'var(--status-danger)' : 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {video.isLive ? (
                <span className="inline-flex items-center gap-1">
                  <Radio size={9} /> LIVE
                </span>
              ) : (
                formatDurationSeconds(video.duration)
              )}
            </span>
          </div>

          {/* Metadata Row */}
          <div className="p-3 pb-2 flex items-start gap-2.5 w-full">
            <div
              className="w-8 h-8 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold mt-0.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--accent-border)',
                color: 'var(--accent-primary)',
              }}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={video.uploaderName} className="w-full h-full object-cover" />
              ) : (
                chInitial
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <h4
                className="text-[13px] font-semibold leading-snug line-clamp-2"
                style={{ color: 'var(--text-primary)' }}
              >
                {video.title}
              </h4>
              <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                {metaParts.join(' • ')}
              </p>
            </div>
          </div>
        </button>

        {/* Bottom Utility Row: Add to Up Next Queue (sibling button, zero nesting) */}
        {onEnqueue && (
          <div
            className="px-3 pb-2.5 pt-1 flex items-center justify-end"
            style={{ borderTop: '1px solid var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => onEnqueue(payload)}
              disabled={isQueued || isCurrent}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-65 ${
                isQueued ? 'liquid-pill-active' : 'liquid-pill-inactive'
              }`}
              style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
            >
              {isQueued ? <Check size={10} /> : <ListPlus size={10} />}
              <span>{isCurrent ? 'Now Playing' : isQueued ? 'Queued' : '+ Queue'}</span>
            </button>
          </div>
        )}
      </div>
    );
  }
);

ZeroTubeVideoCard.displayName = 'ZeroTubeVideoCard';
