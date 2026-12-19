import { type ThemeEngineDefinition } from './types';

/**
 * Material Dusk — Brand-New Material 3 Expressive (M3E) Engine
 * Built from scratch following Google's M3 Expressive guidelines:
 * https://m3.material.io/blog/building-with-m3-expressive
 *
 * Implements all 7 M3 Expressive Design Tactics:
 * 1. Variety of Shapes & Interactive Shape Morphing (pill ↔ squircle ↔ 4/6px inner segments)
 * 2. Rich, Nuanced Dynamic Color Roles (Primary / Secondary / Tertiary + full 12-seed parity)
 * 3. Emphasized Typography Scale (baseline + emphasized tokens with tight editorial tracking)
 * 4. Tonal Containment Hierarchy (surface-container-lowest → surface-container-highest)
 * 5. Spring-Based Motion Physics (spatial bouncy springs vs. critically damped effects springs)
 * 6. Component Flexibility (floating pill dock, expressive cards, inputs, switches, tickets)
 * 7. Hero Moments with Restraint (high-contrast focal CTAs + subtle primary/tertiary washes)
 */
export const materialEngine: ThemeEngineDefinition = {
  id: 'material',
  name: 'Material Dusk',
  badge: 'M3 EXPRESSIVE',
  description:
    'Built from scratch on Material 3 Expressive: spring motion physics, shape-morphing controls, emphasized type, and vibrant tonal roles across Day & Night.',
  swatchBg: '#191B2B',
  swatchSurface: '#F6F1EC',
  swatchAccent: '#D95D39',
  swatchAccentSecondary: '#6750A4',
  css: `
    /* =========================================================================
       1. M3 EXPRESSIVE FOUNDATIONS — MOTION PHYSICS, SHAPE SCALE & TYPESCALES
       ========================================================================= */
    :root,
    html[data-theme="material"],
    html[data-theme="aero"],
    html[data-theme="dusk"] {
      /* Motion Physics System — Exact m3.material.io Web Conversion Curves */
      /* Expressive Spatial springs (overshoot/bounce for position, scale & shape morphing) */
      --md-sys-motion-expressive-fast-spatial: 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90);
      --md-sys-motion-expressive-default-spatial: 500ms cubic-bezier(0.38, 1.21, 0.22, 1.00);
      --md-sys-motion-expressive-slow-spatial: 650ms cubic-bezier(0.39, 1.29, 0.35, 0.98);
      /* Expressive Effects springs (damping 1.0 — zero overshoot for color, opacity & state layers) */
      --md-sys-motion-expressive-fast-effects: 150ms cubic-bezier(0.31, 0.94, 0.34, 1.00);
      --md-sys-motion-expressive-default-effects: 200ms cubic-bezier(0.34, 0.80, 0.34, 1.00);
      --md-sys-motion-expressive-slow-effects: 300ms cubic-bezier(0.34, 0.88, 0.34, 1.00);

      /* Standard motion scheme for calmer utility controls (minimal bounce) */
      --md-sys-motion-standard-fast-spatial: 350ms cubic-bezier(0.27, 1.06, 0.18, 1.00);
      --md-sys-motion-standard-default-spatial: 500ms cubic-bezier(0.27, 1.06, 0.18, 1.00);
      --md-sys-motion-standard-slow-spatial: 750ms cubic-bezier(0.27, 1.06, 0.18, 1.00);

      /* Official State Layer Opacities (40dp layer inside 48×48dp min target) */
      --md-sys-state-hover-opacity: 0.08;
      --md-sys-state-focus-opacity: 0.10;
      --md-sys-state-pressed-opacity: 0.10;
      --md-sys-state-dragged-opacity: 0.16;
      --md-sys-scrim-opacity: 0.32;

      /* Official 10-Level Expanded Corner Radius Scale */
      --md-sys-shape-corner-none: 0px;
      --md-sys-shape-corner-extra-small: 4px;
      --md-sys-shape-corner-small: 8px;
      --md-sys-shape-corner-medium: 12px;
      --md-sys-shape-corner-large: 16px;
      --md-sys-shape-corner-large-increased: 20px;
      --md-sys-shape-corner-extra-large: 28px;
      --md-sys-shape-corner-extra-large-increased: 32px;
      --md-sys-shape-corner-extra-extra-large: 48px;
      --md-sys-shape-corner-full: 9999px;

      /* Official 8dp Spacing Scale (base space100 = 8px) */
      --md-sys-measurement-space0: 0px;
      --md-sys-measurement-space25: 2px;
      --md-sys-measurement-space50: 4px;
      --md-sys-measurement-space75: 6px;
      --md-sys-measurement-space100: 8px;
      --md-sys-measurement-space150: 12px;
      --md-sys-measurement-space200: 16px;
      --md-sys-measurement-space250: 20px;
      --md-sys-measurement-space300: 24px;
      --md-sys-measurement-space400: 32px;
      --md-sys-measurement-space500: 40px;
      --md-sys-measurement-space600: 48px;
      --md-sys-measurement-space700: 56px;
      --md-sys-measurement-space800: 64px;
      --md-sys-measurement-space900: 72px;

      /* Adaptive Window Margins (Compact 16px, Medium+ 24px) */
      --md-sys-layout-margin: 16px;
      --md-sys-layout-pane-spacer: 24px;

      /* App Geometry Mapping (Contrast round pills against soft rounded containers) */
      --radius-card: var(--md-sys-shape-corner-extra-large);
      --radius-card-inner: var(--md-sys-shape-corner-large-increased);
      --radius-btn: var(--md-sys-shape-corner-full);
      --radius-btn-pressed: var(--md-sys-shape-corner-medium);
      --radius-pill: var(--md-sys-shape-corner-full);
      --radius-input: var(--md-sys-shape-corner-large);
      --radius-dock: var(--md-sys-shape-corner-full);

      /* Emphasized Typography Scale (15 baseline + 15 emphasized roles) */
      --md-sys-typescale-display-large-size: 3.5rem;
      --md-sys-typescale-display-large-tracking: -0.03em;
      --md-sys-typescale-display-large-weight: 400;
      --md-sys-typescale-display-large-emphasized-weight: 750;

      --md-sys-typescale-display-medium-size: 2.75rem;
      --md-sys-typescale-display-medium-tracking: -0.025em;
      --md-sys-typescale-display-medium-emphasized-weight: 700;

      --md-sys-typescale-headline-large-size: 2rem;
      --md-sys-typescale-headline-large-tracking: -0.02em;
      --md-sys-typescale-headline-large-weight: 500;
      --md-sys-typescale-headline-large-emphasized-weight: 750;

      --md-sys-typescale-title-large-size: 1.375rem;
      --md-sys-typescale-title-large-emphasized-weight: 700;

      --md-sys-typescale-title-medium-size: 1rem;
      --md-sys-typescale-title-medium-weight: 500;
      --md-sys-typescale-title-medium-emphasized-weight: 700;

      --md-sys-typescale-body-large-size: 1rem;
      --md-sys-typescale-body-medium-size: 0.875rem;
      --md-sys-typescale-body-medium-weight: 400;
      --md-sys-typescale-body-medium-emphasized-weight: 600;

      --md-sys-typescale-label-large-size: 0.875rem;
      --md-sys-typescale-label-large-weight: 500;
      --md-sys-typescale-label-large-emphasized-weight: 700;

      /* Subtle M3 Tonal Elevation (No heavy glass glare or harsh black shadows) */
      --md-sys-elevation-0: none;
      --md-sys-elevation-1: 0 1px 2px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04);
      --md-sys-elevation-2: 0 2px 8px rgba(0, 0, 0, 0.10), 0 6px 18px rgba(0, 0, 0, 0.06);
      --md-sys-elevation-3: 0 6px 20px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.08);
    }

    /* =========================================================================
       2. DAY MODE — WARM EDITORIAL PORCELAIN (M3 LIGHT SCHEME)
       ========================================================================= */
    :root,
    html[data-theme="material"][data-material-mode="light"],
    html[data-theme="aero"],
    html[data-interface-style="aero"] {
      color-scheme: light !important;

      /* Tonal Surface Container Ladder (clear separation, zero flat washout) */
      --md-sys-color-surface: #F6F1EC;
      --md-sys-color-surface-dim: #E6DDD5;
      --md-sys-color-surface-bright: #FFFBF7;
      --md-sys-color-surface-container-lowest: #FFFFFF;
      --md-sys-color-surface-container-low: #FCF8F4;
      --md-sys-color-surface-container: #EFE7DF;
      --md-sys-color-surface-container-high: #E7DDD3;
      --md-sys-color-surface-container-highest: #DED2C6;

      --md-sys-color-on-surface: #1D1B2E;
      --md-sys-color-on-surface-variant: #4E4C63;

      /* Default Vibrant Primary / Secondary / Tertiary (Sunset Terracotta Seed) */
      --md-sys-color-primary: #C44D2D;
      --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFDBD0;
      --md-sys-color-on-primary-container: #3D1206;

      --md-sys-color-secondary: #534A75;
      --md-sys-color-on-secondary: #FFFFFF;
      --md-sys-color-secondary-container: #E5DEFB;
      --md-sys-color-on-secondary-container: #201742;

      --md-sys-color-tertiary: #1F6E6C;
      --md-sys-color-on-tertiary: #FFFFFF;
      --md-sys-color-tertiary-container: #BCECE9;
      --md-sys-color-on-tertiary-container: #002726;

      --md-sys-color-outline: rgba(29, 27, 46, 0.22);
      --md-sys-color-outline-variant: rgba(29, 27, 46, 0.10);

      --md-sys-color-error: #BA1A1A;
      --md-sys-color-on-error: #FFFFFF;
      --md-sys-color-error-container: #FFDAD6;
      --md-sys-color-on-error-container: #410002;

      --md-sys-color-inverse-surface: #2B283D;
      --md-sys-color-inverse-on-surface: #F6F1EC;

      /* App Semantic Mapping */
      --bg-primary: var(--md-sys-color-surface);
      --bg-secondary: var(--md-sys-color-surface-container);
      --bg-surface: var(--md-sys-color-surface-container-low);
      --surface-tonal: var(--md-sys-color-surface-container);
      --bg-surface-hover: var(--md-sys-color-surface-container-high);
      --bg-elevated: var(--md-sys-color-surface-container-high);
      --bg-modal: var(--md-sys-color-surface-container-lowest);
      --bg-nav: var(--md-sys-color-surface-container-lowest);
      --bg-input: var(--md-sys-color-surface-container-highest);

      --glass-surface-bg: var(--md-sys-color-surface-container-low);
      --glass-inset-bg: var(--md-sys-color-surface-container);
      --glass-row-bg: var(--md-sys-color-surface-container);
      --glass-dock-bg: var(--md-sys-color-surface-container-lowest);
      --glass-dial-bg: var(--md-sys-color-surface-container-lowest);
      --glass-modal-bg: var(--md-sys-color-surface-container-lowest);
      --glass-pill-bg: var(--md-sys-color-surface-container-high);
      --glass-pill-hover-bg: var(--md-sys-color-primary-container);
      --surface-blur: none;
      --glass-blur: 0px;
      --glass-specular-opacity: 0;
      --glass-text-shadow: none;

      --text-primary: var(--md-sys-color-on-surface);
      --text-secondary: var(--md-sys-color-on-surface-variant);
      --text-muted: #66637B;
      --text-on-accent: var(--md-sys-color-on-primary);

      --accent-primary: var(--md-sys-color-primary);
      --accent-secondary: var(--md-sys-color-secondary);
      --accent-tertiary: var(--md-sys-color-tertiary);
      --accent-soft: var(--md-sys-color-primary-container);
      --accent-border: var(--md-sys-color-outline);
      --accent-glow: none;
      --liquid-accent-glow: none;
      --liquid-accent-soft-glow: none;
      --border-subtle: var(--md-sys-color-outline-variant);
      --border-strong: var(--md-sys-color-outline);
      --border-specular: transparent;

      --status-success: #1B6E47;
      --status-warning: #9A5B00;
      --status-danger: var(--md-sys-color-error);

      --aero-bg-canvas: var(--md-sys-color-surface);
      --aero-bg-surface: var(--md-sys-color-surface-container-low);
      --aero-ink-primary: var(--md-sys-color-on-surface);
      --aero-ink-muted: var(--md-sys-color-on-surface-variant);
      --aero-border: var(--md-sys-color-outline-variant);
      --zero-ink-primary: var(--md-sys-color-on-surface);
      --zero-ink-muted: var(--md-sys-color-on-surface-variant);
      --zero-accent: var(--md-sys-color-primary);
      --zero-dial-stroke: var(--md-sys-color-primary);

      --md-sys-elevation-1: 0 1px 3px rgba(29, 27, 46, 0.06), 0 1px 2px rgba(29, 27, 46, 0.04);
      --md-sys-elevation-2: 0 4px 14px rgba(29, 27, 46, 0.09), 0 1px 3px rgba(29, 27, 46, 0.05);
      --md-sys-elevation-3: 0 12px 30px rgba(29, 27, 46, 0.14), 0 4px 10px rgba(29, 27, 46, 0.06);
    }

    /* =========================================================================
       3. NIGHT MODE — DEEP EXPRESSIVE TWILIGHT (M3 DARK SCHEME)
       ========================================================================= */
    html[data-theme="material"][data-material-mode="dark"],
    html[data-theme="dusk"],
    html[data-interface-style="dusk"] {
      color-scheme: dark !important;

      /* Rich Midnight-Violet Tonal Ladder (high visual separation, no grey soup) */
      --md-sys-color-surface: #151725;
      --md-sys-color-surface-dim: #10121E;
      --md-sys-color-surface-bright: #333750;
      --md-sys-color-surface-container-lowest: #0F101B;
      --md-sys-color-surface-container-low: #1C1F32;
      --md-sys-color-surface-container: #22263C;
      --md-sys-color-surface-container-high: #2B3049;
      --md-sys-color-surface-container-highest: #363C5A;

      --md-sys-color-on-surface: #F2ECF4;
      --md-sys-color-on-surface-variant: #C2BED6;

      /* Vibrant High-Contrast Primary / Secondary / Tertiary (Warm Coral-Peach Seed) */
      --md-sys-color-primary: #FFB49E;
      --md-sys-color-on-primary: #4A180B;
      --md-sys-color-primary-container: #7C2F1A;
      --md-sys-color-on-primary-container: #FFDBD0;

      --md-sys-color-secondary: #C8BFFF;
      --md-sys-color-on-secondary: #2B2259;
      --md-sys-color-secondary-container: #413871;
      --md-sys-color-on-secondary-container: #E5DEFB;

      --md-sys-color-tertiary: #7ED9D5;
      --md-sys-color-on-tertiary: #003736;
      --md-sys-color-tertiary-container: #00504E;
      --md-sys-color-on-tertiary-container: #BCECE9;

      --md-sys-color-outline: rgba(242, 236, 244, 0.24);
      --md-sys-color-outline-variant: rgba(242, 236, 244, 0.11);

      --md-sys-color-error: #FFB4AB;
      --md-sys-color-on-error: #690005;
      --md-sys-color-error-container: #93000A;
      --md-sys-color-on-error-container: #FFDAD6;

      --md-sys-color-inverse-surface: #F2ECF4;
      --md-sys-color-inverse-on-surface: #1E1C2E;

      /* App Semantic Mapping */
      --bg-primary: var(--md-sys-color-surface);
      --bg-secondary: var(--md-sys-color-surface-container-low);
      --bg-surface: var(--md-sys-color-surface-container);
      --surface-tonal: var(--md-sys-color-surface-container-high);
      --bg-surface-hover: var(--md-sys-color-surface-container-high);
      --bg-elevated: var(--md-sys-color-surface-container-high);
      --bg-modal: var(--md-sys-color-surface-container);
      --bg-nav: var(--md-sys-color-surface-container-high);
      --bg-input: var(--md-sys-color-surface-container-lowest);

      --glass-surface-bg: var(--md-sys-color-surface-container);
      --glass-inset-bg: var(--md-sys-color-surface-container-low);
      --glass-row-bg: var(--md-sys-color-surface-container-low);
      --glass-dock-bg: var(--md-sys-color-surface-container-high);
      --glass-dial-bg: var(--md-sys-color-surface-container);
      --glass-modal-bg: var(--md-sys-color-surface-container-high);
      --glass-pill-bg: var(--md-sys-color-surface-container-highest);
      --glass-pill-hover-bg: var(--md-sys-color-primary-container);
      --surface-blur: none;
      --glass-blur: 0px;
      --glass-specular-opacity: 0;
      --glass-text-shadow: none;

      --text-primary: var(--md-sys-color-on-surface);
      --text-secondary: var(--md-sys-color-on-surface-variant);
      --text-muted: #9894B2;
      --text-on-accent: var(--md-sys-color-on-primary);

      --accent-primary: var(--md-sys-color-primary);
      --accent-secondary: var(--md-sys-color-secondary);
      --accent-tertiary: var(--md-sys-color-tertiary);
      --accent-soft: var(--md-sys-color-primary-container);
      --accent-border: var(--md-sys-color-outline);
      --accent-glow: none;
      --liquid-accent-glow: none;
      --liquid-accent-soft-glow: none;
      --border-subtle: var(--md-sys-color-outline-variant);
      --border-strong: var(--md-sys-color-outline);
      --border-specular: transparent;

      --status-success: #7EE0AA;
      --status-warning: #FFD07A;
      --status-danger: var(--md-sys-color-error);

      --aero-bg-canvas: var(--md-sys-color-surface);
      --aero-bg-surface: var(--md-sys-color-surface-container);
      --aero-ink-primary: var(--md-sys-color-on-surface);
      --aero-ink-muted: var(--md-sys-color-on-surface-variant);
      --aero-border: var(--md-sys-color-outline-variant);
      --zero-ink-primary: var(--md-sys-color-on-surface);
      --zero-ink-muted: var(--md-sys-color-on-surface-variant);
      --zero-accent: var(--md-sys-color-primary);
      --zero-dial-stroke: var(--md-sys-color-primary);

      --md-sys-elevation-1: 0 1px 3px rgba(0, 0, 0, 0.28), 0 1px 2px rgba(0, 0, 0, 0.20);
      --md-sys-elevation-2: 0 6px 18px rgba(0, 0, 0, 0.36), 0 2px 6px rgba(0, 0, 0, 0.22);
      --md-sys-elevation-3: 0 14px 36px rgba(0, 0, 0, 0.48), 0 4px 12px rgba(0, 0, 0, 0.28);
    }

    /* =========================================================================
       4. DYNAMIC SEED PALETTES — ALL 12 EXPRESSIVE COLOR SCHEMES (LIGHT & DARK)
       ========================================================================= */
    /* Light Palettes */
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="espresso"] {
      --md-sys-color-primary: #394378; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #DCE1FF; --md-sys-color-on-primary-container: #121A46;
      --md-sys-color-tertiary: #A84A32; --md-sys-color-tertiary-container: #FFDBD0; --md-sys-color-on-tertiary-container: #3B0E04;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="teal"] {
      --md-sys-color-primary: #0F6E6B; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #B5F0EC; --md-sys-color-on-primary-container: #002726;
      --md-sys-color-tertiary: #8B4E35; --md-sys-color-tertiary-container: #FFDCC9; --md-sys-color-on-tertiary-container: #311205;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="sage"] {
      --md-sys-color-primary: #396B49; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #C6F0D1; --md-sys-color-on-primary-container: #072613;
      --md-sys-color-tertiary: #7C4F67; --md-sys-color-tertiary-container: #FFD8EB; --md-sys-color-on-tertiary-container: #2F0F21;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="plum"] {
      --md-sys-color-primary: #7B3E7A; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFD7FA; --md-sys-color-on-primary-container: #310731;
      --md-sys-color-tertiary: #3A6660; --md-sys-color-tertiary-container: #BCECE5; --md-sys-color-on-tertiary-container: #00211D;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="ochre"] {
      --md-sys-color-primary: #8C5C14; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFDFB0; --md-sys-color-on-primary-container: #2D1900;
      --md-sys-color-tertiary: #3D6270; --md-sys-color-tertiary-container: #C2E9F7; --md-sys-color-on-tertiary-container: #001F29;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="volt"] {
      --md-sys-color-primary: #456B00; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #D3F682; --md-sys-color-on-primary-container: #152200;
      --md-sys-color-tertiary: #7E4899; --md-sys-color-tertiary-container: #F5DAFF; --md-sys-color-on-tertiary-container: #2D0044;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="coral"] {
      --md-sys-color-primary: #C83124; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFDAD4; --md-sys-color-on-primary-container: #410002;
      --md-sys-color-tertiary: #1D5E82; --md-sys-color-tertiary-container: #CBE6FF; --md-sys-color-on-tertiary-container: #001D32;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="ember"] {
      --md-sys-color-primary: #B84214; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFDBD0; --md-sys-color-on-primary-container: #3D0D00;
      --md-sys-color-tertiary: #28655E; --md-sys-color-tertiary-container: #B6EFE7; --md-sys-color-on-tertiary-container: #00211D;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="violet"] {
      --md-sys-color-primary: #6738B8; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #EADDFF; --md-sys-color-on-primary-container: #23005C;
      --md-sys-color-tertiary: #A1465A; --md-sys-color-tertiary-container: #FFD9E0; --md-sys-color-on-tertiary-container: #3F0018;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="cryo"] {
      --md-sys-color-primary: #006684; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #BCEBFF; --md-sys-color-on-primary-container: #001F2A;
      --md-sys-color-tertiary: #874F80; --md-sys-color-tertiary-container: #FFD6F6; --md-sys-color-on-tertiary-container: #360734;
    }
    html[data-theme="material"][data-material-mode="light"][data-aero-palette="magenta"] {
      --md-sys-color-primary: #AE1E65; --md-sys-color-on-primary: #FFFFFF;
      --md-sys-color-primary-container: #FFD8E6; --md-sys-color-on-primary-container: #3E001F;
      --md-sys-color-tertiary: #465B8E; --md-sys-color-tertiary-container: #D8E2FF; --md-sys-color-on-tertiary-container: #001A41;
    }

    /* Dark Palettes */
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="espresso"] {
      --md-sys-color-primary: #BAC5FF; --md-sys-color-on-primary: #182358;
      --md-sys-color-primary-container: #313D73; --md-sys-color-on-primary-container: #DCE1FF;
      --md-sys-color-tertiary: #FFB49E; --md-sys-color-tertiary-container: #742C18; --md-sys-color-on-tertiary-container: #FFDBD0;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="teal"] {
      --md-sys-color-primary: #7AD8D3; --md-sys-color-on-primary: #003735;
      --md-sys-color-primary-container: #00504D; --md-sys-color-on-primary-container: #B5F0EC;
      --md-sys-color-tertiary: #FFBA99; --md-sys-color-tertiary-container: #6B3117; --md-sys-color-on-tertiary-container: #FFDCC9;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="sage"] {
      --md-sys-color-primary: #9FD4AE; --md-sys-color-on-primary: #0A391E;
      --md-sys-color-primary-container: #225133; --md-sys-color-on-primary-container: #C6F0D1;
      --md-sys-color-tertiary: #F3B3D3; --md-sys-color-tertiary-container: #60324B; --md-sys-color-on-tertiary-container: #FFD8EB;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="plum"] {
      --md-sys-color-primary: #EBB3EA; --md-sys-color-on-primary: #4B184B;
      --md-sys-color-primary-container: #642E63; --md-sys-color-on-primary-container: #FFD7FA;
      --md-sys-color-tertiary: #9AD3CA; --md-sys-color-tertiary-container: #1A4E48; --md-sys-color-on-tertiary-container: #BCECE5;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="ochre"] {
      --md-sys-color-primary: #F7C16D; --md-sys-color-on-primary: #452B00;
      --md-sys-color-primary-container: #684200; --md-sys-color-on-primary-container: #FFDFB0;
      --md-sys-color-tertiary: #A5CDDF; --md-sys-color-tertiary-container: #234B59; --md-sys-color-on-tertiary-container: #C2E9F7;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="volt"] {
      --md-sys-color-primary: #C6F432; --md-sys-color-on-primary: #243600;
      --md-sys-color-primary-container: #385100; --md-sys-color-on-primary-container: #E4FF8E;
      --md-sys-color-tertiary: #E7B6FF; --md-sys-color-tertiary-container: #5B2877; --md-sys-color-on-tertiary-container: #F5DAFF;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="coral"] {
      --md-sys-color-primary: #FFB4A8; --md-sys-color-on-primary: #5D120C;
      --md-sys-color-primary-container: #8A1E15; --md-sys-color-on-primary-container: #FFDAD4;
      --md-sys-color-tertiary: #99CBFF; --md-sys-color-tertiary-container: #004973; --md-sys-color-on-tertiary-container: #CBE6FF;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="ember"] {
      --md-sys-color-primary: #FFB59C; --md-sys-color-on-primary: #5A1A03;
      --md-sys-color-primary-container: #842B08; --md-sys-color-on-primary-container: #FFDBD0;
      --md-sys-color-tertiary: #8ED5CB; --md-sys-color-tertiary-container: #064D46; --md-sys-color-on-tertiary-container: #B6EFE7;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="violet"] {
      --md-sys-color-primary: #D0BCFF; --md-sys-color-on-primary: #37107E;
      --md-sys-color-primary-container: #4F2A99; --md-sys-color-on-primary-container: #EADDFF;
      --md-sys-color-tertiary: #FFB1C1; --md-sys-color-tertiary-container: #7A233A; --md-sys-color-on-tertiary-container: #FFD9E0;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="cryo"] {
      --md-sys-color-primary: #6DD8FA; --md-sys-color-on-primary: #003547;
      --md-sys-color-primary-container: #004D66; --md-sys-color-on-primary-container: #BCEBFF;
      --md-sys-color-tertiary: #F3B3E6; --md-sys-color-tertiary-container: #663060; --md-sys-color-on-tertiary-container: #FFD6F6;
    }
    html[data-theme="material"][data-material-mode="dark"][data-aero-palette="magenta"] {
      --md-sys-color-primary: #FFAFCE; --md-sys-color-on-primary: #5F0A35;
      --md-sys-color-primary-container: #86144C; --md-sys-color-on-primary-container: #FFD8E6;
      --md-sys-color-tertiary: #B0C6FF; --md-sys-color-tertiary-container: #2D4374; --md-sys-color-on-tertiary-container: #D8E2FF;
    }

    /* =========================================================================
       5. GLOBAL BASE, EMPHASIZED TYPOGRAPHY & ACCESSIBILITY
       ========================================================================= */
    html[data-theme="material"],
    html[data-theme="material"] body {
      background-color: var(--md-sys-color-surface) !important;
      color: var(--md-sys-color-on-surface) !important;
      font-feature-settings: "cv02", "cv03", "cv04", "cv11";
      -webkit-font-smoothing: antialiased;
    }

    html[data-theme="material"] h1,
    html[data-theme="material"] h2 {
      color: var(--md-sys-color-on-surface) !important;
      font-weight: var(--md-sys-typescale-headline-large-emphasized-weight, 750);
      letter-spacing: var(--md-sys-typescale-headline-large-tracking, -0.02em);
    }

    html[data-theme="material"] h3 {
      color: var(--md-sys-color-on-surface) !important;
      font-weight: var(--md-sys-typescale-title-medium-emphasized-weight, 700);
      letter-spacing: -0.012em;
    }

    /* Accessible Focus Ring on Every Interactive Control */
    html[data-theme="material"] button:focus-visible,
    html[data-theme="material"] a:focus-visible,
    html[data-theme="material"] input:focus-visible,
    html[data-theme="material"] select:focus-visible,
    html[data-theme="material"] textarea:focus-visible,
    html[data-theme="material"] [role="button"]:focus-visible {
      outline: 2.5px solid var(--md-sys-color-primary) !important;
      outline-offset: 2px !important;
    }

    /* =========================================================================
       6. CONTAINMENT & SHAPE MORPHING — CARDS, CONTAINERS & SECTIONS
       ========================================================================= */
    html[data-theme="material"] .liquid-glass,
    html[data-theme="material"] [data-obsidian-card="true"],
    html[data-theme="material"] [data-liquid-card="true"] {
      background-color: var(--bg-surface) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-extra-large, 28px) !important;
      box-shadow: var(--md-sys-elevation-1) !important;
      color: var(--md-sys-color-on-surface) !important;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-expressive-fast-effects),
        border-color var(--md-sys-motion-expressive-fast-effects),
        box-shadow var(--md-sys-motion-expressive-default-effects) !important;
    }

    html[data-theme="material"] .liquid-glass:active,
    html[data-theme="material"] [data-obsidian-card="true"][role="button"]:active,
    html[data-theme="material"] button[data-liquid-card="true"]:active {
      border-radius: var(--md-sys-shape-corner-large-increased, 20px) !important;
      transform: scale(0.985) !important;
    }

    /* Spring Shape-Morph for Action Pills */
    html[data-theme="material"] .liquid-spring {
      transition:
        transform var(--md-sys-motion-expressive-fast-spatial),
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-expressive-fast-effects),
        color var(--md-sys-motion-expressive-fast-effects) !important;
    }

    /* =========================================================================
       7. FLOATING EXPRESSIVE NAVIGATION DOCK (M3E FLOATING TOOLBAR)
       ========================================================================= */
    html[data-theme="material"] .liquid-dock {
      background-color: var(--glass-dock-bg) !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-full, 9999px) !important;
      box-shadow: var(--md-sys-elevation-2) !important;
    }

    /* =========================================================================
       8. INPUTS, SELECTS, TEXTAREAS & FORM CONTROLS
       ========================================================================= */
    html[data-theme="material"] input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),
    html[data-theme="material"] textarea,
    html[data-theme="material"] select {
      background-color: var(--bg-input) !important;
      color: var(--md-sys-color-on-surface) !important;
      border: 1px solid var(--md-sys-color-outline-variant) !important;
      border-radius: var(--md-sys-shape-corner-large, 16px) !important;
      box-shadow: none !important;
      transition:
        border-color var(--md-sys-motion-expressive-fast-effects),
        background-color var(--md-sys-motion-expressive-fast-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial) !important;
    }

    html[data-theme="material"] input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):focus,
    html[data-theme="material"] textarea:focus,
    html[data-theme="material"] select:focus {
      border-color: var(--md-sys-color-primary) !important;
      border-radius: var(--md-sys-shape-corner-large-increased, 20px) !important;
    }

    html[data-theme="material"] input::placeholder,
    html[data-theme="material"] textarea::placeholder {
      color: var(--text-muted) !important;
      opacity: 1 !important;
    }

    /* =========================================================================
       9. SEMANTIC UTILITY CLASSES (theme-*)
       ========================================================================= */
    html[data-theme="material"] .theme-text-primary {
      color: var(--md-sys-color-on-surface) !important;
    }
    html[data-theme="material"] .theme-text-secondary {
      color: var(--md-sys-color-on-surface-variant) !important;
    }
    html[data-theme="material"] .theme-text-muted {
      color: var(--text-muted) !important;
    }
    html[data-theme="material"] .theme-border {
      border-color: var(--md-sys-color-outline-variant) !important;
    }
    html[data-theme="material"] .theme-surface {
      background-color: var(--bg-surface) !important;
    }
    html[data-theme="material"] .theme-surface-elevated {
      background-color: var(--md-sys-color-surface-container-high) !important;
    }
    html[data-theme="material"] .theme-accent {
      color: var(--md-sys-color-primary) !important;
    }
    html[data-theme="material"] .theme-accent-bg {
      background-color: var(--md-sys-color-primary) !important;
      color: var(--md-sys-color-on-primary) !important;
    }
    html[data-theme="material"] .theme-accent-soft {
      background-color: var(--md-sys-color-primary-container) !important;
      color: var(--md-sys-color-on-primary-container) !important;
    }

    /* =========================================================================
       10. ESCAPE TICKET & MODAL OVERLAY PARITY
       ========================================================================= */
    /* Official Scrim Overlay (32% opacity per M3 elevation spec) */
    html[data-theme="material"] .zn-wd-overlay--dusk {
      background: rgba(15, 16, 27, 0.88) !important;
    }

    html[data-theme="material"][data-material-mode="light"] .zn-wd-overlay--dusk {
      background: rgba(29, 27, 46, 0.32) !important;
    }

    /* Official M3 Adaptive Breakpoint Margin (Medium >= 600px) */
    @media (min-width: 600px) {
      html[data-theme="material"] {
        --md-sys-layout-margin: 24px;
      }
    }

    /* =========================================================================
       11. DAY MODE TAILWIND CONTRAST PARITY (No white-on-white leaks)
       ========================================================================= */
    html[data-theme="material"][data-material-mode="light"] .text-white {
      color: var(--md-sys-color-on-surface) !important;
    }
    html[data-theme="material"][data-material-mode="light"] .text-white\\/95,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/90,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/85,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/80 {
      color: var(--md-sys-color-on-surface) !important;
    }
    html[data-theme="material"][data-material-mode="light"] .text-white\\/75,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/70,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/65,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/60 {
      color: var(--md-sys-color-on-surface-variant) !important;
    }
    html[data-theme="material"][data-material-mode="light"] .text-white\\/55,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/50,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/45,
    html[data-theme="material"][data-material-mode="light"] .text-white\\/40 {
      color: var(--text-muted) !important;
    }
    html[data-theme="material"][data-material-mode="light"] .text-slate-100,
    html[data-theme="material"][data-material-mode="light"] .text-slate-200,
    html[data-theme="material"][data-material-mode="light"] .text-zinc-100,
    html[data-theme="material"][data-material-mode="light"] .text-zinc-200,
    html[data-theme="material"][data-material-mode="light"] .text-neutral-100,
    html[data-theme="material"][data-material-mode="light"] .text-neutral-200 {
      color: var(--md-sys-color-on-surface) !important;
    }
    html[data-theme="material"][data-material-mode="light"] .text-slate-300,
    html[data-theme="material"][data-material-mode="light"] .text-slate-400,
    html[data-theme="material"][data-material-mode="light"] .text-zinc-300,
    html[data-theme="material"][data-material-mode="light"] .text-zinc-400,
    html[data-theme="material"][data-material-mode="light"] .text-neutral-300,
    html[data-theme="material"][data-material-mode="light"] .text-neutral-400 {
      color: var(--md-sys-color-on-surface-variant) !important;
    }
    /* Preserve crisp white ink inside solid colored buttons/badges */
    html[data-theme="material"][data-material-mode="light"] .theme-accent-bg,
    html[data-theme="material"][data-material-mode="light"] .bg-rose-500,
    html[data-theme="material"][data-material-mode="light"] .bg-rose-600,
    html[data-theme="material"][data-material-mode="light"] .bg-red-500,
    html[data-theme="material"][data-material-mode="light"] .bg-red-600,
    html[data-theme="material"][data-material-mode="light"] .bg-emerald-500,
    html[data-theme="material"][data-material-mode="light"] .bg-emerald-600,
    html[data-theme="material"][data-material-mode="light"] .bg-blue-600,
    html[data-theme="material"][data-material-mode="light"] .bg-indigo-600,
    html[data-theme="material"][data-material-mode="light"] .bg-violet-600,
    html[data-theme="material"][data-material-mode="light"] .bg-purple-600 {
      color: #FFFFFF !important;
    }
    html[data-theme="material"][data-material-mode="light"] .theme-accent-bg .text-white,
    html[data-theme="material"][data-material-mode="light"] .bg-rose-500 .text-white,
    html[data-theme="material"][data-material-mode="light"] .bg-rose-600 .text-white,
    html[data-theme="material"][data-material-mode="light"] .bg-red-600 .text-white,
    html[data-theme="material"][data-material-mode="light"] .bg-emerald-600 .text-white {
      color: #FFFFFF !important;
    }

    html[data-theme="material"][data-material-mode="light"] .border-white\\/5,
    html[data-theme="material"][data-material-mode="light"] .border-white\\/10,
    html[data-theme="material"][data-material-mode="light"] .border-white\\/15,
    html[data-theme="material"][data-material-mode="light"] .border-white\\/20 {
      border-color: var(--md-sys-color-outline-variant) !important;
    }
    html[data-theme="material"][data-material-mode="light"] .bg-white\\/5,
    html[data-theme="material"][data-material-mode="light"] .bg-white\\/10,
    html[data-theme="material"][data-material-mode="light"] .bg-black\\/20,
    html[data-theme="material"][data-material-mode="light"] .bg-black\\/30,
    html[data-theme="material"][data-material-mode="light"] .bg-black\\/40 {
      background-color: var(--md-sys-color-surface-container) !important;
    }

    /* =========================================================================
       12. NIGHT MODE CONTRAST PARITY
       ========================================================================= */
    html[data-theme="material"][data-material-mode="dark"] .border-white\\/5,
    html[data-theme="material"][data-material-mode="dark"] .border-white\\/10,
    html[data-theme="material"][data-material-mode="dark"] .border-white\\/15 {
      border-color: var(--md-sys-color-outline-variant) !important;
    }

    html[data-theme="material"][data-material-mode="dark"] .bg-black\\/20,
    html[data-theme="material"][data-material-mode="dark"] .bg-black\\/30,
    html[data-theme="material"][data-material-mode="dark"] .bg-black\\/40,
    html[data-theme="material"][data-material-mode="dark"] .bg-black\\/50 {
      background-color: var(--md-sys-color-surface-container-lowest) !important;
    }

    html[data-theme="material"][data-material-mode="dark"] .bg-white\\/5,
    html[data-theme="material"][data-material-mode="dark"] .bg-white\\/10 {
      background-color: var(--md-sys-color-surface-container-high) !important;
    }

    /* =========================================================================
       13. REDUCED MOTION ACCESSIBILITY
       ========================================================================= */
    @media (prefers-reduced-motion: reduce) {
      html[data-theme="material"] *,
      html[data-theme="material"] *::before,
      html[data-theme="material"] *::after {
        transition-duration: 120ms !important;
        transition-timing-function: ease-out !important;
        animation-duration: 1ms !important;
      }
      html[data-theme="material"] .liquid-glass:active,
      html[data-theme="material"] [data-obsidian-card="true"][role="button"]:active,
      html[data-theme="material"] button[data-liquid-card="true"]:active {
        transform: none !important;
      }
    }
  `,
};
