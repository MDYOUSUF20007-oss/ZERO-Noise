import React from 'react';
import { ListVideo } from '../../icons';
import { findActiveChapterIndex, type ZeroTubeChapterItem } from '../../utils/zeroSuitePolicy';

interface ZeroTubeChaptersBarProps {
  chapters: ZeroTubeChapterItem[];
  currentTime: number;
  onJumpToChapter: (startSeconds: number) => void;
}

export const ZeroTubeChaptersBar: React.FC<ZeroTubeChaptersBarProps> = React.memo(
  ({ chapters, currentTime, onJumpToChapter }) => {
    if (chapters.length === 0) return null;
    const activeIdx = findActiveChapterIndex(chapters, currentTime);

    return (
      <div className="space-y-1 pt-1">
        <div className="flex items-center gap-1.5 px-0.5 text-[10px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          <ListVideo size={10} style={{ color: 'var(--accent-primary)' }} />
          <span>Chapters ({chapters.length})</span>
          {activeIdx >= 0 && chapters[activeIdx] && (
            <span className="truncate font-semibold" style={{ color: 'var(--text-secondary)' }}>
              • Now: {chapters[activeIdx].title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {chapters.map((chap, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={`${chap.startTimeSeconds}-${chap.title}`}
                type="button"
                onClick={() => onJumpToChapter(chap.startTimeSeconds)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer liquid-spring ${
                  isActive ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
                style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
              >
                <span className="font-mono font-bold opacity-85">{chap.label}</span>
                <span className="max-w-[160px] truncate">{chap.title}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);

ZeroTubeChaptersBar.displayName = 'ZeroTubeChaptersBar';
