import { type ThemeEngineDefinition } from './types';

/**
 * Material Dusk — Material 3 Expressive (M3E)
 * Unified M3 Expressive tonal surface, spring-physics motion, shape-morphing,
 * and emphasized typography system merging:
 * - Day (Porcelain): Warm Porcelain (#F3EDE8) + Twilight Indigo (#353B5B) + Sunset Peach (#E69F86)
 * - Night (Twilight): Deep Twilight (#24283F) + Warm Porcelain (#F3EDE8) + Sunset Peach (#E69F86)
 */
export const materialEngine: ThemeEngineDefinition = {
  id: 'material',
  name: 'Material Dusk',
  badge: 'M3 EXPRESSIVE',
  description:
    'Material 3 Expressive tonal surfaces with spring-physics motion, shape-morphing containers, and emphasized type across Day Porcelain and Night Twilight.',
  swatchBg: '#24283F',
  swatchSurface: '#F3EDE8',
  swatchAccent: '#E69F86',
  swatchAccentSecondary: '#353B5B',
  css: `
    /* =======================================================================
       MATERIAL DUSK (M3 EXPRESSIVE) — SHARED MOTION, SHAPE & TYPE TOKENS
       ======================================================================= */
    :root,
    html[data-theme="material"],
    html[data-theme="aero"],
    html[data-theme="dusk"] {
      /* M3 Expressive Spring-Based Motion Physics (Web CSS Fallbacks) */
      --md-sys-motion-expressive-fast-spatial: 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90);
      --md-sys-motion-expressive-default-spatial: 500ms cubic-bezier(0.38, 1.21, 0.22, 1.00);
      --md-sys-motion-expressive-slow-spatial: 650ms cubic-bezier(0.39, 1.29, 0.35, 0.98);
      --md-sys-motion-expressive-fast-effects: 150ms cubic-bezier(0.2, 0, 0, 1);
      --md-sys-motion-expressive-default-effects: 250ms cubic-bezier(0.2, 0, 0, 1);
      --md-sys-motion-expressive-slow-effects: 400ms cubic-bezier(0.2, 0, 0, 1);

      /* M3 Expressive Shape Scale */
      --md-sys-shape-corner-none: 0px;
      --md-sys-shape-corner-extra-small: 4px;
      --md-sys-shape-corner-small: 8px;
      --md-sys-shape-corner-medium: 12px;
      --md-sys-shape-corner-large: 16px;
      --md-sys-shape-corner-large-increased: 20px;
      --md-sys-shape-corner-extra-large: 28px;
      --md-sys-shape-corner-extra-large-increased: 32px;
      --md-sys-shape-corner-full: 9999px;

      --radius-card: var(--md-sys-shape-corner-extra-large);
      --radius-pill: var(--md-sys-shape-corner-full);
      --radius-btn: var(--md-sys-shape-corner-large);

      /* M3 Expressive 30-Style Emphasized Type Scale Tokens */
      --md-sys-typescale-display-large-size: 3.5625rem;
      --md-sys-typescale-display-large-weight: 400;
      --md-sys-typescale-display-large-emphasized-weight: 700;
      --md-sys-typescale-headline-large-size: 2rem;
      --md-sys-typescale-headline-large-weight: 500;
      --md-sys-typescale-headline-large-emphasized-weight: 700;
      --md-sys-typescale-title-medium-size: 1rem;
      --md-sys-typescale-title-medium-weight: 500;
      --md-sys-typescale-title-medium-emphasized-weight: 700;
      --md-sys-typescale-body-medium-size: 0.875rem;
      --md-sys-typescale-body-medium-weight: 400;
      --md-sys-typescale-body-medium-emphasized-weight: 600;
      --md-sys-typescale-label-large-size: 0.875rem;
      --md-sys-typescale-label-large-weight: 500;
      --md-sys-typescale-label-large-emphasized-weight: 700;
    }

    /* =======================================================================
       MATERIAL DUSK — DAY MODE (AERO PORCELAIN PALETTE)
       ======================================================================= */
    :root,
    html[data-theme="material"][data-material-mode="light"],
    html[data-theme="aero"],
    html[data-interface-style="aero"] {
      color-scheme: light !important;

      /* M3 Core Semantic Roles (Porcelain Light) */
      --md-sys-color-surface: #F3EDE8;
      --md-sys-color-surface-dim: #E7DFD7;
      --md-sys-color-surface-bright: #FAF7F4;
      --md-sys-color-surface-container-lowest: #FFFFFF;
      --md-sys-color-surface-container-low: #F8F4F0;
      --md-sys-color-surface-container: #EFE8E1;
      --md-sys-color-surface-container-high: #E7DFD6;
      --md-sys-color-surface-container-highest: #DFD5CB;
      --md-sys-color-on-surface: #262B44;
      --md-sys-color-on-surface-variant: #4F5573;

      --md-sys-color-primary: #353B5B;
      --md-sys-color-on-primary: #F3EDE8;
      --md-sys-color-primary-container: #F4D5C8;
      --md-sys-color-on-primary-container: #2F1D17;

      --md-sys-color-secondary: #585D7A;
      --md-sys-color-on-secondary: #FFFFFF;
      --md-sys-color-secondary-container: #E3E0EC;
      --md-sys-color-on-secondary-container: #262B44;

      --md-sys-color-tertiary: #A8543B;
      --md-sys-color-on-tertiary: #FFFFFF;
      --md-sys-color-tertiary-container: #E69F86;
      --md-sys-color-on-tertiary-container: #2A1610;

      --md-sys-color-outline: rgba(53, 59, 91, 0.24);
      --md-sys-color-outline-variant: rgba(53, 59, 91, 0.12);

      --md-sys-color-error: #BA3B2E;
      --md-sys-color-on-error: #FFFFFF;
      --md-sys-color-error-container: #FADCD8;
      --md-sys-color-on-error-container: #5F1810;

      /* App Semantic Tokens Mapped to M3 Roles */
      --bg-primary: var(--md-sys-color-surface);
      --bg-secondary: var(--md-sys-color-surface-container);
      --bg-surface: var(--md-sys-color-surface-container-low);
      --surface-tonal: var(--md-sys-color-surface-container);
      --bg-surface-hover: var(--md-sys-color-surface-container-high);
      --bg-elevated: var(--md-sys-color-surface-container-high);
      --bg-modal: var(--md-sys-color-surface-container-low);
      --bg-nav: var(--md-sys-color-surface-container-high);
      --bg-input: var(--md-sys-color-surface-container-highest);

      --glass-opacity: 1;
      --glass-surface-bg: var(--md-sys-color-surface-container-low);
      --glass-specular-opacity: 0;
      --glass-inset-bg: var(--md-sys-color-surface-container);
      --glass-row-bg: var(--md-sys-color-surface-container);
      --glass-dock-bg: var(--md-sys-color-surface-container-high);
      --glass-dial-bg: var(--md-sys-color-surface-container-low);
      --glass-glow-mult: 0;

      --text-primary: var(--md-sys-color-on-surface);
      --text-secondary: var(--md-sys-color-on-surface-variant);
      --text-muted: rgba(53, 59, 91, 0.66);
      --text-on-accent: var(--md-sys-color-on-primary);

      --accent-primary: var(--md-sys-color-primary);
      --accent-secondary: #E69F86;
      --accent-tertiary: var(--md-sys-color-tertiary);
      --accent-soft: var(--md-sys-color-primary-container);
      --accent-border: var(--md-sys-color-outline);
      --accent-hex: #E69F86;
      --accent-rgb: 230, 159, 134;

      --border-subtle: var(--md-sys-color-outline-variant);
      --border-strong: var(--md-sys-color-outline);
      --border-specular: transparent;

      --status-success: #2F5D4E;
      --status-warning: #A8543B;
      --status-danger: #BA3B2E;

      --surface-blur: none;
      --surface-shadow: 0 2px 6px rgba(38, 43, 68, 0.06);
      --surface-gradient: none;

      /* Backwards-compatible tokens */
      --zero-bg-primary: #F3EDE8;
      --zero-surface-1: #F8F4F0;
      --zero-surface-2: #EDE6DF;
      --zero-surface-elevated: #E7DFD6;
      --zero-ink-primary: #262B44;
      --zero-ink-secondary: #4F5573;
      --zero-ink-muted: rgba(53, 59, 91, 0.66);
      --zero-border: rgba(53, 59, 91, 0.12);
      --zero-dial-stroke: #E69F86;
      --zero-dial-track: rgba(53, 59, 91, 0.12);
      --zero-accent: #E69F86;
      --zero-accent-glow: none;
      --liquid-accent-tint: #E69F86;
      --liquid-accent-vibrant: #353B5B;
      --liquid-accent-glow: none;
      --liquid-accent-soft-glow: none;
      --liquid-surface-blur: 0px;
    }

    /* =======================================================================
       MATERIAL DUSK — NIGHT MODE (TWILIGHT DUSK PALETTE)
       ======================================================================= */
    html[data-theme="material"][data-material-mode="dark"],
    html[data-theme="dusk"],
    html[data-interface-style="dusk"] {
      color-scheme: dark !important;

      /* M3 Core Semantic Roles (Twilight Dark) */
      --md-sys-color-surface: #24283F;
      --md-sys-color-surface-dim: #1C1F33;
      --md-sys-color-surface-bright: #343A59;
      --md-sys-color-surface-container-lowest: #191C2E;
      --md-sys-color-surface-container-low: #282D47;
      --md-sys-color-surface-container: #2C314C;
      --md-sys-color-surface-container-high: #343A59;
      --md-sys-color-surface-container-highest: #3E4568;
      --md-sys-color-on-surface: #F3EDE8;
      --md-sys-color-on-surface-variant: #CAC4C0;

      --md-sys-color-primary: #E69F86;
      --md-sys-color-on-primary: #24283F;
      --md-sys-color-primary-container: #4E3B42;
      --md-sys-color-on-primary-container: #FCE2D8;

      --md-sys-color-secondary: #B8C0E0;
      --md-sys-color-on-secondary: #24283F;
      --md-sys-color-secondary-container: #383E5E;
      --md-sys-color-on-secondary-container: #ECE7E3;

      --md-sys-color-tertiary: #EEB9A4;
      --md-sys-color-on-tertiary: #2C160E;
      --md-sys-color-tertiary-container: #563C38;
      --md-sys-color-on-tertiary-container: #FDE5DC;

      --md-sys-color-outline: rgba(243, 237, 232, 0.22);
      --md-sys-color-outline-variant: rgba(243, 237, 232, 0.11);

      --md-sys-color-error: #F28B82;
      --md-sys-color-on-error: #3B0B08;
      --md-sys-color-error-container: #5C2421;
      --md-sys-color-on-error-container: #FADCD8;

      /* App Semantic Tokens Mapped to M3 Roles */
      --bg-primary: var(--md-sys-color-surface);
      --bg-secondary: var(--md-sys-color-surface-container-low);
      --bg-surface: var(--md-sys-color-surface-container);
      --surface-tonal: var(--md-sys-color-surface-container-high);
      --bg-surface-hover: var(--md-sys-color-surface-container-high);
      --bg-elevated: var(--md-sys-color-surface-container-high);
      --bg-modal: var(--md-sys-color-surface-container);
      --bg-nav: var(--md-sys-color-surface-container-high);
      --bg-input: var(--md-sys-color-surface-container-lowest);

      --glass-opacity: 1;
      --glass-surface-bg: var(--md-sys-color-surface-container);
      --glass-specular-opacity: 0;
      --glass-inset-bg: var(--md-sys-color-surface-container-low);
      --glass-row-bg: var(--md-sys-color-surface-container-low);
      --glass-dock-bg: var(--md-sys-color-surface-container-high);
      --glass-dial-bg: var(--md-sys-color-surface-container);
      --glass-glow-mult: 0;

      --text-primary: var(--md-sys-color-on-surface);
      --text-secondary: var(--md-sys-color-on-surface-variant);
      --text-muted: rgba(243, 237, 232, 0.64);
      --text-on-accent: var(--md-sys-color-on-primary);

      --accent-primary: var(--md-sys-color-primary);
      --accent-secondary: #EEB9A4;
      --accent-tertiary: #F3EDE8;
      --accent-soft: var(--md-sys-color-primary-container);
      --accent-border: var(--md-sys-color-outline);
      --accent-hex: #E69F86;
      --accent-rgb: 230, 159, 134;

      --border-subtle: var(--md-sys-color-outline-variant);
      --border-strong: var(--md-sys-color-outline);
      --border-specular: transparent;

      --status-success: #86D4B3;
      --status-warning: #E69F86;
      --status-danger: #F28B82;

      --surface-blur: none;
      --surface-shadow: 0 4px 12px rgba(14, 17, 29, 0.36);
      --surface-gradient: none;

      /* Backwards-compatible tokens */
      --zero-bg-primary: #24283F;
      --zero-surface-1: #2C314C;
      --zero-surface-2: #202438;
      --zero-surface-elevated: #343A59;
      --zero-ink-primary: #F3EDE8;
      --zero-ink-secondary: #CAC4C0;
      --zero-ink-muted: rgba(243, 237, 232, 0.64);
      --zero-border: rgba(243, 237, 232, 0.11);
      --zero-dial-stroke: #E69F86;
      --zero-dial-track: rgba(243, 237, 232, 0.12);
      --zero-accent: #E69F86;
      --zero-accent-glow: none;
      --liquid-accent-tint: #EEB9A4;
      --liquid-accent-vibrant: #E69F86;
      --liquid-accent-glow: none;
      --liquid-accent-soft-glow: none;
      --liquid-surface-blur: 0px;
    }

    /* =======================================================================
       MATERIAL SEED PALETTE OVERRIDES (Porcelain + Twilight Seed Choices)
       ======================================================================= */
    html[data-material-mode="light"][data-aero-palette="espresso"] {
      --md-sys-color-primary: #353B5B;
      --md-sys-color-on-primary: #F3EDE8;
      --md-sys-color-primary-container: #DCE0F2;
      --md-sys-color-on-primary-container: #1E233A;
      --accent-hex: #353B5B;
    }
    html[data-material-mode="dark"][data-aero-palette="espresso"] {
      --md-sys-color-primary: #B8C0E0;
      --md-sys-color-on-primary: #202438;
      --md-sys-color-primary-container: #373D5E;
      --md-sys-color-on-primary-container: #E9ECF8;
      --accent-hex: #B8C0E0;
    }
    html[data-material-mode="light"][data-aero-palette="teal"] {
      --md-sys-color-primary: #2B7A78;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #CBE8E5;
      --md-sys-color-on-primary-container: #0D2E2C;
      --accent-hex: #2B7A78;
    }
    html[data-material-mode="dark"][data-aero-palette="teal"] {
      --md-sys-color-primary: #80CBC4;
      --md-sys-color-on-primary: #0D2E2C;
      --md-sys-color-primary-container: #1F4E4B;
      --md-sys-color-on-primary-container: #D7F2EF;
      --accent-hex: #80CBC4;
    }
    html[data-material-mode="light"][data-aero-palette="sage"] {
      --md-sys-color-primary: #4D6B55;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #CFE6D4;
      --md-sys-color-on-primary-container: #142B1B;
      --accent-hex: #5B7A63;
    }
    html[data-material-mode="dark"][data-aero-palette="sage"] {
      --md-sys-color-primary: #A3C9AD;
      --md-sys-color-on-primary: #142B1B;
      --md-sys-color-primary-container: #2D4A35;
      --md-sys-color-on-primary-container: #DCF0E0;
      --accent-hex: #A3C9AD;
    }
    html[data-material-mode="light"][data-aero-palette="plum"] {
      --md-sys-color-primary: #7B527A;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #F2D8F0;
      --md-sys-color-on-primary-container: #311631;
      --accent-hex: #7B527A;
    }
    html[data-material-mode="dark"][data-aero-palette="plum"] {
      --md-sys-color-primary: #D8B2D6;
      --md-sys-color-on-primary: #311631;
      --md-sys-color-primary-container: #513250;
      --md-sys-color-on-primary-container: #FAE8F9;
      --accent-hex: #D8B2D6;
    }
    html[data-material-mode="light"][data-aero-palette="ochre"] {
      --md-sys-color-primary: #9A6B2F;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #F5E0C3;
      --md-sys-color-on-primary-container: #362107;
      --accent-hex: #9A6B2F;
    }
    html[data-material-mode="dark"][data-aero-palette="ochre"] {
      --md-sys-color-primary: #E5BD84;
      --md-sys-color-on-primary: #362107;
      --md-sys-color-primary-container: #563B16;
      --md-sys-color-on-primary-container: #FBEBD4;
      --accent-hex: #E5BD84;
    }
    html[data-material-mode="light"][data-aero-palette="volt"] {
      --md-sys-color-primary: #4D7C0F;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #ECFCCB;
      --md-sys-color-on-primary-container: #1A2E05;
      --accent-hex: #4D7C0F;
    }
    html[data-material-mode="dark"][data-aero-palette="volt"] {
      --md-sys-color-primary: #C6F432;
      --md-sys-color-on-primary: #111805;
      --md-sys-color-primary-container: #2E3D0F;
      --md-sys-color-on-primary-container: #E8FCA6;
      --accent-hex: #C6F432;
    }
    html[data-material-mode="light"][data-aero-palette="coral"] {
      --md-sys-color-primary: #D93829;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFE4E0;
      --md-sys-color-on-primary-container: #450A05;
      --accent-hex: #D93829;
    }
    html[data-material-mode="dark"][data-aero-palette="coral"] {
      --md-sys-color-primary: #FF6B5B;
      --md-sys-color-on-primary: #2B0805;
      --md-sys-color-primary-container: #54211D;
      --md-sys-color-on-primary-container: #FFE4E0;
      --accent-hex: #FF6B5B;
    }
    html[data-material-mode="light"][data-aero-palette="ember"] {
      --md-sys-color-primary: #C2410C;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFEDD5;
      --md-sys-color-on-primary-container: #431407;
      --accent-hex: #C2410C;
    }
    html[data-material-mode="dark"][data-aero-palette="ember"] {
      --md-sys-color-primary: #EC6745;
      --md-sys-color-on-primary: #2B0E05;
      --md-sys-color-primary-container: #542619;
      --md-sys-color-on-primary-container: #FFE4DC;
      --accent-hex: #EC6745;
    }
    html[data-material-mode="light"][data-aero-palette="violet"] {
      --md-sys-color-primary: #6D28D9;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #EDE9FE;
      --md-sys-color-on-primary-container: #2E1065;
      --accent-hex: #6D28D9;
    }
    html[data-material-mode="dark"][data-aero-palette="violet"] {
      --md-sys-color-primary: #A78BFA;
      --md-sys-color-on-primary: #1E0B4B;
      --md-sys-color-primary-container: #3B286B;
      --md-sys-color-on-primary-container: #EDE9FE;
      --accent-hex: #A78BFA;
    }
    html[data-material-mode="light"][data-aero-palette="cryo"] {
      --md-sys-color-primary: #0E7490;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #CFFAFE;
      --md-sys-color-on-primary-container: #083344;
      --accent-hex: #0E7490;
    }
    html[data-material-mode="dark"][data-aero-palette="cryo"] {
      --md-sys-color-primary: #22D3EE;
      --md-sys-color-on-primary: #06242E;
      --md-sys-color-primary-container: #13414F;
      --md-sys-color-on-primary-container: #CFFAFE;
      --accent-hex: #22D3EE;
    }
    html[data-material-mode="light"][data-aero-palette="magenta"] {
      --md-sys-color-primary: #BE185D;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FCE7F3;
      --md-sys-color-on-primary-container: #500724;
      --accent-hex: #BE185D;
    }
    html[data-material-mode="dark"][data-aero-palette="magenta"] {
      --md-sys-color-primary: #F472B6;
      --md-sys-color-on-primary: #3B061C;
      --md-sys-color-primary-container: #5E1D3B;
      --md-sys-color-on-primary-container: #FCE7F3;
      --accent-hex: #F472B6;
    }

    /* =======================================================================
       M3 EXPRESSIVE ROOT, EMPHASIZED TYPOGRAPHY & SURFACE ARCHITECTURE
       ======================================================================= */
    html[data-theme="material"],
    html[data-theme="material"] body,
    html[data-theme="material"] #root,
    html[data-theme="aero"],
    html[data-theme="aero"] body,
    html[data-theme="aero"] #root,
    html[data-theme="dusk"],
    html[data-theme="dusk"] body,
    html[data-theme="dusk"] #root {
      background: var(--md-sys-color-surface) !important;
      color: var(--md-sys-color-on-surface) !important;
      font-family: var(--custom-font-family, 'Krona One', system-ui, -apple-system, sans-serif) !important;
      font-weight: 400;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    /* M3 Expressive Emphasized Display & Headline Typography */
    html[data-theme="material"] h1,
    html[data-theme="material"] h2,
    html[data-theme="material"] h3,
    html[data-theme="material"] h4,
    html[data-theme="material"] .font-display,
    html[data-theme="material"] .font-heading,
    html[data-theme="material"] .liquid-metric,
    html[data-theme="aero"] h1,
    html[data-theme="aero"] h2,
    html[data-theme="aero"] h3,
    html[data-theme="aero"] h4,
    html[data-theme="aero"] .font-display,
    html[data-theme="aero"] .liquid-metric,
    html[data-theme="dusk"] h1,
    html[data-theme="dusk"] h2,
    html[data-theme="dusk"] h3,
    html[data-theme="dusk"] h4,
    html[data-theme="dusk"] .font-display,
    html[data-theme="dusk"] .liquid-metric {
      font-family: var(--custom-font-family, 'Krona One', system-ui, -apple-system, sans-serif) !important;
      font-weight: 700;
      letter-spacing: -0.025em;
      line-height: 1.18;
    }

    html[data-theme="material"] .font-mono,
    html[data-theme="aero"] .font-mono,
    html[data-theme="dusk"] .font-mono {
      font-family: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
      font-variant-numeric: tabular-nums;
    }

    html[data-theme="material"] .zero-app-shell,
    html[data-theme="aero"] .zero-app-shell,
    html[data-theme="dusk"] .zero-app-shell {
      background: transparent !important;
      color: var(--md-sys-color-on-surface) !important;
    }

    /* Accessible Focus Ring for All Interactive Controls */
    html[data-theme="material"] button:focus-visible,
    html[data-theme="material"] [role="button"]:focus-visible,
    html[data-theme="material"] input:focus-visible,
    html[data-theme="material"] select:focus-visible,
    html[data-theme="material"] textarea:focus-visible,
    html[data-theme="aero"] button:focus-visible,
    html[data-theme="dusk"] button:focus-visible {
      outline: 2px solid var(--md-sys-color-primary) !important;
      outline-offset: 2px !important;
    }

    /* =======================================================================
       M3 EXPRESSIVE CONTAINMENT & TONAL CARDS (Extra-Large 28px + Shape Morph)
       ======================================================================= */
    html[data-theme="material"] .glass-card,
    html[data-theme="material"] .obsidian-card,
    html[data-theme="material"] .liquid-glass,
    html[data-theme="material"] .liquid-card,
    html[data-theme="material"] .theme-card,
    html[data-theme="material"] .settings-card,
    html[data-theme="material"] [data-obsidian-card="true"],
    html[data-theme="aero"] .glass-card,
    html[data-theme="aero"] .obsidian-card,
    html[data-theme="aero"] .liquid-glass,
    html[data-theme="aero"] [data-obsidian-card="true"],
    html[data-theme="dusk"] .glass-card,
    html[data-theme="dusk"] .obsidian-card,
    html[data-theme="dusk"] .liquid-glass,
    html[data-theme="dusk"] [data-obsidian-card="true"] {
      background-color: var(--md-sys-color-surface-container-low) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-extra-large, 28px) !important;
      box-shadow: var(--surface-shadow) !important;
      color: var(--md-sys-color-on-surface) !important;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-expressive-fast-effects),
        transform var(--md-sys-motion-expressive-fast-spatial) !important;
    }

    html[data-theme="material"] .glass-card[role="button"]:active,
    html[data-theme="material"] .obsidian-card[role="button"]:active,
    html[data-theme="material"] .liquid-glass[role="button"]:active,
    html[data-theme="material"] button.liquid-glass:active {
      border-radius: var(--md-sys-shape-corner-large-increased, 20px) !important;
    }

    /* =======================================================================
       M3 EXPRESSIVE FLOATING NAVIGATION DOCK (Detached Pill Container)
       ======================================================================= */
    html[data-theme="material"] .liquid-dock,
    html[data-theme="aero"] .liquid-dock,
    html[data-theme="dusk"] .liquid-dock {
      background-color: var(--md-sys-color-surface-container-high) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12) !important;
      transition:
        transform var(--md-sys-motion-expressive-default-spatial),
        background-color var(--md-sys-motion-expressive-fast-effects) !important;
    }

    html[data-theme="material"] .liquid-dock-item-active,
    html[data-theme="aero"] .liquid-dock-item-active,
    html[data-theme="dusk"] .liquid-dock-item-active {
      background-color: var(--md-sys-color-primary-container) !important;
      border: none !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
      box-shadow: none !important;
    }

    /* =======================================================================
       M3 EXPRESSIVE PILLS, BUTTON GROUPS & SHAPE-MORPHING CONTROLS
       ======================================================================= */
    html[data-theme="material"] .liquid-pill-active,
    html[data-theme="material"] .aero-pill-active,
    html[data-theme="material"] .obsidian-pill-active,
    html[data-theme="material"] .theme-pill-active,
    html[data-theme="material"] .action-pill,
    html[data-theme="aero"] .liquid-pill-active,
    html[data-theme="aero"] .obsidian-pill-active,
    html[data-theme="aero"] .action-pill,
    html[data-theme="dusk"] .liquid-pill-active,
    html[data-theme="dusk"] .obsidian-pill-active,
    html[data-theme="dusk"] .action-pill {
      background-color: var(--md-sys-color-primary-container) !important;
      color: var(--md-sys-color-on-primary-container) !important;
      border: 1px solid var(--md-sys-color-outline) !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
      box-shadow: none !important;
      font-weight: 700 !important;
      letter-spacing: -0.01em;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-expressive-fast-effects) !important;
    }

    html[data-theme="material"] .liquid-pill-active:active,
    html[data-theme="material"] .aero-pill-active:active,
    html[data-theme="material"] .obsidian-pill-active:active,
    html[data-theme="material"] .theme-pill-active:active,
    html[data-theme="material"] .action-pill:active,
    html[data-theme="aero"] .liquid-pill-active:active,
    html[data-theme="dusk"] .liquid-pill-active:active {
      border-radius: var(--md-sys-shape-corner-medium, 12px) !important;
      transform: scale(0.96) !important;
    }

    html[data-theme="material"] .liquid-pill-active *,
    html[data-theme="material"] .obsidian-pill-active *,
    html[data-theme="material"] .theme-pill-active *,
    html[data-theme="material"] .action-pill *,
    html[data-theme="aero"] .liquid-pill-active *,
    html[data-theme="aero"] .obsidian-pill-active *,
    html[data-theme="aero"] .action-pill *,
    html[data-theme="dusk"] .liquid-pill-active *,
    html[data-theme="dusk"] .obsidian-pill-active *,
    html[data-theme="dusk"] .action-pill * {
      color: var(--md-sys-color-on-primary-container) !important;
    }

    html[data-theme="material"] .liquid-pill-inactive,
    html[data-theme="material"] .aero-pill-inactive,
    html[data-theme="material"] .obsidian-pill-inactive,
    html[data-theme="material"] .theme-pill,
    html[data-theme="material"] .action-pill-inactive,
    html[data-theme="aero"] .liquid-pill-inactive,
    html[data-theme="aero"] .obsidian-pill-inactive,
    html[data-theme="aero"] .action-pill-inactive,
    html[data-theme="dusk"] .liquid-pill-inactive,
    html[data-theme="dusk"] .obsidian-pill-inactive,
    html[data-theme="dusk"] .action-pill-inactive {
      background-color: var(--md-sys-color-surface-container) !important;
      color: var(--md-sys-color-on-surface-variant) !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-large, 16px) !important;
      font-weight: 600 !important;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-expressive-fast-effects),
        color var(--md-sys-motion-expressive-fast-effects) !important;
    }

    html[data-theme="material"] .liquid-pill-inactive:hover,
    html[data-theme="material"] .obsidian-pill-inactive:hover,
    html[data-theme="material"] .theme-pill:hover,
    html[data-theme="material"] .action-pill-inactive:hover,
    html[data-theme="aero"] .liquid-pill-inactive:hover,
    html[data-theme="dusk"] .liquid-pill-inactive:hover {
      background-color: var(--md-sys-color-surface-container-high) !important;
      color: var(--md-sys-color-on-surface) !important;
      border-radius: var(--md-sys-shape-corner-large-increased, 20px) !important;
    }

    html[data-theme="material"] .liquid-pill-inactive:active,
    html[data-theme="material"] .obsidian-pill-inactive:active,
    html[data-theme="material"] .theme-pill:active,
    html[data-theme="material"] .action-pill-inactive:active {
      border-radius: var(--md-sys-shape-corner-medium, 12px) !important;
      transform: scale(0.96) !important;
    }

    html[data-theme="material"] .rounded-full.liquid-pill-active,
    html[data-theme="material"] .rounded-full.liquid-pill-inactive,
    html[data-theme="material"] .rounded-full.liquid-pill,
    html[data-theme="material"] .rounded-full.theme-pill-active,
    html[data-theme="material"] .rounded-full.theme-pill,
    html[data-theme="aero"] .rounded-full.liquid-pill-active,
    html[data-theme="aero"] .rounded-full.liquid-pill-inactive,
    html[data-theme="dusk"] .rounded-full.liquid-pill-active,
    html[data-theme="dusk"] .rounded-full.liquid-pill-inactive {
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
    }

    /* =======================================================================
       M3 EXPRESSIVE INSETS, LIST ROWS, SQUIRCLES, INPUTS & MODALS
       ======================================================================= */
    html[data-theme="material"] .obsidian-inset,
    html[data-theme="material"] .liquid-inset,
    html[data-theme="material"] .obsidian-inset-neutral,
    html[data-theme="material"] .liquid-row,
    html[data-theme="aero"] .obsidian-inset,
    html[data-theme="aero"] .liquid-inset,
    html[data-theme="aero"] .obsidian-inset-neutral,
    html[data-theme="aero"] .liquid-row,
    html[data-theme="dusk"] .obsidian-inset,
    html[data-theme="dusk"] .liquid-inset,
    html[data-theme="dusk"] .obsidian-inset-neutral,
    html[data-theme="dusk"] .liquid-row {
      background-color: var(--md-sys-color-surface-container) !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      color: var(--md-sys-color-on-surface) !important;
      border-radius: var(--md-sys-shape-corner-large, 16px) !important;
      transition:
        background-color var(--md-sys-motion-expressive-fast-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial) !important;
    }

    html[data-theme="material"] .liquid-row:hover,
    html[data-theme="aero"] .liquid-row:hover,
    html[data-theme="dusk"] .liquid-row:hover {
      background-color: var(--md-sys-color-surface-container-high) !important;
    }

    html[data-theme="material"] .liquid-squircle,
    html[data-theme="material"] .obsidian-icon-box,
    html[data-theme="aero"] .liquid-squircle,
    html[data-theme="aero"] .obsidian-icon-box,
    html[data-theme="dusk"] .liquid-squircle,
    html[data-theme="dusk"] .obsidian-icon-box {
      background-color: var(--md-sys-color-primary-container) !important;
      background-image: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      color: var(--md-sys-color-on-primary-container) !important;
      border-radius: var(--md-sys-shape-corner-large, 16px) !important;
      box-shadow: none !important;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial) !important;
    }

    html[data-theme="material"] .liquid-squircle:hover,
    html[data-theme="material"] .obsidian-icon-box:hover {
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
      transform: scale(1.04);
    }

    html[data-theme="material"] .obsidian-input,
    html[data-theme="aero"] .obsidian-input,
    html[data-theme="dusk"] .obsidian-input {
      background-color: var(--md-sys-color-surface-container-highest) !important;
      border: 1px solid var(--md-sys-color-outline) !important;
      color: var(--md-sys-color-on-surface) !important;
      border-radius: var(--md-sys-shape-corner-large, 16px) !important;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        border-color var(--md-sys-motion-expressive-fast-effects) !important;
    }

    html[data-theme="material"] .obsidian-input:focus,
    html[data-theme="aero"] .obsidian-input:focus,
    html[data-theme="dusk"] .obsidian-input:focus {
      border-color: var(--md-sys-color-primary) !important;
      border-radius: var(--md-sys-shape-corner-large-increased, 20px) !important;
    }

    html[data-theme="material"] .obsidian-input::placeholder,
    html[data-theme="aero"] .obsidian-input::placeholder,
    html[data-theme="dusk"] .obsidian-input::placeholder {
      color: var(--md-sys-color-on-surface-variant) !important;
      opacity: 0.72;
    }

    /* M3 Expressive Thick-Track Range Sliders (Pill Thumb Morphs on Drag) */
    html[data-theme="material"] input[type="range"],
    html[data-theme="aero"] input[type="range"],
    html[data-theme="dusk"] input[type="range"] {
      -webkit-appearance: none;
      appearance: none;
      height: 12px;
      border-radius: var(--md-sys-shape-corner-full, 9999px);
      background: var(--md-sys-color-surface-container-highest);
      border: 1px solid var(--md-sys-color-outline-variant);
      outline: none;
      cursor: pointer;
    }
    html[data-theme="material"] input[type="range"]::-webkit-slider-thumb,
    html[data-theme="aero"] input[type="range"]::-webkit-slider-thumb,
    html[data-theme="dusk"] input[type="range"]::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 14px;
      height: 26px;
      border-radius: var(--md-sys-shape-corner-full, 9999px);
      background: var(--md-sys-color-primary);
      border: 2px solid var(--md-sys-color-surface);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
      transition:
        width var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial);
    }
    html[data-theme="material"] input[type="range"]:active::-webkit-slider-thumb,
    html[data-theme="aero"] input[type="range"]:active::-webkit-slider-thumb,
    html[data-theme="dusk"] input[type="range"]:active::-webkit-slider-thumb {
      width: 8px;
      transform: scaleY(1.08);
    }
    html[data-theme="material"] input[type="range"]::-moz-range-thumb,
    html[data-theme="aero"] input[type="range"]::-moz-range-thumb,
    html[data-theme="dusk"] input[type="range"]::-moz-range-thumb {
      width: 14px;
      height: 26px;
      border-radius: var(--md-sys-shape-corner-full, 9999px);
      background: var(--md-sys-color-primary);
      border: 2px solid var(--md-sys-color-surface);
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
    }

    html[data-theme="material"] .modal-glass,
    html[data-theme="material"] [data-modal-glass="true"],
    html[data-theme="material"] .zero-modal-card {
      background-color: var(--md-sys-color-surface-container-low) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-extra-large-increased, 32px) !important;
      color: var(--md-sys-color-on-surface) !important;
      box-shadow: 0 12px 32px rgba(14, 17, 29, 0.24) !important;
    }

    /* Universal Tailwind Neutral Text Role Adaptation Inside Material Dusk */
    html[data-theme="material"] .text-white,
    html[data-theme="material"] .text-neutral-50,
    html[data-theme="material"] .text-zinc-50,
    html[data-theme="material"] .text-neutral-100,
    html[data-theme="material"] .text-zinc-100,
    html[data-theme="aero"] .text-white,
    html[data-theme="aero"] .text-neutral-50,
    html[data-theme="aero"] .text-zinc-50,
    html[data-theme="aero"] .text-neutral-100,
    html[data-theme="aero"] .text-zinc-100,
    html[data-theme="dusk"] .text-white,
    html[data-theme="dusk"] .text-neutral-50,
    html[data-theme="dusk"] .text-neutral-100 {
      color: var(--md-sys-color-on-surface) !important;
    }
    html[data-theme="material"] .text-zinc-200,
    html[data-theme="material"] .text-neutral-200,
    html[data-theme="material"] .text-zinc-300,
    html[data-theme="material"] .text-neutral-300,
    html[data-theme="material"] .text-cyan-200,
    html[data-theme="material"] .text-cyan-300,
    html[data-theme="aero"] .text-zinc-200,
    html[data-theme="aero"] .text-zinc-300,
    html[data-theme="dusk"] .text-zinc-200,
    html[data-theme="dusk"] .text-zinc-300 {
      color: var(--md-sys-color-on-surface-variant) !important;
    }
    html[data-theme="material"] .text-zinc-400,
    html[data-theme="material"] .text-neutral-400,
    html[data-theme="material"] .text-zinc-500,
    html[data-theme="material"] .text-neutral-500,
    html[data-theme="aero"] .text-zinc-400,
    html[data-theme="aero"] .text-zinc-500,
    html[data-theme="dusk"] .text-zinc-400,
    html[data-theme="dusk"] .text-zinc-500 {
      color: var(--text-muted) !important;
    }

    html[data-theme="material"] [data-force-white="true"] {
      color: var(--md-sys-color-on-primary) !important;
    }

    /* Material Dial Instrument Face */
    html[data-theme="material"] .zero-dial-surface,
    html[data-theme="aero"] .zero-dial-surface,
    html[data-theme="dusk"] .zero-dial-surface {
      background-color: var(--md-sys-color-surface-container-low) !important;
      background-image: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      box-shadow: var(--surface-shadow) !important;
      touch-action: none !important;
    }

    html[data-theme="material"] .liquid-track,
    html[data-theme="aero"] .liquid-track,
    html[data-theme="dusk"] .liquid-track {
      background-color: var(--md-sys-color-surface-container-highest) !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
    }

    html[data-theme="material"] .liquid-mercury-fill,
    html[data-theme="aero"] .liquid-mercury-fill,
    html[data-theme="dusk"] .liquid-mercury-fill {
      background: var(--md-sys-color-primary) !important;
      box-shadow: none !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px);
      transition: width var(--md-sys-motion-expressive-default-spatial);
    }

    html[data-theme="material"] .liquid-metric,
    html[data-theme="aero"] .liquid-metric,
    html[data-theme="dusk"] .liquid-metric {
      color: var(--md-sys-color-on-surface) !important;
      text-shadow: none !important;
    }

    html[data-theme="material"] .zn-dock-ticket-badge,
    html[data-theme="aero"] .zn-dock-ticket-badge,
    html[data-theme="dusk"] .zn-dock-ticket-badge {
      background: var(--md-sys-color-tertiary-container) !important;
      color: var(--md-sys-color-on-tertiary-container) !important;
      border: 2px solid var(--md-sys-color-surface-container-high) !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
      font-weight: 700 !important;
      font-size: 11px !important;
    }

    /* M3 Semantic Helper Utilities */
    html[data-theme="material"] .theme-bg-primary { background-color: var(--md-sys-color-surface) !important; color: var(--md-sys-color-on-surface) !important; }
    html[data-theme="material"] .theme-bg-secondary { background-color: var(--md-sys-color-surface-container) !important; color: var(--md-sys-color-on-surface) !important; }
    html[data-theme="material"] .theme-text-primary { color: var(--md-sys-color-on-surface) !important; }
    html[data-theme="material"] .theme-text-secondary { color: var(--md-sys-color-on-surface-variant) !important; }
    html[data-theme="material"] .theme-text-muted { color: var(--text-muted) !important; }
    html[data-theme="material"] .theme-text-accent { color: var(--md-sys-color-primary) !important; }
    html[data-theme="material"] .theme-border { border-color: var(--md-sys-color-outline-variant) !important; }

    /* M3 Expressive Spatial Spring Interaction Physics */
    .liquid-spring {
      transition:
        transform var(--md-sys-motion-expressive-fast-spatial),
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        opacity var(--md-sys-motion-expressive-fast-effects),
        background-color var(--md-sys-motion-expressive-fast-effects),
        border-color var(--md-sys-motion-expressive-fast-effects),
        color var(--md-sys-motion-expressive-fast-effects) !important;
    }
    @media (hover: hover) {
      .liquid-spring:hover {
        transform: perspective(900px) translate3d(0, -2px, 0) scale(1.01);
      }
    }
    .liquid-spring:active {
      transform: scale(0.96) !important;
    }

    @media (prefers-reduced-motion: reduce) {
      html[data-theme="material"] *,
      html[data-theme="aero"] *,
      html[data-theme="dusk"] * {
        --md-sys-motion-expressive-fast-spatial: 120ms linear;
        --md-sys-motion-expressive-default-spatial: 160ms linear;
        --md-sys-motion-expressive-slow-spatial: 200ms linear;
      }
      .liquid-spring:hover,
      .liquid-spring:active {
        transform: none !important;
      }
    }
  `,
};
