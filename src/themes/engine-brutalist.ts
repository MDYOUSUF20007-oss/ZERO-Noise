import { type ThemeEngineDefinition } from './types';
import { AMBIENT_DRIFT_CSS } from './base-bridge';

/**
 * Neo-Brutalism Theme Engine
 * Tactile print-poster geometry with thick ink outlines, zero backdrop blur,
 * solid hard-edged offset drop shadows, mechanical press physics, and high-contrast palettes:
 * - Day (Paper Print): Warm Cream #FFF6E5 canvas + Pure White #FFFFFF poster blocks + Ink #111111
 * - Night (Carbon Ink): Industrial Noir #121318 canvas + #1C1D24 blocks + Chalk Ink #F7F4EA
 * - 3 Signature Palettes: Acid Volt (#FFE500 / #FF4D2E), Swiss Cobalt (#38BDF8 / #FF7A00), Gumroad Rose (#FF85B3 / #FDE047)
 */
export const brutalistEngine: ThemeEngineDefinition = {
  id: 'brutalist',
  name: 'Neo-Brutalism',
  badge: 'NEO-BRUTAL',
  description:
    'Tactile Neo-Brutalist poster grid with thick ink borders, hard offset block shadows, zero blur and punchy print palettes.',
  swatchBg: '#F4EDE0',
  swatchSurface: '#FFFFFF',
  swatchAccent: '#C6F432',
  swatchAccentSecondary: '#EC6745',
  css: `
    /* =======================================================================
       NEO-BRUTALISM — DEFAULT DAY PAPER PRINT MODE
       ======================================================================= */
    :root,
    html[data-theme="brutalist"],
    html[data-theme="brutalist"][data-brutalist-mode="paper"] {
      color-scheme: light !important;

      --nb-canvas: #FFF6E5;
      --nb-surface: #FFFFFF;
      --nb-surface-alt: #F6ECDA;
      --nb-surface-high: #EFE1C8;
      --nb-ink: #111111;
      --nb-ink-secondary: #27272A;
      --nb-ink-muted: #52525B;
      --nb-border-color: #111111;
      --nb-shadow-color: #111111;
      --nb-grid-dot: rgba(17, 17, 17, 0.14);

      /* Default Palette: Volt Northline */
      --nb-pop: #C6F432;
      --nb-pop-ink: #0B0B0C;
      --nb-pop-secondary: #EC6745;
      --nb-pop-secondary-ink: #FFFFFF;
      --nb-pop-soft: #E8FCA6;
      --nb-text-accent: #C92A12;
      --nb-success: #22C55E;
      --nb-warning: #FF9F1C;
      --nb-danger: #FF4D2E;

      /* Core Semantic App Variables */
      --bg-primary: var(--nb-canvas);
      --bg-secondary: var(--nb-surface-alt);
      --bg-surface: var(--nb-surface);
      --surface-tonal: var(--nb-surface-alt);
      --bg-surface-hover: var(--nb-pop-soft);
      --bg-elevated: var(--nb-surface);
      --bg-modal: var(--nb-surface);
      --bg-nav: var(--nb-surface);
      --bg-input: var(--nb-surface);

      --glass-opacity: 1;
      --glass-surface-bg: var(--nb-surface);
      --glass-specular-opacity: 0;
      --glass-inset-bg: var(--nb-surface-alt);
      --glass-row-bg: var(--nb-surface-alt);
      --glass-dock-bg: var(--nb-surface);
      --glass-dial-bg: var(--nb-surface);
      --glass-glow-mult: 0;
      --glass-modal-bg: var(--nb-surface);

      --text-primary: var(--nb-ink);
      --text-secondary: var(--nb-ink-secondary);
      --text-muted: var(--nb-ink-muted);
      --text-on-accent: var(--nb-pop-ink);

      --accent-primary: var(--nb-pop);
      --accent-secondary: var(--nb-pop-secondary);
      --accent-soft: var(--nb-pop-soft);
      --accent-border: var(--nb-border-color);
      --accent-hex: var(--nb-text-accent) !important;
      --accent-rgb: 255, 229, 0;

      --border-subtle: var(--nb-border-color);
      --border-strong: var(--nb-border-color);
      --border-specular: var(--nb-border-color);

      --status-success: #16A34A;
      --status-warning: #EA580C;
      --status-danger: #DC2626;

      --surface-blur: none;
      --surface-shadow: 4px 4px 0 0 var(--nb-shadow-color);
      --surface-gradient: none;
      --radius-card: 12px;
      --radius-pill: 8px;
      --radius-btn: 10px;

      /* Backwards-compatible tokens */
      --zero-bg-primary: #FFF6E5;
      --zero-surface-1: #FFFFFF;
      --zero-surface-2: #F6ECDA;
      --zero-surface-elevated: #FFFFFF;
      --zero-ink-primary: #111111;
      --zero-ink-secondary: #27272A;
      --zero-ink-muted: #52525B;
      --zero-border: #111111;
      --zero-dial-stroke: var(--nb-pop-secondary);
      --zero-dial-track: rgba(17, 17, 17, 0.14);
      --zero-accent: var(--nb-pop);
      --zero-accent-glow: none;
      --liquid-accent-tint: var(--nb-ink);
      --liquid-accent-vibrant: var(--nb-pop);
      --liquid-accent-glow: none;
      --liquid-accent-soft-glow: none;
      --liquid-surface-blur: 0px;
    }

    /* =======================================================================
       NEO-BRUTALISM — NIGHT CARBON INK MODE
       ======================================================================= */
    html[data-theme="brutalist"][data-brutalist-mode="night"] {
      color-scheme: dark !important;

      --nb-canvas: #121318;
      --nb-surface: #1C1D24;
      --nb-surface-alt: #252730;
      --nb-surface-high: #303340;
      --nb-ink: #F7F4EA;
      --nb-ink-secondary: #E4E1D6;
      --nb-ink-muted: #ACA99E;
      --nb-border-color: #F7F4EA;
      --nb-shadow-color: var(--nb-pop);
      --nb-grid-dot: rgba(247, 244, 234, 0.12);

      --nb-pop-soft: rgba(255, 229, 0, 0.20);
      --nb-text-accent: var(--nb-pop-secondary);
      --bg-surface-hover: #2C2E3A;

      --status-success: #4ADE80;
      --status-warning: #FBBF24;
      --status-danger: #FB7185;

      --zero-bg-primary: #121318;
      --zero-surface-1: #1C1D24;
      --zero-surface-2: #252730;
      --zero-surface-elevated: #1C1D24;
      --zero-ink-primary: #F7F4EA;
      --zero-ink-secondary: #E4E1D6;
      --zero-ink-muted: #ACA99E;
      --zero-border: #F7F4EA;
      --zero-dial-track: rgba(247, 244, 234, 0.18);
      --liquid-accent-tint: var(--nb-pop);
    }

    /* =======================================================================
       SIGNATURE NEO-BRUTALIST PALETTES
       ======================================================================= */
    html[data-theme="brutalist"][data-brutalist-palette="volt"] {
      --nb-pop: #FFE500;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #FF4D2E;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #FFF199;
      --nb-text-accent: #C92A12;
      --accent-rgb: 255, 229, 0;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="volt"] {
      --nb-pop-soft: #3B3716;
      --nb-text-accent: var(--nb-pop-secondary);
    }

    html[data-theme="brutalist"][data-brutalist-palette="cobalt"] {
      --nb-pop: #38BDF8;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #FF7A00;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #CBEFFD;
      --nb-text-accent: #0369A1;
      --accent-rgb: 56, 189, 248;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="cobalt"] {
      --nb-pop-soft: #163042;
      --nb-text-accent: var(--nb-pop-secondary);
    }

    html[data-theme="brutalist"][data-brutalist-palette="crimson"] {
      --nb-pop: #FF3366;
      --nb-pop-ink: #FFFFFF;
      --nb-pop-secondary: #FFE500;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #FFE0EA;
      --nb-text-accent: #BE123C;
      --accent-rgb: 255, 51, 102;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="crimson"] {
      --nb-pop-soft: #421222;
      --nb-text-accent: var(--nb-pop-secondary);
    }

    html[data-theme="brutalist"][data-brutalist-palette="mint"] {
      --nb-pop: #34D399;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #A855F7;
      --nb-pop-secondary-ink: #FFFFFF;
      --nb-pop-soft: #D1FAE5;
      --nb-text-accent: #047857;
      --accent-rgb: 52, 211, 153;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="mint"] {
      --nb-pop-soft: #13382C;
      --nb-text-accent: var(--nb-pop);
    }

    html[data-theme="brutalist"][data-brutalist-palette="tangerine"] {
      --nb-pop: #FB923C;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #3B82F6;
      --nb-pop-secondary-ink: #FFFFFF;
      --nb-pop-soft: #FFEDD5;
      --nb-text-accent: #C2410C;
      --accent-rgb: 251, 146, 60;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="tangerine"] {
      --nb-pop-soft: #3D2210;
      --nb-text-accent: var(--nb-pop);
    }

    html[data-theme="brutalist"][data-brutalist-palette="lavender"] {
      --nb-pop: #C084FC;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #FACC15;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #F3E8FF;
      --nb-text-accent: #7E22CE;
      --accent-rgb: 192, 132, 252;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="lavender"] {
      --nb-pop-soft: #2E1A47;
      --nb-text-accent: var(--nb-pop-secondary);
    }

    html[data-theme="brutalist"][data-brutalist-palette="bauhaus"] {
      --nb-pop: #EF4444;
      --nb-pop-ink: #FFFFFF;
      --nb-pop-secondary: #38BDF8;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #FEE2E2;
      --nb-text-accent: #B91C1C;
      --accent-rgb: 239, 68, 68;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="bauhaus"] {
      --nb-pop-soft: #451515;
      --nb-text-accent: var(--nb-pop);
    }

    html[data-theme="brutalist"][data-brutalist-palette="lime"] {
      --nb-pop: #A3E635;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #EC4899;
      --nb-pop-secondary-ink: #FFFFFF;
      --nb-pop-soft: #ECFCCB;
      --nb-text-accent: #4D7C0F;
      --accent-rgb: 163, 230, 53;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="lime"] {
      --nb-pop-soft: #263B10;
      --nb-text-accent: var(--nb-pop);
    }

    html[data-theme="brutalist"][data-brutalist-palette="indigo"] {
      --nb-pop: #6366F1;
      --nb-pop-ink: #FFFFFF;
      --nb-pop-secondary: #FDE047;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #E0E7FF;
      --nb-text-accent: #4338CA;
      --accent-rgb: 99, 102, 241;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="indigo"] {
      --nb-pop-soft: #1E1F4B;
      --nb-text-accent: var(--nb-pop-secondary);
    }

    html[data-theme="brutalist"][data-brutalist-palette="ember"] {
      --nb-pop: #F59E0B;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #14213D;
      --nb-pop-secondary-ink: #FFFFFF;
      --nb-pop-soft: #FEF3C7;
      --nb-text-accent: #92400E;
      --accent-rgb: 245, 158, 11;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="ember"] {
      --nb-pop-soft: #3D2808;
      --nb-text-accent: var(--nb-pop);
    }

    html[data-theme="brutalist"][data-brutalist-palette="magenta"] {
      --nb-pop: #EC4899;
      --nb-pop-ink: #FFFFFF;
      --nb-pop-secondary: #C6F432;
      --nb-pop-secondary-ink: #111111;
      --nb-pop-soft: #FCE7F3;
      --nb-text-accent: #9D174D;
      --accent-rgb: 236, 72, 153;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="magenta"] {
      --nb-pop-soft: #3F152B;
      --nb-text-accent: var(--nb-pop);
    }

    html[data-theme="brutalist"][data-brutalist-palette="cyan"] {
      --nb-pop: #22D3EE;
      --nb-pop-ink: #111111;
      --nb-pop-secondary: #0B0B0C;
      --nb-pop-secondary-ink: #FFFFFF;
      --nb-pop-soft: #CFFAFE;
      --nb-text-accent: #0E7490;
      --accent-rgb: 34, 211, 238;
    }
    html[data-theme="brutalist"][data-brutalist-mode="night"][data-brutalist-palette="cyan"] {
      --nb-pop-soft: #10333B;
      --nb-text-accent: var(--nb-pop);
    }

    /* =======================================================================
       ROOT CANVAS & BOLD EDITORIAL TYPOGRAPHY
       ======================================================================= */
    html[data-theme="brutalist"],
    html[data-theme="brutalist"] body,
    html[data-theme="brutalist"] #root {
      background-color: var(--nb-canvas) !important;
      color: var(--nb-ink) !important;
      font-family: var(--custom-font-family, 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif) !important;
      font-weight: 500;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    html[data-theme="brutalist"] h1,
    html[data-theme="brutalist"] h2,
    html[data-theme="brutalist"] h3,
    html[data-theme="brutalist"] h4,
    html[data-theme="brutalist"] .font-display,
    html[data-theme="brutalist"] .font-heading,
    html[data-theme="brutalist"] .liquid-metric {
      font-family: var(--custom-font-family, 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif) !important;
      letter-spacing: -0.025em;
    }

    html[data-theme="brutalist"] .font-mono {
      font-family: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
      font-variant-numeric: tabular-nums;
    }

    html[data-theme="brutalist"] .zero-app-shell {
      background: transparent !important;
      color: var(--nb-ink) !important;
    }

    /* =======================================================================
       TACTILE KEYCAP / POSTER BLOCK MOTION
       ======================================================================= */
    html[data-theme="brutalist"] .liquid-spring {
      transition:
        transform 0.14s cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 0.14s cubic-bezier(0.22, 1, 0.36, 1),
        background-color 0.14s ease !important;
    }
    @media (hover: hover) {
      html[data-theme="brutalist"] .liquid-spring:hover {
        transform: translate3d(-1.5px, -1.5px, 0);
      }
    }
    html[data-theme="brutalist"] .liquid-spring:active {
      transform: translate3d(2px, 2px, 0) !important;
    }

    /* =======================================================================
       POSTER CARDS & BLOCK SURFACES (HARD BORDERS + OFFSET SHADOWS, ZERO BLUR)
       ======================================================================= */
    html[data-theme="brutalist"] .glass-card,
    html[data-theme="brutalist"] .obsidian-card,
    html[data-theme="brutalist"] .liquid-glass,
    html[data-theme="brutalist"] .liquid-card,
    html[data-theme="brutalist"] .theme-card,
    html[data-theme="brutalist"] .settings-card,
    html[data-theme="brutalist"] [data-frosted-card="true"],
    html[data-theme="brutalist"] [data-obsidian-card="true"] {
      background-color: var(--nb-surface) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 2.5px solid var(--nb-border-color) !important;
      border-radius: 12px !important;
      box-shadow: 4px 4px 0 0 var(--nb-shadow-color) !important;
      text-shadow: none !important;
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] .glass-card.cursor-pointer:hover,
    html[data-theme="brutalist"] .liquid-glass.cursor-pointer:hover,
    html[data-theme="brutalist"] [data-obsidian-card="true"].cursor-pointer:hover {
      box-shadow: 6px 6px 0 0 var(--nb-shadow-color) !important;
      border-color: var(--nb-border-color) !important;
    }

    html[data-theme="brutalist"] .glass-card.cursor-pointer:active,
    html[data-theme="brutalist"] .liquid-glass.cursor-pointer:active,
    html[data-theme="brutalist"] [data-obsidian-card="true"].cursor-pointer:active {
      box-shadow: 1.5px 1.5px 0 0 var(--nb-shadow-color) !important;
    }

    /* =======================================================================
       INSETS, LIST ROWS, SQUIRCLES & PROGRESS TRACKS
       ======================================================================= */
    html[data-theme="brutalist"] .obsidian-inset,
    html[data-theme="brutalist"] .liquid-inset,
    html[data-theme="brutalist"] .obsidian-inset-neutral,
    html[data-theme="brutalist"] .liquid-row {
      background-color: var(--nb-surface-alt) !important;
      background-image: none !important;
      border: 2px solid var(--nb-border-color) !important;
      border-radius: 8px !important;
      box-shadow: 2px 2px 0 0 var(--nb-shadow-color) !important;
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] .liquid-squircle,
    html[data-theme="brutalist"] .obsidian-icon-box {
      background-color: var(--nb-pop) !important;
      background-image: none !important;
      border: 2px solid var(--nb-border-color) !important;
      border-radius: 8px !important;
      box-shadow: 2px 2px 0 0 var(--nb-shadow-color) !important;
      color: var(--nb-pop-ink) !important;
    }

    html[data-theme="brutalist"] .liquid-squircle *,
    html[data-theme="brutalist"] .obsidian-icon-box * {
      color: var(--nb-pop-ink) !important;
    }

    html[data-theme="brutalist"] .liquid-track {
      background-color: var(--nb-surface-alt) !important;
      border: 2px solid var(--nb-border-color) !important;
      border-radius: 6px !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    html[data-theme="brutalist"] .liquid-mercury-fill,
    html[data-theme="brutalist"] .liquid-shimmer-bar {
      background: var(--nb-pop) !important;
      box-shadow: none !important;
      border-right: 2px solid var(--nb-border-color);
      border-radius: 4px !important;
    }

    /* =======================================================================
       CHIPS, PILLS & CAPSULES (HARD PRINT STAMPS)
       ======================================================================= */
    html[data-theme="brutalist"] .theme-pill-active,
    html[data-theme="brutalist"] .liquid-pill-active,
    html[data-theme="brutalist"] .obsidian-pill-active,
    html[data-theme="brutalist"] .action-pill {
      background-color: var(--nb-pop) !important;
      background-image: none !important;
      color: var(--nb-pop-ink) !important;
      border: 2px solid var(--nb-border-color) !important;
      border-radius: 8px !important;
      box-shadow: 3px 3px 0 0 var(--nb-shadow-color) !important;
      font-weight: 800 !important;
    }

    html[data-theme="brutalist"] .theme-pill-active *,
    html[data-theme="brutalist"] .liquid-pill-active *,
    html[data-theme="brutalist"] .obsidian-pill-active *,
    html[data-theme="brutalist"] .action-pill * {
      color: var(--nb-pop-ink) !important;
    }

    html[data-theme="brutalist"] .theme-pill,
    html[data-theme="brutalist"] .liquid-pill,
    html[data-theme="brutalist"] .liquid-pill-inactive,
    html[data-theme="brutalist"] .obsidian-pill-inactive,
    html[data-theme="brutalist"] .action-pill-inactive {
      background-color: var(--nb-surface) !important;
      background-image: none !important;
      color: var(--nb-ink) !important;
      border: 2px solid var(--nb-border-color) !important;
      border-radius: 8px !important;
      box-shadow: 2px 2px 0 0 var(--nb-shadow-color) !important;
      font-weight: 700 !important;
    }

    html[data-theme="brutalist"] .theme-pill:hover,
    html[data-theme="brutalist"] .liquid-pill:hover,
    html[data-theme="brutalist"] .liquid-pill-inactive:hover,
    html[data-theme="brutalist"] .obsidian-pill-inactive:hover,
    html[data-theme="brutalist"] .action-pill-inactive:hover {
      background-color: var(--nb-pop-soft) !important;
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] .rounded-full.liquid-pill-active,
    html[data-theme="brutalist"] .rounded-full.liquid-pill-inactive,
    html[data-theme="brutalist"] .rounded-full.liquid-pill,
    html[data-theme="brutalist"] .rounded-full.theme-pill-active,
    html[data-theme="brutalist"] .rounded-full.theme-pill {
      border-radius: 8px !important;
    }

    /* =======================================================================
       RADIAL DIAL INSTRUMENT FACE (BRUTALIST HARDWARE WHEEL)
       ======================================================================= */
    html[data-theme="brutalist"] .zero-dial-surface {
      background-color: var(--nb-surface) !important;
      background-image: none !important;
      border: 3px solid var(--nb-border-color) !important;
      border-radius: 9999px !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: 6px 6px 0 0 var(--nb-shadow-color) !important;
      touch-action: none !important;
    }

    html[data-theme="brutalist"] .liquid-metric {
      color: var(--nb-ink) !important;
      text-shadow: none !important;
      font-weight: 800 !important;
    }

    /* =======================================================================
       FLOATING NEO-BRUTALIST BOTTOM DOCK
       ======================================================================= */
    html[data-theme="brutalist"] .liquid-dock,
    html[data-theme="brutalist"] .zero-bottom-nav,
    html[data-theme="brutalist"] nav[data-bottom-nav="true"],
    html[data-theme="brutalist"] nav[data-frosted-chrome="true"] {
      background-color: var(--nb-surface) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 2.5px solid var(--nb-border-color) !important;
      border-radius: 14px !important;
      box-shadow: 5px 5px 0 0 var(--nb-shadow-color) !important;
    }

    /* =======================================================================
       MODALS, INPUTS, SWITCHES & TICKET DOCK BADGE
       ======================================================================= */
    html[data-theme="brutalist"] .modal-glass,
    html[data-theme="brutalist"] [data-modal-glass="true"],
    html[data-theme="brutalist"] .zero-modal-card {
      background-color: var(--nb-surface) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 2.5px solid var(--nb-border-color) !important;
      border-radius: 14px !important;
      box-shadow: 6px 6px 0 0 var(--nb-shadow-color) !important;
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] .obsidian-input {
      background-color: var(--nb-surface) !important;
      border: 2px solid var(--nb-border-color) !important;
      border-radius: 8px !important;
      box-shadow: 2px 2px 0 0 var(--nb-shadow-color) !important;
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] .obsidian-input::placeholder {
      color: var(--nb-ink-muted) !important;
      opacity: 0.78;
    }

    html[data-theme="brutalist"] button[role="switch"] {
      border: 2px solid var(--nb-border-color) !important;
      box-shadow: 2px 2px 0 0 var(--nb-shadow-color) !important;
    }

    html[data-theme="brutalist"] .zn-dock-ticket-badge {
      background: var(--nb-pop) !important;
      color: var(--nb-pop-ink) !important;
      border: 2px solid var(--nb-border-color) !important;
      font-weight: 800 !important;
      font-size: 11px !important;
    }

    /* =======================================================================
       UNIVERSAL CONTRAST ADAPTATION INSIDE NEO-BRUTALISM
       ======================================================================= */
    html[data-theme="brutalist"] .text-white,
    html[data-theme="brutalist"] .text-neutral-50,
    html[data-theme="brutalist"] .text-zinc-50,
    html[data-theme="brutalist"] .text-neutral-100,
    html[data-theme="brutalist"] .text-zinc-100 {
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] .text-zinc-200,
    html[data-theme="brutalist"] .text-neutral-200,
    html[data-theme="brutalist"] .text-zinc-300,
    html[data-theme="brutalist"] .text-neutral-300,
    html[data-theme="brutalist"] .text-cyan-200,
    html[data-theme="brutalist"] .text-cyan-300 {
      color: var(--nb-ink-secondary) !important;
    }

    html[data-theme="brutalist"] .text-zinc-400,
    html[data-theme="brutalist"] .text-neutral-400,
    html[data-theme="brutalist"] .text-zinc-500,
    html[data-theme="brutalist"] .text-neutral-500 {
      color: var(--nb-ink-muted) !important;
    }

    html[data-theme="brutalist"][data-brutalist-mode="paper"] input[type="range"].bg-zinc-800 {
      background-color: var(--nb-surface-high) !important;
      border: 1.5px solid var(--nb-border-color);
    }

    html[data-theme="brutalist"][data-brutalist-mode="paper"] [class*="bg-zinc-800"]:not([role="switch"]):not([role="dialog"]),
    html[data-theme="brutalist"][data-brutalist-mode="paper"] [class*="bg-zinc-900"]:not([role="switch"]):not([role="dialog"]),
    html[data-theme="brutalist"][data-brutalist-mode="paper"] [class*="bg-neutral-900"]:not([role="switch"]):not([role="dialog"]),
    html[data-theme="brutalist"][data-brutalist-mode="paper"] [class*="bg-neutral-950"]:not([role="switch"]):not([role="dialog"]) {
      background-color: var(--nb-surface) !important;
      border: 2px solid var(--nb-border-color) !important;
      color: var(--nb-ink) !important;
      box-shadow: 2px 2px 0 0 var(--nb-shadow-color) !important;
    }

    /* Low-specificity descendant reset so intentional white/status/accent overrides win cleanly */
    html[data-theme="brutalist"] :where([data-brutalist-mode="paper"] [class*="bg-zinc-800"]:not([role="switch"]):not([role="dialog"]) *),
    html[data-theme="brutalist"] :where([data-brutalist-mode="paper"] [class*="bg-zinc-900"]:not([role="switch"]):not([role="dialog"]) *) {
      color: var(--nb-ink) !important;
    }

    html[data-theme="brutalist"] [data-force-white="true"],
    html[data-theme="brutalist"] [data-force-white="true"] *,
    html[data-theme="brutalist"] .bg-emerald-600,
    html[data-theme="brutalist"] .bg-emerald-600 *,
    html[data-theme="brutalist"] [class*="bg-emerald-"] .text-white,
    html[data-theme="brutalist"] [class*="from-emerald-"].text-white,
    html[data-theme="brutalist"] .bg-sky-600,
    html[data-theme="brutalist"] .bg-sky-600 *,
    html[data-theme="brutalist"] .bg-red-600,
    html[data-theme="brutalist"] .bg-red-600 *,
    html[data-theme="brutalist"] .bg-blue-600,
    html[data-theme="brutalist"] .bg-blue-600 * {
      color: #ffffff !important;
    }

    /* =======================================================================
       SEMANTIC HELPER UTILITIES & BRUTALIST ICON GEOMETRY
       ======================================================================= */
    html[data-theme="brutalist"] svg.ph-icon {
      stroke: currentColor;
      stroke-width: 3;
      stroke-linecap: square;
      stroke-linejoin: miter;
    }

    html[data-theme="brutalist"] .theme-bg-primary {
      background-color: var(--nb-canvas) !important;
      color: var(--nb-ink) !important;
    }
    html[data-theme="brutalist"] .theme-bg-secondary {
      background-color: var(--nb-surface-alt) !important;
      color: var(--nb-ink) !important;
    }
    html[data-theme="brutalist"] .theme-text-primary {
      color: var(--nb-ink) !important;
    }
    html[data-theme="brutalist"] .theme-text-secondary {
      color: var(--nb-ink-secondary) !important;
    }
    html[data-theme="brutalist"] .theme-text-muted {
      color: var(--nb-ink-muted) !important;
    }
    html[data-theme="brutalist"] .theme-text-accent {
      color: var(--nb-text-accent, var(--nb-pop-secondary)) !important;
    }
    html[data-theme="brutalist"] .theme-border {
      border-color: var(--nb-border-color) !important;
    }

    ${AMBIENT_DRIFT_CSS}
  `,
};
