import React, { memo } from 'react';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

/**
 * Background Canvas:
 * - Material Dusk (Day / Porcelain): Warm Porcelain #F3EDE8 M3 surface
 * - Material Dusk (Night / Twilight): Deep Twilight #24283F M3 surface
 * - Fluent Glass: Deep obsidian canvas with 2 GPU-optimized radial mesh layers
 */
export const AmbientBackground: React.FC = memo(() => {
  const { isMaterial, materialMode, isAero, isDusk, isBrutalist, brutalistMode } = useInterfaceStyle();

  if (isBrutalist) {
    const isNight = brutalistMode === 'night';
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-150"
        style={{
          backgroundColor: isNight ? '#121318' : '#FFF6E5',
          backgroundImage: isNight
            ? 'radial-gradient(rgba(247, 244, 234, 0.12) 1.2px, transparent 1.2px)'
            : 'radial-gradient(rgba(17, 17, 17, 0.14) 1.2px, transparent 1.2px)',
          backgroundSize: '22px 22px',
          contain: 'strict',
        }}
      >
        {/* Shape 1: Top-left drifting poster block */}
        <div className="ambient-mesh-node-1 absolute -top-20 -left-16 w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] pointer-events-none">
          <div
            className="w-full h-full rounded-[28px] border-2 border-[var(--nb-border-color)] rotate-6"
            style={{
              backgroundColor: 'var(--nb-pop)',
              boxShadow: '6px 6px 0 0 var(--nb-shadow-color)',
              opacity: isNight ? 0.12 : 0.22,
            }}
          />
        </div>

        {/* Shape 2: Bottom-right drifting poster circle */}
        <div className="ambient-mesh-node-2 absolute -bottom-24 -right-20 w-[260px] h-[260px] sm:w-[340px] sm:h-[340px] pointer-events-none">
          <div
            className="w-full h-full rounded-full border-2 border-[var(--nb-border-color)]"
            style={{
              backgroundColor: 'var(--nb-pop-secondary)',
              boxShadow: '6px 6px 0 0 var(--nb-shadow-color)',
              opacity: isNight ? 0.12 : 0.19,
            }}
          />
        </div>

        {/* Shape 3: Mid-canvas drifting geometric accent */}
        <div className="ambient-mesh-node-3 absolute top-1/3 right-[8%] sm:right-[14%] w-[120px] h-[120px] sm:w-[156px] sm:h-[156px] pointer-events-none">
          <div
            className="w-full h-full rounded-[18px] border-2 border-[var(--nb-border-color)] rotate-12"
            style={{
              backgroundColor: 'var(--nb-surface-high)',
              boxShadow: '4px 4px 0 0 var(--nb-shadow-color)',
              opacity: isNight ? 0.22 : 0.34,
            }}
          />
        </div>
      </div>
    );
  }

  if (isMaterial || isAero || isDusk) {
    const isLight = isMaterial ? materialMode === 'light' : isAero;
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none transition-colors duration-200"
        style={{
          backgroundColor: isLight ? '#F3EDE8' : '#24283F',
          contain: 'strict',
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#08090c] zero-ambient-canvas"
      style={{ contain: 'strict' }}
    >
      {/* Layer 1: Primary Accent Atmospheric Drift (pre-feathered gradient — 0 blur-filter cost) */}
      <div
        className="ambient-mesh-node-1 absolute -top-36 -left-28 w-[560px] h-[560px] sm:w-[740px] sm:h-[740px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 46% 46%, var(--accent-soft, rgba(244, 63, 94, 0.22)) 0%, rgba(var(--accent-rgb, 244, 63, 94), 0.12) 34%, rgba(var(--accent-rgb, 244, 63, 94), 0.04) 56%, transparent 74%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.60)',
        }}
      />
      {/* Layer 2: Secondary Cool Silicate Counterbalance Drift */}
      <div
        className="ambient-mesh-node-2 absolute -bottom-16 -right-12 sm:-bottom-20 sm:-right-16 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 58% 58%, rgba(186, 210, 255, 0.16) 0%, rgba(99, 102, 241, 0.11) 36%, rgba(15, 23, 42, 0.04) 58%, transparent 74%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.45)',
        }}
      />
      {/* Layer 3: Center & Lower Optical Specular Halo behind dial, bags & dock */}
      <div
        className="ambient-mesh-node-3 absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[460px] h-[460px] sm:w-[580px] sm:h-[580px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.08) 0%, rgba(var(--accent-rgb, 244, 63, 94), 0.09) 38%, transparent 72%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.25)',
        }}
      />
    </div>
  );
});

AmbientBackground.displayName = 'AmbientBackground';
