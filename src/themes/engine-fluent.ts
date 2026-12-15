import { type ThemeEngineDefinition } from './types';
import { BASE_ENGINE_BRIDGE_CSS } from './base-bridge';

export interface FluentGlassPalette {
  id: string;
  name: string;
  accentName: string;
  base60: string;
  support30: string;
  accent10: string;
  accentSecondary: string;
  textOnAccent: string;
}

export const FLUENT_GLASS_PALETTES: FluentGlassPalette[] = [
  {
    id: 'volt-northline',
    name: 'Volt Northline',
    accentName: 'Volt Lime',
    base60: '#0B0B0C',
    support30: '#FFFFFF',
    accent10: '#C6F432',
    accentSecondary: '#D9FA66',
    textOnAccent: '#0B0B0C',
  },
  {
    id: 'tidwell-solar',
    name: 'Tidwell Solar',
    accentName: 'Solar Coral',
    base60: '#14213D',
    support30: '#F4EDE0',
    accent10: '#FF6B5B',
    accentSecondary: '#FF8E82',
    textOnAccent: '#0B0B0C',
  },
  {
    id: 'fernwood-prism',
    name: 'Fernwood Prism',
    accentName: 'Electric Violet',
    base60: '#1F3D2B',
    support30: '#E8DCC4',
    accent10: '#8B5CF6',
    accentSecondary: '#A78BFA',
    textOnAccent: '#FFFFFF',
  },
  {
    id: 'ledgerly-ember',
    name: 'Ledgerly Ember',
    accentName: 'Ember Coral',
    base60: '#F3ECE9',
    support30: '#234E4B',
    accent10: '#EC6745',
    accentSecondary: '#F48466',
    textOnAccent: '#FFFFFF',
  },
  {
    id: 'cryo-cyan',
    name: 'Cryo Cyan',
    accentName: 'Cryo Cyan',
    base60: '#070B12',
    support30: '#E2E8F0',
    accent10: '#22D3EE',
    accentSecondary: '#67E8F9',
    textOnAccent: '#070B12',
  },
  {
    id: 'hyper-magenta',
    name: 'Hyper Magenta',
    accentName: 'Hyper Magenta',
    base60: '#0B0812',
    support30: '#F5F3FF',
    accent10: '#EC4899',
    accentSecondary: '#F472B6',
    textOnAccent: '#FFFFFF',
  },
  {
    id: 'solaris-amber',
    name: 'Solaris Amber',
    accentName: 'Solaris Amber',
    base60: '#0D0B08',
    support30: '#FEF3C7',
    accent10: '#F59E0B',
    accentSecondary: '#FBBF24',
    textOnAccent: '#0D0B08',
  },
  {
    id: 'glacier-mint',
    name: 'Glacier Mint',
    accentName: 'Glacier Mint',
    base60: '#08100E',
    support30: '#ECFDF5',
    accent10: '#34D399',
    accentSecondary: '#6EE7B7',
    textOnAccent: '#08100E',
  },
  {
    id: 'studio-prism',
    name: 'Studio Prism',
    accentName: 'Prism Violet',
    base60: '#0F0F0F',
    support30: '#FDFBFF',
    accent10: '#A855F7',
    accentSecondary: '#EC4899',
    textOnAccent: '#FFFFFF',
  },
];

