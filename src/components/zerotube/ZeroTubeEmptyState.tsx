import React from 'react';
import { Plus } from '../../icons';
import { haptics } from '../../utils/haptics';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';

interface ZeroTubeEmptyStateProps {
  onAddChannel: () => void;
}

export const ZeroTubeEmptyState: React.FC<ZeroTubeEmptyStateProps> = ({ onAddChannel }) => {
  const { isBrutalist } = useInterfaceStyle();

  return (
    <div
      className="liquid-glass py-8 px-5 text-center space-y-4 border-dashed"
      style={{ borderColor: isBrutalist ? 'var(--nb-border-color)' : 'var(--accent-border)' }}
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
          rx={isBrutalist ? 6 : 10}
          fill={isBrutalist ? 'var(--nb-surface)' : undefined}
          stroke={isBrutalist ? 'var(--nb-border-color)' : 'var(--border-strong, rgba(255,255,255,0.16))'}
          strokeWidth={isBrutalist ? 2.5 : 1.5}
        />
        <rect
          x="18"
          y="18"
          width="76"
          height="40"
          rx={isBrutalist ? 3 : 6}
          fill={isBrutalist ? 'var(--nb-surface-alt)' : 'var(--accent-soft, rgba(255,255,255,0.03))'}
          stroke={isBrutalist ? 'var(--nb-border-color)' : 'var(--border-subtle, rgba(255,255,255,0.09))'}
          strokeWidth={isBrutalist ? 2 : 1}
        />
        <circle
          cx="24"
          cy="24"
          r={isBrutalist ? 2 : 1.5}
          fill={isBrutalist ? 'var(--nb-ink)' : 'var(--text-muted, rgba(255,255,255,0.28))'}
        />
        <circle
          cx="30"
          cy="24"
          r={isBrutalist ? 2 : 1.5}
          fill={isBrutalist ? 'var(--nb-pop-secondary)' : 'var(--text-muted, rgba(255,255,255,0.18))'}
        />
        <path
          d="M50 31.5L65 39L50 46.5V31.5Z"
          fill={isBrutalist ? 'var(--nb-pop)' : 'var(--accent-primary, #f43f5e)'}
          stroke={isBrutalist ? 'var(--nb-border-color)' : undefined}
          strokeWidth={isBrutalist ? 2 : undefined}
          strokeLinejoin={isBrutalist ? 'miter' : undefined}
        />
        <line
          x1="28"
          y1="52"
          x2="84"
          y2="52"
          stroke={isBrutalist ? 'var(--nb-ink-muted)' : 'var(--border-strong, rgba(255,255,255,0.12))'}
          strokeWidth={isBrutalist ? 3 : 2}
          strokeLinecap={isBrutalist ? 'square' : 'round'}
        />
        <line
          x1="28"
          y1="52"
          x2="52"
          y2="52"
          stroke={isBrutalist ? 'var(--nb-pop-secondary)' : 'var(--accent-primary, #f43f5e)'}
          strokeWidth={isBrutalist ? 3 : 2}
          strokeLinecap={isBrutalist ? 'square' : 'round'}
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
        className={`min-h-[44px] px-5 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer liquid-spring ${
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
            : ({
                backgroundColor: 'rgba(244, 63, 94, 0.22)',
                color: '#FFE4E6',
                border: '1px solid rgba(244, 63, 94, 0.36)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                '--btn-rim-color': '#F43F5E',
              } as React.CSSProperties)
        }
      >
        <Plus size={14} strokeWidth={isBrutalist ? 2.5 : 2} />
        <span>Add First Study Channel</span>
      </button>
    </div>
  );
};
