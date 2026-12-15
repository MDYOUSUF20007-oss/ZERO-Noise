import React, { useMemo } from 'react';
import { Clock, Play } from '../../icons';
import {
  formatDurationSeconds,
  type SavedZeroTubeLecture,
  type VideoWatchProgress,
} from '../../utils/zeroTubeWhitelist';
import type { ActiveLecturePayload } from './ZeroTubeVideoCard';

interface ZeroTubeContinueWatchingProps {
  savedLectures: SavedZeroTubeLecture[];
  progressMap: Record<string, VideoWatchProgress>;
  activeVideoId?: string;
  onResume: (lecture: ActiveLecturePayload) => void;
}

export const ZeroTubeContinueWatching: React.FC<ZeroTubeContinueWatchingProps> = React.memo(
  ({ savedLectures, progressMap, activeVideoId, onResume }) => {
    const inProgress = useMemo(() => {
      return savedLectures
        .filter((lec) => {
          if (lec.isLive || lec.videoId === activeVideoId) return false;
          const prog = progressMap[lec.videoId];
          if (!prog || prog.currentTime < 15) return false;
          const dur = prog.duration || lec.duration;
          if (dur > 0 && prog.currentTime >= dur - 20) return false;
          return true;
        })
        .slice(0, 4);
    }, [savedLectures, progressMap, activeVideoId]);

    if (inProgress.length === 0) return null;

    return (
      <div className="space-y-2">
        <div
          className="text-[10px] font-mono tracking-wider px-0.5 flex items-center gap-1.5"
          style={{ color: 'var(--accent-primary)' }}
        >
          <Clock size={11} />
          <span>CONTINUE WATCHING ({inProgress.length})</span>
        </div>
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {inProgress.map((lec) => {
            const prog = progressMap[lec.videoId];
            const dur = prog?.duration || lec.duration;
            const pct = dur > 0 ? Math.min(100, Math.round((prog.currentTime / dur) * 100)) : 0;
            return (
              <button
                key={lec.videoId}
                type="button"
                onClick={() =>
                  onResume({
                    videoId: lec.videoId,
                    url: lec.url,
                    title: lec.title,
                    uploaderName: lec.uploaderName,
                    uploaderChannelId: lec.uploaderChannelId,
                    uploaderHandle: lec.uploaderHandle,
                    duration: lec.duration,
                    thumbnailUrl: lec.thumbnailUrl,
                    isLive: Boolean(lec.isLive),
                  })
                }
                className="w-52 shrink-0 rounded-2xl overflow-hidden text-left liquid-glass liquid-spring cursor-pointer flex flex-col"
                style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
              >
                <div
                  className="w-full aspect-video relative overflow-hidden flex items-center justify-center"
                  style={{ backgroundColor: 'var(--bg-primary)' }}
                >
                  {lec.thumbnailUrl ? (
                    <img
                      src={lec.thumbnailUrl}
                      alt={lec.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <Play size={20} style={{ color: 'var(--accent-primary)' }} />
                  )}
                  <span
                    className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--accent-primary)',
                      border: '1px solid var(--accent-border)',
                    }}
                  >
                    Resume {formatDurationSeconds(prog.currentTime)}
                  </span>
                  <div
                    className="absolute bottom-0 left-0 right-0 h-1"
                    style={{ backgroundColor: 'var(--border-subtle)' }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: 'var(--accent-primary)',
                      }}
                    />
                  </div>
                </div>
                <div className="p-2.5 space-y-0.5">
                  <p
                    className="text-xs font-semibold leading-snug line-clamp-2"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {lec.title}
                  </p>
                  <p className="text-[10px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {lec.uploaderName} • {pct}% watched
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);

ZeroTubeContinueWatching.displayName = 'ZeroTubeContinueWatching';
