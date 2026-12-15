import React, { memo } from 'react';
import type { ZeroSuiteAppId } from '../../utils/zeroSuitePolicy';

interface ZeroStudioAmbientLayerProps {
  activeTab: ZeroSuiteAppId;
}

/**
 * Unified Aurora Glass ambient wash layer for ZERO Studio.
 * ZeroNotes intentionally omits ambient drift to preserve distraction-free ink & reading focus.
 */
export const ZeroStudioAmbientLayer: React.FC<ZeroStudioAmbientLayerProps> = memo(({ activeTab }) => {
  if (activeTab === 'notes') {
    return null;
  }

  const isCool = activeTab === 'docs';

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      style={{ contain: 'strict' }}
    >
      {/* Unified Top-Right Aurora Ambient Wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'var(--zn-aurora-ambient-wash)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.45)',
        }}
      />
      {/* Subtle Counterbalance Aurora Drift */}
      <div
        className="ambient-mesh-node-2 absolute -bottom-16 -right-16 sm:-bottom-20 sm:-right-20 w-[560px] h-[480px] sm:w-[740px] sm:h-[640px] pointer-events-none"
        style={{
          background: isCool
            ? 'radial-gradient(ellipse 60% 56% at 54% 54%, rgba(25, 195, 156, 0.14) 0%, rgba(123, 66, 246, 0.10) 38%, transparent 100%)'
            : 'radial-gradient(ellipse 60% 56% at 54% 54%, rgba(123, 66, 246, 0.14) 0%, rgba(224, 58, 140, 0.10) 38%, transparent 100%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.1)',
        }}
      />
    </div>
  );
});

ZeroStudioAmbientLayer.displayName = 'ZeroStudioAmbientLayer';
