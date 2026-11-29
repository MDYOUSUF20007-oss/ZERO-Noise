import React from 'react';
import { Plus } from 'lucide-react';
import { haptics } from '../../utils/haptics';

interface ZeroTubeEmptyStateProps {
  onAddChannel: () => void;
}

export const ZeroTubeEmptyState: React.FC<ZeroTubeEmptyStateProps> = ({ onAddChannel }) => {
  return (
    <div
      className="liquid-glass py-8 px-5 text-center space-y-4 border-dashed"
      style={{ borderColor: 'var(--accent-border)' }}
    >
      <svg
        width="112"
        height="76"
        viewBox="0 0 112 76"
        fill="none"
        aria-hidden="true"
        className="mx-auto"
      >
        <rect
          x="10"
          y="10"
          width="92"
          height="56"
          rx="10"
          stroke="var(--border-strong, rgba(255,255,255,0.16))"
          strokeWidth="1.5"
        />
        <rect
          x="18"
          y="18"
          width="76"
          height="40"
          rx="6"
          fill="var(--accent-soft, rgba(255,255,255,0.03))"
          stroke="var(--border-subtle, rgba(255,255,255,0.09))"
          strokeWidth="1"
        />
        <circle cx="24" cy="24" r="1.5" fill="var(--text-muted, rgba(255,255,255,0.28))" />
        <circle cx="30" cy="24" r="1.5" fill="var(--text-muted, rgba(255,255,255,0.18))" />
        <path d="M50 31.5L65 39L50 46.5V31.5Z" fill="var(--accent-primary, #f43f5e)" />
        <line
          x1="28"
          y1="52"
          x2="84"
          y2="52"
          stroke="var(--border-strong, rgba(255,255,255,0.12))"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="28"
          y1="52"
          x2="52"
          y2="52"
          stroke="var(--accent-primary, #f43f5e)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <div className="space-y-1.5">
        <h3 className="text-base font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          Build your distraction-free study feed
        </h3>
        <p className="text-xs max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Whitelist trusted study channels by @handle, channel link, or video URL. Shorts, ads, and algorithmic feeds stay blocked.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
        <span className="liquid-row px-2.5 py-1 text-[10px] font-mono" style={{ color: 'var(--text-secondary)' }}>
          @handle
        </span>
        <span className="liquid-row px-2.5 py-1 text-[10px] font-mono" style={{ color: 'var(--text-secondary)' }}>
          youtube.com/@channel
        </span>
        <span className="liquid-row px-2.5 py-1 text-[10px] font-mono" style={{ color: 'var(--text-secondary)' }}>
          Lecture URL
        </span>
      </div>

      <button
        type="button"
        onClick={() => {
          haptics.tick(700);
          onAddChannel();
        }}
        className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer liquid-spring"
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: 'var(--text-on-accent)',
          boxShadow: '0 6px 18px -4px var(--liquid-accent-soft-glow)',
        }}
      >
        <Plus size={14} />
        <span>Add First Study Channel</span>
      </button>
    </div>
  );
};
