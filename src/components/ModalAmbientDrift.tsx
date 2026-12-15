import React from 'react';

/**
 * Dual-layer ambient drift background for Liquid Glass modals,
 * matching LiquidDock and ExtendSessionConfirmModal.
 */
export const ModalAmbientDrift: React.FC = () => (
  <div
    aria-hidden="true"
    className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]"
  >
    <div
      className="dock-ambient-drift-a absolute -top-6 left-1/2 -ml-24 w-48 h-24 pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse 68% 62% at 50% 50%, rgba(var(--accent-rgb, 244, 63, 94), 0.28) 0%, rgba(var(--accent-rgb, 244, 63, 94), 0.11) 42%, transparent 76%)',
        opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.45)',
      }}
    />
    <div
      className="dock-ambient-drift-b absolute -bottom-6 left-1/2 -ml-24 w-48 h-24 pointer-events-none"
      style={{
        background:
          'radial-gradient(ellipse 66% 60% at 50% 50%, rgba(186, 210, 255, 0.22) 0%, rgba(99, 102, 241, 0.09) 44%, transparent 76%)',
        opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.35)',
      }}
    />
  </div>
);

/**
 * Edge-only orbiting sheen masked strictly to the outer 1.5px rim,
 * matching LiquidDock's Layer 2 edge drift for clickable primary buttons.
 */
export const ButtonEdgeDrift: React.FC = () => (
  <div
    aria-hidden="true"
    className="absolute inset-0 rounded-[inherit] p-[1.5px] pointer-events-none"
    style={{
      mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
      WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
      maskComposite: 'exclude',
      WebkitMaskComposite: 'xor',
    }}
  >
    <div
      className="dock-rim-orbit absolute left-1/2 top-1/2 w-[240%] aspect-square pointer-events-none"
      style={{
        background:
          'conic-gradient(from 0deg at 50% 50%, rgba(var(--accent-rgb, 244, 63, 94), 0.72) 0deg, rgba(255, 255, 255, 0.28) 32deg, transparent 85deg, rgba(186, 210, 255, 0.56) 180deg, rgba(255, 255, 255, 0.20) 212deg, transparent 265deg, rgba(var(--accent-rgb, 244, 63, 94), 0.72) 360deg)',
        opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.85)',
      }}
    />
  </div>
);
