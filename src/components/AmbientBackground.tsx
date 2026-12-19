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
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-200"
        style={{
          backgroundColor: 'var(--md-sys-color-surface)',
          contain: 'strict',
        }}
      >
        {/* Subtle M3 Expressive primary tonal wash (top-left editorial warmth, 0 blur cost) */}
        <div
          className="absolute -top-32 -left-24 w-[420px] h-[380px] sm:w-[620px] sm:h-[520px] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 40% 35%, var(--md-sys-color-primary-container) 0%, transparent 72%)',
            opacity: isLight ? 0.55 : 0.28,
          }}
        />
        {/* Subtle M3 Expressive tertiary tonal counterbalance (bottom-right) */}
        <div
          className="absolute -bottom-36 -right-24 w-[400px] h-[360px] sm:w-[580px] sm:h-[500px] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 62% 58% at 60% 60%, var(--md-sys-color-tertiary-container) 0%, transparent 74%)',
            opacity: isLight ? 0.42 : 0.24,
          }}
        />
      </div>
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
        className="ambient-mesh-node-1 absolute -top-44 -left-36 w-[640px] h-[560px] sm:w-[860px] sm:h-[720px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 62% 58% at 48% 48%, var(--accent-soft, rgba(244, 63, 94, 0.22)) 0%, rgba(var(--accent-rgb, 244, 63, 94), 0.13) 26%, rgba(var(--accent-rgb, 244, 63, 94), 0.055) 50%, rgba(var(--accent-rgb, 244, 63, 94), 0.015) 74%, transparent 100%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.55)',
        }}
      />
      {/* Layer 2: Secondary Cool Silicate Counterbalance Drift */}
      <div
        className="ambient-mesh-node-2 absolute -bottom-24 -right-20 sm:-bottom-28 sm:-right-24 w-[600px] h-[520px] sm:w-[780px] sm:h-[680px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 56% at 54% 54%, rgba(186, 210, 255, 0.15) 0%, rgba(99, 102, 241, 0.09) 28%, rgba(15, 23, 42, 0.035) 54%, rgba(15, 23, 42, 0.01) 76%, transparent 100%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.40)',
        }}
      />
      {/* Layer 3: Center & Lower Optical Specular Halo behind dial, bags & dock */}
      <div
        className="ambient-mesh-node-3 absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[540px] h-[440px] sm:w-[700px] sm:h-[540px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 64% 54% at 50% 48%, rgba(255, 255, 255, 0.075) 0%, rgba(var(--accent-rgb, 244, 63, 94), 0.075) 30%, rgba(var(--accent-rgb, 244, 63, 94), 0.025) 58%, rgba(var(--accent-rgb, 244, 63, 94), 0.006) 80%, transparent 100%)',
          opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.20)',
        }}
      />
    </div>
  );
});

AmbientBackground.displayName = 'AmbientBackground';
