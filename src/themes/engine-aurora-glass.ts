import { type ThemeEngineDefinition } from './types';

export const auroraGlassEngine: ThemeEngineDefinition = {
  id: 'aurora-glass',
  name: 'Aurora Glass',
  badge: 'UNIFIED',
  description:
    'Unified Aurora Glass aesthetic with #060608 void ground, frosted dark glass surfaces, luminous pearl CTAs, and zero-distraction aurora gradients.',
  swatchBg: '#060608',
  swatchSurface: 'rgba(24, 24, 29, 0.70)',
  swatchAccent: '#E03A8C',
  swatchAccentSecondary: '#7B42F6',
  css: `
    :root,
    html[data-theme="aurora-glass"] {
      color-scheme: dark !important;
      background-color: var(--zn-bg-void, #060608);
      color: var(--zn-text-primary, #F7F7FA);
    }

    html, body, #root {
      background-color: var(--zn-bg-void, #060608) !important;
      color: var(--zn-text-primary, #F7F7FA) !important;
      font-family: var(--custom-font-family, 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif);
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    /* Ambient Mesh Orbs (Static by Default — Optional Drift Toggle) */
    @keyframes ambientMeshGlideA {
      0% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
      25% { transform: translate3d(14vw, 10vh, 0) scale(1.08) rotate(3deg); }
      50% { transform: translate3d(22vw, 28vh, 0) scale(1.02) rotate(-2deg); }
      75% { transform: translate3d(6vw, 38vh, 0) scale(1.11) rotate(3.5deg); }
      100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
    }

    @keyframes ambientMeshGlideB {
      0% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
      25% { transform: translate3d(-16vw, -12vh, 0) scale(1.09) rotate(-3.5deg); }
      50% { transform: translate3d(-24vw, -26vh, 0) scale(0.95) rotate(2.5deg); }
      75% { transform: translate3d(-8vw, -8vh, 0) scale(1.06) rotate(-2deg); }
      100% { transform: translate3d(0, 0, 0) scale(1) rotate(0deg); }
    }

    @keyframes ambientMeshGlideC {
      0% { transform: translate3d(0, 0, 0) scale(0.94); opacity: 0.6; }
      33% { transform: translate3d(-14vw, 18vh, 0) scale(1.14); opacity: 0.9; }
      66% { transform: translate3d(16vw, -14vh, 0) scale(1.04); opacity: 0.7; }
      100% { transform: translate3d(0, 0, 0) scale(0.94); opacity: 0.6; }
    }

    .ambient-mesh-node-1,
    .ambient-mesh-node-2,
    .ambient-mesh-node-3 {
      animation: none;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      transform: translateZ(0);
    }

    html[data-ambient-drift="true"]:not([data-gpu-safeguard="true"]) .ambient-mesh-node-1 {
      animation: ambientMeshGlideA 48s cubic-bezier(0.42, 0, 0.58, 1) infinite;
    }
    html[data-ambient-drift="true"]:not([data-gpu-safeguard="true"]) .ambient-mesh-node-2 {
      animation: ambientMeshGlideB 56s cubic-bezier(0.42, 0, 0.58, 1) infinite;
    }
    html[data-ambient-drift="true"]:not([data-gpu-safeguard="true"]) .ambient-mesh-node-3 {
      animation: ambientMeshGlideC 64s cubic-bezier(0.42, 0, 0.58, 1) infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      html[data-ambient-drift="true"] .ambient-mesh-node-1,
      html[data-ambient-drift="true"] .ambient-mesh-node-2,
      html[data-ambient-drift="true"] .ambient-mesh-node-3 {
        animation: none !important;
      }
    }
  `,
};