export const fluentEngine: ThemeEngineDefinition = {
  id: 'fluent',
  name: 'Fluent Glass',
  badge: 'LIQUID',
  description: 'Apple VisionOS-inspired translucent silicate glass with Fresnel grazing rims, optical refraction vibrancy, neutral dark slate surfaces and tactile liquid controls.',
  swatchBg: '#0B0B0C',
  swatchSurface: '#141518',
  swatchAccent: '#C6F432',
  swatchAccentSecondary: '#FFFFFF',
  css: `
    :root, html[data-theme="fluent"] {
      color-scheme: dark !important;

      /* Midnight Obsidian Canvas (60%) */
      --bg-primary: #0D0D10;
      --bg-secondary: #12131A;
      --bg-surface: rgba(20, 22, 30, 0.46);
      --surface-tonal: rgba(28, 32, 44, 0.50);
      --bg-surface-hover: rgba(34, 40, 56, 0.48);
      --bg-elevated: rgba(26, 30, 42, 0.52);
      --bg-modal: rgba(13, 14, 20, 0.88);
      --bg-nav: rgba(12, 14, 20, 0.78);
      --bg-input: rgba(18, 21, 30, 0.76);

      /* Apple VisionOS Optical Liquid Glass Tokens */
      --glass-opacity: 0.50;
      --glass-surface-bg: rgba(18, 22, 32, 0.385);
      --glass-specular-opacity: 0.525;
      --glass-fresnel-top: rgba(255, 255, 255, 0.27);
      --glass-fresnel-edge: rgba(255, 255, 255, 0.125);
      --glass-fresnel-bottom: rgba(255, 255, 255, 0.06);
      --glass-sheen-top: rgba(255, 255, 255, 0.10);
      --glass-sheen-mid: rgba(196, 220, 255, 0.033);
      --glass-inset-bg: rgba(24, 30, 44, 0.38);
      --glass-row-bg: rgba(15, 19, 28, 0.30);
      --glass-dock-bg: rgba(12, 16, 26, 0.59);
      --glass-dock-blur: blur(21px) saturate(188%) brightness(1.05);
      --glass-dial-bg: rgba(14, 18, 28, 0.44);
      --glass-pill-bg: rgba(255, 255, 255, 0.075);
      --glass-pill-hover-bg: rgba(255, 255, 255, 0.13);
      --glass-glow-mult: 0.58;
      --glass-modal-bg: rgba(11, 14, 22, 0.84);
      --glass-modal-blur: blur(24px) saturate(190%) brightness(1.04);

      /* High-Legibility Optical Typography (30%) */
      --text-primary: #FFFFFF;
      --text-secondary: #cbd5e1;
      --text-muted: #94a3b8;
      --text-on-accent: #0B0B0C;

      /* Volt Lime — Unexpected Liquid Accent (10%) */
      --accent-primary: #C6F432;
      --accent-secondary: #D9FA66;
      --accent-soft: rgba(198, 244, 50, 0.18);
      --accent-border: rgba(198, 244, 50, 0.55);
      --accent-glow: rgba(198, 244, 50, 0.40);
      --accent-hex: #C6F432;
      --accent-rgb: 198, 244, 50;

      /* Fresnel & Grazing Edge Borders */
      --border-subtle: rgba(255, 255, 255, 0.105);
      --border-strong: rgba(255, 255, 255, 0.22);
      --border-specular: rgba(255, 255, 255, 0.24);

      --status-success: #10b981;
      --status-warning: #cbd5e1;
      --status-danger: #f87171;

      /* Liquid Glass Backdrop Depth */
      --app-backdrop-gradient: radial-gradient(circle at 18% 12%, rgba(198, 244, 50, 0.14) 0%, transparent 48%), radial-gradient(circle at 82% 82%, rgba(255, 255, 255, 0.06) 0%, transparent 50%);
      --surface-blur: blur(19px) saturate(172%) brightness(1.05);
      --surface-shadow: 0 14px 36px -10px rgba(0, 0, 0, 0.60);
      --surface-gradient: linear-gradient(155deg, rgba(255, 255, 255, 0.10) 0%, rgba(196, 220, 255, 0.03) 38%, rgba(8, 10, 16, 0.14) 100%);
      --radius-card: 24px;
      --radius-pill: 9999px;
      --radius-btn: 14px;

      /* Backwards compatible tokens */
      --zero-bg-primary: #0B0B0C;
      --zero-surface-1: rgba(18, 22, 32, 0.52);
      --zero-surface-2: rgba(24, 30, 44, 0.70);
      --zero-surface-3: rgba(30, 36, 52, 0.70);
      --zero-border: rgba(255, 255, 255, 0.10);
      --zero-ink-primary: #FFFFFF;
      --zero-ink-muted: #cbd5e1;
      --zero-accent: #C6F432;
      --zero-dial-stroke: #C6F432;
      --liquid-accent-glow: rgba(198, 244, 50, 0.40);
      --liquid-accent-soft-glow: rgba(198, 244, 50, 0.18);
      --liquid-accent-vibrant: #C6F432;
      --liquid-accent-tint: #D9FA66;
      --liquid-surface-blur: 19px;
    }
    ${BASE_ENGINE_BRIDGE_CSS}

    /* -------------------------------------------------------------
       Fluent Glass — iOS 27 Calibrated Liquid Optics & Accessibility
       ------------------------------------------------------------- */
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .glass-card,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .obsidian-card,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .liquid-glass,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .liquid-card,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .theme-card,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .settings-card,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) [data-frosted-card="true"],
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) [data-obsidian-card="true"] {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.34),
        inset 1px 0 0 rgba(255, 255, 255, 0.14),
        inset -1px 0 0 rgba(196, 220, 255, 0.06),
        inset 0 -1px 0 rgba(0, 0, 0, 0.28),
        0 16px 40px -10px rgba(0, 0, 0, 0.64),
        0 2px 12px rgba(0, 0, 0, 0.30) !important;
      transition:
        transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.24s cubic-bezier(0.22, 1, 0.36, 1),
        filter 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    @media (hover: hover) {
      html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .glass-card.cursor-pointer:hover,
      html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .liquid-glass.cursor-pointer:hover,
      html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) [data-obsidian-card="true"].cursor-pointer:hover,
      html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .theme-card:hover {
        transform: translate3d(0, -2px, 0) scale(1.006);
        border-top-color: rgba(255, 255, 255, 0.44) !important;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.46),
          inset 1px 0 0 rgba(255, 255, 255, 0.18),
          inset -1px 0 0 rgba(196, 220, 255, 0.10),
          inset 0 -1px 0 rgba(0, 0, 0, 0.24),
          0 22px 48px -10px rgba(0, 0, 0, 0.72),
          0 0 26px -6px var(--liquid-accent-soft-glow, rgba(198, 244, 50, 0.22)) !important;
      }
    }

    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .glass-card.cursor-pointer:active,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .liquid-glass.cursor-pointer:active,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) [data-obsidian-card="true"].cursor-pointer:active,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .theme-card:active {
      transform: translate3d(0, 0, 0) scale(0.985) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.52),
        inset 0 -1px 0 rgba(0, 0, 0, 0.30),
        0 10px 26px -6px rgba(0, 0, 0, 0.68),
        0 0 22px -4px var(--liquid-accent-soft-glow, rgba(198, 244, 50, 0.28)) !important;
    }

    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .liquid-dock,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) nav[data-frosted-chrome="true"] {
      backdrop-filter: blur(24px) saturate(195%) brightness(1.06) !important;
      -webkit-backdrop-filter: blur(24px) saturate(195%) brightness(1.06) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.36),
        inset 0 -1px 0 rgba(0, 0, 0, 0.26),
        0 18px 44px -8px rgba(0, 0, 0, 0.70),
        0 2px 14px rgba(0, 0, 0, 0.36) !important;
    }

    html[data-theme="fluent"] .liquid-dock-item-active {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.55),
        inset 0 -1px 0 rgba(0, 0, 0, 0.24),
        0 6px 20px -2px var(--liquid-accent-soft-glow, rgba(244, 63, 94, 0.32)),
        0 0 0 0.5px rgba(255, 255, 255, 0.18) !important;
      transition: transform 0.24s cubic-bezier(0.32, 1.35, 0.56, 1), box-shadow 0.2s ease !important;
    }

    html[data-theme="fluent"] .liquid-dock:active .liquid-dock-item-active {
      transform: scale(1.045) translateY(-1px) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.70),
        inset 0 -1px 0 rgba(0, 0, 0, 0.22),
        0 10px 26px -2px var(--liquid-accent-glow, rgba(244, 63, 94, 0.42)),
        0 0 0 0.5px rgba(255, 255, 255, 0.28) !important;
    }

    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .modal-glass,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) [data-modal-glass="true"],
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .zero-modal-card {
      backdrop-filter: blur(28px) saturate(195%) brightness(1.04) !important;
      -webkit-backdrop-filter: blur(28px) saturate(195%) brightness(1.04) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.32),
        inset 0 -1px 0 rgba(0, 0, 0, 0.30),
        0 28px 72px -12px rgba(0, 0, 0, 0.82) !important;
    }

    html[data-theme="fluent"] .liquid-spring {
      transition:
        transform 0.26s cubic-bezier(0.32, 1.28, 0.56, 1),
        opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1),
        filter 0.18s cubic-bezier(0.22, 1, 0.36, 1),
        background-color 0.18s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.18s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    @media (hover: hover) {
      html[data-theme="fluent"] .liquid-spring:hover {
        filter: brightness(1.06);
      }
    }

    html[data-theme="fluent"] .liquid-spring:active {
      transform: scale(0.968) !important;
    }

    /* Tactile Liquid Glass Sliders */
    html[data-theme="fluent"] input[type="range"] {
      -webkit-appearance: none !important;
      appearance: none !important;
      height: 8px !important;
      border-radius: 9999px !important;
      background: linear-gradient(
        90deg,
        var(--accent-primary, #C6F432) 0%,
        var(--accent-secondary, #D9FA66) var(--range-progress, 50%),
        rgba(255, 255, 255, 0.08) var(--range-progress, 50%),
        rgba(255, 255, 255, 0.08) 100%
      ) !important;
      border: 1px solid rgba(255, 255, 255, 0.10) !important;
      box-shadow:
        inset 0 1px 2px rgba(0, 0, 0, 0.45),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08) !important;
      outline: none !important;
    }

    html[data-theme="fluent"] input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none !important;
      appearance: none !important;
      width: 24px !important;
      height: 18px !important;
      border-radius: 9999px !important;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(226, 232, 240, 0.92) 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.85) !important;
      box-shadow:
        inset 0 1px 0 #ffffff,
        0 2px 8px rgba(0, 0, 0, 0.55),
        0 0 12px -2px var(--accent-glow, rgba(244, 63, 94, 0.45)) !important;
      cursor: pointer !important;
      transition:
        transform 0.26s cubic-bezier(0.32, 1.32, 0.56, 1),
        background 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.22s ease,
        box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    html[data-theme="fluent"] input[type="range"]:hover::-webkit-slider-thumb {
      transform: scale(1.12);
      box-shadow:
        inset 0 1px 0 #ffffff,
        0 4px 12px rgba(0, 0, 0, 0.58),
        0 0 16px 0 var(--accent-glow, rgba(244, 63, 94, 0.55)) !important;
    }

    html[data-theme="fluent"] input[type="range"]:active::-webkit-slider-thumb {
      will-change: transform;
      transform: scale(1.34, 1.24);
      background: radial-gradient(
        circle at 35% 28%,
        rgba(255, 255, 255, 0.72) 0%,
        rgba(255, 255, 255, 0.26) 58%,
        rgba(var(--accent-rgb, 244, 63, 94), 0.24) 100%
      ) !important;
      border-color: rgba(255, 255, 255, 0.90) !important;
      box-shadow:
        inset 0 1.5px 0 rgba(255, 255, 255, 0.92),
        inset 0 -1px 0 rgba(var(--accent-rgb, 244, 63, 94), 0.35),
        0 6px 18px rgba(0, 0, 0, 0.60),
        0 0 20px 1px var(--accent-glow, rgba(244, 63, 94, 0.60)) !important;
    }

    html[data-theme="fluent"] input[type="range"]::-moz-range-thumb {
      width: 24px !important;
      height: 18px !important;
      border-radius: 9999px !important;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(226, 232, 240, 0.92) 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.85) !important;
      box-shadow:
        inset 0 1px 0 #ffffff,
        0 2px 8px rgba(0, 0, 0, 0.55),
        0 0 12px -2px var(--accent-glow, rgba(244, 63, 94, 0.45)) !important;
      cursor: pointer !important;
      transition:
        transform 0.26s cubic-bezier(0.32, 1.32, 0.56, 1),
        background 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.22s ease,
        box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    html[data-theme="fluent"] input[type="range"]:active::-moz-range-thumb {
      will-change: transform;
      transform: scale(1.34, 1.24);
      background: radial-gradient(
        circle at 35% 28%,
        rgba(255, 255, 255, 0.72) 0%,
        rgba(255, 255, 255, 0.26) 58%,
        rgba(var(--accent-rgb, 244, 63, 94), 0.24) 100%
      ) !important;
      border-color: rgba(255, 255, 255, 0.90) !important;
    }

    /* Tactile Liquid Glass Switches */
    html[data-theme="fluent"] button[role="switch"],
    html[data-theme="fluent"] .toggle-track {
      overflow: visible !important;
      border: 1px solid rgba(255, 255, 255, 0.14) !important;
      box-shadow:
        inset 0 1px 3px rgba(0, 0, 0, 0.50),
        inset 0 -1px 0 rgba(255, 255, 255, 0.08) !important;
      transition:
        background-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    html[data-theme="fluent"] button[role="switch"][aria-checked="true"],
    html[data-theme="fluent"] .toggle-track[aria-checked="true"] {
      border-color: rgba(255, 255, 255, 0.28) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.28),
        0 0 14px -2px var(--accent-glow, rgba(244, 63, 94, 0.40)) !important;
    }

    html[data-theme="fluent"] button[role="switch"] > span,
    html[data-theme="fluent"] .toggle-track > .toggle-thumb {
      background: linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%) !important;
      box-shadow:
        inset 0 1px 0 #ffffff,
        0 2px 6px rgba(0, 0, 0, 0.48) !important;
      transition:
        transform 0.24s cubic-bezier(0.34, 1.4, 0.64, 1),
        scale 0.24s cubic-bezier(0.34, 1.4, 0.64, 1),
        background 0.18s ease,
        box-shadow 0.18s ease !important;
    }

    html[data-theme="fluent"] button[role="switch"]:active > span,
    html[data-theme="fluent"] .toggle-track:active > .toggle-thumb {
      scale: 1.26 1.12;
      background: radial-gradient(
        circle at 35% 30%,
        rgba(255, 255, 255, 0.78) 0%,
        rgba(255, 255, 255, 0.32) 65%,
        rgba(255, 255, 255, 0.20) 100%
      ) !important;
      box-shadow:
        inset 0 1.5px 0 rgba(255, 255, 255, 0.92),
        0 4px 12px rgba(0, 0, 0, 0.50),
        0 0 12px rgba(255, 255, 255, 0.25) !important;
    }

    /* Liquid Glass Pills, Segmented Controls & Interactive Buttons */
    html[data-theme="fluent"] .theme-pill,
    html[data-theme="fluent"] .theme-pill-active,
    html[data-theme="fluent"] .liquid-pill-active,
    html[data-theme="fluent"] .obsidian-pill-active,
    html[data-theme="fluent"] .action-pill {
      transition:
        transform 0.26s cubic-bezier(0.32, 1.32, 0.56, 1),
        background 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1),
        filter 0.20s ease !important;
    }

    html[data-theme="fluent"] .theme-pill {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.03) 100%) !important;
      border-color: rgba(255, 255, 255, 0.14) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 2px 8px rgba(0, 0, 0, 0.25) !important;
    }

    @media (hover: hover) {
      html[data-theme="fluent"] .theme-pill:hover {
        transform: translate3d(0, -1px, 0);
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.06) 100%) !important;
        border-color: rgba(255, 255, 255, 0.28) !important;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.28),
          0 4px 12px rgba(0, 0, 0, 0.32) !important;
      }
    }

    html[data-theme="fluent"] .theme-pill:active {
      will-change: transform;
      transform: scale(0.96) !important;
    }

    html[data-theme="fluent"] .theme-pill-active,
    html[data-theme="fluent"] .liquid-pill-active,
    html[data-theme="fluent"] .obsidian-pill-active,
    html[data-theme="fluent"] .action-pill {
      background: linear-gradient(
        180deg,
        #FDFBFF 0%,
        #ECEAF2 100%
      ) !important;
      color: #0F0F0F !important;
      border-color: rgba(255, 255, 255, 0.90) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 1),
        0 4px 14px -2px rgba(0, 0, 0, 0.38) !important;
    }

    html[data-theme="fluent"] .theme-pill-active .theme-text-primary,
    html[data-theme="fluent"] .liquid-pill-active .theme-text-primary,
    html[data-theme="fluent"] .obsidian-pill-active .theme-text-primary,
    html[data-theme="fluent"] .action-pill .theme-text-primary {
      color: #0F0F0F !important;
    }

    html[data-theme="fluent"] .theme-pill-active .theme-text-muted,
    html[data-theme="fluent"] .liquid-pill-active .theme-text-muted,
    html[data-theme="fluent"] .obsidian-pill-active .theme-text-muted,
    html[data-theme="fluent"] .action-pill .theme-text-muted {
      color: rgba(15, 15, 15, 0.65) !important;
    }

    html[data-theme="fluent"] .theme-pill-active:active,
    html[data-theme="fluent"] .liquid-pill-active:active,
    html[data-theme="fluent"] .obsidian-pill-active:active,
    html[data-theme="fluent"] .action-pill:active {
      will-change: transform;
      transform: scale(0.97) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 1),
        0 1px 6px -1px rgba(0, 0, 0, 0.3) !important;
    }

    @media (prefers-reduced-transparency: reduce) {
      html[data-theme="fluent"] .glass-card,
      html[data-theme="fluent"] .obsidian-card,
      html[data-theme="fluent"] .liquid-glass,
      html[data-theme="fluent"] .liquid-card,
      html[data-theme="fluent"] .theme-card,
      html[data-theme="fluent"] .settings-card,
      html[data-theme="fluent"] [data-frosted-card="true"],
      html[data-theme="fluent"] [data-obsidian-card="true"],
      html[data-theme="fluent"] .liquid-dock,
      html[data-theme="fluent"] nav[data-frosted-chrome="true"],
      html[data-theme="fluent"] .modal-glass,
      html[data-theme="fluent"] [data-modal-glass="true"] {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        background-color: rgba(16, 20, 30, 0.94) !important;
        border-color: rgba(255, 255, 255, 0.22) !important;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      html[data-theme="fluent"] .liquid-spring,
      html[data-theme="fluent"] .liquid-spring:hover,
      html[data-theme="fluent"] .liquid-spring:active,
      html[data-theme="fluent"] .glass-card,
      html[data-theme="fluent"] .obsidian-card,
      html[data-theme="fluent"] .liquid-glass,
      html[data-theme="fluent"] .liquid-card,
      html[data-theme="fluent"] .theme-card,
      html[data-theme="fluent"] .settings-card,
      html[data-theme="fluent"] [data-frosted-card="true"],
      html[data-theme="fluent"] [data-obsidian-card="true"],
      html[data-theme="fluent"] .theme-pill,
      html[data-theme="fluent"] .theme-pill-active,
      html[data-theme="fluent"] .liquid-pill-active,
      html[data-theme="fluent"] .liquid-dock,
      html[data-theme="fluent"] .zero-bottom-nav,
      html[data-theme="fluent"] nav[data-bottom-nav="true"],
      html[data-theme="fluent"] nav[data-frosted-chrome="true"],
      html[data-theme="fluent"] .liquid-dock-item-active,
      html[data-theme="fluent"] .modal-glass,
      html[data-theme="fluent"] [data-modal-glass="true"],
      html[data-theme="fluent"] .zero-modal-card,
      html[data-theme="fluent"] .liquid-inset,
      html[data-theme="fluent"] .obsidian-inset,
      html[data-theme="fluent"] .liquid-row,
      html[data-theme="fluent"] .obsidian-inset-neutral,
      html[data-theme="fluent"] .liquid-squircle,
      html[data-theme="fluent"] .cursor-pointer:hover .liquid-squircle,
      html[data-theme="fluent"] button:hover .liquid-squircle,
      html[data-theme="fluent"] button[role="switch"],
      html[data-theme="fluent"] .toggle-track,
      html[data-theme="fluent"] button[role="switch"] > span,
      html[data-theme="fluent"] .toggle-track > .toggle-thumb,
      html[data-theme="fluent"] input[type="range"]::-webkit-slider-thumb,
      html[data-theme="fluent"] input[type="range"]::-moz-range-thumb,
      html[data-theme="fluent"] input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),
      html[data-theme="fluent"] textarea,
      html[data-theme="fluent"] select {
        transition: none !important;
        transform: none !important;
        scale: 1 !important;
      }
    }

    /* -------------------------------------------------------------
       iOS 27 Liquid Glass Polish — Anti-Double-Refraction, Focus
       Optics, Smooth Spring Continuity & Eco/Accessibility Parity
       ------------------------------------------------------------- */

    /* Crisp text selection & optical rendering over translucent platters */
    html[data-theme="fluent"] ::selection {
      background-color: var(--accent-soft, rgba(244, 63, 94, 0.24));
      color: var(--text-primary, #f8fafc);
    }

    /* Rule 2 (No Nested Refractive Glass):
       Controls, rows & wells inside a glass card use shader-free solid-translucent
       surfaces so they never double-refract or waste GPU fill-rate while scrolling. */
    html[data-theme="fluent"] .glass-card .liquid-inset,
    html[data-theme="fluent"] .glass-card .obsidian-inset,
    html[data-theme="fluent"] .glass-card .liquid-row,
    html[data-theme="fluent"] .glass-card .obsidian-inset-neutral,
    html[data-theme="fluent"] .obsidian-card .liquid-inset,
    html[data-theme="fluent"] .obsidian-card .obsidian-inset,
    html[data-theme="fluent"] .obsidian-card .liquid-row,
    html[data-theme="fluent"] .liquid-glass .liquid-inset,
    html[data-theme="fluent"] .liquid-glass .liquid-row,
    html[data-theme="fluent"] .liquid-card .liquid-inset,
    html[data-theme="fluent"] .liquid-card .liquid-row,
    html[data-theme="fluent"] .settings-card .liquid-inset,
    html[data-theme="fluent"] .settings-card .liquid-row,
    html[data-theme="fluent"] [data-frosted-card="true"] .liquid-inset,
    html[data-theme="fluent"] [data-frosted-card="true"] .liquid-row,
    html[data-theme="fluent"] [data-obsidian-card="true"] .liquid-inset,
    html[data-theme="fluent"] [data-obsidian-card="true"] .liquid-row,
    html[data-theme="fluent"] .modal-glass .liquid-inset,
    html[data-theme="fluent"] .modal-glass .liquid-row,
    html[data-theme="fluent"] [data-modal-glass="true"] .liquid-inset,
    html[data-theme="fluent"] [data-modal-glass="true"] .liquid-row {
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      transition:
        background-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Smooth hover & focus-within clarity on inset wells & list rows */
    @media (hover: hover) {
      html[data-theme="fluent"] .liquid-inset:hover,
      html[data-theme="fluent"] .obsidian-inset:hover,
      html[data-theme="fluent"] .liquid-row:hover {
        border-color: rgba(255, 255, 255, 0.16) !important;
        border-top-color: rgba(255, 255, 255, 0.24) !important;
      }
    }

    html[data-theme="fluent"] .liquid-inset:focus-within,
    html[data-theme="fluent"] .obsidian-inset:focus-within {
      border-color: var(--accent-border, rgba(244, 63, 94, 0.55)) !important;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.20),
        0 0 0 3px var(--accent-soft, rgba(244, 63, 94, 0.16)) !important;
    }

    /* Smooth Modal & Sheet Grazing Fresnel Rim Continuity */
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .modal-glass,
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) [data-modal-glass="true"],
    html[data-theme="fluent"]:not([data-glass-engine="eco"]):not([data-gpu-safeguard="true"]) .zero-modal-card {
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.36),
        inset 1px 0 0 rgba(255, 255, 255, 0.12),
        inset -1px 0 0 rgba(196, 220, 255, 0.06),
        inset 0 -1px 0 rgba(0, 0, 0, 0.30),
        0 28px 72px -12px rgba(0, 0, 0, 0.82),
        0 0 0 0.5px rgba(255, 255, 255, 0.08) !important;
      transition:
        transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
    }

    /* Smooth Dock & Chrome Continuity */
    html[data-theme="fluent"] .liquid-dock,
    html[data-theme="fluent"] .zero-bottom-nav,
    html[data-theme="fluent"] nav[data-bottom-nav="true"],
    html[data-theme="fluent"] nav[data-frosted-chrome="true"] {
      transition:
        transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1),
        border-color 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Smooth Squircle Icon Wells */
    html[data-theme="fluent"] .liquid-squircle {
      transition:
        transform 0.24s cubic-bezier(0.32, 1.28, 0.56, 1),
        border-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @media (hover: hover) {
      html[data-theme="fluent"] .cursor-pointer:hover .liquid-squircle,
      html[data-theme="fluent"] button:hover .liquid-squircle {
        transform: translate3d(0, -1px, 0) scale(1.03);
        border-top-color: rgba(255, 255, 255, 0.38);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.30),
          0 6px 16px -3px rgba(0, 0, 0, 0.42);
      }
    }

    /* Accessible Optical Focus Rings for Keyboard & Switch Navigation */
    html[data-theme="fluent"] .theme-pill:focus-visible,
    html[data-theme="fluent"] .liquid-pill:focus-visible,
    html[data-theme="fluent"] .theme-pill-active:focus-visible,
    html[data-theme="fluent"] .liquid-pill-active:focus-visible,
    html[data-theme="fluent"] .obsidian-pill-active:focus-visible,
    html[data-theme="fluent"] .action-pill:focus-visible,
    html[data-theme="fluent"] button[role="switch"]:focus-visible,
    html[data-theme="fluent"] .toggle-track:focus-visible,
    html[data-theme="fluent"] input[type="range"]:focus-visible {
      outline: none !important;
      box-shadow:
        0 0 0 2px rgba(8, 9, 12, 0.85),
        0 0 0 4px var(--accent-border, rgba(244, 63, 94, 0.65)),
        0 0 16px -2px var(--accent-glow, rgba(244, 63, 94, 0.40)) !important;
    }

    /* Smooth Switch Thumb Hover & Track Continuity */
    @media (hover: hover) {
      html[data-theme="fluent"] button[role="switch"]:hover > span,
      html[data-theme="fluent"] .toggle-track:hover > .toggle-thumb {
        box-shadow:
          inset 0 1px 0 #ffffff,
          0 3px 10px rgba(0, 0, 0, 0.54),
          0 0 10px rgba(255, 255, 255, 0.18) !important;
      }
    }

    /* Smooth Input / Select Wells */
    html[data-theme="fluent"] input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),
    html[data-theme="fluent"] textarea,
    html[data-theme="fluent"] select {
      transition:
        border-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        background-color 0.22s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Eco Engine & Reduced Transparency Parity for Interactive Lenses */
    html[data-theme="fluent"][data-glass-engine="eco"] .theme-pill:active,
    html[data-theme="fluent"][data-glass-engine="eco"] .theme-pill-active,
    html[data-theme="fluent"][data-glass-engine="eco"] .liquid-pill-active,
    html[data-theme="fluent"][data-glass-engine="eco"] .obsidian-pill-active,
    html[data-theme="fluent"][data-glass-engine="eco"] .action-pill,
    html[data-theme="fluent"][data-glass-engine="eco"] input[type="range"]:active::-webkit-slider-thumb,
    html[data-theme="fluent"][data-glass-engine="eco"] button[role="switch"]:active > span,
    html[data-theme="fluent"][data-gpu-safeguard="true"] .theme-pill:active,
    html[data-theme="fluent"][data-gpu-safeguard="true"] .theme-pill-active,
    html[data-theme="fluent"][data-gpu-safeguard="true"] .liquid-pill-active,
    html[data-theme="fluent"][data-gpu-safeguard="true"] .obsidian-pill-active,
    html[data-theme="fluent"][data-gpu-safeguard="true"] .action-pill,
    html[data-theme="fluent"][data-gpu-safeguard="true"] input[type="range"]:active::-webkit-slider-thumb,
    html[data-theme="fluent"][data-gpu-safeguard="true"] button[role="switch"]:active > span {
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    @media (prefers-reduced-transparency: reduce) {
      html[data-theme="fluent"] .theme-pill:active,
      html[data-theme="fluent"] .theme-pill-active,
      html[data-theme="fluent"] .liquid-pill-active,
      html[data-theme="fluent"] .obsidian-pill-active,
      html[data-theme="fluent"] .action-pill,
      html[data-theme="fluent"] input[type="range"]:active::-webkit-slider-thumb,
      html[data-theme="fluent"] button[role="switch"]:active > span {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
    }
  `,
};
