import React, { memo } from 'react';

/**
 * Aurora Glass Background Canvas:
 * Deep OLED void ground (#060608) with subtle top-right aurora ambient wash.
 */
export const AmbientBackground: React.FC = memo(() => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden zero-ambient-canvas"
      style={{
        backgroundColor: 'var(--zn-bg-void, #060608)',
        contain: 'strict',
      }}
    >
      {/* Top-right Aurora Ambient Wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'var(--zn-aurora-ambient-wash, radial-gradient(circle at 84% 12%, rgba(224, 58, 140, 0.22) 0%, rgba(255, 138, 76, 0.14) 28%, rgba(123, 66, 246, 0.16) 54%, rgba(6, 6, 8, 0) 78%))',
        }}
      />
      {/* Subtle lower-left cool aurora counterbalance */}
      <div
        className="ambient-mesh-node-2 absolute -bottom-24 -left-20 w-[520px] h-[440px] sm:w-[680px] sm:h-[580px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 45% 55%, rgba(123, 66, 246, 0.09) 0%, rgba(25, 195, 156, 0.045) 36%, transparent 74%)',
        }}
      />
    </div>
  );
});

AmbientBackground.displayName = 'AmbientBackground';
