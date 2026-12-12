# ZERO-Noise Multi-Engine Theme & UI Design System — Complete Master Specification (`README`)

> **How to use this document in a brand-new application:**
> Drop this file into the root of any new React / TypeScript / Tailwind (and optional Capacitor / Android) project and instruct your AI coding agent:
> *"Implement the entire multi-engine theme system, CSS token architecture, typography, motion physics, and UI component primitives from `THEME_ENGINE_README.md`. Place `[Feature A]` on the main screen, `[Feature B]` in tab 2, and `[Settings + Theme Studio]` in tab 3 — or infer the cleanest layout following this design system's topology."*
>
> This document contains **every architectural invariant, CSS variable, exact color hex, RGBA optical calculation, blur/saturation formula, font pairing, corner radius, shadow offset, cubic-bezier spring curve, state persistence key, component adaptation recipe, SVG/Canvas rendering algorithm, audio/haptic micro-feedback system, and native Android bridge contract** observed in the `zero-app` codebase. Zero external references are needed.

---

## Table of Contents

1. [Agent Operating Directives & Design Philosophy](#1-agent-operating-directives--design-philosophy)
2. [Non-Negotiable Architectural Invariants (Zero-Overlap Protocol)](#2-non-negotiable-architectural-invariants-zero-overlap-protocol)
3. [Project Dependencies, Typography Pipeline, Tailwind & Pre-Paint Bootstrap](#3-project-dependencies-typography-pipeline-tailwind--pre-paint-bootstrap)
4. [Global Stylesheet & Antigravity Spatial Motion System (`src/index.css`)](#4-global-stylesheet--antigravity-spatial-motion-system-srcindexcss)
5. [The 6 Mandatory Visual Transformation Dimensions & Engine Matrix](#5-the-6-mandatory-visual-transformation-dimensions--engine-matrix)
6. [TypeScript Contracts & The 7-Layer Semantic Token Architecture](#6-typescript-contracts--the-7-layer-semantic-token-architecture)
7. [Shared Base Engine Bridge (`src/themes/base-bridge.ts`)](#7-shared-base-engine-bridge-srcthemesbase-bridgets)
8. [Engine 1: Fluent Glass (`src/themes/engine-fluent.ts` + Dynamic Optical Calibration)](#8-engine-1-fluent-glass-srcthemesengine-fluentts--dynamic-optical-calibration)
9. [Engine 2: Material Dusk (Material Design 3) & Legacy `aero`/`dusk`](#9-engine-2-material-dusk-material-design-3--legacy-aerodusk)
10. [Engine 3: Neo-Brutalism (`src/themes/engine-brutalist.ts`)](#10-engine-3-neo-brutalism-srcthemesengine-brutalistts)
11. [Engine 4: Aetherial Focus Cosmic Pipeline (`src/themes/engine-aetherial.ts` & `src/aetherial/*`)](#11-engine-4-aetherial-focus-cosmic-pipeline-srcthemesengine-aetherialts--srcaetherial)
12. [Secondary Theme Studio Runtime (`src/utils/themes.ts`) & Community JSON Mods (`src/utils/themeMods.ts`)](#12-secondary-theme-studio-runtime-srcutilsthemests--community-json-mods-srcutilsthememodsts)
13. [Runtime Orchestration (`InterfaceStyleContext.tsx` & `interfaceStyleStore.ts`)](#13-runtime-orchestration-interfacestylecontexttsx--interfacestylestorets)
14. [Component Blueprints & Multi-Engine Adaptation Recipes](#14-component-blueprints--multi-engine-adaptation-recipes)
15. [Theme Studio Settings Screen Blueprint (`src/components/SchedulesDonateView.tsx`)](#15-theme-studio-settings-screen-blueprint-srccomponentsschedulesdonateviewtsx)
16. [Native Android / Capacitor Platform Bridge & System Parity](#16-native-android--capacitor-platform-bridge--system-parity)
17. [AI Agent New-App Playbook: Layout Inference & Verification](#17-ai-agent-new-app-playbook-layout-inference--verification)
18. [Appendix A: Complete UI Pattern Cookbook (Modals, Inputs, Switches, Banners & Grids)](#appendix-a-complete-ui-pattern-cookbook-modals-inputs-switches-banners--grids)
19. [Appendix B: Drop-In Starter Component Recipes (Zero-Overlap Protocol Ready)](#appendix-b-drop-in-starter-component-recipes-zero-overlap-protocol-ready)
20. [Appendix C: Natural-Language Prompt to Layout & Component Mapping Matrix](#appendix-c-natural-language-prompt-to-layout--component-mapping-matrix)
21. [Appendix D: Segmented Bars, Sticky Board Hexes, 5x7 LED Bitmap Font & Core Module Code](#appendix-d-segmented-bars-sticky-board-hexes-5x7-led-bitmap-font--core-module-code)
22. [Appendix E: Full Verbatim `src/index.css`, Runtime Store (`interfaceStyleStore.ts`) & Identity Badges](#appendix-e-full-verbatim-srcindexcss-runtime-store-interfacestylestorets--identity-badges)
23. [Appendix F: Complete Verbatim Core Primitives (`GlassCard.tsx`, `AmbientBackground.tsx`, `LiquidDock.tsx`)](#appendix-f-complete-verbatim-core-primitives-glasscardtsx-ambientbackgroundtsx-liquiddocktsx)

---

## 1. Agent Operating Directives & Design Philosophy

### 1.1 A Theme Engine Is Not a Color Swatch
In standard apps, "themes" swap two hex codes (dark background vs. light background). In this architecture, **each Interface Style is an isolated visual engine** that simultaneously transforms **all six structural dimensions**:
1. **Surface Material & Optical Depth** (Translucent Fresnel silicate glass with backdrop blur vs. zero-blur Material Design 3 tonal elevation vs. solid thick-bordered Neo-Brutalist poster blocks vs. deep obsidian cosmic aura).
2. **Corner Radii & Silhouette Geometry** (22px squircles & 9999px floating capsules vs. M3 20px cards & 8px filter chips vs. sharp 8px–14px tactile print keycaps).
3. **Typography & Contrast Ink Mapping** (Variable geometric sans + proportional display + tabular monospace, with automated Tailwind neutral class remapping when switching between dark and light canvases).
4. **Borders, Specular Rims & Shadows** (Grazing top white Fresnel edge + ambient accent glow vs. 1px tonal outline hairlines with near-zero shadow vs. `2px–3px` solid ink borders with hard `0px`-blur offset drop shadows `4px 4px 0 0`).
5. **Background Canvas & Sub-Surface Lighting** (3 pre-feathered drifting radial mesh orbs vs. quiet solid porcelain/twilight matte vs. `22px × 22px` polka-dot print grid with drifting rotated geometric poster shapes).
6. **Interaction Motion & Haptic/Audio Physics** (Apple-style spring curves `cubic-bezier(0.32, 1.28, 0.56, 1)` vs. Material 3 Emphasized Decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)` vs. mechanical `0.14s` keycap press translation `translate3d(2px, 2px, 0)`).

### 1.2 How an AI Agent Must Adapt User Prompts to This System
When the user supplies this `README` in a new repository:
- **If the user specifies layout placement** (e.g., *"Put a timer dial on Home, analytics cards on Tab 2, forms in a modal, and Theme Studio in Settings"*), map each requested feature directly onto the corresponding blueprint primitive from Section 14 (Shell + Ambient Canvas + Safe-Area Scrim + Adaptive Two-Tier `GlassCard`/`ObsidianCard` + `LiquidDock` + Semantic Pills + Modals).
- **If the user omits layout details or says "guess the UI"**, apply the default Mobile-First App Shell Topology defined in Section 17:
  - Centered single-column vertical flow (`max-w-md mx-auto w-full px-4 py-4 pb-36`),
  - Top Identity / Status Header Strip (`ProfileAvatar` + status badge + quick action chip),
  - Primary Focal Instrument or Hero Card in the center viewport,
  - Secondary Action / Quick-Filter Pills & Interactive Two-Tier Cards below,
  - Fixed Floating Bottom Navigation Dock (`LiquidDock`),
  - Dedicated **Theme Studio** section inside Settings so the user can switch engines, light/dark sub-modes, accent palettes, glass opacity, ambient glow, mesh drift, GPU thermal safeguard, and target FPS at runtime!

---

## 2. Non-Negotiable Architectural Invariants (Zero-Overlap Protocol)

Historically, multi-theme systems break when multiple stylesheets compete in `document.head`, when inline styles (`root.style.setProperty(...)`) linger across theme switches, or when components hardcode `if/else` class strings that miss branches. Enforce these **six mandatory invariants**:

### Invariant 1: Single Active Engine Stylesheet (`#zero-active-theme-engine`)
At any millisecond of runtime, **exactly ONE** `<style id="zero-active-theme-engine" type="text/css">` element exists in `document.head`. Switching engines replaces `styleTag.textContent = engine.css` completely—never mount two theme engine stylesheets simultaneously.

### Invariant 2: Clean-Slate DOM & Attribute Wipe Before Mounting
Before mounting a theme engine in `mountIsolatedThemeEngine(...)`:
1. Remove all inline styles on `<html>` (`root.removeAttribute('style')`) and `<body>` (`body.removeAttribute('style')`).
2. Strip stale attributes from `<body>`: `data-theme`, `data-engine`, `data-accent`, `data-style`, `data-material-mode`, `data-brutalist-mode`, `data-brutalist-palette`.
3. Remove all legacy theme classes from both `<html>` and `<body>` (`theme-classic`, `theme-minimalist`, `theme-minimal`, `theme-fluent`, `theme-glass`, `theme-liquid-glass`, `theme-amoled`, `theme-onyx`, `theme-fintech`, `theme-material`, `theme-kindle`, `classic`, `minimalist`, `fluent`, `amoled`, `material`).
4. Remove mutually exclusive engine attributes from `<html>` (for example, when mounting `fluent`, explicitly remove `data-interface-style`, `data-material-mode`, `data-aero-palette`, `data-brutalist-mode`, `data-brutalist-palette`).
5. Toggle Tailwind's `.dark` / `.light` class on `<html>` deterministically.

### Invariant 3: Strict Selector Scoping
Every CSS rule inside an engine file (`src/themes/engine-*.ts`) **MUST** scope either to CSS variables inside `:root, html[data-theme="<id>"]` or prefix selectors with `html[data-theme="<id>"]` (or legacy `html[data-interface-style="<id>"]` for Aero/Dusk).
- **Exception awareness:** Note that `BASE_ENGINE_BRIDGE_CSS` defines unscoped glass utility selectors (`.glass-card`, `.liquid-dock`, etc.) because it is *only* mounted inside dark glass engines (`fluent`, `aetherial`). Flat engines (`material`, `brutalist`) do **NOT** import `BASE_ENGINE_BRIDGE_CSS` (only `AMBIENT_DRIFT_CSS` if needed) and scope every single rule explicitly under `html[data-theme="material"]` or `html[data-theme="brutalist"]`.

### Invariant 4: Never Nest Refractive Glass Inside Refractive Glass
Inspired by iOS 26/27 & Apple VisionOS rendering rules:
- Glass blur (`backdrop-filter: blur(...)`) is reserved strictly for primary floating cards (`.glass-card`, `.liquid-glass`, `[data-obsidian-card="true"]`), navigation chrome (`.liquid-dock`, `nav[data-frosted-chrome="true"]`), and modals (`.modal-glass`, `.zero-modal-card`).
- **Child rows, inputs, and wells placed inside a glass card MUST disable `backdrop-filter`** (`backdrop-filter: none !important; -webkit-backdrop-filter: none !important;`) and use solid-translucent tints (`.liquid-inset`, `.liquid-row`) so they never double-refract or blow GPU fill-rate budgets while scrolling. (See `src/themes/engine-fluent.ts` lines 498–525.)

### Invariant 5: Zero-Blur & Compositor-Only Motion Discipline
- **Material Dusk** (`material`) and **Neo-Brutalism** (`brutalist`) use `backdrop-filter: none !important` across cards, docks, and modals for crisp readability and zero shader overhead.
- All continuous/entrance animations animate **only** `transform`, `opacity`, and `scale` (`translate3d(...)`, `scaleX(...)`) with `contain: layout style paint` or `contain: strict` on heavy surfaces—never animate `width`, `top`, `left`, `box-shadow` loops, or `filter: blur()` per frame.
- Every infinite or entrance animation must obey both `@media (prefers-reduced-motion: reduce)` and `html[data-gpu-safeguard="true"]`.

### Invariant 6: Clean Restart Protocol (`restartWithTheme`) Alongside Instant Switching
Provide both:
- **Instant Runtime Switching** (`setTheme`, `setMaterialMode`, `setBrutalistMode`, `setAccent`, etc.) for immediate previewing inside Theme Studio, AND
- **`restartWithTheme(nextTheme)`** which persists `localStorage.setItem('zero_isolated_theme_engine_v5', normalized)`, strips `style` on `<html>` and `<body>`, and calls `window.location.reload()` when a host app requires 100% residue-free cold hydration between radically different engines.

---

## 3. Project Dependencies, Typography Pipeline, Tailwind & Pre-Paint Bootstrap

### 3.1 Font & Styling Dependencies (`package.json`)
The visual design system relies on self-hosted variable fonts (so themes render identically offline inside Android WebViews/PWA with zero FOUT) plus Tailwind CSS v3:
```json
{
  "dependencies": {
    "@fontsource-variable/bricolage-grotesque": "^5.3.0",
    "@fontsource-variable/jetbrains-mono": "^5.3.0",
    "@fontsource-variable/space-grotesk": "^5.3.0",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "autoprefixer": "^10.6.2",
    "postcss": "^8.5.32",
    "tailwindcss": "^3.4.19",
    "typescript": "~7.0.2",
    "vite": "^8.3.6"
  }
}
```

### 3.2 Font Hierarchy & Role Assignment
| Role | Primary Family | Fallback Stack | CSS Usage & Numerals |
| :--- | :--- | :--- | :--- |
| **Display / Headings / Metrics** | `"Bricolage Grotesque Variable"` | `"Bricolage Grotesque"`, `"Space Grotesk Variable"`, `sans-serif` | `h1, h2, h3, h4, .font-display, .font-heading, .liquid-metric`; tracking `-0.02em` (`-0.025em` in Brutalist/Material/Aetherial); `.liquid-metric` uses `font-weight: 700` (`800` in Brutalist) + `tabular-nums` |
| **Body / UI Copy / Controls** | `"Space Grotesk Variable"` | `"Space Grotesk"`, `"Bricolage Grotesque Variable"`, `system-ui`, `-apple-system`, `sans-serif` | `body, .font-sans`; weight `400` in Fluent/Material, `500` in Brutalist/Aetherial/Aero/Dusk |
| **Telemetry / Timers / Badges / Code** | `"JetBrains Mono Variable"` | `"JetBrains Mono"`, `ui-monospace`, `SFMono-Regular`, `Menlo`, `Monaco`, `Consolas`, `monospace` | `.font-mono`; `font-variant-numeric: tabular-nums` |

### 3.3 Tailwind Configuration (`tailwind.config.js`)
Configure `darkMode: 'class'` so `html.dark` / `html.light` works seamlessly alongside `data-theme`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', '"Space Grotesk Variable"', 'sans-serif'],
        heading: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', '"Space Grotesk Variable"', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['"Space Grotesk Variable"', '"Space Grotesk"', '"Bricolage Grotesque Variable"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        zero: {
          bg: '#0A0A0A',
          card: '#121212',
          cardBorder: '#262626',
          textMuted: '#737373',
          accent: '#EDEDED',
          border: '#333333',
          amber: '#F59E0B',
          red: '#EF4444',
          emerald: '#10B981',
          cyan: '#06B6D4'
        }
      },
      boxShadow: {
        'brutal': '4px 4px 0px 0px rgba(255, 255, 255, 0.1)',
        'brutal-white': '4px 4px 0px 0px #EDEDED',
        'brutal-red': '4px 4px 0px 0px #EF4444',
        'glow-white': '0 0 25px -5px rgba(255, 255, 255, 0.25)',
      }
    },
  },
  plugins: [],
};
```

### 3.4 HTML Shell & Viewport Safe-Area Setup (`index.html`)
Key meta & font declarations in `index.html`:
```html
<!doctype html>
<html lang="en" class="dark" data-zero-style="classic">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#F3EDE8" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <!-- Google Fonts backup links (self-hosted @fontsource-variable handles offline) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=JetBrains+Mono:wght@500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body class="antialiased selection:bg-white selection:text-black overflow-x-hidden font-sans">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```
*Note on CSP:* If enforcing Content-Security-Policy, include `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:;` (because dynamic theme engine `<style>` tags inject inline stylesheet text into `<head>`).

### 3.5 Pre-React Entry Bootstrap (`src/main.tsx`)
Import variable fonts before `./index.css`, and resolve initial `data-zero-style` synchronously before `createRoot` mounts:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import App from './App.tsx';

try {
  const migrated = localStorage.getItem('zero_classic_default_migrated_v1') === '1';
  const savedStyle = localStorage.getItem('zero_interface_style_v1');
  const resolvedStyle = savedStyle === 'liquid_glass' ? 'fluent_glass' : savedStyle;
  document.documentElement.setAttribute(
    'data-zero-style',
    migrated && (resolvedStyle === 'bespoke' || resolvedStyle === 'fluent_glass')
      ? resolvedStyle
      : 'classic'
  );
} catch {
  document.documentElement.setAttribute('data-zero-style', 'classic');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

---

## 4. Global Stylesheet & Antigravity Spatial Motion System (`src/index.css`)

`src/index.css` establishes safe-area variables, baseline dark semantic fallback tokens, global focus accessibility rings, reduced-motion kill switches, compositor-only spatial animations, hardware dial drag containment, Aero structural utility classes, and 3D flip-clock keyframes.

### 4.1 Safe-Area Insets & Baseline `:root` Tokens
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
  --zero-safe-top: max(env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px));
  --zero-safe-bottom: max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px));
  --zero-safe-left: max(env(safe-area-inset-left, 0px), var(--safe-area-inset-left, 0px));
  --zero-safe-right: max(env(safe-area-inset-right, 0px), var(--safe-area-inset-right, 0px));

  /* Core UI variables defaulting to isolated bridge tokens */
  --bg-primary: #000000;
  --bg-secondary: #0b0b10;
  --bg-surface: #0b0b10;
  --surface-tonal: #101018;
  --bg-surface-hover: #13131c;
  --bg-elevated: #101018;
  --bg-modal: #08080c;
  --bg-nav: rgba(0, 0, 0, 0.96);
  --bg-input: #08080c;

  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --text-on-accent: #000000;

  --accent-primary: #00f0ff;
  --accent-soft: rgba(0, 240, 255, 0.12);
  --accent-border: rgba(0, 240, 255, 0.48);

  --status-success: #34d399;
  --status-warning: #fbbf24;
  --status-danger: #f87171;

  --border-subtle: #18181f;
  --border-strong: #272733;
  --border-specular: #18181f;

  --radius-card: 14px;
  --radius-pill: 9999px;
  --radius-btn: 10px;

  /* Spring Physics Curves */
  --spring-smooth: cubic-bezier(0.16, 1, 0.3, 1);
  --spring-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### 4.2 Body, Headings, Focus Rings & Accessibility Rules
```css
html { scroll-behavior: smooth; }

body {
  margin: 0;
  padding: 0;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-weight: 400;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  transition: background-color 220ms cubic-bezier(0.16, 1, 0.3, 1), color 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

h1, h2, h3, h4, .font-display, .font-heading, .liquid-metric {
  font-family: 'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, sans-serif;
  letter-spacing: -0.02em;
}

button:focus-visible,
[role="button"]:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--accent-primary, #f43f5e);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### 4.3 Antigravity Spatial Motion System (Compositor-Only)
| Class | Keyframe | Duration & Easing | Offset & Scale | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `.animate-fadeIn` | `fadeIn` | `0.22s cubic-bezier(0.16, 1, 0.3, 1) both` | `translate3d(0, 8px, 0) scale(0.99)` → rest | Inline panel/card reveal |
| `.zn-backdrop-enter` | `znBackdropFade` | `0.18s cubic-bezier(0.16, 1, 0.3, 1) both` | `opacity: 0 → 1` | Fullscreen modal dimmers |
| `.zn-view-enter` | `znViewEnter` | `0.24s cubic-bezier(0.16, 1, 0.3, 1) both` | `translate3d(0, 10px, 0) scale(0.992)` → rest | Top-level tab switches (`key={activeTab}`) |
| `.zn-stagger-item` | `znStaggerRise` | `0.32s cubic-bezier(0.16, 1, 0.3, 1) both` | `translate3d(0, 12px, 0) scale(0.985)` → rest; delay `min(calc(var(--zn-stagger-idx, 0) * 40ms), 240ms)` | Sequenced list/grid items (`--zn-stagger-idx: 0..6`) |
| `.zn-dial-enter` | `znDialSettle` | `0.36s cubic-bezier(0.16, 1, 0.3, 1) both` | `translate3d(0, 8px, 0) scale(0.95)` → rest | Focal circular dials / hero widgets |
| `.zn-modal-enter` | `znModalRise` | `0.24s cubic-bezier(0.16, 1, 0.3, 1) both` | `translate3d(0, 12px, 0) scale(0.97)` → rest | Floating modal dialogs & toast banners |
| `.zn-hold-sheen` | `znHoldSheenSweep` | `1.15s cubic-bezier(0.4, 0, 0.2, 1) infinite` | `translate3d(-120%, 0, 0) skewX(-18deg)` → `translate3d(260%, 0, 0)` | Hold-to-commit progress sweep |
| `.zn-hover-float` | Transition (`@media (hover: hover)`) | `transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)` | `:hover` → `translate3d(0, -2px, 0)`; `:active` → `scale(0.975)` | Interactive cards & buttons |

**GPU Safeguard Override (`html[data-gpu-safeguard="true"]`):** Disables `animation: none !important` across `.animate-fadeIn`, `.animate-ping`, `.animate-pulse`, `.animate-bounce`, `.zn-backdrop-enter`, `.zn-view-enter`, `.zn-stagger-item`, `.zn-dial-enter`, `.zn-modal-enter`, and `.zn-hold-sheen`.

### 4.4 Dial Containment, Scrollbar Hiding, Aero Helpers & 3D Flip Clock
```css
.zero-app-shell {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}

.zero-dial-surface {
  contain: layout style paint;
  touch-action: none;
}
.zero-dial-knob-layer { transform-origin: center center; }
.zero-dial-knob-thumb { transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-knob-layer { will-change: transform; }
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-knob-thumb { transform: translateX(-50%) scale(1.26); }
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-knob-layer,
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-arc { transition: none !important; }

.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

/* 3D Flip-Clock Top/Bottom Half Animations */
@keyframes zeroFlipTopDown {
  0% { transform: rotateX(0deg); }
  100% { transform: rotateX(-90deg); }
}
@keyframes zeroFlipBottomDown {
  0% { transform: rotateX(90deg); }
  100% { transform: rotateX(0deg); }
}
.zero-flip-top-anim {
  transform-origin: 50% 100%;
  backface-visibility: hidden;
  animation: zeroFlipTopDown 0.18s cubic-bezier(0.4, 0, 1, 1) forwards;
}
.zero-flip-bottom-anim {
  transform-origin: 50% 0%;
  backface-visibility: hidden;
  transform: rotateX(90deg);
  animation: zeroFlipBottomDown 0.2s cubic-bezier(0, 0, 0.2, 1) 0.17s forwards;
}
```
*(In `src/index.css` lines 267–336, legacy `.aero-canvas`, `.aero-cloud-glows`, `.aero-sheet`, `.aero-hero-card`, `.aero-aurora-glow`, `.aero-pill-active`, `.aero-pill-inactive`, `.aero-card` classes also live for standalone Aero UI surfaces.)*

---

## 5. The 6 Mandatory Visual Transformation Dimensions & Engine Matrix

| Dimension | **1. Fluent Glass (`fluent`)** | **2. Material Dusk (`material`)** | **3. Neo-Brutalism (`brutalist`)** | **4. Aetherial Focus (`aetherial`)** |
| :--- | :--- | :--- | :--- | :--- |
| **Badge & Theme Target** | `LIQUID` — VisionOS / iOS 27 Dark Acrylic | `MATERIAL 3` — Day Porcelain (`light`) / Night Twilight (`dark`) | `NEO-BRUTAL` — Day Cream Paper (`paper`) / Night Carbon Ink (`night`) | `COSMIC AURA` — Deep Celestial Obsidian |
| **Default Swatches** | Bg `#08090c`, Surface `#161b26`, Accent `#f43f5e`, Secondary `#e2e8f0` | Bg `#24283F`, Surface `#F3EDE8`, Accent `#E69F86`, Secondary `#353B5B` | Bg `#FFF6E5`, Surface `#FFFFFF`, Accent `#FFE500`, Secondary `#FF4D2E` | Bg `#11131b`, Surface `#1d1f28`, Accent `#38bdf8`, Secondary `#4edea3` |
| **1. Surface & Depth** | Translucent silicate `rgba(18,22,32,0.385)` + `155deg` sheen + `blur(19px) saturate(172%) brightness(1.05)` (scaled dynamically by `fluentGlassStrength`) | Pure opaque M3 tonal surface hierarchy (`surface-container-lowest..highest`); `backdrop-filter: none !important` | Flat opaque poster cards (`#FFFFFF` Paper / `#1C1D24` Night) on `22px` polka-dot canvas; `backdrop-filter: none !important` | Elevated dark obsidian `rgba(25,28,38,0.88)` cards; `backdrop-filter: none` on cards, `blur(8px)` on dock/modals |
| **2. Corner Radii** | Cards `22px`, insets `14px`, rows/pills `12px` (`.rounded-full` → `9999px`), dock `26px`, modals `24px` | Cards `20px`, insets/buttons `12px`, filter pills `8px` (`.rounded-full` → `9999px`), M3 dock pill `rounded-3xl` | Cards `12px`, insets/pills `8px` (even `.rounded-full` pills clamp to `8px`), buttons `10px`, dock/modals `14px` | Cards `20px`, insets/rows `14px`, pills `9999px`, dock `2rem` |
| **3. Typography & Inks** | `#f8fafc` / `#cbd5e1` / `#94a3b8`; optical `text-shadow` over glass; `.uppercase` neutralized to `none` in bridge | Day `#262B44` / `#4F5573`; Night `#F3EDE8` / `#CAC4C0`; rewrites Tailwind `.text-white` & `.text-zinc-*` to M3 roles | Day `#111111` / `#27272A` / `#52525B`; Night `#F7F4EA` / `#E4E1D6` / `#ACA99E`; weight `500–800`; rewrites Tailwind `.text-white` & dark `bg-zinc-*` in Paper mode | `#e2e1ed` / `#bdc8d1` / `#87929a`; crisp cosmic hierarchy |
| **4. Borders & Specular** | `1px` subtle `rgba(255,255,255,0.105)` + top Fresnel rim `rgba(255,255,255,0.27)` + multi-edge `inset` bevel + deep drop shadow | `1px solid var(--md-sys-color-outline-variant)`; zero specular glare; ultra-light elevation (`0 1px 2px`) | `2.5px solid var(--nb-border-color)` cards/dock/modals, `2px` insets/pills/switches, `3px` dial; hard offset shadows `4px 4px 0 0` (Night shadows turn `var(--nb-pop)`!) | `1px` slate border `rgba(62,72,79,0.45)` + cyan top edge `rgba(56,189,248,0.38)` |
| **5. Lighting & Orbs** | 3 pre-feathered radial mesh orbs (accent + cool silicate + bottom halo) + optional 24s–32s drift | Quiet solid M3 canvas (`#F3EDE8` Day / `#24283F` Night) — zero glowing blobs | 22px dot-matrix grid + 3 drifting rotated hard-bordered poster shapes (`rounded-[28px]`, `rounded-full`, `rounded-[18px]`) | Atmospheric top cyan (`rgba(56,189,248,0.16)`) & bottom mint (`rgba(78,222,163,0.10)`) radial backdrop |
| **6. Motion & Accents** | Apple VisionOS spring `cubic-bezier(0.32, 1.28, 0.56, 1)`; **8 AMOLED Accents** (`crimson` default) | M3 Emphasized Decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)`; **6 Seed Palettes** (`orange` default) | Mechanical keycap snap `0.14s`; hover `(-1.5px,-1.5px)` + `6px` shadow; active `(+2px,+2px)` + `1.5px` shadow; **9 Poster Palettes** (`volt` default) | `0.18s cubic-bezier(0.16, 1, 0.3, 1)`; **8 Accents** (`cyan` default) |

*Note on registry resolution (`src/themes/index.ts`):*
- `AVAILABLE_THEMES` exposes `[fluentEngine, materialEngine, brutalistEngine]` in Theme Studio.
- `THEME_ENGINES` maps `fluent -> fluentEngine`, `material -> materialEngine`, `brutalist -> brutalistEngine`, `aetherial -> fluentEngine` (when mounted via `mountIsolatedThemeEngine`, while `AetherialController` uses Stitch cosmic views + `engine-aetherial.ts` tokens), `aero -> materialEngine`, `dusk -> materialEngine`.
- `normalizeThemeId(raw)` defaults to **`'brutalist'`** when `raw` is empty/null, and **`'fluent'`** for unrecognized non-empty strings, while normalizing synonyms like `'neobrutal'`, `'neo-brutalist'`, `'liquid_glass'`, `'fluent_glass'`, `'acrylic'`, `'aero_ui'`, `'twilight'`, `'material-you'`, `'aetherial_focus'`.

---

## 6. TypeScript Contracts & The 7-Layer Semantic Token Architecture

### 6.1 Canonical Engine Types (`src/themes/types.ts`)
```typescript
export type CanonicalThemeId = 'fluent' | 'material' | 'brutalist' | 'aetherial' | 'aero' | 'dusk';
export type MaterialAppearanceMode = 'light' | 'dark';
export type BrutalistAppearanceMode = 'paper' | 'night';
export type BrutalistPaletteId =
  | 'volt'
  | 'cobalt'
  | 'crimson'
  | 'mint'
  | 'tangerine'
  | 'lavender'
  | 'bauhaus'
  | 'lime'
  | 'indigo';

export type AccentColorId =
  | 'crimson' // Rose Coral (Primary / Recommended)
  | 'emerald' // Neon Emerald
  | 'silver'  // Ice Platinum
  | 'azure'   // Liquid Sapphire (replaces Cyber Cyan)
  | 'amber'   // Sunset Amber
  | 'purple'  // Cosmic Violet
  | 'indigo'  // Electric Indigo
  | 'lime'    // Laser Volt
  | 'cyan';   // Backward compatibility alias for azure

export type InterfaceStyle = 'fluent' | 'material' | 'brutalist' | 'aetherial' | 'aero' | 'dusk' | (string & {});
export type ThemeId = InterfaceStyle;

export interface ThemeEngineDefinition {
  id: CanonicalThemeId;
  name: string;
  badge: string;
  description: string;
  swatchBg: string;
  swatchSurface: string;
  swatchAccent: string;
  swatchAccentSecondary?: string;
  css: string;
}
```

### 6.2 The 7-Layer CSS Custom Property Dictionary
Every engine guarantees availability of these 7 semantic token layers on `:root` / `html[data-theme="..."]` so components can bind directly via `var(--token)` without leaking theme conditionals:

1. **Layer 1 — Background & Canvas Hierarchy**
   - `--bg-primary`: Root viewport canvas background
   - `--bg-secondary`: Secondary grouped panel backing
   - `--bg-surface`: Primary card surface fill
   - `--surface-tonal`: Tonal container variant
   - `--bg-surface-hover`: Hovered card/row fill
   - `--bg-elevated`: Elevated popover / dropdown fill
   - `--bg-modal`: Modal dialog surface fill
   - `--bg-nav`: Bottom dock / navbar background
   - `--bg-input`: Text input & search well fill
   - `--app-backdrop-gradient`: Ambient radial canvas gradient (or flat hex)

2. **Layer 2 — Glassmorphism, Optics, Fresnel Rims & Specular Tokens**
   - `--glass-opacity`: Surface density multiplier (`0.05..1.0` in Fluent, `1` in flat engines)
   - `--glass-surface-bg`: Reactive translucent card fill
   - `--glass-specular-opacity`: Top specular optical highlight rim opacity (`0` in flat engines)
   - `--glass-fresnel-top`, `--glass-fresnel-edge`, `--glass-fresnel-bottom`: Directional bevel rim strokes
   - `--glass-sheen-top`, `--glass-sheen-mid`: Diagonal `155deg` glass sheen gradient stops
   - `--glass-inset-bg`, `--glass-row-bg`: Sunken non-blur inset well & row fills (Anti-double-refraction Rule 4)
   - `--glass-dock-bg`, `--glass-dock-blur`: Navigation dock background & backdrop blur rule
   - `--glass-dial-bg`: Circular dial face backdrop
   - `--glass-pill-bg`, `--glass-pill-hover-bg`: Unselected pill surface & hover fill
   - `--glass-modal-bg`, `--glass-modal-blur`: Modal sheet background & backdrop blur rule
   - `--glass-glow-mult`: Accent glow multiplier (`0` in Material/Brutalist)
   - `--glass-text-shadow`: Contrast legibility shadow under transparent glass (`< 0.30` strength increases shadow opacity)

3. **Layer 3 — Typography & Ink Roles**
   - `--text-primary` / `--zero-ink-primary`: Primary high-contrast ink
   - `--text-secondary` / `--zero-ink-secondary` / `--zero-ink-muted`: Subtitles & labels
   - `--text-muted`: Metadata, timestamps & micro-copy
   - `--text-on-accent`: Guaranteed readable ink atop solid accent buttons/pills

4. **Layer 4 — Accent Spectrum, RGB Channels & Luminescence**
   - `--accent-primary`, `--accent-secondary`, `--accent-tertiary`: Brand accent stops
   - `--accent-soft`: Translucent badge/pill wash (`16%–22%` opacity or M3 `primary-container`)
   - `--accent-border`: Border accent color
   - `--accent-glow`, `--liquid-accent-glow`, `--liquid-accent-soft-glow`: Luminescent outer shadow tokens (`none` in Material/Brutalist)
   - `--accent-hex`, `--accent-rgb`: Raw hex and `R, G, B` channel triplet (critical for `rgba(var(--accent-rgb), alpha)` and native bridges)
   - `--liquid-accent-vibrant`, `--liquid-accent-tint`, `--accent-shift-1..4`: Gradient & highlight accent stops
   - `--zero-accent`, `--zero-dial-stroke`: Backward-compatible accent & progress-arc stroke tokens

5. **Layer 5 — Specular, Hairline & Hard Borders**
   - `--border-subtle`: Perimeter card/divider border
   - `--border-strong`: Active or focused outline border
   - `--border-specular`: Top specular rim (`transparent` in Material, solid ink in Brutalist)

6. **Layer 6 — Status & Telemetry Indicators**
   - `--status-success`: Positive completion / streak state
   - `--status-warning`: Caution / snooze / tamper notice
   - `--status-danger`: Destructive action / error / abort state

7. **Layer 7 — Geometric Radii, Elevation & Spring Motion**
   - `--radius-card` (`22px` Fluent / `20px` Material & Aetherial / `12px` Brutalist)
   - `--radius-pill` (`9999px` Fluent, Material, Aetherial / `8px` Brutalist)
   - `--radius-btn` (`14px` Fluent, Aetherial / `12px` Material / `10px` Brutalist)
   - `--surface-blur`, `--surface-shadow`, `--surface-gradient`
   - `--spring-smooth`, `--spring-bounce`

---

## 7. Shared Base Engine Bridge (`src/themes/base-bridge.ts`)

`src/themes/base-bridge.ts` exports two reusable CSS string constants:
1. **`AMBIENT_DRIFT_CSS`** (used by `BASE_ENGINE_BRIDGE_CSS` and imported by `engine-brutalist.ts`):
   - Defines `@keyframes ambientMeshGlideA` (`24s`, translates `0 -> (14vw,10vh) scale(1.08) rotate(3deg) -> (22vw,28vh) scale(1.02) rotate(-2deg) -> (6vw,38vh) scale(1.11) rotate(3.5deg) -> 0`), `ambientMeshGlideB` (`28s`, inverse trajectory), and `ambientMeshGlideC` (`32s`, `scale(0.94..1.14)` + `opacity(0.6..0.9)`).
   - `.ambient-mesh-node-1/2/3` stay static (`animation: none; backface-visibility: hidden; transform: translateZ(0);`) unless `html[data-ambient-drift="true"]:not([data-gpu-safeguard="true"])` is set!
   - `@media (prefers-reduced-motion: reduce)` forces `animation: none !important`.

2. **`BASE_ENGINE_BRIDGE_CSS`** (imported by `engine-fluent.ts` and `engine-aetherial.ts`):
   - Sets `html, body, #root { background-color: #090A0E !important; color: #f0f4f8 !important; font-family: 'Space Grotesk Variable', ...; }`
   - Defines all **8 AMOLED `[data-accent="..."]` overrides** (plus `cyan` alias for `azure`) on `[data-accent="..."], html[data-accent="..."]`:

| Accent ID | Display Name | Primary `--accent-primary` | Secondary / Tint | `--text-on-accent` | `--accent-rgb` | `--accent-shift-1 / 2 / 3 / 4` | Glow / Soft Glow |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`crimson`** *(default)* | Rose Coral | `#f43f5e` | `#fb7185` | `#ffffff` | `244, 63, 94` | `#e11d48 / #f43f5e / #be123c / #fb7185` | `0.40` / `0.18` |
| **`emerald`** | Neon Emerald | `#10b981` | `#34d399` | `#022c22` | `16, 185, 129` | `#059669 / #10b981 / #047857 / #34d399` | `0.40` / `0.18` |
| **`silver`** | Ice Platinum | `#e2e8f0` | `#94a3b8` (`tint: #cbd5e1`, `vibrant: #f8fafc`) | `#090a0f` | `226, 232, 240` | `#cbd5e1 / #e2e8f0 / #94a3b8 / #f8fafc` | `0.30` / `0.14` |
| **`azure`** (`cyan`) | Liquid Sapphire | `#0ea5e9` | `#38bdf8` | `#ffffff` | `14, 165, 233` | `#0284c7 / #38bdf8 / #0369a1 / #7dd3fc` | `0.40` / `0.18` |
| **`amber`** | Sunset Amber | `#f59e0b` | `#fbbf24` | `#000000` | `245, 158, 11` | `#d97706 / #f59e0b / #b45309 / #fbbf24` | `0.40` / `0.18` |
| **`purple`** | Cosmic Violet | `#a855f7` | `#c084fc` | `#ffffff` | `168, 85, 247` | `#6366f1 / #c026d3 / #4338ca / #8b5cf6` | `0.40` / `0.18` |
| **`indigo`** | Electric Indigo | `#6366f1` | `#818cf8` | `#ffffff` | `99, 102, 241` | `#4f46e5 / #6366f1 / #4338ca / #a5b4fc` | `0.38` / `0.18` |
| **`lime`** | Laser Volt | `#84cc16` | `#a3e635` | `#0f1c04` | `132, 204, 22` | `#65a30d / #84cc16 / #4d7c0f / #bef264` | `0.38` / `0.18` |

*(Note: `--accent-soft` is `rgba(rgb, 0.18)` and `--accent-border` is `rgba(rgb, 0.55)` for most accents; `azure` uses border `0.50`, `silver` uses soft `0.16` and border `0.45`. In `InterfaceStyleContext.tsx`, runtime inline style injection on `<html>` sets `--liquid-accent-glow` / `--liquid-accent-soft-glow` to `0.35 / 0.15` for `silver`, `0.35 / 0.16` for `indigo`/`purple`/`amber`/`lime`, and `0.40 / 0.18` for `crimson`/`emerald`/`azure`, which takes precedence over `BASE_ENGINE_BRIDGE_CSS` fallback values.)*

- **Base Bridge Component Classes**:
  - `.uppercase`: Overridden in `BASE_ENGINE_BRIDGE_CSS` to `text-transform: none !important; letter-spacing: 0 !important;` for calm natural casing in Fluent Glass.
  - `.glass-card, .obsidian-card, .liquid-glass, .liquid-card, .theme-card, .settings-card, [data-frosted-card="true"], [data-obsidian-card="true"]`:
    `background-color: var(--glass-surface-bg)`, `background-image: linear-gradient(155deg, var(--glass-sheen-top) 0%, var(--glass-sheen-mid) 38%, rgba(8,10,16,0.14) 100%)`, `border-radius: 22px`, `border-top: 1px solid var(--glass-fresnel-top)`, multi-edge `inset` Fresnel shadows + `0 14px 36px -10px rgba(0,0,0,0.60)`, `backdrop-filter: var(--surface-blur)`.
  - `.liquid-inset` / `.obsidian-inset`: `rgba(24,30,44,0.38)`, `160deg` highlight sheen, `border-radius: 14px`, top white `0.14` + bottom dark `0.32` inset bevel.
  - `.liquid-row` / `.obsidian-inset-neutral`: `rgba(15,19,28,0.30)`, `border-radius: 12px`, `inset 0 1px 0 rgba(255,255,255,0.08)`.
  - `.liquid-squircle`: `2.25rem × 2.25rem` (`36px`), `border-radius: 12px`, `155deg` glass rim, colored with `var(--liquid-accent-tint, var(--accent-primary))`.
  - `.liquid-track` & `.liquid-mercury-fill` / `.liquid-shimmer-bar`: Sunken `rgba(8,11,18,0.56)` progress well paired with `90deg` `--accent-primary → --liquid-accent-tint` capsule bar + top `0.48` specular highlight.
  - `.zero-dial-surface`: `border-radius: 9999px`, `backdrop-filter: none !important` (for 0ms thermal drag!), radial lighting at `28% 22%`, `contain: layout style paint`, `touch-action: none !important`.
  - `.liquid-dock, .zero-bottom-nav, nav[data-bottom-nav="true"], nav[data-frosted-chrome="true"]`: `border-radius: 26px`, `backdrop-filter: var(--glass-dock-blur)`.
  - `.modal-glass, [data-modal-glass="true"], .zero-modal-card`: `border-radius: 24px`, `backdrop-filter: var(--glass-modal-blur)`.
  - **Eco Glass & GPU Safeguard Parity (`html[data-glass-engine="eco"]` & `html[data-gpu-safeguard="true"]`)**: Strips `backdrop-filter: none !important` from every frosted surface, replaces fill with solid `rgba(14, 18, 26, 0.95)` + subtle `160deg` highlight, and sets `animation-play-state: paused !important` on `.ambient-mesh-node-1/2/3`.

---

## 8. Engine 1: Fluent Glass (`src/themes/engine-fluent.ts` & Dynamic Optical Calibration)

**Metadata (`fluentEngine`):**
- `id: 'fluent'` | `name: 'Fluent Glass'` | `badge: 'LIQUID'`
- `swatchBg: '#08090c'` | `swatchSurface: '#161b26'` | `swatchAccent: '#f43f5e'` | `swatchAccentSecondary: '#e2e8f0'`
- Description: *"Apple VisionOS-inspired translucent silicate glass with Fresnel grazing rims, optical refraction vibrancy, neutral dark slate surfaces and tactile liquid controls."*

### 8.1 Static Default CSS Variable Calibration (at 50% Strength)
Inside `:root, html[data-theme="fluent"] { color-scheme: dark !important; }`:
```css
/* Deep Silicate Night Canvas */
--bg-primary: #08090c;
--bg-secondary: #0f1219;
--bg-surface: rgba(18, 22, 32, 0.385);
--surface-tonal: rgba(26, 32, 46, 0.44);
--bg-surface-hover: rgba(30, 38, 54, 0.41);
--bg-elevated: rgba(24, 30, 44, 0.44);
--bg-modal: rgba(11, 14, 22, 0.84);
--bg-nav: rgba(10, 14, 22, 0.72);
--bg-input: rgba(16, 20, 30, 0.72);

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

/* Typography & Accent Defaults */
--text-primary: #f8fafc;
--text-secondary: #cbd5e1;
--text-muted: #94a3b8;
--text-on-accent: #ffffff;
--accent-primary: #f43f5e;
--accent-secondary: #fb7185;
--accent-soft: rgba(244, 63, 94, 0.18);
--accent-border: rgba(244, 63, 94, 0.55);
--accent-glow: rgba(244, 63, 94, 0.40);
--accent-hex: #f43f5e;
--accent-rgb: 244, 63, 94;

/* Borders & Status */
--border-subtle: rgba(255, 255, 255, 0.105);
--border-strong: rgba(255, 255, 255, 0.22);
--border-specular: rgba(255, 255, 255, 0.24);
--status-success: #10b981;
--status-warning: #cbd5e1;
--status-danger: #f87171;

/* Backdrop & Radii */
--app-backdrop-gradient: radial-gradient(circle at 18% 12%, rgba(244, 63, 94, 0.14) 0%, transparent 48%), radial-gradient(circle at 82% 82%, rgba(148, 163, 184, 0.08) 0%, transparent 50%);
--surface-blur: blur(19px) saturate(172%) brightness(1.05);
--surface-shadow: 0 14px 36px -10px rgba(0, 0, 0, 0.60);
--surface-gradient: linear-gradient(155deg, rgba(255, 255, 255, 0.10) 0%, rgba(196, 220, 255, 0.03) 38%, rgba(8, 10, 16, 0.14) 100%);
--radius-card: 22px;
--radius-pill: 9999px;
--radius-btn: 14px;
```

### 8.2 Real-Time Optical Calibration Equations (`applyGlassTokens(root, strength)`)
When the user drags the **Glass Strength & Transparency** slider (`fluentGlassStrength`, clamped to `[0.05, 1.00]`), `src/context/interfaceStyleStore.ts` computes 25 interdependent CSS custom properties synchronously so glass transparency, blur sigma, vibrancy saturation, Fresnel edge rims, and text legibility shadow scale harmoniously:

```typescript
export function applyGlassTokens(root: HTMLElement, strength: number): void {
  const clamped = Math.max(0.05, Math.min(1, Math.round(strength * 100) / 100));
  const bgAlpha = (0.05 + clamped * 0.67).toFixed(3);          // 0.084 (ultra-clear) .. 0.720 (deep frost)
  const blurPx = Math.round(6 + clamped * 26);                  // 7px .. 32px
  const satPct = Math.round(145 + clamped * 55);                // 148% .. 200% vibrancy
  const brightPct = (1.02 + clamped * 0.06).toFixed(3);         // 1.023 .. 1.080 luminance lift
  const specularAlpha = (0.10 + clamped * 0.28).toFixed(3);     // 0.114 .. 0.380
  const specularRim = (0.20 + clamped * 0.65).toFixed(3);       // 0.233 .. 0.850
  const fresnelTop = (0.16 + clamped * 0.22).toFixed(3);        // 0.171 .. 0.380
  const fresnelEdge = (0.07 + clamped * 0.11).toFixed(3);       // 0.076 .. 0.180
  const fresnelBottom = (0.03 + clamped * 0.06).toFixed(3);     // 0.033 .. 0.090
  const sheenTop = (0.06 + clamped * 0.08).toFixed(3);          // 0.064 .. 0.140
  const sheenMid = (0.02 + clamped * 0.025).toFixed(3);         // 0.021 .. 0.045
  const insetAlpha = (0.12 + clamped * 0.52).toFixed(3);        // 0.146 .. 0.640
  const rowAlpha = (0.08 + clamped * 0.44).toFixed(3);          // 0.102 .. 0.520
  const dockAlpha = (0.34 + clamped * 0.50).toFixed(3);         // 0.365 .. 0.840
  const dockBlurPx = Math.round(14 + clamped * 14);             // 15px .. 28px
  const dialAlpha = (0.20 + clamped * 0.48).toFixed(3);         // 0.224 .. 0.680
  const pillAlpha = (0.05 + clamped * 0.05).toFixed(3);         // 0.053 .. 0.100
  const pillHoverAlpha = (0.10 + clamped * 0.06).toFixed(3);    // 0.103 .. 0.160
  const glowMult = (0.24 + clamped * 0.68).toFixed(3);          // 0.274 .. 0.920
  const modalBgAlpha = (0.74 + clamped * 0.20).toFixed(3);      // 0.750 .. 0.940
  const modalBlurPx = Math.round(18 + clamped * 12);            // 19px .. 30px
  const textShadowRule =
    clamped < 0.30
      ? `0 1px 4px rgba(0, 0, 0, ${(0.85 * (1 - clamped / 0.30)).toFixed(2)})`
      : '0 1px 10px rgba(0, 0, 0, 0.22)';
  // Writes --glass-opacity, --glass-surface-bg, --bg-surface, --surface-tonal,
  // --bg-surface-hover, --bg-elevated, --surface-blur, --glass-blur, --border-specular,
  // --border-subtle, --glass-fresnel-*, --glass-sheen-*, --glass-specular-opacity,
  // --glass-inset-bg, --glass-row-bg, --glass-dock-bg, --glass-dock-blur, --glass-dial-bg,
  // --glass-pill-bg, --glass-pill-hover-bg, --glass-glow-mult, --glass-modal-bg,
  // --glass-modal-blur, and --glass-text-shadow onto root.style
}
```
- **Ambient Glow Calibration (`fluentOrbIntensity`, range `0.00..1.00`, default `0.35`):**
  - `--ambient-glow-opacity = clamped` (`0` = Stealth AMOLED, `<0.3` = Subtle, `<0.6` = Balanced, `>=0.6` = Radiant)
  - `--ambient-glow-scale = 0.75 + clamped * 0.45`

### 8.3 iOS 27 Calibrated Liquid Optics & Interactive Lenses (`engine-fluent.ts`)
`fluentEngine.css` appends `BASE_ENGINE_BRIDGE_CSS` and then layers iOS 27 optical physics scoped strictly to `html[data-theme="fluent"]`:

1. **Card Hover & Active Press Physics (when not in Eco or GPU Safeguard):**
   - Base shadow adds cool silicate right rim (`inset -1px 0 0 rgba(196, 220, 255, 0.06)`), bottom depth (`inset 0 -1px 0 rgba(0,0,0,0.28)`), and transitions over `0.28s cubic-bezier(0.22, 1, 0.36, 1)`.
   - `@media (hover: hover)` on clickable cards: `transform: translate3d(0, -2px, 0) scale(1.006)`, top rim brightens to `rgba(255,255,255,0.44)`, outer glow expands with `0 0 26px -6px var(--liquid-accent-soft-glow)`.
   - `:active`: `transform: translate3d(0, 0, 0) scale(0.985)` with bright top bevel `rgba(255,255,255,0.52)`.

2. **Liquid Dock & Modal Elevation Boost:**
   - `.liquid-dock`: `backdrop-filter: blur(24px) saturate(195%) brightness(1.06) !important`.
   - `.liquid-dock-item-active`: `inset 0 1px 0 rgba(255,255,255,0.55)`, accent glow `0 6px 20px -2px var(--liquid-accent-soft-glow)`, hairline `0 0 0 0.5px rgba(255,255,255,0.18)`. Pressing `.liquid-dock:active .liquid-dock-item-active` pops it to `scale(1.045) translateY(-1px)` (emulating iOS 26/27 lifted glass tab lens).
   - `.modal-glass / [data-modal-glass="true"] / .zero-modal-card`: `backdrop-filter: blur(28px) saturate(195%) brightness(1.04) !important` and `0 28px 72px -12px rgba(0, 0, 0, 0.82)`.

3. **Tactile Liquid Glass Range Sliders (`input[type="range"]`):**
   - Uses `--range-progress` CSS variable (set by React component, e.g. `'50%'`) to fill the 8px rounded track with `linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) var(--range-progress, 50%), rgba(255,255,255,0.08) var(--range-progress, 50%), rgba(255,255,255,0.08) 100%)`.
   - Resting thumb (`24px × 18px` pill): glossy white gradient (`#ffffff` → `#e2e8f0`) with accent halo.
   - Hover thumb: `scale(1.12)`.
   - **Active drag thumb (`:active` — Transient Refractive Lens!):** Morphs to `scale(1.34, 1.24)` with translucent radial lens highlight (`rgba(255,255,255,0.72)` → `rgba(255,255,255,0.26)` → `rgba(var(--accent-rgb), 0.24)`), mirroring iOS 26/27 `GlassSlider`'s transient glass thumb.

4. **Tactile Liquid Glass Switches (`button[role="switch"], .toggle-track`):**
   - Track has `overflow: visible !important`, subtle inset groove shadow, and glowing accent perimeter when `[aria-checked="true"]`.
   - Thumb (`> span, > .toggle-thumb`): solid white pill at rest; on `:active` stretches `scale: 1.26 1.12` into a translucent refractive lens (`radial-gradient(circle at 35% 30%, rgba(255,255,255,0.78), rgba(255,255,255,0.20))`).

5. **Anti-Double-Refraction Rule (Nested Controls):**
   - Explicitly forces `backdrop-filter: none !important` on `.liquid-inset`, `.obsidian-inset`, `.liquid-row`, `.obsidian-inset-neutral` whenever nested inside `.glass-card`, `.obsidian-card`, `.liquid-glass`, `.liquid-card`, `.settings-card`, `[data-frosted-card="true"]`, `[data-obsidian-card="true"]`, `.modal-glass`, `[data-modal-glass="true"]`.
   - Adds `:focus-within` highlight border (`--accent-border`) + 3px soft focus ring (`var(--accent-soft)`).

6. **Accessibility & Eco Parity:**
   - `@media (prefers-reduced-transparency: reduce)` strips `backdrop-filter: none !important` on all cards, docks, modals, and active lenses, falling back to `rgba(16, 20, 30, 0.94)` with crisp `rgba(255, 255, 255, 0.22)` border.
   - `@media (prefers-reduced-motion: reduce)` forces `transition: none !important; transform: none !important; scale: 1 !important;` across all glass widgets and lenses.
   - `focus-visible` ring uses double-ring halo: `0 0 0 2px rgba(8,9,12,0.85), 0 0 0 4px var(--accent-border), 0 0 16px -2px var(--accent-glow)`.

---

## 9. Engine 2: Material Dusk (Material Design 3) & Legacy `aero`/`dusk`

**Metadata (`materialEngine`):**
- `id: 'material'` | `name: 'Material Dusk'` | `badge: 'MATERIAL 3'`
- `swatchBg: '#24283F'` | `swatchSurface: '#F3EDE8'` | `swatchAccent: '#E69F86'` | `swatchAccentSecondary: '#353B5B'`
- Unifies **Aero Porcelain (Day / `light`)** and **Twilight Dusk (Night / `dark`)** into a pure Material Design 3 tonal surface system with **zero backdrop blur** and **zero specular glare**.

### 9.1 Complete M3 Semantic Role Matrix (Day Porcelain vs. Night Twilight)
| M3 CSS Token | **Day Mode — Aero Porcelain** (`[data-material-mode="light"]` / `aero`) | **Night Mode — Twilight Dusk** (`[data-material-mode="dark"]` / `dusk`) |
| :--- | :--- | :--- |
| `color-scheme` | `light !important` | `dark !important` |
| `--md-sys-color-surface` | `#F3EDE8` (Warm Porcelain) | `#24283F` (Deep Twilight) |
| `--md-sys-color-surface-dim` | `#E7DFD7` | `#1C1F33` |
| `--md-sys-color-surface-bright` | `#FAF7F4` | `#343A59` |
| `--md-sys-color-surface-container-lowest` | `#FFFFFF` | `#191C2E` |
| `--md-sys-color-surface-container-low` | `#F8F4F0` *(default cards/modals)* | `#282D47` *(cards use `surface-container` or `-low`)* |
| `--md-sys-color-surface-container` | `#EFE8E1` *(default dock/insets/rows)* | `#2C314C` |
| `--md-sys-color-surface-container-high` | `#E7DFD6` | `#343A59` |
| `--md-sys-color-surface-container-highest` | `#DFD5CB` | `#3E4568` |
| `--md-sys-color-on-surface` | `#262B44` | `#F3EDE8` |
| `--md-sys-color-on-surface-variant` | `#4F5573` | `#CAC4C0` |
| `--md-sys-color-primary` | `#353B5B` | `#E69F86` |
| `--md-sys-color-on-primary` | `#F3EDE8` | `#24283F` |
| `--md-sys-color-primary-container` | `#F4D5C8` | `#4E3B42` |
| `--md-sys-color-on-primary-container` | `#2F1D17` | `#FCE2D8` |
| `--md-sys-color-secondary` | `#585D7A` | `#B8C0E0` |
| `--md-sys-color-on-secondary` | `#FFFFFF` | `#24283F` |
| `--md-sys-color-secondary-container` | `#E3E0EC` | `#383E5E` |
| `--md-sys-color-on-secondary-container` | `#262B44` | `#ECE7E3` |
| `--md-sys-color-tertiary` | `#A8543B` | `#EEB9A4` |
| `--md-sys-color-on-tertiary` | `#FFFFFF` | `#2C160E` |
| `--md-sys-color-tertiary-container` | `#E69F86` | `#563C38` |
| `--md-sys-color-on-tertiary-container` | `#2A1610` | `#FDE5DC` |
| `--md-sys-color-outline` | `rgba(53, 59, 91, 0.24)` | `rgba(243, 237, 232, 0.22)` |
| `--md-sys-color-outline-variant` | `rgba(53, 59, 91, 0.12)` | `rgba(243, 237, 232, 0.11)` |
| `--md-sys-color-error` | `#BA3B2E` | `#F28B82` |
| `--md-sys-color-on-error` | `#FFFFFF` | `#3B0B08` |
| `--md-sys-color-error-container` | `#FADCD8` | `#5C2421` |
| `--md-sys-color-on-error-container` | `#5F1810` | `#FADCD8` |
| `--status-success / warning / danger` | `#2F5D4E / #A8543B / #BA3B2E` | `#86D4B3 / #E69F86 / #F28B82` |
| `--surface-shadow` | `0 1px 2px rgba(38, 43, 68, 0.05)` | `0 2px 6px rgba(14, 17, 29, 0.35)` |
| `--radius-card / --radius-btn / pill` | `20px / 12px / 9999px` (chips `8px`) | `20px / 12px / 9999px` (chips `8px`) |

### 9.2 The 6 Material Seed Palettes (`[data-aero-palette="..."]`)
The default seed is **`orange`** (Sunset Peach `#E69F86` / `#353B5B`, defined directly in the base M3 light/dark tables above). Selecting any of the other 5 seeds overrides `--md-sys-color-primary`, `--md-sys-color-on-primary`, `--md-sys-color-primary-container`, `--md-sys-color-on-primary-container`, and `--accent-hex`:

| Seed ID (`data-aero-palette`) | Label | Day (`light`) Primary / OnPrimary / Container / OnContainer | Night (`dark`) Primary / OnPrimary / Container / OnContainer |
| :--- | :--- | :--- | :--- |
| **`orange`** *(default)* | Sunset Peach | `#353B5B` / `#F3EDE8` / `#F4D5C8` / `#2F1D17` | `#E69F86` / `#24283F` / `#4E3B42` / `#FCE2D8` |
| **`espresso`** | Twilight Navy | `#353B5B` / `#F3EDE8` / `#DCE0F2` / `#1E233A` | `#B8C0E0` / `#202438` / `#373D5E` / `#E9ECF8` |
| **`teal`** | Ocean Teal | `#2B7A78` / `#FFFFFF` / `#CBE8E5` / `#0D2E2C` | `#80CBC4` / `#0D2E2C` / `#1F4E4B` / `#D7F2EF` |
| **`sage`** | Sage Moss | `#4D6B55` / `#FFFFFF` / `#CFE6D4` / `#142B1B` (`--accent-hex: #5B7A63`) | `#A3C9AD` / `#142B1B` / `#2D4A35` / `#DCF0E0` |
| **`plum`** | Dusk Plum | `#7B527A` / `#FFFFFF` / `#F2D8F0` / `#311631` | `#D8B2D6` / `#311631` / `#513250` / `#FAE8F9` |
| **`ochre`** | Warm Ochre | `#9A6B2F` / `#FFFFFF` / `#F5E0C3` / `#362107` | `#E5BD84` / `#362107` / `#563B16` / `#FBEBD4` |

### 9.3 Material Dusk Structural Overrides & Tailwind Neutral Remapping
1. **Zero Blur & Flat Tonal Elevation:** `.glass-card`, `.obsidian-card`, `.liquid-glass`, `.liquid-dock`, `.modal-glass`, `.zero-dial-surface` all strip `background-image: none !important; backdrop-filter: none !important;`. Cards read `--md-sys-color-surface-container-low`; insets/rows/dock read `--md-sys-color-surface-container`; inputs read `--md-sys-color-surface-container-highest`.
2. **M3 Chips & Active Pill Rules:** `.liquid-pill-active / .theme-pill-active` use `background-color: var(--md-sys-color-primary-container)`, `color: var(--md-sys-color-on-primary-container)` (including `*` descendants), `border-radius: 8px !important` (or `9999px !important` when `.rounded-full` is present).
3. **Tailwind Dark-Utility Adaptation:** So components written with standard dark Tailwind utilities stay crisp on Warm Porcelain (`#F3EDE8`), `engine-material.ts` automatically remaps:
   - `.text-white, .text-neutral-50, .text-zinc-50, .text-neutral-100, .text-zinc-100` → `color: var(--md-sys-color-on-surface) !important;`
   - `.text-zinc-200, .text-neutral-200, .text-zinc-300, .text-neutral-300, .text-cyan-200, .text-cyan-300` → `color: var(--md-sys-color-on-surface-variant) !important;`
   - `.text-zinc-400, .text-neutral-400, .text-zinc-500, .text-neutral-500` → `color: var(--text-muted) !important;`
   - **Escape Hatch:** Add `data-force-white="true"` to any element that must stay high-contrast on a dark/primary button (`color: var(--md-sys-color-on-primary) !important;`).
4. **M3 Emphasized Decelerate Motion & Ticket Badge:** `.liquid-spring` uses `transform 0.22s cubic-bezier(0.05, 0.7, 0.1, 1)` with hover `perspective(900px) translate3d(0, -1.5px, 0)` and active `scale(0.974)`. Dock ticket count badges (`.zn-dock-ticket-badge`) map to `--md-sys-color-tertiary-container` / `--md-sys-color-on-tertiary-container` with a `2px solid var(--md-sys-color-surface-container)` cutout ring.
5. **Legacy Standalone Files (`src/themes/engine-aero.ts` & `src/themes/engine-dusk.ts`):** Still preserved in `src/themes/` with identical palettes (`#F3EDE8`/`#F8F4F0` for `aero`, `#24283F`/`#2C314C` for `dusk`), `radius-card: 24px`, `blur(20px) saturate(130%)`, and `.aero-sheet` (`border-radius: 28px 28px 0 0`) / `.aero-capsule` compatibility rules, while `src/themes/index.ts` aliases `aeroEngine` and `duskEngine` directly to `materialEngine`. *(Note: at runtime, direct calls to `setAeroPalette()` also write instant inline `--aero-palette-color` before the React effect runs `mountIsolatedThemeEngine`, whereas `engine-material.ts` rules take final precedence via `[data-material-mode][data-aero-palette]`.)*

---

## 10. Engine 3: Neo-Brutalism (`src/themes/engine-brutalist.ts`)

**Metadata (`brutalistEngine`):**
- `id: 'brutalist'` | `name: 'Neo-Brutalism'` | `badge: 'NEO-BRUTAL'`
- `swatchBg: '#FFF6E5'` | `swatchSurface: '#FFFFFF'` | `swatchAccent: '#FFE500'` | `swatchAccentSecondary: '#FF4D2E'`
- Description: *"Tactile Neo-Brutalist poster grid with thick ink borders, hard offset block shadows, zero blur and punchy print palettes."*
- Note: `brutalistEngine` does **NOT** import `BASE_ENGINE_BRIDGE_CSS` (which would inject glass panels); instead it imports only `AMBIENT_DRIFT_CSS` to animate the background poster shapes when drift is enabled.

### 10.1 Day Paper Print (`paper`) vs. Night Carbon Ink (`night`) Base Tokens
| Variable | **Day · Cream Paper (`[data-brutalist-mode="paper"]`)** | **Night · Carbon Ink (`[data-brutalist-mode="night"]`)** |
| :--- | :--- | :--- |
| `color-scheme` | `light !important` | `dark !important` |
| `--nb-canvas` (`--bg-primary`) | `#FFF6E5` | `#121318` |
| `--nb-surface` (`--bg-surface`) | `#FFFFFF` | `#1C1D24` |
| `--nb-surface-alt` (`--bg-secondary`) | `#F6ECDA` | `#252730` |
| `--nb-surface-high` | `#EFE1C8` | `#303340` |
| `--nb-ink` (`--text-primary`) | `#111111` | `#F7F4EA` |
| `--nb-ink-secondary` (`--text-secondary`) | `#27272A` | `#E4E1D6` |
| `--nb-ink-muted` (`--text-muted`) | `#52525B` | `#ACA99E` |
| `--nb-border-color` | `#111111` | `#F7F4EA` |
| `--nb-shadow-color` | `#111111` | `var(--nb-pop)` *(neon pop offset shadows!)* |
| `--nb-grid-dot` | `rgba(17, 17, 17, 0.14)` | `rgba(247, 244, 234, 0.12)` |
| `--bg-surface-hover` | `var(--nb-pop-soft)` | `#2C2E3A` |
| `--status-success / warning / danger` | `#16A34A / #EA580C / #DC2626` | `#4ADE80 / #FBBF24 / #FB7185` |
| `--radius-card / --radius-btn / --radius-pill` | `12px / 10px / 8px` | `12px / 10px / 8px` |
| `--surface-blur` / `--surface-shadow` | `none` / `4px 4px 0 0 var(--nb-shadow-color)` | `none` / `4px 4px 0 0 var(--nb-shadow-color)` |

### 10.2 All 9 Signature Neo-Brutalist Poster Palettes (`[data-brutalist-palette="..."]`)
Each palette defines primary pop block (`--nb-pop`), contrast ink (`--nb-pop-ink`), secondary pop (`--nb-pop-secondary`), secondary ink (`--nb-pop-secondary-ink`), Day soft wash (`--nb-pop-soft`), Day text accent (`--nb-text-accent`), and Night mode overrides for `--nb-pop-soft` and `--nb-text-accent`:

| Palette ID | Name | `--nb-pop` (`rgb`) / Ink | `--nb-pop-secondary` / Ink | Paper `--nb-pop-soft` / `--nb-text-accent` | Night `--nb-pop-soft` / `--nb-text-accent` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`volt`** *(default)* | Acid Volt | `#FFE500` (`255, 229, 0`) / `#111111` | `#FF4D2E` / `#111111` | `#FFF199` / `#C92A12` | `#3B3716` / `var(--nb-pop-secondary)` |
| **`cobalt`** | Swiss Cobalt | `#38BDF8` (`56, 189, 248`) / `#111111` | `#FF7A00` / `#111111` | `#CBEFFD` / `#0369A1` | `#163042` / `var(--nb-pop-secondary)` |
| **`crimson`** | Crimson Pop | `#FF3366` (`255, 51, 102`) / `#FFFFFF` | `#FFE500` / `#111111` | `#FFE0EA` / `#BE123C` | `#421222` / `var(--nb-pop-secondary)` |
| **`mint`** | Neo Mint | `#34D399` (`52, 211, 153`) / `#111111` | `#A855F7` / `#FFFFFF` | `#D1FAE5` / `#047857` | `#13382C` / `var(--nb-pop)` |
| **`tangerine`** | Tangy Orange | `#FB923C` (`251, 146, 60`) / `#111111` | `#3B82F6` / `#FFFFFF` | `#FFEDD5` / `#C2410C` | `#3D2210` / `var(--nb-pop)` |
| **`lavender`** | Pop Lavender | `#C084FC` (`192, 132, 252`) / `#111111` | `#FACC15` / `#111111` | `#F3E8FF` / `#7E22CE` | `#2E1A47` / `var(--nb-pop-secondary)` |
| **`bauhaus`** | Bauhaus Red | `#EF4444` (`239, 68, 68`) / `#FFFFFF` | `#38BDF8` / `#111111` | `#FEE2E2` / `#B91C1C` | `#451515` / `var(--nb-pop)` |
| **`lime`** | Toxic Lime | `#A3E635` (`163, 230, 53`) / `#111111` | `#EC4899` / `#FFFFFF` | `#ECFCCB` / `#4D7C0F` | `#263B10` / `var(--nb-pop)` |
| **`indigo`** | Electric Indigo | `#6366F1` (`99, 102, 241`) / `#FFFFFF` | `#FDE047` / `#111111` | `#E0E7FF` / `#4338CA` | `#1E1F4B` / `var(--nb-pop-secondary)` |

### 10.3 Brutalist Mechanical Geometry, Keycap Motion & Utility Rules
1. **Offset Block Borders & Shadows:**
   - Cards (`.glass-card, .obsidian-card, .liquid-glass, .theme-card, [data-obsidian-card="true"]`): `border: 2.5px solid var(--nb-border-color)`, `border-radius: 12px`, `box-shadow: 4px 4px 0 0 var(--nb-shadow-color)`. Hover: `6px 6px 0 0`. Active press: `1.5px 1.5px 0 0`.
   - Bottom Dock (`.liquid-dock, .zero-bottom-nav, nav[data-bottom-nav="true"]`): `border: 2.5px solid var(--nb-border-color)`, `border-radius: 14px`, `box-shadow: 5px 5px 0 0 var(--nb-shadow-color)`.
   - Modals (`.modal-glass, .zero-modal-card`): `border: 2.5px solid var(--nb-border-color)`, `border-radius: 14px`, `box-shadow: 6px 6px 0 0 var(--nb-shadow-color)`.
   - Dial (`.zero-dial-surface`): `border: 3px solid var(--nb-border-color)`, `border-radius: 9999px`, `box-shadow: 6px 6px 0 0 var(--nb-shadow-color)`.
   - Insets, Rows, Squircles, Inputs & Switches: `border: 2px solid var(--nb-border-color)`, `border-radius: 8px`, `box-shadow: 2px 2px 0 0 var(--nb-shadow-color)`.
   - Active Pills (`.theme-pill-active, .liquid-pill-active, .action-pill`): `background-color: var(--nb-pop)`, `color: var(--nb-pop-ink)` (and `*` descendants), `border-radius: 8px` (even if `.rounded-full` is present!), `box-shadow: 3px 3px 0 0 var(--nb-shadow-color)`, `font-weight: 800`.
   - Inactive Pills: `background-color: var(--nb-surface)`, `border-radius: 8px`, `box-shadow: 2px 2px 0 0 var(--nb-shadow-color)`, `font-weight: 700`; hover fills with `var(--nb-pop-soft)`.
   - Progress Tracks & Fills: `.liquid-track` uses `border-radius: 6px`; `.liquid-mercury-fill` uses solid `var(--nb-pop)`, `border-right: 2px solid var(--nb-border-color)`, `border-radius: 4px`.

2. **Tactile Keycap Motion (`.liquid-spring`):**
   - `transition: transform 0.14s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.14s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.14s ease !important;`
   - Hover (`@media (hover: hover)`): `transform: translate3d(-1.5px, -1.5px, 0);` (lifts up-left away from shadow)
   - Active: `transform: translate3d(2px, 2px, 0) !important;` (physically depresses into shadow)

3. **Phosphor Icon Print Stroke Override:**
   ```css
   html[data-theme="brutalist"] svg.ph-icon {
     stroke: currentColor;
     stroke-width: 3;
     stroke-linecap: square;
     stroke-linejoin: miter;
   }
   ```
   This single rule converts every Phosphor duotone SVG icon across the entire application into thick, square-cornered print-stamp iconography automatically.

4. **Dark-Tailwind Neutralization in Paper Mode (`data-brutalist-mode="paper"`):**
   - Any leftover `[class*="bg-zinc-800"]`, `[class*="bg-zinc-900"]`, `[class*="bg-neutral-900"]`, `[class*="bg-neutral-950"]` (excluding `[role="switch"]` and `[role="dialog"]`) automatically converts into crisp white `var(--nb-surface)` bordered blocks (`border: 2px solid var(--nb-border-color); box-shadow: 2px 2px 0 0 var(--nb-shadow-color);`).
   - Uses `:where(...) *` for zero-specificity descendant ink reset so intentional semantic buttons (`.bg-emerald-600`, `.bg-sky-600`, `.bg-red-600`, `.bg-blue-600`, `[data-force-white="true"]`) preserve `#ffffff !important` ink cleanly.

---

## 11. Engine 4: Aetherial Focus Cosmic Pipeline (`src/themes/engine-aetherial.ts` & `src/aetherial/*`)

Aetherial Focus is both a standalone CSS engine (`aetherialEngine` in `src/themes/engine-aetherial.ts`) **and** a dedicated multi-view UI pipeline (`src/aetherial/*`) tailored for Stitch screen specifications.

### 11.1 `engine-aetherial.ts` Token Profile
- `id: 'aetherial'` | `name: 'Aetherial Focus'` | `badge: 'COSMIC AURA'`
- `swatchBg: '#11131b'` | `swatchSurface: '#1d1f28'` | `swatchAccent: '#38bdf8'` | `swatchAccentSecondary: '#4edea3'`
- **Canvas & Surfaces:** `--bg-primary: #11131b`, `--bg-secondary: #191b24`, `--bg-surface: rgba(29, 31, 40, 0.78)`, `--bg-modal: rgba(17, 19, 27, 0.94)`, `--bg-nav: rgba(12, 14, 22, 0.84)`.
- **Typography:** `--text-primary: #e2e1ed`, `--text-secondary: #bdc8d1`, `--text-muted: #87929a`, `--text-on-accent: #001e2c`.
- **Accents & Status:** `--accent-primary: #38bdf8` (Celestial Cyan), `--accent-secondary: #4edea3` (Emerald State Ring), `--accent-tertiary: #a7a9ff`, `--status-danger: #ffb4ab`.
- **Cards vs. Chrome Blur Allocation:** Cards use solid obsidian gradient (`rgba(25,28,38,0.88)` + `145deg` cyan/mint shimmer + `border-top: 1px solid rgba(56,189,248,0.38)`, `backdrop-filter: none`), while `.liquid-dock` (`border-radius: 2rem`) and `.modal-glass` use lightweight `blur(8px) saturate(130%)` for performance.
- Supports all 8 accent variants (`amber`, `emerald`, `crimson`, `purple`, `cyan`, `indigo`, `lime`, `silver`) with accent-matched `--app-backdrop-gradient` glows, and appends `BASE_ENGINE_BRIDGE_CSS`.

### 11.2 Dedicated Aetherial UI Shell (`src/aetherial/`)
When `store.interfaceStyle === 'aetherial'`, `src/App.tsx` switches from the default shell + `LiquidDock` to:
- **`AetherialController.tsx`**: Sticky frosted obsidian header (`bg-[#11131b]/85 backdrop-blur-xl border-b border-white/5`, `ZERO-NOISE` cyan wordmark + `AETHERIAL FOCUS` pill badge + circular settings/profile triggers), 4 internal routes (`dashboard`, `focus`, `bags`, `analytics`), and lazy-mounted full-screen Settings overlay.
- **`AetherialNav.tsx`**: Fixed bottom floating pill (`max-w-md h-16 rounded-full bg-[#191b24]/90 backdrop-blur-xl border border-white/10`), highlighting active items with `text-[#38bdf8] drop-shadow-[0_0_12px_rgba(56,189,248,0.55)]`.
- **View Suite**: `AetherialLandingView.tsx` (280×280 glowing arc ring + tag selector pill + 25/50/90m presets + gamma 40Hz binaural audio toggle), `AetherialDashboardView.tsx`, `AetherialBagsView.tsx`, `AetherialAnalyticsView.tsx`, `AetherialVoidView.tsx`.

---

## 12. Secondary Theme Studio Runtime (`src/utils/themes.ts`) & Community JSON Mods (`src/utils/themeMods.ts`)

Alongside the top-level Interface Style engines (`fluent`, `material`, `brutalist`, `aetherial`), ZERO maintains a **parameterized `ThemeConfig` generator** (`src/utils/themes.ts`) used by The Void lock screen, Focus Receipts, Share cards, and legacy/preset palettes, plus a **sanitized JSON Community Theme Mod loader** (`src/utils/themeMods.ts` + `src/mods/themes.json`).

### 12.1 `ThemeConfig` Families & Presets (`src/utils/themes.ts`)
`ThemeConfig` has 3 families (`'amoled' | 'kindle' | 'matte'`):

1. **`amoled` Family — 14 `AMOLED_GRADIENTS` (Pure `#000000` canvas + top ellipse halo):**
   - `pure` (Pure Pitch, `#000000` bg, `#FFFFFF` accent, `#EDEDED` dial stroke)
   - `ember` (Abyssal Ember, `#F59E0B`), `aurora` (Midnight Aurora, `#34D399`), `cosmic` (Cosmic Dusk, `#C4B5FD`), `crimson` (Crimson Void, `#FB7185`), `cobalt` (Cobalt Cyber, `#38BDF8`), `solar_gold` (Solar Gold, `#FACC15`), `jade_matrix` (Jade Matrix, `#2DD4BF`), `indigo_abyss` (Indigo Abyss, `#818CF8`), `rose_quartz` (Rose Quartz, `#F472B6`), `arctic_teal` (Arctic Cyan, `#22D3EE`), `bronze_dusk` (Bronze Dusk, `#FB923C`), `vermilion_heat` (Vermilion Heat, `#F87171`), `graphite_silver` (Titanium Mist, `#D4D4D8`).
   - Surface hierarchy: `--zero-surface-1: #080809`, `--zero-surface-2: #121215`, `--zero-surface-3: #1E1E22`, `--zero-border: #27272A`.

2. **`kindle` Family — 10 `KINDLE_PAPER_PRESETS` + Custom Paper/Ink Picker with WCAG Safety Clamping:**
   - Presets (`paperColor` / `inkAccent`):
     - `classic` Paperwhite (`#F4F1EA` / `#B45309`), `warm` Warm Sepia (`#EDE0C6` / `#9A3412`), `sage` Botanical Sage (`#E3EDE3` / `#047857`), `slate` Cool E-Ink (`#E9EDF2` / `#1D4ED8`), `blush` Soft Dusk (`#F5E9EC` / `#9F1239`), `parchment` Parchment (`#F6EBD8` / `#92400E`), `matcha` Matcha Folio (`#E4ECD9` / `#3F6212`), `cobalt_ink` Cobalt Ink (`#E6ECF5` / `#0F766E`), `plum_ink` Plum Folio (`#F2EAF4` / `#6D28D9`), `charcoal_ink` Newsprint (`#ECECE9` / `#18181B`).
   - **Color Derivation & Safety Clamping (`computeThemeRuntime`):**
     - Relative luminance: `L = (0.299*R + 0.587*G + 0.114*B) / 255`.
     - If user selects a dark custom `kindlePaperColor` (`L < 0.55`), mix `75%` toward `#F4F1EA` (`mixHexColors(rawPaper, '#F4F1EA', 0.75)`).
     - If user selects a pale custom `kindleInkAccent` (`L > 0.55`), mix `62%` toward `#1C1917` (`mixHexColors(rawAccent, '#1C1917', 0.62)`).
     - Surfaces derived algorithmically: `surface1 = mix(paper, #FFFFFF, 0.42)`, `surface2 = mix(paper, #1C1917, 0.07)`, `surface3 = mix(paper, #1C1917, 0.14)`, `border = mix(paper, #1C1917, 0.20)`, `borderSubtle = mix(paper, #1C1917, 0.12)`.
     - Adds E-Ink paper dot texture: `--zero-bg-image: radial-gradient(rgba(28, 25, 23, 0.045) 1px, transparent 1px)`, `--zero-bg-size: 16px 16px`.

3. **`matte` Family — 10 `MATTE_STUDIO_PRESETS` + Custom Base/Accent Clamping:**
   - Presets (`baseColor` / `accentColor`):
     - `graphite` (`#141518` / `#F59E0B`), `taupe` (`#1C1816` / `#FB923C`), `nordic` (`#131820` / `#38BDF8`), `olive` (`#151914` / `#34D399`), `espresso` (`#1C1415` / `#FB7185`), `obsidian_gold` (`#171512` / `#FACC15`), `steel_blue` (`#121722` / `#818CF8`), `terracotta` (`#1E1614` / `#F87171`), `amethyst` (`#181420` / `#C4B5FD`), `alpine_mint` (`#121A1A` / `#2DD4BF`).
   - **Color Derivation & Safety Clamping:**
     - If `L(rawBase) > 0.28`, mix `80%` toward `#141518` so Matte Studio never glares.
     - If `L(rawAccent) < 0.25`, mix `45%` toward `#FFFFFF` so accent stays legible.
     - Surfaces derived algorithmically: `surface1 = mix(base, #FFFFFF, 0.055)`, `surface2 = mix(base, #FFFFFF, 0.105)`, `surface3 = mix(base, #FFFFFF, 0.16)`, `border = mix(base, #FFFFFF, 0.17)`, `borderSubtle = mix(base, #FFFFFF, 0.10)`.

4. **Dynamic Accent Gradient Helper (`computeDynamicAccentTokens(hexInput)`):**
   - `lightStop = mixHexColors(hex, '#FFFFFF', 0.24)`
   - `deepStop = mixHexColors(hex, '#000000', 0.22)`
   - `badgeGradient = linear-gradient(135deg, ${lightStop} 0%, ${deepStop} 100%)`
   - `badgeText = getRelativeLuminance(hex) >= 0.34 ? '#09090B' : '#FFFFFF'`

### 12.2 Community JSON Theme Modding (`src/utils/themeMods.ts` & `src/mods/themes.json`)
Enables importing/applying user-authored or bundled JSON theme packs safely without CSS injection vulnerabilities:
- **6 Bundled Mods (`src/mods/themes.json`):** `mod_cyberpunk_neon` (`#000000` / `#00F0FF`), `mod_tokyo_night` (`#1a1b26` / `#7aa2f7`), `mod_forest_emerald` (`#051009` / `#10B981`), `mod_nord_frost` (`#2e3440` / `#88c0d0`), `mod_solarized_ember` (`#000000` / `#F59E0B`), `mod_dracula_velvet` (`#282a36` / `#bd93f9`).
- **Strict Validation & XSS Sanitization (`validateThemeModJson`):**
  - Requires `id`, `name`, and `family` in `'amoled' | 'kindle' | 'matte'`.
  - Strips `/*`, `*/`, `{`, `}`, `<`, `>`, `;`, `"`, `` ` ``, `\`, and control whitespace via `sanitizeModText`.
  - Allows **only** 11 allowlisted CSS vars (`SAFE_CSS_VAR_ALLOWLIST`): `--zero-bg-primary`, `--zero-surface-card`, `--zero-surface-subtle`, `--zero-border`, `--zero-border-strong`, `--zero-accent`, `--zero-accent-rgb`, `--zero-accent-gradient`, `--zero-text-primary`, `--zero-text-secondary`, `--zero-text-muted`.
  - Values must pass strict `#RGB`/`#RRGGBB`/`#RRGGBBAA` or `rgb()/rgba()` regex (`--zero-accent-rgb` must match `^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$`).
  - Caps custom mods at `20` stored under `zero_custom_theme_mods_v1`, active ID under `zero_active_theme_mod_id_v1`, and mounts into a dedicated `<style id="zero-theme-mod-styles">` tag + `data-zero-mod="<safeId>"` attribute (automatically cleared via `removeActiveModStyles()` whenever `setAccent()` runs).

---

## 13. Runtime Orchestration (`InterfaceStyleContext.tsx` & `interfaceStyleStore.ts`)

Separating the context definition + pure token helpers (`interfaceStyleStore.ts`) from the React provider (`InterfaceStyleContext.tsx`) preserves Fast Refresh / Vite HMR cleanly and avoids circular imports across components.

### 13.1 `localStorage` Persistence Key Registry & Legacy Purge
**Active Storage Keys (`InterfaceStyleContext.tsx`):**
- `zero_isolated_theme_engine_v5` — Canonical active theme engine (`'brutalist' | 'fluent' | 'material' | 'aetherial'`)
- `zero_material_mode_v1` — `'light' | 'dark'` (defaults to `'dark'`, auto-resolves `'light'` if saved theme was `'aero'`/`'light'`)
- `zero_brutalist_mode_v1` — `'paper' | 'night'` (defaults to `'paper'`)
- `zero_brutalist_palette_v1` — `'volt' | 'cobalt' | 'crimson' | 'mint' | 'tangerine' | 'lavender' | 'bauhaus' | 'lime' | 'indigo'` (defaults to `'volt'`)
- `zero_theme_accent_seed_v5` — AMOLED Accent ID (`'crimson'` default; normalizes `'cyan'` → `'azure'`)
- `zero_aero_palette_v1` — Material Seed Palette (`'orange' | 'espresso' | 'teal' | 'sage' | 'plum' | 'ochre'`, defaults to `'orange'`; maps legacy `'ink'` → `'espresso'`, `'terracotta'|'azure'|'emerald'|'amber'` → `'orange'`)
- `zero_ambient_glow_intensity_v1` — Float `[0..1]` (default `0.35`)
- `zero_fluent_glass_strength_v1` — Float `[0.05..1]` (default `0.50`)
- `zero_gpu_thermal_safeguard_v1` — `'true' | 'false'` (auto-defaults to `true` if `matchMedia('(prefers-reduced-transparency: reduce)').matches`!)
- `zero_ambient_drift_enabled_v1` — `'true' | 'false'` (default `true`)
- `zero_glass_engine_v1` — `'acrylic' | 'eco'` (default `'acrylic'`)
- `zero_target_fps_v1` — Integer (`24 | 30 | 60 | 90 | 120 | 0`, default `120`)

**Purged on Initial Provider State Init:**
- `LEGACY_STORAGE_KEYS`: `zero_theme`, `zero_interface_style`, `interface_style`, `interfaceStyle`, `app_theme`, `theme`, `custom_theme`, `theme_studio_config`, `zero_custom_theme`, `zero_theme_v2`, `zero_clean_theme_v3`, `zero_isolated_theme_engine_v4`
- `LEGACY_CLASSES` (stripped from both `<html>` & `<body>` on every mount): `theme-classic`, `theme-minimalist`, `theme-minimal`, `theme-fluent`, `theme-glass`, `theme-liquid-glass`, `theme-amoled`, `theme-onyx`, `theme-fintech`, `theme-material`, `theme-kindle`, `classic`, `minimalist`, `fluent`, `amoled`, `material`

### 13.2 `mountIsolatedThemeEngine(...)` Execution Pipeline
Whenever `theme`, `accent`, `fluentOrbIntensity`, `fluentGlassStrength`, `materialMode`, `aeroPalette`, `brutalistMode`, or `brutalistPalette` changes:
1. **Wipe Inline & Body Residue:** `root.removeAttribute('style')`; strip `style`, `data-theme`, `data-engine`, `data-accent`, `data-style`, `data-material-mode`, `data-brutalist-mode`, `data-brutalist-palette`, and `LEGACY_CLASSES` from `document.body`; strip `data-style` and `LEGACY_CLASSES` from `document.documentElement`.
2. **Branch by Engine Family:**
   - **If `brutalist`:** Remove `data-interface-style`, `data-material-mode`, `data-aero-palette`. Set `data-theme="brutalist"`, `data-engine="brutalist"`, `data-brutalist-mode`, `data-brutalist-palette`, `data-accent`. Toggle `.dark`/`.light` class (`night` → `.dark`, `paper` → `.light`). Inject inline palette vars (`--nb-pop`, `--nb-pop-secondary`, `--accent-primary`, `--accent-secondary`, `--accent-hex`, `--accent-rgb`, `--zero-accent`, `--zero-dial-stroke`) and call `window.ZeroNative?.setActiveThemeAccent?.(cfg.hex, cfg.rgb, brutalistMode === 'night' ? '#121318' : '#FFF6E5')`.
   - **If `material` (or `aero`/`dusk`):** Remove `data-brutalist-mode`, `data-brutalist-palette`. Resolve `resolvedMode` (`aero` → `'light'`, `dusk` → `'dark'`, else `materialMode`). Set `data-theme="material"`, `data-engine="material"`, `data-material-mode`, `data-interface-style` (`'aero'` or `'dusk'`), `data-aero-palette`, `data-accent`. Toggle `.light`/`.dark`. Inject `--aero-palette-color` & `--aero-ink-primary`.
   - **Else (`fluent` / `aetherial`):** Remove Material & Brutalist attributes, set `.dark`, `data-theme="fluent"`, `data-engine="fluent"`, `data-accent`. Inject AMOLED accent CSS vars (`--accent-primary`, `--accent-hex`, `--accent-rgb`, `--liquid-accent-vibrant`, `--liquid-accent-tint`, `--liquid-accent-glow`, `--liquid-accent-soft-glow`, `--zero-accent`, `--zero-dial-stroke`), call `ZeroNative.setActiveThemeAccent(cfg.hex, cfg.rgb, '#000000')`, set `--ambient-glow-opacity` & `--ambient-glow-scale`, and run `applyGlassTokens(root, glassStrength)`.
3. **Restore Performance & Motion Flags:** Re-apply `data-gpu-safeguard="true"`, `data-glass-engine="eco" | "acrylic"`, `data-target-fps` + `--zero-target-fps`, and `data-ambient-drift="true"`.
4. **Mount Isolated Stylesheet:** Find or create `<style id="zero-active-theme-engine" type="text/css">` in `document.head` and overwrite `styleTag.textContent = engine.css` (`THEME_ENGINES[engineKey]`).
5. **Apply Mod Layer:** Call `initActiveThemeMod()` so any active Community Mod (`zero-theme-mod-styles`) layers cleanly atop the base engine. *(Calling `setAccent()` clears any active Community Mod first via `removeActiveModStyles()`.)*

### 13.3 React Context Hook API (`useInterfaceStyle()` / `useTheme()`)
Any child component calls `const { ... } = useInterfaceStyle();` (aliased as `useTheme` too) and receives:
- **Primary State & Mutators:** `theme`, `setTheme`, `restartWithTheme`, `accent`, `setAccent`, `interfaceStyle`, `setInterfaceStyle`, `activeEngine`, `availableThemes`
- **Engine Boolean Flags:**
  - `isFluent` / `isFluentGlass` / `isLiquidGlass`
  - `isMaterial` / `isMaterialYou`, `materialMode` (`'light' | 'dark'`), `setMaterialMode`, `isAero`, `isDusk`, `aeroPalette`, `setAeroPalette`, `aeroAccentColor`
  - `isBrutalist`, `brutalistMode` (`'paper' | 'night'`), `setBrutalistMode`, `brutalistPalette`, `setBrutalistPalette`
  - `isAetherial`
  - `isBespoke` / `isMinimalist`
- **Calibration & Performance Controls:**
  - `fluentOrbIntensity` (`0..1`), `setFluentOrbIntensity`
  - `fluentGlassStrength` (`0.05..1`), `setFluentGlassStrength`, plus derived compatibility getters/setters `fluentBlurStrength` (`2..24`) and `fluentSpecularHighlight` (`0.12..0.80`)
  - `gpuThermalSafeguard`, `setGpuThermalSafeguard`
  - `ambientDriftEnabled`, `setAmbientDriftEnabled`
  - `glassEngine` (`'acrylic' | 'eco'`), `setGlassEngine`
  - `targetFps`, `setTargetFps` (syncs to Android SurfaceFlinger via `setNativeTargetFps(fps)`)

---

## 14. Component Blueprints & Multi-Engine Adaptation Recipes

This section documents **every reusable component pattern** in `zero-app` so an AI agent building a brand-new application can assemble cohesive, visually authentic screens across **Fluent Glass**, **Material Dusk**, **Neo-Brutalism**, and **Aetherial Focus**.

### 14.1 App Shell, Safe-Area Scrim & View Transitions (`src/App.tsx`)
```tsx
<div className="min-h-screen zero-app-shell flex flex-col justify-between relative selection:bg-white selection:text-black">
  <AmbientBackground />

  {/* Top Status Bar Safe-Area Scrim */}
  <div
    aria-hidden="true"
    data-frosted-chrome="true"
    className={`fixed top-0 left-0 right-0 z-40 zero-top-scrim pointer-events-none ${
      isBespoke ? '' : 'backdrop-blur-md'
    }`}
    style={{ height: 'var(--zero-safe-top)' }}
  />

  <main
    className="relative z-10 flex-1 flex flex-col justify-start"
    style={{
      paddingTop: 'var(--zero-safe-top)',
      paddingBottom: 'var(--zero-safe-bottom)',
    }}
  >
    <div key={activeTab} className="zn-view-enter flex-1 flex flex-col">
      {/* Active View: centered single column max-w-md mx-auto w-full px-4 py-4 pb-36 */}
    </div>
  </main>

  <LiquidDock activeTab={activeTab} onSelectTab={setActiveTab} />
</div>
```
- **Page spacing:** Views use `pb-36` (`144px`) bottom padding so scrolling content never gets occluded behind the fixed floating `LiquidDock`.
- **Staggered cards:** Add `staggerIndex={0..6}` on `ObsidianCard` / `GlassCard` or `className="zn-stagger-item"` with `style={{ '--zn-stagger-idx': idx }}` to stagger card reveals in `40ms` increments (capped at `240ms`).

### 14.2 Ambient Background Canvas (`src/components/AmbientBackground.tsx`)
Render as `fixed inset-0 z-0 pointer-events-none` with `style={{ contain: 'strict' }}` (prevents paint/layout invalidation across the main scroll layer):
- **Neo-Brutalism (`isBrutalist`):**
  - Solid canvas `#FFF6E5` (`paper`) or `#121318` (`night`) overlaid with a `22px × 22px` polka-dot pattern (`radial-gradient(rgba(17,17,17,0.14) 1.2px, transparent 1.2px)` on Paper; `rgba(247,244,234,0.12)` on Night).
  - **3 Geometric Poster Shapes** (`ambient-mesh-node-1/2/3`, drifting when `data-ambient-drift="true"`):
    1. Top-left rounded block (`w-[240px] sm:w-[320px] rounded-[28px] border-2 border-[var(--nb-border-color)] rotate-6`, fill `var(--nb-pop)`, shadow `6px 6px 0 0 var(--nb-shadow-color)`, opacity `0.22` Paper / `0.12` Night).
    2. Bottom-right circle (`w-[260px] sm:w-[340px] rounded-full border-2`, fill `var(--nb-pop-secondary)`, shadow `6px 6px 0 0`, opacity `0.19` Paper / `0.12` Night).
    3. Mid-right rotated tile (`top-1/3 right-[8%] w-[120px] sm:w-[156px] rounded-[18px] rotate-12`, fill `var(--nb-surface-high)`, shadow `4px 4px 0 0`, opacity `0.34` Paper / `0.22` Night).
- **Material Dusk (`isMaterial`):**
  - Quiet zero-blur canvas: solid `#F3EDE8` (`light`) or `#24283F` (`dark`), zero blobs, zero patterns.
- **Fluent Glass (default):**
  - Base `bg-[#08090c] zero-ambient-canvas` with **3 pre-feathered radial gradient orbs** (`0px` CSS `blur()` filter — feathering baked directly into gradient stops for 60/120fps thermal safety!):
    1. `.ambient-mesh-node-1` (Top-left, `560px..740px`): Accent glow `radial-gradient(circle at 46% 46%, var(--accent-soft) 0%, rgba(var(--accent-rgb), 0.12) 34%, rgba(var(--accent-rgb), 0.04) 56%, transparent 74%)`, `opacity: calc(var(--ambient-glow-opacity, 0.35) * 1.60)`.
    2. `.ambient-mesh-node-2` (Bottom-right, `520px..680px`): Cool silicate counterbalance `radial-gradient(circle at 58% 58%, rgba(186,210,255,0.16) 0%, rgba(99,102,241,0.11) 36%, rgba(15,23,42,0.04) 58%, transparent 74%)`, `opacity: calc(var(--ambient-glow-opacity, 0.35) * 1.45)`.
    3. `.ambient-mesh-node-3` (Bottom-center halo, `460px..580px`): Specular backlight `radial-gradient(circle at 50% 45%, rgba(255,255,255,0.08) 0%, rgba(var(--accent-rgb), 0.09) 38%, transparent 72%)`, `opacity: calc(var(--ambient-glow-opacity, 0.35) * 1.25)`.

### 14.3 Adaptive Two-Tier Cards (`GlassCard.tsx` & `ObsidianCard.tsx`)
`ObsidianCard` / `ZeroCard` delegates to `GlassCard`, providing a unified **Two-Tier Card Contract**:
- **Props:** `headerContent` (Tier 1 primary region, `p-4 sm:p-5`), `footerContent?` (Tier 2 bottom metadata strip, `px-4 sm:px-5 py-3`), `overlays?`, `fullWidth = true`, `staggerIndex?`, `asButton?`, `onClick?`, `onSubmit?`, `disabled?`, `style?`.
- **Style Residue Protection:** Automatically strips any `background`, `backgroundColor`, `border`, `borderColor`, `boxShadow` passed via `style` so callers cannot accidentally override active theme engine surfaces.
- **Data Attributes:** Emits `data-obsidian-card="true"` and `data-liquid-card="true"` plus class `.liquid-glass` so active engine CSS binds cleanly.
- **Engine-Specific Interior Chrome:**
  - **Radius:** `rounded-[12px]` (Brutalist) / `rounded-[20px]` (Material) / `rounded-[22px]` (Fluent).
  - **Specular Rim (Fluent only, skipped when `isFlatEngine = isMaterial || isBrutalist`):**
    1. Top horizontal `1px` gradient hairline (`left-4 right-4`): `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 18%, rgba(255,255,255,0.78) 50%, rgba(255,255,255,0.28) 82%, transparent 100%)` with `opacity: var(--glass-specular-opacity, 0.525)`.
    2. Diagonal top-left corner sheen (`inset-0`): `radial-gradient(120% 60% at 14% 0%, rgba(255,255,255,0.06) 0%, transparent 55%)`.
  - **Footer Strip Divider & Fill:**
    - Brutalist: `borderColor: var(--nb-border-color)`, `borderTopWidth: 2px`, `backgroundColor: var(--nb-surface-alt)`.
    - Material: `borderColor: var(--md-sys-color-outline-variant)`, `backgroundColor: var(--md-sys-color-surface-container)`.
    - Fluent: `borderColor: rgba(255,255,255,0.08)`, `backgroundColor: var(--glass-row-bg, rgba(0, 0, 0, 0.35))`.

### 14.4 Bottom Navigation Dock (`src/components/LiquidDock.tsx`)
A single component morphs structurally across engines at `bottom: calc(16px + var(--zero-safe-bottom))`:
- **Fluent Glass (Floating Icon-Only Liquid Capsule):**
  - Centered `inline-flex p-1.5 rounded-full` (`rgba(12,12,16,0.72)`, `blur(24px) saturate(180%)`, `1px solid rgba(255,255,255,0.14)`, inset specular top/bottom).
  - `48px × 48px` (`w-12 h-12`) icon buttons (`gap-1.5` = `6px`, so stride = `54px`), icon `size={18}` (`strokeWidth: active ? 2.25 : 1.85`).
  - **Sliding Glass Indicator Lens:** Absolutely positioned `w-12 h-12 rounded-full` backdrop circle (`linear-gradient(160deg, rgba(255,255,255,0.22), rgba(255,255,255,0.08) 52%, rgba(255,255,255,0.13))`, `border: 1px solid rgba(255,255,255,0.30)`) translated horizontally via `transform: translate3d(${activeIdx * 54}px, 0, 0)` over `0.28s cubic-bezier(0.34, 1.4, 0.64, 1)`!
- **Material Dusk (M3 5-Column Labeled Bar):**
  - Full-width `fixed left-3 right-3 max-w-md mx-auto`, `p-1.5 rounded-3xl`, `grid grid-cols-5`.
  - Each tab renders a `w-14 h-7 rounded-full` icon pill whose `--md-sys-color-primary-container` background expands horizontally on activation (`scaleX(0.55) → scaleX(1)` over `0.24s cubic-bezier(0.22, 1, 0.36, 1)`) + `10px` M3 label underneath.
- **Neo-Brutalism (5-Column Keycap Poster Strip):**
  - `fixed left-3 right-3 max-w-md mx-auto`, `p-1.5 rounded-[14px]`, `grid grid-cols-5 gap-1`.
  - Active button becomes a raised keycap: `bg-[var(--nb-pop)]`, `border: 2px solid var(--nb-border-color)`, `boxShadow: 2px 2px 0 0 var(--nb-shadow-color)`, `rounded-[9px]`, icon `strokeWidth={2.35}`, `font-extrabold` 10px label.

### 14.5 Hardware Radial Dial & Hold-to-Commit Button (`src/components/LockDialView.tsx`)
- **Zero-Heat Drag Engineering:** Touch/mouse drag updates SVG `stroke-dasharray`, rotating knob layer (`transform: rotate(angle)`), and text DOM refs directly inside `requestAnimationFrame`, toggling `data-dial-dragging="true"` on `.zero-dial-surface` so React performs **0 re-renders during drag** and CSS disables `transition` until release!
- **60 Radial Ticks (`DIAL_TICKS`, major every 5th tick):**
  - Brutalist: `strokeLinecap="square"`, `strokeWidth: 2.4 / 1.4`, `majorStroke: var(--nb-ink)`.
  - Material / Fluent: `strokeLinecap="round"`, `strokeWidth: 1.8 / 1.1`, `majorStroke: var(--md-sys-color-outline)` or `rgba(255,255,255,0.28)`.
- **Progress Arc (`r="130"` in `288×288` viewBox, circumference `829.38`):**
  - Brutalist: `stroke="var(--nb-pop-secondary)"`, `strokeWidth="6.5"`, `strokeLinecap="square"`.
  - Material: `stroke="var(--accent-hex)"`, `strokeWidth="4.5"`, `strokeLinecap="round"`.
  - Fluent: `stroke="url(#zeroLiquidDialGrad)"` (`--accent-primary` → `--accent-secondary`), `strokeWidth="4.5"`, `strokeLinecap="round"`.
- **Center Knob Thumb (`w-3.5 h-3.5`):** Square `rounded-[3px]` keycap with `1.5px 1.5px 0 0` shadow in Brutalist vs `rounded-full` jewel in Material/Fluent.
- **Hold-to-Commit Primary CTA (`min-h-[52px]`):**
  - Uses GPU-composited `scaleX(progress)` child overlay driven via ref + `.zn-hold-sheen` diagonal white sweep (`isHolding && !isBrutalist`).
  - Surface: Brutalist (`--nb-pop` bg, `--nb-pop-ink` text, `2.5px` border, `4px 4px 0 0` shadow, `rounded-[10px]`); Material (`--md-sys-color-primary`, `--md-sys-color-on-primary`, `rounded-2xl`); Fluent (`--accent-primary` + `155deg` glass sheen + `inset 0 1px 0 rgba(255,255,255,0.45)`, `0 10px 28px -6px var(--liquid-accent-glow)`).

### 14.6 Avatars, Profile Cards, Badges & Suite Monograms
1. **Profile Emblems (`src/components/ProfileAvatar.tsx` & `src/utils/profileAvatarThemes.ts`):**
   - 10 Phosphor Duotone SVG emblems (`Lotus`, `Eclipse`, `Aegis`, `Volt`, `Nocturne`, `Phoenix`, `Sovereign`, `Pathfinder`, `Quantum`, `Vanguard`) rendered with 2-layer paths (`bg` at `0.22` opacity, `0.32` in Brutalist).
   - Sizes: `sm` (`w-9 h-9`, icon `20px`), `md` (`w-11 h-11`, icon `24px`), `lg` (`w-14 h-14`, icon `28px`).
   - Radii: Brutalist (`8/10/12px` + `2px` border + `3px 3px 0 0` shadow that depresses to `1px 1px 0 0` on click), Fluent (`liquid-squircle` / `liquid-inset`), Classic (`radial-gradient` double-bordered glow box).
2. **Suite Monogram Tokens (`src/utils/zeroSuitePolicy.ts` & `ZeroSuiteAppBadge.tsx`):**
   - 2-letter Creative-Cloud-style rounded-square app badges (`Zs`, `Zt`, `Zd`, `Zn`) adapt cleanly across all engines via `getZeroSuiteThemeTokens(id, isBrutalist, isMaterial, isLightMaterial)`:
     - Fluent: Gradient `linear-gradient(145deg, softBg, rgba(12,14,20,0.85))` + accent border + top bevel.
     - Material: Maps directly to M3 container roles (`primary-container`, `tertiary-container`, `secondary-container`, with contrast-calibrated violet `#5B21B6`/`#C4B5FD` for Notes).
     - Brutalist: Solid pop colors (`#F43F5E`, `#0EA5E9`, `#8B5CF6`, `#F59E0B`) + `2px` ink border + `2px 2px 0 0` shadow + `data-force-white="true"` when ink is `#FFFFFF`.
3. **Deterministic App Brand Color Palette (`src/utils/appBrandColors.ts`):**
   - Curated `BRAND_HEX_BY_PACKAGE` map + keyword matcher + FNV-1a deterministic hash (`2166136261` offset, `16777619` prime) modulo an 8-color fallback palette (`#16A34A`, `#2563EB`, `#7C3AED`, `#0284C7`, `#0D9488`, `#D97706`, `#DC2626`, `#4F46E5`).
   - Enforces automatic WCAG luminance contrast: `lum = (0.299*r + 0.587*g + 0.114*b)/255`; if `lum >= 0.55`, text becomes `#09090B` and border becomes `rgba(9,9,11,0.28)`, otherwise `#FFFFFF` and `rgba(255,255,255,0.20)`.

### 14.7 Hardware Tear-Off Ticket, Haptics Synth & Inline SFX (`EscapeTicketSystem.tsx`, `haptics.ts`, `sfx.ts`)
- **Theme-Aware Surface Tokens (`getTicketThemeMode`):** Inspects `data-theme`, `data-interface-style`, `data-material-mode`, and `data-brutalist-mode` directly on `document.documentElement` so it works reliably both inside and outside context wrappers:
  - Dock chip (`44px` tall, `border-radius: 12px` / `10px` Brutalist) splits into a `30px` perforated stub (`border-right: 1.5px dashed` or `2px dashed` in Brutalist) with 3 heatsink ribs (`0.5 / 0.95 / 0.5` opacity) and a main body pill with `3px × 20px` vertical accent bar + count badge.
  - Vertical `300 × 450` (`1 : 1.5`) SVG modal stage adapts gradient/flat body stops (`#0E121B→#080B11` Fluent, `#FAF6F0→#EFE8DE` Material Light, `#272B43→#1D2033` Material Dark, `#FFFFFF` Brutalist Paper, `#1C1D24` Brutalist Night), dynamic jagged tear-seam teeth path (`buildHorizontalTeethPath`), 3D `perspective(1000px)` stub peel (`translate3d(0, rip*32px, rip*10px) rotateX(-rip*12deg)`), and snap release at `RIP_THRESHOLD = 0.84`.
- **Web Audio Tactile Haptics (`src/utils/haptics.ts`):**
  - Throttles audio ticks (`>=45ms`) and hardware `navigator.vibrate(5)` (`>=95ms`), uses triangle oscillator pitch sweep (`frequency → 80Hz` over `15ms`), disconnects nodes on `onended`, and auto-suspends `AudioContext` after `1800ms` of idle time.
- **Inline MP3 SFX (`src/utils/sfx.ts`):** Imports short MP3 clips with Vite `?inline` data URLs, decodes once into cached `AudioBuffer`s, scales `playbackRate` dynamically (`0.92 + progress * 0.28`) across drag notches, and auto-suspends after `1800ms`.

### 14.8 Multi-Engine Discipline Heatmap Grid (`src/components/ParachuteDashboardView.tsx`)
Maps 5 activity levels (`0..4`) + `isSelected` + `isToday` cleanly to each engine (`getHeatmapCellStyle`):
- **Fluent Glass (`isFluentGlass`):** Uses CSS `color-mix(in srgb, var(--liquid-accent-vibrant) <pct>%, rgba(255,255,255,<tint>))` at `20%`, `40%`, `65%`, and `100%` (`var(--accent-primary)`), each with directional top/left/right/bottom glass bevel borders (`borderTop` brighter than `borderBottom`) and Level 4 inset top highlight `inset 0 1.5px 2px #ffffff` + `var(--liquid-accent-glow)`.
- **Material Dusk — Aero Light / Dusk Dark:** Solid tonal steps (`#EDE6DF` / `#202438` empty → `22%` peach → `48%` peach → `#E69F86` → `#353B5B` / `#F3EDE8` max), selected cell uses `border: 1.5px solid #E69F86`, today cell uses `0 0 0 1.5px #E69F86`.
- **Neo-Brutalism (`isBrutalist`):** Solid print blocks (`var(--nb-surface-alt)` empty → `var(--nb-pop-soft)` → `rgba(var(--accent-rgb), 0.6)` → `var(--nb-pop)` → `var(--nb-ink)` with `var(--nb-pop)` text on Level 4!), `1.5px solid var(--nb-border-color)`, selected cell adds `2.5px 2.5px 0 0 var(--nb-shadow-color)`.
- **Classic / Bespoke Fallback:** Bespoke uses blue ramp (`#0A0A0A` → `#172554` → `#1E40AF` → `#2563EB` → `#3B82F6`); Classic uses `rgba(var(--accent-rgb), 0.16 / 0.38 / 0.64)` → `var(--accent-badge-gradient)`.

### 14.9 Signature Clock Styles: 5×7 LED Pixel Matrix, Stacked Bands & 3D Flip Clock (`src/utils/pixelFont.ts` & `TheVoidView.tsx`)
1. **5×7 LED Pixel Matrix (`buildPixelClockLayout(rawText, cellUnit=1, gap=0.16)`):**
   - Pure TypeScript 5×7 bitmap glyph dictionary (`0–9`, `:`, `.`, `A`, `P`, `M`, space), inter-character spacing `1` unit around `:` else `1.25` units.
   - Renders crisp SVG `<rect>` grid (`shapeRendering="crispEdges"`) filled with a vertical `<linearGradient>` (`topStopColor` white/ink → `midStopColor` at `65%` → `bottomStopColor` accent).
   - Brutalist switches both stops to flat ink (`#111111` Paper / `#F7F4EA` Night) with no drop-shadow blur; Material blends `#353B5B` or `#F3EDE8` → `#E69F86`; Fluent blends `#FFFFFF` → `activeAccent` with `drop-shadow(0 2px 12px ${activeAccent}88)`.
2. **Stacked 3-Band Clock (`Hours / Min / Sec`):**
   - Vertical clipped stacked container (`max-w-[272px]`): Brutalist `rounded-[6px] border-2 shadow-[4px_4px_0_0]` with `border-t-2` band dividers and `var(--nb-pop-secondary)` seconds band; Material `rounded-[24px]` tonal bands (`surface-container-low` → `surface-container` → `primary-container`); Fluent `rounded-2xl backdrop-blur-xl` translucent progressive bands.
3. **3D Flip Clock (`FlipDigitTile`):**
   - Two-piece split mechanical flip cards driven by `.zero-flip-top-anim` (`0 → -90deg`) and `.zero-flip-bottom-anim` (`90deg → 0`), themed across `#1E242D/#151920` (dark), `#FFFFFF/#EAE6DA` (Brutalist Paper), `#27272B/#1C1C20` (Brutalist Night), `#2E2A28/#23201E` (Material Dark), `#FFFFFF/#EFEAE4` (Material Light).

### 14.10 Onboarding Pre-Mount Tokens, Canvas Share Cards & Phosphor Duotone Icons
- **Onboarding Standalone Token Resolver (`src/components/OnboardingWizard.tsx`):** Reads `document.documentElement.getAttribute('data-theme' | 'data-material-mode' | 'data-interface-style')` directly to construct a local `themeTokens` map (`canvasBg`, `cardBg`, `cardBorder`, `cardShadow`, `insetBg`, `activeBg`, `pillBg`, `pillText`) for both Brutalist and Porcelain/Twilight modes even before inner views mount.
- **High-Res 1080×1350 Share Cards (`src/components/ShareStatsModal.tsx`):** Mirrors the active theme on HTML5 `<canvas>` (`1080×1350` PNG export): Fluent draws dual radial ambient orbs (`cyan`/`violet`), `#141926 → #080B12` linear gradient card (`radius: 32px`), top white specular gradient line (`rgba(255,255,255,0.72)`), and `Segoe UI / Roboto` sans typography; Classic draws 36px dot-matrix canvas and monospace headers.
- **Phosphor Duotone Icon System (`src/icons/index.tsx`):**
  - `createPhosphorIcon(displayName, fgPath, bgPath?, fillPath?)` builds `256×256` SVG components with `.ph-icon`.
  - Default mode renders `bgPath` at `opacity={0.22}` underneath `fgPath` for rich duotone depth; passing `fill="currentColor"` switches to solid `fillPath`.
  - Under Neo-Brutalism, `html[data-theme="brutalist"] svg.ph-icon` thickens stroke to `3`, `stroke-linecap: square`, `stroke-linejoin: miter` globally, and interactive components pass `strokeWidth={isBrutalist ? 2.4 : 1.75}`.

---

## 15. Theme Studio Settings Screen Blueprint (`src/components/SchedulesDonateView.tsx`)

*(Note: legacy files `src/components/ThemeStudio.tsx` and `src/components/ThemeSelectorCard.tsx` are no-op compatibility stubs returning `null`; the full active Theme Studio panel renders inside `src/components/SchedulesDonateView.tsx`.)*

To reproduce the exact interactive **Theme Studio** settings panel in any new app:

1. **Header & Active Engine Summary:**
   - Leading icon well (`w-8 h-8`: Brutalist `rounded-[8px] bg-[var(--nb-pop)] border-2 shadow-[2px_2px_0_0]`, else `rounded-xl theme-bg-secondary border theme-border`).
   - Title `Interface Style`, dynamic subtitle showing active engine + sub-mode (`Neo-Brutalism • Day (Cream Paper)` / `Material Dusk • Night (Twilight)` / `Fluent Glass • VisionOS Liquid Acrylic`), and status badge `Active & Calibrated` (`.theme-pill-active`).

2. **Interface Style Switcher Cards (`availableThemes.map`):**
   - Full-width selectable cards displaying: engine `name` + monospace `badge` (`LIQUID`, `MATERIAL 3`, `NEO-BRUTAL`), 2-line `description`, 4 circular (or square `rounded-sm border-[1.5px] border-[#111111]` for Brutalist) palette preview dots, and `ACTIVE` / `SELECT` indicator (`CheckCircle2` in Brutalist/Material, pulsing glowing dot in Fluent).

3. **Contextual Controls When `Fluent Glass` Is Active (`!isMaterial && !isBrutalist`):**
   - **8-Color AMOLED Accent Grid (`grid-cols-2 sm:grid-cols-4 gap-2.5`):** Renders `AMOLED_ACCENTS` (`Rose Coral`, `Neon Emerald`, `Ice Platinum`, `Liquid Sapphire`, `Sunset Amber`, `Cosmic Violet`, `Electric Indigo`, `Laser Volt`) with glowing 16px swatch dots, staggered entrance `--zn-stagger-idx: idx * 0.45`, and pulsing dot on selection.
   - **Ambient Glow Intensity (`0%..100%`, `step=5`):** `<input type="range">` with `--range-progress: ${Math.round(fluentOrbIntensity * 100)}%`, status labels (`=== 0` `• Stealth AMOLED` / `< 0.3` `• Subtle` / `< 0.6` `• Balanced` / `>= 0.6` `• Radiant`), and 3 quick pills: `Stealth (0%)`, `Subtle (35%)`, `Radiant (75%)`.
   - **Glass Strength & Transparency (`5%..100%`, `step=5`):** Live **Optical Refraction Preview** box (`bg-[#07090e]` backdrop with two blurred colored spheres behind a live `.glass-card` displaying `"VisionOS silicate frost with Fresnel rim & <Accent> refraction."`), dynamic tier readout (`<= 0.15` `• Ultra-Clear` / `< 0.35` `• High Transparency` / `< 0.65` `• Balanced Glass` / `< 0.85` `• Frosted Acrylic` / `>= 0.85` `• Deep Frost`), `<input type="range">` with offset `--range-progress: ${Math.round(((fluentGlassStrength * 100 - 5) / 95) * 100)}%`, and 3 quick pills: `Clear (20%)`, `Balanced (50%)`, `Frosted (80%)`.
   - **GPU Battery & Thermal Safeguard Switch (`role="switch"`):** Uses `bg-amber-500` when checked (`Zap` icon `text-amber-400`) and sets `data-gpu-safeguard="true"`.
   - **Glass Surface Engine 2-Card Toggle:** `Acrylic Glass (Backdrop blur)` vs `Eco Shaderless (0ms GPU pass)`.
   - **Ambient Mesh Drift Switch (`role="switch"`):** Toggles `data-ambient-drift="true"` (24s–32s drift).

4. **Contextual Controls When `Neo-Brutalism` Is Active (`isBrutalist`):**
   - **Canvas Surface 2-Button Group:** `Day · Paper` (`setBrutalistMode('paper')`) vs `Night · Carbon` (`setBrutalistMode('night')`).
   - **Poster Accent Palette 9-Tile Grid (`grid-cols-2 sm:grid-cols-3 gap-2`):** Shows primary + secondary dual-square swatches for `volt`, `cobalt`, `crimson`, `mint`, `tangerine`, `lavender`, `bauhaus`, `lime`, `indigo`.
   - **Ambient Poster Drift Switch (`role="switch"`):** Toggles drift on the 3 poster shapes.

5. **Contextual Controls When `Material Dusk` Is Active (`isMaterial`):**
   - **Appearance Mode M3 Segmented Pill (`rounded-full`):** `Day · Porcelain` (`setMaterialMode('light')`) vs `Night · Twilight` (`setMaterialMode('dark')`).
   - **Material Seed Palette 6-Tile Grid (`grid-cols-1 sm:grid-cols-3 gap-2`):** `Sunset Peach` (`orange`), `Twilight Navy` (`espresso`), `Ocean Teal` (`teal`), `Sage Moss` (`sage`), `Dusk Plum` (`plum`), `Warm Ochre` (`ochre`).

6. **Universal Display Refresh Rate & Target FPS Selector (Always Visible):**
   - **6-Button Grid (`grid-cols-3 gap-2`):** `24 FPS` (*Cinematic*), `30 FPS` (*Power Saver*), `60 FPS` (*Standard*), `90 FPS` (*High Refresh*), `120 FPS` (*Flagship*), `Native` (`0`, *Display Sync*), displaying live status dot (`bg-cyan-400` >= 90, `bg-emerald-400` >= 60, `bg-amber-400` < 60).

---

## 16. Native Android / Capacitor Platform Bridge & System Parity

In native mobile / Capacitor builds (`android/`), themes do not stop at the WebView—they synchronize across Android hardware refresh rate, native splash/theme XML, custom Kotlin canvas clocks, installed app icon color extraction, and Home-Screen widgets.

### 16.1 TypeScript Bridge Contract (`src/types/index.ts` & `src/plugins/zeroBridge.ts`)
1. **`window.ZeroNative` JavascriptInterface (`ZeroNativeBridge.kt`):**
   - `setActiveThemeAccent(accentHex: string, accentRgb: string, badgeTextHex: string): void`
     - Called synchronously during `mountIsolatedThemeEngine(...)`:
       - Fluent Glass passes `(cfg.hex, cfg.rgb, '#000000')`
       - Neo-Brutalism passes `(cfg.hex, cfg.rgb, brutalistMode === 'night' ? '#121318' : '#FFF6E5')`
   - `setInterfaceStyle(style: InterfaceStyle): void`
     - Called by global store (`useZeroStore.ts`) when `interfaceStyle` changes.
   - `setImmersiveVoidMode(enabled: boolean): void` / `setVideoFullscreenMode(enabled: boolean): void`
     - Controls edge-to-edge display cutouts and system bar visibility (`MainActivity.java`).
2. **Capacitor Plugin `ZeroBridge` (`src/plugins/zeroBridge.ts` → `ZeroBridgePlugin.java`):**
   - `setTargetFps({ fps })` & `getTargetFps()`: Saves `zero_target_fps` (default `120`) to `zero_shared_prefs` and updates Android `WindowManager.LayoutParams.preferredRefreshRate` + `preferredDisplayModeId` (searching `display.getSupportedModes()` for closest refresh rate within `±2.0f` Hz, or resetting to `0f` / `0` for `Native` Display Sync). Applied immediately on cold start in `MainActivity.onCreate()`.

### 16.2 Native Immersive Bars & Display Cutouts (`MainActivity.java` & `res/values/styles.xml`)
- **Base App Theme (`styles.xml` & `colors.xml`):**
  - `AppTheme.NoActionBar` inherits `Theme.AppCompat.DayNight.NoActionBar` with `windowActionBar=false`, `windowNoTitle=true`, `android:windowBackground=@color/colorPrimaryDark` (`#000000`), avoiding white flash before WebView hydrates.
  - `colors.xml`: `colorPrimary: #0A0A0A`, `colorPrimaryDark: #000000`, `colorAccent: #FFFFFF`.
- **Immersive Cutout Mode (`applyVoidImmersiveSystemBars(boolean hide)`):**
  - Android P+: switches `lp.layoutInDisplayCutoutMode` between `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES` and `DEFAULT`.
  - Uses `WindowCompat.setDecorFitsSystemWindows(window, false)` + `WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE` to hide/show status and navigation bars cleanly (with legacy `SYSTEM_UI_FLAG_IMMERSIVE_STICKY` fallback below Android R).

### 16.3 Native Kotlin Theme Store, Pixel Clock & Brand Palette (`VoidThemeVisuals.kt`)
1. **`VoidThemeStore` (`SharedPreferences("zero_theme_prefs")`):**
   - Stores `accent_hex` (default `#FFFFFF`), `accent_rgb` (`255, 255, 255`), `badge_text_hex` (`#09090B`), and `interface_style` (`classic | bespoke | fluent_glass`).
   - `ensureReadableOnBlack(color)`: Computes WCAG relative luminance using sRGB linearization (`s <= 0.03928 ? s/12.92 : ((s+0.055)/1.055)^2.4`, `0.2126*R + 0.7152*G + 0.0722*B`). If luminance `< 0.24`, mixes `48%` toward white via `lightenColor(color, 0.48f)` so dark theme accents remain visible on OLED widgets and black screens!
2. **`PixelFont5x7` & `PixelClockView`:**
   - Exact Kotlin mirror of `src/utils/pixelFont.ts` (`7` rows, `1.0f` gap around `:`, `1.25f` otherwise, `cellSize * 0.14f` pixel gap).
   - Paints 4 layers on Android `Canvas`: (1) subtle dot-matrix underlay (`4dp` grid, `0.75dp` radius), (2) centered `RadialGradient` accent glow, (3) 5×7 LED pixel cells shaded with vertical `LinearGradient` (`White → White @ 28% → accentColor`, or `Black → darkened accent` in inverted polarity), and (4) `4dp` CRT horizontal scanlines.
3. **`VoidBrandPalette` (Installed App Drawable HSV Extraction):**
   - Checks curated `BRAND_HEX_BY_PACKAGE` and keyword fallbacks first; otherwise renders the Android launcher `Drawable` into a `24×24` `ARGB_8888` bitmap, histograms opaque pixels (`alpha >= 180`) into `18` 20°-hue buckets while filtering out near-white/near-black pixels (`sat < 0.28 || val < 0.22 || (val > 0.96 && sat < 0.35)`), weights by `sat * (0.4 + val * 0.6)`, picks the winning hue bucket average, and darkens by `25%` if luminance `> 0.65`—falling back to deterministic FNV-1a package hash modulo 8 palette colors.
4. **Native Home-Screen Widget Heatmaps (`WidgetDataStore.kt`):**
   - `renderHeatmapBitmap` reads `VoidThemeStore.loadAccent` + `ensureReadableOnBlack`, renders `#1D1D24` empty cells and 4 alpha-stepped accent intensities (`72`, `130`, `195`, `255` alpha out of `255`) with rounded-square geometry (`radius = max(2.5f, cellSize * 0.24f)`) and a crisp white outline ring on Today's cell!

---

## 17. AI Agent New-App Playbook: Layout Inference & Verification

When dropped into a brand-new repository alongside a user prompt describing features and screen placements (or asking you to design the layout), execute the following **End-to-End Build Protocol**:

### 17.1 Step-by-Step Scaffolding Order for a New App
1. **Install & Configure Fonts + Tailwind:**
   - Install `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/space-grotesk`, `@fontsource-variable/jetbrains-mono` (or load via Google Fonts if web-only).
   - Copy the exact `fontFamily` tokens into `tailwind.config.js` with `darkMode: 'class'`.
   - Import the three variable font packages at the top of `src/main.tsx` before `./index.css`.
2. **Create `src/index.css`:**
   - Paste safe-area tokens (`--zero-safe-top/bottom/left/right`), root defaults, `focus-visible` outlines, `@media (prefers-reduced-motion: reduce)`, all Antigravity keyframes (`.zn-backdrop-enter`, `.zn-view-enter`, `.zn-stagger-item`, `.zn-dial-enter`, `.zn-modal-enter`, `.zn-hold-sheen`, `.zn-hover-float`), and `data-gpu-safeguard="true"` kill switches.
3. **Create the Isolated Theme Engine Folder (`src/themes/`):**
   - `src/themes/types.ts` (Canonical types & `ThemeEngineDefinition`)
   - `src/themes/base-bridge.ts` (`AMBIENT_DRIFT_CSS` + `BASE_ENGINE_BRIDGE_CSS` with all 8+1 AMOLED `[data-accent]` palettes and VisionOS glass/eco rules)
   - `src/themes/engine-fluent.ts` (Fluent Glass + iOS 27 optical lenses & anti-double-refraction rules)
   - `src/themes/engine-material.ts` (Material Dusk M3 Day Porcelain + Night Twilight + 6 Seed Palettes)
   - `src/themes/engine-brutalist.ts` (Neo-Brutalism Day Paper + Night Carbon + 9 Poster Palettes + `svg.ph-icon` stroke rule)
   - `src/themes/engine-aetherial.ts` *(optional if supporting Cosmic Aura view mode)*
   - `src/themes/index.ts` (`THEME_ENGINES`, `AVAILABLE_THEMES`, `normalizeThemeId`)
4. **Create the Runtime Context & Store (`src/context/`):**
   - `src/context/interfaceStyleStore.ts` (`AMOLED_ACCENTS`, `applyGlassTokens`, `useInterfaceStyle` / `useTheme`, `InterfaceStyleContextValue`)
   - `src/context/InterfaceStyleContext.tsx` (`mountIsolatedThemeEngine`, `restartWithTheme`, `localStorage` persistence, legacy cleanup)
   - Wrap the entire root `<App />` in `<InterfaceStyleProvider>`.
5. **Create Core Reusable UI Primitives (`src/components/`):**
   - `AmbientBackground.tsx` (3 pre-feathered radial orbs / M3 solid / Brutalist 22px dot grid + 3 poster shapes)
   - `GlassCard.tsx` + `ObsidianCard.tsx` (Two-tier adaptive card with style-stripping sanitizer and Fluent top Fresnel specular hairline)
   - `LiquidDock.tsx` (Adaptive floating capsule w/ sliding 54px lens in Fluent vs 5-column labeled pill bar in Material vs offset keycap grid in Brutalist)
   - `ThemeStudioCard.tsx` / Settings Theme Section (Full switcher for Engines, Day/Night modes, 8 AMOLED Accents, 6 Material Seeds, 9 Brutalist Palettes, Glass Strength slider + live Optical Refraction Preview, Glow Intensity slider, GPU Safeguard switch, Acrylic/Eco switch, Ambient Drift switch, and FPS selector).
   - `icons/index.tsx` (Phosphor Duotone SVG icon system with `.ph-icon` class so Neo-Brutalism stroke overrides apply automatically).
6. **Build Domain Screens Using Tokenized + Structural Recipes:**
   - Place user-requested features into the App Shell (`zero-app-shell` + top safe-area scrim + `max-w-md mx-auto w-full px-4 py-4 pb-36` + `zn-view-enter` + `LiquidDock`).
   - Use semantic CSS classes (`.liquid-glass` / `<ObsidianCard>`, `.liquid-inset`, `.liquid-row`, `.liquid-squircle`, `.liquid-pill-active` / `.liquid-pill-inactive`, `.theme-card`, `.theme-bg-primary/secondary`, `.theme-text-primary/secondary/muted/accent`, `.theme-border`, `.modal-glass`) AND `useInterfaceStyle()` booleans (`isBrutalist`, `isMaterial`, `isFluentGlass`) only where SVG stroke caps, grid vs capsule layout, or structural geometry differ!

### 17.2 Layout Inference Rules (When the User Lets the Agent Guess What Goes Where)
If the user says *"build a [habit tracker / finance app / music player / notes app / dashboard] using this README"* without specifying exact coordinates:
1. **Navigation Topology (`LiquidDock`):**
   - Allocate **3 to 5 top-level tabs** inside `LiquidDock` (default: Tab 1 = Primary Action/Home Workspace, Tab 2 = Analytics/Insights/History, Tab 3 = Tools/Library/Collections, Tab 4 = Settings & Theme Studio; optional Tab 5 = Profile/About/Support).
   - Keep `LiquidDock` at `bottom: calc(16px + var(--zero-safe-bottom))` and pad scroll containers with `pb-36` (`144px`).
2. **Tab 1 (Primary Home Screen):**
   - **Top Strip:** Compact identity/status header bar (`ProfileAvatar` / app brand monogram + user status/metric pill + quick Settings/Theme Studio shortcut icon button).
   - **Hero Centerpiece:** Focal interactive instrument (`zero-dial-surface` circular control, hero KPI progress ring, or primary action card) wrapped in `.zn-dial-enter`.
   - **Quick-Select Strip:** Horizontal wrap of preset chips (`.liquid-pill-active` / `.liquid-pill-inactive`) directly beneath the hero centerpiece.
   - **Context Card:** One Two-Tier `ObsidianCard` summarizing active mode/selection with `headerContent` (title + count badge + `liquid-squircle` icon + chevron action) and `footerContent` (status metadata + summary list).
   - **Primary CTA:** Full-width `min-h-[52px]` primary button at bottom of flow.
3. **Tab 2 (Analytics / Insights):**
   - Top segmented sub-tab switcher (`Overview | Log | Breakdown`).
   - 2-column KPI grid inside `ObsidianCard`s using `.liquid-metric` + `tabular-nums`.
   - Interactive Heatmap / Trend Card using the 5-level `getHeatmapCellStyle` color matrix.
   - Achievement / Milestone badge pills & expandable cards (`staggerIndex={0..5}`).
4. **Modals & Drawers:**
   - Center or bottom-aligned `.modal-glass` (`max-w-md w-full`) inside a `.zn-backdrop-enter` dimmer (`backdrop-blur-sm bg-black/50` in Material, `bg-black/70` in Brutalist, `bg-[rgba(8,10,16,0.78)] backdrop-blur-md` in Fluent).
   - Always put dense form inputs / list rows inside `.liquid-inset` / `.liquid-row` (never nested `.glass-card` inside `.modal-glass`, obeying **Invariant 4**).
5. **Settings & Theme Studio Tab:**
   - Segmented section pills at top (`General | Themes | System/Data`).
   - Mount the complete **Theme Studio** (Section 15) inside the `Themes` section so every single engine, sub-mode, palette, and optical slider works out of the box!

### 17.3 Mandatory Verification Checklist Before Finishing Any Generated App
1. **TypeScript & Strict Unused Locals:** Run `npx tsc -b` (or `npm run build`) → must exit `0` with zero errors.
2. **Single Stylesheet Check:** Inspect `InterfaceStyleContext.tsx` to verify `#zero-active-theme-engine` is replaced (never appended repeatedly) and `removeAttribute('style')` + `LEGACY_CLASSES` cleanup runs before mounting.
3. **Anti-Double-Refraction Audit:** Verify no `.glass-card` / `.liquid-glass` / `[data-obsidian-card="true"]` is nested inside another `.glass-card` or `.modal-glass`. Nested items must use `.liquid-inset` or `.liquid-row`.
4. **3-Engine Visual Parity Check:** Confirm every newly written screen/component works cleanly under **all 5 core visual states**:
   - `fluent` (Dark Translucent Acrylic + any of 8 AMOLED accents + Eco mode + GPU Safeguard)
   - `material` (`light` Porcelain + any of 6 Seed palettes)
   - `material` (`dark` Twilight + any of 6 Seed palettes)
   - `brutalist` (`paper` Cream + any of 9 Poster palettes)
   - `brutalist` (`night` Carbon Ink + any of 9 Poster palettes)
   *(Check especially that `.text-white` / `.bg-zinc-900` inside custom widgets remain readable in Material Light and Brutalist Paper!)*
5. **Accessibility & Performance Check:**
   - All buttons/controls have visible `focus-visible` rings.
   - `prefers-reduced-motion: reduce` disables transitions/animations.
   - `prefers-reduced-transparency: reduce` and `data-glass-engine="eco"` remove `backdrop-filter`.
   - Drag/scroll surfaces use `contain: layout style paint` / `contain: strict` and compositor-only `transform`/`opacity`.


---

## Appendix A: Complete UI Pattern Cookbook (Modals, Inputs, Switches, Banners & Grids)

Use these exact verified class recipes whenever building modals, settings panels, forms, filters, confirmation banners, or workspace boards inside any new app. All four patterns below adapt automatically across **Neo-Brutalism**, **Material Dusk**, **Fluent Glass**, and **Classic / Bespoke** fallbacks without leaking blur or dark-on-light contrast bugs.

### A.1 Adaptive Modal Overlay, Header Icon Well, Scroll Body & Close Button
*(Derived from `BagDrawerModal.tsx`, `ProfileModal.tsx`, `ActionReminderModal.tsx`, and `SessionVictoryModal.tsx`)*

1. **Modal Backdrop Scrim & Entry Motion:**
   Wrap every modal dialog in `.zn-backdrop-enter` (`fixed inset-0 z-50 flex items-center justify-center p-4`) with engine-specific scrim opacity/blur:
   - **Neo-Brutalism (`isBrutalist`):** `bg-black/70` *(Zero backdrop blur—sharp poster edge contrast)*
   - **Material Dusk (`isMaterial`):** `bg-black/50 backdrop-blur-sm`
   - **Fluent Glass (`isFluentGlass`):** `bg-black/75 backdrop-blur-sm` *(or `backdrop-blur-md` for urgent full-focus reminder dialogs)*
   - **Classic / Bespoke fallback:** `bg-black/95` *(or `bg-black/85 backdrop-blur-xl`)*

2. **Modal Shell (`<ObsidianCard>` Contract):**
   Never stack `.glass-card` inside another `.glass-card` (**Invariant 4**). Mount the dialog itself using:
   ```tsx
   <ObsidianCard
     ambientGlow={!isMaterial && !isBrutalist}
     className="w-full max-w-md max-h-full zn-modal-enter font-sans"
     headerClassName="p-5 flex-1 min-h-0 flex flex-col space-y-4 overflow-hidden"
     footerClassName="p-4"
     headerContent={
       <>
         {/* Modal Header + Icon Well + Close Button */}
         {/* Scrollable Body: flex-1 min-h-0 overflow-y-auto space-y-4 pr-1 */}
       </>
     }
     footerContent={/* Primary / Secondary modal actions */}
   />
   ```

3. **Modal Header Icon Well (`shrink-0`):**
   - **Neo-Brutalism (`isBrutalist`):** `w-9 h-9 obsidian-icon-box flex items-center justify-center shrink-0 rounded-[8px]`
   - **Material Dusk (`isMaterial`):** `w-10 h-10 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] flex items-center justify-center shrink-0`
   - **Fluent Glass (`isFluentGlass`):** `liquid-squircle text-cyan-200`

4. **Modal Close Button (`aria-label="Close"`):**
   - **Material Dusk:** `p-2 rounded-xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors`
   - **Fluent Glass:** `p-1.5 rounded-xl liquid-pill text-zinc-400 hover:text-white`
   - **Bespoke / Classic:** `p-1.5 rounded-sm bg-neutral-950 border border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white transition-colors duration-75`
   - **Neo-Brutalism:** `p-1.5 rounded-[8px] border-2 border-[var(--nb-border-color)] bg-[var(--nb-surface-alt)] text-[var(--nb-ink)] hover:bg-[var(--nb-pop-soft)] shadow-[2px_2px_0_0_var(--nb-shadow-color)]`

### A.2 Tag/Filter Pills, Text Inputs & Grouped Slider Wells
*(Derived from `ProfileModal.tsx` lines 675–857)*

1. **Tag / Category Filter Pills (`px-3 py-1` or `px-2.5 py-1`):**
   - **Neo-Brutalism:**
     - Active: `px-2.5 py-1 rounded-[8px] border-2 font-mono text-[11px] bg-[var(--nb-pop)] border-[var(--nb-border-color)] text-[var(--nb-pop-ink)] font-extrabold` + `style={{ boxShadow: '2px 2px 0 0 var(--nb-shadow-color)' }}`
     - Inactive: `px-2.5 py-1 rounded-[8px] border-2 font-mono text-[11px] bg-[var(--nb-surface)] border-[var(--nb-border-color)] text-[var(--nb-ink)] font-bold hover:bg-[var(--nb-surface-alt)]` + `style={{ boxShadow: '2px 2px 0 0 var(--nb-shadow-color)' }}`
   - **Material Dusk:**
     - Active: `px-3 py-1 rounded-full font-sans text-[11px] font-bold border border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]`
     - Inactive: `px-3 py-1 rounded-full font-sans text-[11px] border bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]`
   - **Fluent Glass:**
     - Active: `px-3 py-1 rounded-full font-sans text-[11px] font-semibold liquid-spring liquid-pill-active`
     - Inactive: `px-3 py-1 rounded-full font-sans text-[11px] liquid-pill text-zinc-300`

2. **Single-Line Text & Search Inputs (`<input>` / `<textarea>`):**
   - **Neo-Brutalism:** `rounded-[10px] bg-[var(--nb-surface)] border-2 border-[var(--nb-border-color)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--nb-ink)] placeholder:text-[var(--nb-ink-muted)] outline-none focus:bg-[var(--nb-surface-alt)]`
   - **Material Dusk:** `obsidian-input rounded-xl px-3 py-1.5 font-sans text-xs outline-none transition-colors`
   - **Fluent Glass:** `obsidian-input rounded-xl px-3 py-1.5 font-sans text-xs text-white outline-none`
   - **Bespoke:** `bg-neutral-950 border border-neutral-800 focus:border-blue-500 rounded-md px-3 py-1.5 font-mono text-xs text-white outline-none transition-colors duration-75`

3. **Grouped Parameter / Slider Container (Non-Refractive Inset):**
   Always house dense toggles, form rows, and sliders inside non-blurring nested containers:
   - **Neo-Brutalism:** `p-4 rounded-[12px] bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)] space-y-2.5`
   - **Material Dusk:** `p-4 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] space-y-2.5`
   - **Fluent Glass:** `p-4 rounded-2xl liquid-row space-y-2.5`
   - When placing an `<input type="range" />` inside Fluent Glass, bind `style={{ '--range-progress': `${pct}%` } as React.CSSProperties}` so the gradient fill track and `:active` transient glass lens thumb synchronize with the value.

### A.3 Accessible Toggle Switches (`role="switch"`) Across Engines
*(Derived from `SchedulesDonateView.tsx` lines 1483–1503 & 1800–1877)*

Render boolean toggles with semantic `<button type="button" role="switch" aria-checked={checked}>` and engine-calibrated thumb geometry:
- **Neo-Brutalism:**
  - Track: `relative inline-flex shrink-0 h-6 w-11 rounded-full border-2 border-[var(--nb-border-color)] transition-colors` with ON `bg-[var(--nb-pop)]` / OFF `bg-[var(--nb-surface-alt)]`.
  - Thumb: `block h-4 w-4 mt-[2px] ml-[2px] rounded-full border border-[var(--nb-border-color)] bg-[var(--nb-surface)] transition-transform` shifted via `checked ? 'translate-x-5' : 'translate-x-0'`.
- **Material Dusk:**
  - Track: `relative inline-flex shrink-0 items-center w-12 h-6 rounded-full border transition-colors`; ON sets `backgroundColor: 'var(--md-sys-color-primary)', borderColor: 'var(--md-sys-color-primary)'`; OFF sets `backgroundColor: 'var(--md-sys-color-surface-container-highest)', borderColor: 'var(--md-sys-color-outline)'`.
  - Thumb: `block w-4 h-4 rounded-full transition-transform`; ON uses `translate-x-6` with `backgroundColor: 'var(--md-sys-color-on-primary)'`; OFF uses `translate-x-1` with `backgroundColor: 'var(--md-sys-color-on-surface-variant)'`.
- **Fluent Glass:**
  - Track: `relative inline-flex shrink-0 items-center w-12 h-6 rounded-full border transition-all`; ON sets `backgroundColor: 'var(--accent-primary)', borderColor: 'rgba(255,255,255,0.45)', boxShadow: '0 0 12px var(--liquid-accent-soft-glow)'`; OFF applies `.liquid-track`.
  - Thumb: White pill (`bg-white`) translated `translate-x-6` vs `translate-x-1`; `engine-fluent.ts` automatically turns `:active` press into a scaled translucent refractive lens (`scale: 1.26 1.12`).

### A.4 Warning, Caution & Danger Banners
*(Derived from `BagDrawerModal.tsx` lines 200–214 & `LockDialView.tsx` lines 1958–2009)*

- **Warning / Advisory Banner:**
  - **Neo-Brutalism:** `p-3 rounded-[10px] bg-[var(--nb-warning)] border-2 border-[var(--nb-border-color)] text-[#111111] font-bold shadow-[2px_2px_0_0_var(--nb-shadow-color)]`
  - **Material / Fluent:** `p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300` *(In Material Light Porcelain where `--md-sys-color-on-surface` is `#262B44`, pair amber banner backgrounds with deep amber `#92400E` or `#78350F` text if higher light-mode contrast is desired, or use `var(--status-warning)` `#A8543B`!)*
- **Critical / Danger Banner:**
  - **All dark engines:** `p-3.5 rounded-2xl bg-red-950/60 border border-red-500/70 text-red-200`
  - **Neo-Brutalism enhancement:** Pair `bg-[var(--status-danger)] text-white` (or soft tint) with `border-2 border-[var(--nb-border-color)] shadow-[3px_3px_0_0_var(--nb-shadow-color)]`.

### A.5 Workspace Sticky-Note Palette, App Suite & Selection Grids
- **Sticky Board Semantic Color IDs (`src/utils/zeroBoardStorage.ts`):** When building kanban cards, sticky notes, or pinboard tiles, standardize color keys on `amber | mint | sky | lavender | rose` (`STICKY_COLOR_THEMES`) so theme skins can map note semantics cleanly without storing arbitrary raw hex strings in user data.
- **Deterministic Brand Badges (`src/utils/appBrandColors.ts`):** Hash third-party item/package names with FNV-1a (`2166136261` offset, `16777619` prime) modulo the 8-color palette (`#16A34A`, `#2563EB`, `#7C3AED`, `#0284C7`, `#0D9488`, `#D97706`, `#DC2626`, `#4F46E5`) and enforce ink switching (`#09090B` when `lum >= 0.55`, `#FFFFFF` otherwise).
- **Theme Studio Selection Grids:**
  - 8-Accent Fluent Grid: `grid-cols-2 sm:grid-cols-4 gap-2.5`
  - 6-Seed Material Grid: `grid-cols-1 sm:grid-cols-3 gap-2`
  - 9-Palette Brutalist Grid: `grid-cols-2 sm:grid-cols-3 gap-2`
  - 6-Target FPS Grid: `grid-cols-3 gap-2`

---

## Appendix B: Drop-In Starter Component Recipes (Zero-Overlap Protocol Ready)

The drop-in React/TypeScript reference components below wire directly into `useInterfaceStyle()`, CSS custom properties from Sections 6–10, and the class contracts in Section 14 & Appendix A. Drop them into `src/components/` in any brand-new project.

### B.1 Minimal `useInterfaceStyle` Engine Token Helper (`AdaptiveModal` + `AdaptiveSwitch`)
```tsx
import React from 'react';
import { X } from 'lucide-react';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { ObsidianCard } from './ObsidianCard';

interface AdaptiveModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AdaptiveModal: React.FC<AdaptiveModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
}) => {
  const { isBrutalist, isMaterial } = useInterfaceStyle();
  if (!open) return null;

  const backdropCls = isBrutalist
    ? 'bg-black/70'
    : isMaterial
      ? 'bg-black/50 backdrop-blur-sm'
      : 'bg-black/75 backdrop-blur-sm';

  const iconBoxCls = isBrutalist
    ? 'w-9 h-9 obsidian-icon-box flex items-center justify-center shrink-0 rounded-[8px]'
    : isMaterial
      ? 'w-10 h-10 rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] flex items-center justify-center shrink-0'
      : 'liquid-squircle text-cyan-200';

  const closeBtnCls = isBrutalist
    ? 'p-1.5 rounded-[8px] border-2 border-[var(--nb-border-color)] bg-[var(--nb-surface-alt)] text-[var(--nb-ink)] hover:bg-[var(--nb-pop-soft)] shadow-[2px_2px_0_0_var(--nb-shadow-color)] transition-transform active:translate-x-[1px] active:translate-y-[1px]'
    : isMaterial
      ? 'p-2 rounded-xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors'
      : 'p-1.5 rounded-xl liquid-pill text-zinc-400 hover:text-white';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 zn-backdrop-enter ${backdropCls}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <ObsidianCard
        ambientGlow={!isMaterial && !isBrutalist}
        className="w-full max-w-md max-h-[88dvh] zn-modal-enter font-sans"
        headerClassName="p-5 flex-1 min-h-0 flex flex-col space-y-4 overflow-hidden"
        footerClassName="p-4"
        headerContent={
          <>
            <div className="flex items-start justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {icon && <div className={iconBoxCls}>{icon}</div>}
                <div className="min-w-0">
                  <h2 className="font-heading text-base font-bold theme-text-primary truncate">
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="text-xs theme-text-muted truncate">{subtitle}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className={closeBtnCls}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-1">
              {children}
            </div>
          </>
        }
        footerContent={footer}
      />
    </div>
  );
};
```

### B.2 `AdaptiveSwitch` & `AdaptiveSliderRow`
```tsx
import React from 'react';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

interface AdaptiveSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}

export const AdaptiveSwitch: React.FC<AdaptiveSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
}) => {
  const { isBrutalist, isMaterial } = useInterfaceStyle();

  const rowCls = isBrutalist
    ? 'p-3.5 rounded-[10px] bg-[var(--nb-surface-alt)] border-2 border-[var(--nb-border-color)] flex items-center justify-between gap-3'
    : isMaterial
      ? 'p-3.5 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] flex items-center justify-between gap-3'
      : 'p-3.5 rounded-2xl liquid-row flex items-center justify-between gap-3';

  if (isBrutalist) {
    return (
      <div className={rowCls}>
        <div className="min-w-0">
          <div className="text-sm font-bold text-[var(--nb-ink)]">{label}</div>
          {description && <div className="text-xs text-[var(--nb-ink-muted)]">{description}</div>}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex shrink-0 h-6 w-11 rounded-full border-2 border-[var(--nb-border-color)] transition-colors ${
            checked ? 'bg-[var(--nb-pop)]' : 'bg-[var(--nb-surface-alt)]'
          }`}
        >
          <span
            className={`block h-4 w-4 mt-[2px] ml-[2px] rounded-full border border-[var(--nb-border-color)] bg-[var(--nb-surface)] transition-transform ${
              checked ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    );
  }

  return (
    <div className={rowCls}>
      <div className="min-w-0">
        <div className="text-sm font-semibold theme-text-primary">{label}</div>
        {description && <div className="text-xs theme-text-muted">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex shrink-0 items-center w-12 h-6 rounded-full border transition-all ${
          !isMaterial && !checked ? 'liquid-track' : ''
        }`}
        style={
          isMaterial
            ? {
                backgroundColor: checked
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-surface-container-highest)',
                borderColor: checked
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-outline)',
              }
            : checked
              ? {
                  backgroundColor: 'var(--accent-primary)',
                  borderColor: 'rgba(255,255,255,0.45)',
                  boxShadow: '0 0 12px var(--liquid-accent-soft-glow)',
                }
              : undefined
        }
      >
        <span
          className={`block w-4 h-4 rounded-full transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          } ${!isMaterial ? 'bg-white' : ''}`}
          style={
            isMaterial
              ? {
                  backgroundColor: checked
                    ? 'var(--md-sys-color-on-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
                }
              : undefined
          }
        />
      </button>
    </div>
  );
};
```

### B.3 `AdaptiveFilterPills` & `AdaptivePrimaryButton`
```tsx
import React from 'react';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

export function getPillClass(isActive: boolean, isBrutalist: boolean, isMaterial: boolean): string {
  if (isBrutalist) {
    return isActive
      ? 'px-2.5 py-1 rounded-[8px] border-2 font-mono text-[11px] bg-[var(--nb-pop)] border-[var(--nb-border-color)] text-[var(--nb-pop-ink)] font-extrabold liquid-spring'
      : 'px-2.5 py-1 rounded-[8px] border-2 font-mono text-[11px] bg-[var(--nb-surface)] border-[var(--nb-border-color)] text-[var(--nb-ink)] font-bold hover:bg-[var(--nb-surface-alt)] liquid-spring';
  }
  if (isMaterial) {
    return isActive
      ? 'px-3 py-1 rounded-full font-sans text-[11px] font-bold border border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
      : 'px-3 py-1 rounded-full font-sans text-[11px] border bg-[var(--md-sys-color-surface-container)] border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]';
  }
  return isActive
    ? 'px-3 py-1 rounded-full font-sans text-[11px] font-semibold liquid-spring liquid-pill-active'
    : 'px-3 py-1 rounded-full font-sans text-[11px] liquid-pill text-zinc-300';
}

export const AdaptivePrimaryButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ children, className = '', style, ...rest }) => {
  const { isBrutalist, isMaterial } = useInterfaceStyle();

  const surfaceCls = isBrutalist
    ? 'min-h-[52px] w-full rounded-[10px] border-[2.5px] border-[var(--nb-border-color)] bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] font-heading font-extrabold shadow-[4px_4px_0_0_var(--nb-shadow-color)] liquid-spring'
    : isMaterial
      ? 'min-h-[52px] w-full rounded-2xl bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] font-heading font-bold liquid-spring'
      : 'min-h-[52px] w-full rounded-2xl text-[var(--text-on-accent)] font-heading font-bold liquid-spring';

  const fluentStyle =
    !isBrutalist && !isMaterial
      ? {
          backgroundColor: 'var(--accent-primary)',
          backgroundImage: 'linear-gradient(155deg, rgba(255,255,255,0.22) 0%, transparent 55%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 10px 28px -6px var(--liquid-accent-glow)',
        }
      : undefined;

  return (
    <button
      {...rest}
      data-force-white={!isBrutalist && !isMaterial ? 'true' : undefined}
      className={`${surfaceCls} ${className}`}
      style={{ ...fluentStyle, ...style }}
    >
      {children}
    </button>
  );
};
```

---

## Appendix C: Natural-Language Prompt to Layout & Component Mapping Matrix

When the user drops this `THEME_ENGINE_README.md` into a new project and tells the agent **either** explicit locations (*"Put feature X at the top, analytics in tab 2, settings drawer on the right/tab 4"*) **or** tells the agent to infer cleanly (*"Build a habit tracker / finance app / focus timer / workout log with this UI system"*), follow this deterministic mapping table:

| User Request / Feature Archetype | Recommended Slot / Container | Primary UI Primitive & Tokens | Engine Adaptation Rules |
| :--- | :--- | :--- | :--- |
| **App Frame / Multi-Tab Shell** | Root `zero-app-shell` + fixed top scrim + `<main>` (`max-w-md mx-auto w-full px-4 py-4 pb-36`) + `.zn-view-enter` | `AmbientBackground` + `LiquidDock` (`calc(16px + var(--zero-safe-bottom))`) | Always reserve `pb-36` (`144px`) bottom clearance for `LiquidDock`; pass `key={activeTab}` for `.zn-view-enter` spring settle |
| **User Header / Status Bar** | Top strip of Tab 1 (flex row, `justify-between`) | `ProfileAvatar` + active status `.liquid-pill-active` badge + `liquid-squircle` shortcut icon | `ProfileAvatar` uses `rounded-[8/10/12px]` + `2px` border in Brutalist vs `liquid-squircle` in Fluent |
| **Hero Timer / Dial / Radial Gauge** | Upper-center of Tab 1 inside `.zn-dial-enter` | `.zero-dial-surface` (`288×288` SVG, `r=130`, `circumference=829.38`, `DIAL_TICKS`, `requestAnimationFrame` ref updates) | Zero React re-renders during drag (`data-dial-dragging="true"`); square ticks in Brutalist, round gradient arc in Fluent |
| **Quick Presets / Mode Selectors** | Horizontal wrap or segmented bar directly below Hero or top of View | Tag/Filter pills (`getPillClass`) or segmented track | Brutalist clamps `.rounded-full` to `8px` (`--nb-pop`); Material uses `primary-container`; Fluent uses `liquid-pill-active` |
| **Summary + Expandable Detail Card** | Below quick presets or stacked in main feed (`zn-stagger-item`) | `<ObsidianCard>` / `<GlassCard>` Two-Tier (`headerContent` + `footerContent`) | `style` strips background/border/shadow overrides; Fluent draws top Fresnel hairline; Material/Brutalist skip hairline |
| **KPI Numbers / Telemetry / Counters** | 2-column grid inside `<ObsidianCard>`s (`grid-cols-2 gap-3`) | `.liquid-metric` + `.font-heading` / `.font-mono` + `tabular-nums` | Use `Bricolage Grotesque Variable` + `tabular-nums` so ticking numbers never jitter layout horizontally |
| **Streak / Activity Calendar / Heatmap** | Full-width card in Analytics/Insights tab | 5-level `getHeatmapCellStyle(level, isSelected, isToday)` | `color-mix` glass bevels in Fluent; warm tonal steps in Material; solid `2px` bordered blocks (`--nb-pop`) in Brutalist |
| **Dense Lists / Checklists / Settings Rows** | Inside an existing `<ObsidianCard>` or `<AdaptiveModal>` scroll area | `.liquid-row` / `.liquid-inset` / M3 `surface-container` / NB `nb-surface-alt` | **NEVER** place a `.glass-card` inside these lists (**Invariant 4: Anti-Double-Refraction**) |
| **Primary Commit / CTA Action** | Card footer or bottom of Tab 1 form | `<AdaptivePrimaryButton>` or Hold-to-Commit `.zn-hold-sheen` button (`min-h-[52px]`) | Brutalist `4px 4px 0 0` keycap depressor; Material tonal primary; Fluent luminous `155deg` glass CTA |
| **Forms / Editors / Confirmation Flows** | `<AdaptiveModal>` centered dialog (`max-w-md`) inside `.zn-backdrop-enter` | Single scroll region (`overflow-y-auto pr-1`) + `obsidian-input` + `AdaptiveSwitch` + Warning/Danger Banner | Use `data-force-white="true"` on dark/colored CTA buttons inside modals so Material Light Paper-mode text overrides never turn dark ink on colored buttons |
| **Live Clock / Focus / Fullscreen Canvas** | Dedicated immersive route/mode (`TheVoidView`) | `5×7` LED `buildPixelClockLayout`, 3-Band Stacked Clock, or 3D Flip Clock (`.zero-flip-top-anim` / `.zero-flip-bottom-anim`) | Flat `#111111`/`#F7F4EA` pixels in Brutalist (no glow blur); white-to-accent gradient + drop shadow in Fluent |
| **Settings → Theme Customizer** | Segmented `"Themes"` section inside Settings tab | Full **Theme Studio** (Section 15): 3 engine cards + Day/Night toggles + 8/6/9 palettes + Glass Strength live preview + Glow/Drift/GPU/Eco/FPS controls | Every generated app should expose Theme Studio so users can toggle Fluent, Material Day/Night, Neo-Brutalism Paper/Night, and GPU Safeguard at runtime |


---

## Appendix D: Segmented Bars, Sticky Board Hexes, 5x7 LED Bitmap Font & Core Module Code

Everything in Appendix D is reproduced verbatim from verified files in `zero-app` so a new application can reuse complex geometry and helpers without rewriting tables or missing subtle CSS interactions.

### D.1 Adaptive Segmented Sub-Tab Switcher (`SchedulesDonateView.tsx` lines 549–746)
When switching sections inside Settings, Analytics, or Library views, use a grid track (`grid-cols-4` or `grid-cols-5 gap-1 p-1`) whose outer frame and individual buttons transform cleanly per engine:

- **Outer Segmented Track Classes:**
  - **Neo-Brutalism:** `bg-[var(--nb-surface)] border-[2.5px] border-[var(--nb-border-color)] rounded-[10px] shadow-[3px_3px_0_0_var(--nb-shadow-color)] text-[11px] font-sans`
  - **Material Dusk:** `bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] rounded-full text-[11px] font-sans`
  - **Fluent Glass:** `liquid-track rounded-full text-[11px] font-sans`
  - **Bespoke / Classic Fallback:** `bg-black border border-neutral-800 rounded-md text-[11px] font-sans` (or `obsidian-shell-bar rounded-2xl text-[10px] font-mono`)

- **Individual Tab Button Classes (`py-2 min-h-[38px] truncate px-1`):**
  - **Neo-Brutalism Active:** `rounded-[7px] transition-all cursor-pointer bg-[var(--nb-pop)] text-[var(--nb-pop-ink)] border-2 border-[var(--nb-border-color)] font-extrabold shadow-[2px_2px_0_0_var(--nb-shadow-color)]`
  - **Neo-Brutalism Inactive:** `rounded-[7px] transition-all cursor-pointer text-[var(--nb-ink-secondary)] hover:bg-[var(--nb-pop-soft)] border-2 border-transparent font-bold`
  - **Material Dusk Active:** `rounded-full transition-colors bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-semibold`
  - **Material Dusk Inactive:** `rounded-full transition-colors text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)] font-medium`
  - **Fluent Glass Active:** `rounded-full font-medium liquid-spring liquid-pill-active font-semibold`
  - **Fluent Glass Inactive:** `rounded-full font-medium liquid-spring text-zinc-400 hover:text-white`
  - **Bespoke Active / Inactive:** `rounded-sm transition-colors duration-75 bg-blue-600 text-white font-semibold` vs `text-neutral-400 hover:text-white font-medium`

---

### D.2 Sticky Note & Workspace Card Color Matrix (`src/utils/zeroBoardStorage.ts` lines 1–55)
For freeform whiteboards, study notes, or sticky task cards where tinted notes need guaranteed readability across dark and light backgrounds, use these exact 5 semantic note themes:

```typescript
export type StickyColor = 'amber' | 'mint' | 'sky' | 'lavender' | 'rose';

export interface StickyColorTheme {
  id: StickyColor;
  label: string;
  bg: string;
  border: string;
  text: string;
  dot: string;
}

export const STICKY_COLOR_THEMES: Record<StickyColor, StickyColorTheme> = {
  amber: {
    id: 'amber',
    label: 'Amber',
    bg: 'rgba(254, 243, 199, 0.94)',
    border: 'rgba(217, 119, 6, 0.45)',
    text: '#451A03',
    dot: '#F59E0B',
  },
  mint: {
    id: 'mint',
    label: 'Mint',
    bg: 'rgba(209, 250, 229, 0.94)',
    border: 'rgba(5, 150, 105, 0.45)',
    text: '#064E3B',
    dot: '#10B981',
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    bg: 'rgba(224, 242, 254, 0.94)',
    border: 'rgba(2, 132, 199, 0.45)',
    text: '#0C4A6E',
    dot: '#0EA5E9',
  },
  lavender: {
    id: 'lavender',
    label: 'Lavender',
    bg: 'rgba(237, 233, 254, 0.94)',
    border: 'rgba(124, 58, 237, 0.45)',
    text: '#2E1065',
    dot: '#8B5CF6',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    bg: 'rgba(255, 228, 230, 0.94)',
    border: 'rgba(225, 29, 72, 0.45)',
    text: '#4C0519',
    dot: '#F43F5E',
  },
};

export const STICKY_COLOR_ORDER: StickyColor[] = ['amber', 'mint', 'sky', 'lavender', 'rose'];
```

---

### D.3 Complete Verbatim 5×7 LED Bitmap Font & SVG Layout Generator (`src/utils/pixelFont.ts`)
Drop this standalone module into `src/utils/pixelFont.ts` to render crisp LED matrix countdowns and telemetry clocks matching both the React web SVG (`PixelMatrixTimerSvg`) and Android native Kotlin `PixelClockView` (`VoidThemeVisuals.kt`):

```typescript
export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PixelClockLayout {
  normalizedText: string;
  totalCols: number;
  totalRows: number;
  rects: PixelRect[];
}

const PIXEL_ROWS = 7;

export const PIXEL_GLYPHS_5X7: Record<string, readonly string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['01110', '10001', '00001', '01110', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  ':': ['00', '11', '11', '00', '11', '11', '00'],
  '.': ['00', '00', '00', '00', '00', '11', '11'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
};

export function normalizePixelClockText(input: string): string {
  const upper = (input || '3:39 PM').trim().toUpperCase();
  let out = '';
  for (const ch of upper) {
    if (ch in PIXEL_GLYPHS_5X7) {
      out += ch;
    }
  }
  const cleaned = out.trim();
  return /[0-9]/.test(cleaned) ? cleaned : '3:39 PM';
}

export function buildPixelClockLayout(rawText: string, cellUnit = 1, gap = 0.16): PixelClockLayout {
  const normalizedText = normalizePixelClockText(rawText);
  const chars = Array.from(normalizedText);
  const rects: PixelRect[] = [];
  let cursorCol = 0;

  chars.forEach((ch, idx) => {
    const matrix = PIXEL_GLYPHS_5X7[ch] || PIXEL_GLYPHS_5X7[' '];
    const widthCols = matrix[0]?.length || 2;
    const pixelSize = cellUnit - gap;

    for (let r = 0; r < PIXEL_ROWS; r++) {
      const rowStr = matrix[r] || '';
      for (let c = 0; c < widthCols; c++) {
        if (rowStr[c] === '1') {
          rects.push({
            x: Number(((cursorCol + c) * cellUnit + gap * 0.5).toFixed(3)),
            y: Number((r * cellUnit + gap * 0.5).toFixed(3)),
            w: Number(pixelSize.toFixed(3)),
            h: Number(pixelSize.toFixed(3)),
          });
        }
      }
    }

    cursorCol += widthCols;
    if (idx < chars.length - 1) {
      cursorCol += ch === ':' || chars[idx + 1] === ':' ? 1 : 1.25;
    }
  });

  return {
    normalizedText,
    totalCols: Math.max(1, Number((cursorCol * cellUnit).toFixed(3))),
    totalRows: Number((PIXEL_ROWS * cellUnit).toFixed(3)),
    rects,
  };
}
```

---

### D.4 Verbatim Engine Registry & Two-Tier Card Entry (`src/themes/index.ts` & `src/components/ObsidianCard.tsx`)

#### `src/themes/index.ts`
```typescript
import { type CanonicalThemeId, type ThemeEngineDefinition } from './types';
import { fluentEngine } from './engine-fluent';
import { materialEngine } from './engine-material';
import { brutalistEngine } from './engine-brutalist';

export * from './types';
export { fluentEngine } from './engine-fluent';
export { materialEngine } from './engine-material';
export { brutalistEngine } from './engine-brutalist';
export { materialEngine as aeroEngine };
export { materialEngine as duskEngine };

export const THEME_ENGINES: Record<CanonicalThemeId, ThemeEngineDefinition> = {
  fluent: fluentEngine,
  material: materialEngine,
  brutalist: brutalistEngine,
  aetherial: fluentEngine,
  aero: materialEngine,
  dusk: materialEngine,
};

export const AVAILABLE_THEMES: readonly ThemeEngineDefinition[] = [
  fluentEngine,
  materialEngine,
  brutalistEngine,
] as const;

export function normalizeThemeId(raw?: string | null): CanonicalThemeId {
  if (!raw) return 'brutalist';
  const cleaned = raw.toLowerCase().trim();
  if (
    cleaned === 'brutalist' ||
    cleaned === 'neobrutal' ||
    cleaned === 'neo-brutal' ||
    cleaned === 'neo_brutal' ||
    cleaned === 'neo-brutalist' ||
    cleaned === 'neo_brutalist' ||
    cleaned === 'neobrutalism' ||
    cleaned === 'neo_brutalism' ||
    cleaned === 'neo-brutalism'
  ) {
    return 'brutalist';
  }
  if (
    cleaned === 'fluent' ||
    cleaned === 'fluent_glass' ||
    cleaned === 'glass' ||
    cleaned === 'liquid_glass' ||
    cleaned === 'acrylic'
  ) {
    return 'fluent';
  }
  if (
    cleaned === 'material' ||
    cleaned === 'material_dusk' ||
    cleaned === 'material-you' ||
    cleaned === 'material_you' ||
    cleaned === 'aero' ||
    cleaned === 'aero_ui' ||
    cleaned === 'aeroui' ||
    cleaned === 'light' ||
    cleaned === 'dusk' ||
    cleaned === 'twilight' ||
    cleaned === 'night'
  ) {
    return 'material';
  }
  if (cleaned === 'aetherial' || cleaned === 'aetherial_focus' || cleaned === 'cosmic') {
    return 'aetherial';
  }
  return 'fluent';
}
```

#### `src/components/ObsidianCard.tsx`
```tsx
import React, { type CSSProperties, type FormEventHandler, type ReactNode } from 'react';
import { type AccentKey } from './ProfileAvatar';
import { GlassCard } from './GlassCard';

export interface ObsidianCardProps {
  accent?: AccentKey;
  forceAccent?: boolean;
  accentOverride?: { hex: string; rgb: string };
  headerContent: ReactNode;
  footerContent?: ReactNode;
  overlays?: ReactNode;
  ambientGlow?: boolean;
  fullWidth?: boolean;
  staggerIndex?: number;
  className?: string;
  headerClassName?: string;
  footerClassName?: string;
  style?: CSSProperties;
  onClick?: (e?: React.SyntheticEvent) => void;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  asButton?: boolean;
  disabled?: boolean;
  title?: string;
  'aria-label'?: string;
  'data-amoled-banner'?: string;
  'data-restricted-guide'?: string;
}

export const ObsidianCard: React.FC<ObsidianCardProps> = (props) => {
  return <GlassCard {...props} />;
};

export const ZeroCard = ObsidianCard;
```

---

### D.5 Post-Scaffold Static Audit Commands for AI Agents
Run these checks in the new repository once your app components are wired:
1. **Type Check:** `npx tsc -b` (or `npm run build`) must succeed cleanly with zero unused symbols or missing context properties.
2. **Search for Inline Background Leaks:** Ensure components do **not** pass inline `style={{ backgroundColor: ..., boxShadow: ... }}` into `<ObsidianCard>` / `<GlassCard>` expecting it to render (`GlassCard.tsx` strips those keys intentionally; use semantic CSS tokens or engine classes instead).
3. **Search for Nested Blur Leaks:** Verify no inner child inside `.glass-card`, `.obsidian-card`, or `.modal-glass` uses Tailwind `backdrop-blur-*` (`backdrop-filter` is strictly forbidden inside cards per **Invariant 4**).
4. **Verify White-Text Contrast Escape Hatches:** On buttons with solid colored fills (`bg-emerald-600`, `bg-sky-600`, `bg-blue-600`, `bg-red-600`, or `var(--accent-primary)`), add `data-force-white="true"` so light themes (`Material Porcelain` / `Neo-Brutalism Paper`) keep button ink legible (`#FFFFFF` or `--md-sys-color-on-primary`).


---

## Appendix E: Full Verbatim `src/index.css`, Runtime Store (`interfaceStyleStore.ts`) & Identity Badges

### E.1 Complete Verbatim `src/index.css`
Drop this directly into `src/index.css` in any new project so safe-area tokens, Antigravity motion curves, GPU safeguard overrides, radial dial containment, and 3D flip clock animations work identically out of the box:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
  --zero-safe-top: max(env(safe-area-inset-top, 0px), var(--safe-area-inset-top, 0px));
  --zero-safe-bottom: max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px));
  --zero-safe-left: max(env(safe-area-inset-left, 0px), var(--safe-area-inset-left, 0px));
  --zero-safe-right: max(env(safe-area-inset-right, 0px), var(--safe-area-inset-right, 0px));

  /* Core UI variables defaulting to isolated bridge tokens */
  --bg-primary: #000000;
  --bg-secondary: #0b0b10;
  --bg-surface: #0b0b10;
  --surface-tonal: #101018;
  --bg-surface-hover: #13131c;
  --bg-elevated: #101018;
  --bg-modal: #08080c;
  --bg-nav: rgba(0, 0, 0, 0.96);
  --bg-input: #08080c;

  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
  --text-muted: #71717a;
  --text-on-accent: #000000;

  --accent-primary: #00f0ff;
  --accent-soft: rgba(0, 240, 255, 0.12);
  --accent-border: rgba(0, 240, 255, 0.48);

  --status-success: #34d399;
  --status-warning: #fbbf24;
  --status-danger: #f87171;

  --border-subtle: #18181f;
  --border-strong: #272733;
  --border-specular: #18181f;

  --radius-card: 14px;
  --radius-pill: 9999px;
  --radius-btn: 10px;

  /* Spring Physics Curves */
  --spring-smooth: cubic-bezier(0.16, 1, 0.3, 1);
  --spring-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  padding: 0;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-weight: 400;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  transition: background-color 220ms cubic-bezier(0.16, 1, 0.3, 1), color 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

h1, h2, h3, h4, .font-display, .font-heading, .liquid-metric {
  font-family: 'Space Grotesk Variable', 'Space Grotesk', system-ui, -apple-system, sans-serif;
  letter-spacing: -0.02em;
}

button:focus-visible,
[role="button"]:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--accent-primary, #f43f5e);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* ==========================================================================
   ANTIGRAVITY SPATIAL MOTION & MICRO-INTERACTION SYSTEM
   (Compositor-Only Transform/Opacity — Zero Layout Thrash / Zero Glow Loops)
   ========================================================================== */
@keyframes fadeIn {
  from { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.99); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes znBackdropFade {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes znViewEnter {
  from { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.992); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes znStaggerRise {
  from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.985); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes znDialSettle {
  from { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.95); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes znModalRise {
  from { opacity: 0; transform: translate3d(0, 12px, 0) scale(0.97); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes znHoldSheenSweep {
  0% { transform: translate3d(-120%, 0, 0) skewX(-18deg); }
  100% { transform: translate3d(260%, 0, 0) skewX(-18deg); }
}

.animate-fadeIn { animation: fadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) both; }
.zn-backdrop-enter { animation: znBackdropFade 0.18s cubic-bezier(0.16, 1, 0.3, 1) both; }
.zn-view-enter { animation: znViewEnter 0.24s cubic-bezier(0.16, 1, 0.3, 1) both; }
.zn-stagger-item {
  animation: znStaggerRise 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: min(calc(var(--zn-stagger-idx, 0) * 40ms), 240ms);
}
.zn-dial-enter { animation: znDialSettle 0.36s cubic-bezier(0.16, 1, 0.3, 1) both; }
.zn-modal-enter { animation: znModalRise 0.24s cubic-bezier(0.16, 1, 0.3, 1) both; }
.zn-hold-sheen { animation: znHoldSheenSweep 1.15s cubic-bezier(0.4, 0, 0.2, 1) infinite; }

@media (hover: hover) {
  .zn-hover-float {
    transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.18s ease, border-color 0.18s ease;
  }
  .zn-hover-float:hover { transform: translate3d(0, -2px, 0); }
  .zn-hover-float:active { transform: translate3d(0, 0, 0) scale(0.975); }
}

html[data-gpu-safeguard="true"] .animate-fadeIn,
html[data-gpu-safeguard="true"] .animate-ping,
html[data-gpu-safeguard="true"] .animate-pulse,
html[data-gpu-safeguard="true"] .animate-bounce,
html[data-gpu-safeguard="true"] .zn-backdrop-enter,
html[data-gpu-safeguard="true"] .zn-view-enter,
html[data-gpu-safeguard="true"] .zn-stagger-item,
html[data-gpu-safeguard="true"] .zn-dial-enter,
html[data-gpu-safeguard="true"] .zn-modal-enter,
html[data-gpu-safeguard="true"] .zn-hold-sheen {
  animation: none !important;
}

.zero-app-shell {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}

/* Dial wheel GPU compositing & thermal optimization during touch drag */
.zero-dial-surface { contain: layout style paint; touch-action: none; }
.zero-dial-knob-layer { transform-origin: center center; }
.zero-dial-knob-thumb { transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1); }
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-knob-layer { will-change: transform; }
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-knob-thumb { transform: translateX(-50%) scale(1.26); }
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-knob-layer,
.zero-dial-surface[data-dial-dragging="true"] .zero-dial-arc { transition: none !important; }

.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

@keyframes zeroFlipTopDown {
  0% { transform: rotateX(0deg); }
  100% { transform: rotateX(-90deg); }
}
@keyframes zeroFlipBottomDown {
  0% { transform: rotateX(90deg); }
  100% { transform: rotateX(0deg); }
}
.zero-flip-top-anim {
  transform-origin: 50% 100%;
  backface-visibility: hidden;
  animation: zeroFlipTopDown 0.18s cubic-bezier(0.4, 0, 1, 1) forwards;
}
.zero-flip-bottom-anim {
  transform-origin: 50% 0%;
  backface-visibility: hidden;
  transform: rotateX(90deg);
  animation: zeroFlipBottomDown 0.2s cubic-bezier(0, 0, 0.2, 1) 0.17s forwards;
}

@media (prefers-reduced-motion: reduce) {
  .zero-flip-top-anim,
  .zero-flip-bottom-anim {
    animation: none !important;
    transform: none !important;
  }
}
```

---

### E.2 Complete Verbatim `src/context/interfaceStyleStore.ts`
Separating this store from `InterfaceStyleContext.tsx` guarantees Vite React Fast Refresh safety and shares `AMOLED_ACCENTS`, `isAmoledAccent`, `applyGlassTokens`, `InterfaceStyleContextValue`, `useInterfaceStyle`, and `useTheme` across the entire UI:

```typescript
import { createContext, useContext } from 'react';
import {
  type CanonicalThemeId,
  type MaterialAppearanceMode,
  type BrutalistAppearanceMode,
  type BrutalistPaletteId,
  type AccentColorId,
  type InterfaceStyle,
  type ThemeEngineDefinition,
  AVAILABLE_THEMES,
  normalizeThemeId,
} from '../themes';
import type { ClassicPreset, M3Palette } from '../types';

export type {
  CanonicalThemeId,
  MaterialAppearanceMode,
  BrutalistAppearanceMode,
  BrutalistPaletteId,
  AccentColorId,
  InterfaceStyle,
  ThemeEngineDefinition,
};
export { AVAILABLE_THEMES, normalizeThemeId };
export type GlassEngineType = 'acrylic' | 'eco';
export type AeroPaletteId = 'orange' | 'espresso' | 'teal' | 'sage' | 'plum' | 'ochre';

export interface AmoledAccent {
  id: AccentColorId;
  name: string;
  subtitle: string;
  color: string;
  glow: string;
  bg: string;
}

export const AMOLED_ACCENTS: readonly AmoledAccent[] = [
  { id: 'crimson', name: 'Rose Coral', subtitle: 'Neon Coral Ruby', color: '#F43F5E', glow: 'rgba(244, 63, 94, 0.40)', bg: '#4C0519' },
  { id: 'emerald', name: 'Neon Emerald', subtitle: 'Mint Phosphor', color: '#10B981', glow: 'rgba(16, 185, 129, 0.40)', bg: '#022C22' },
  { id: 'silver', name: 'Ice Platinum', subtitle: 'Monochrome Specular', color: '#E2E8F0', glow: 'rgba(226, 232, 240, 0.35)', bg: '#0F172A' },
  { id: 'azure', name: 'Liquid Sapphire', subtitle: 'Deep Arctic Sapphire', color: '#0EA5E9', glow: 'rgba(14, 165, 233, 0.40)', bg: '#082F49' },
  { id: 'amber', name: 'Sunset Amber', subtitle: 'Golden Ember', color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.35)', bg: '#451A03' },
  { id: 'purple', name: 'Cosmic Violet', subtitle: 'Ultraviolet', color: '#A855F7', glow: 'rgba(168, 85, 247, 0.35)', bg: '#3B0764' },
  { id: 'indigo', name: 'Electric Indigo', subtitle: 'Royal Twilight', color: '#6366F1', glow: 'rgba(99, 102, 241, 0.35)', bg: '#1E1B4B' },
  { id: 'lime', name: 'Laser Volt', subtitle: 'Acid Lime', color: '#84CC16', glow: 'rgba(132, 204, 22, 0.35)', bg: '#1A2E05' },
] as const;

export function isAmoledAccent(val: unknown): val is AccentColorId {
  return typeof val === 'string' && (AMOLED_ACCENTS.some((a) => a.id === val) || val === 'cyan');
}

export function applyGlassTokens(root: HTMLElement, strength: number): void {
  const clamped = Math.max(0.05, Math.min(1, Math.round(strength * 100) / 100));
  const bgAlpha = (0.05 + clamped * 0.67).toFixed(3);
  const blurPx = Math.round(6 + clamped * 26);
  const satPct = Math.round(145 + clamped * 55);
  const brightPct = (1.02 + clamped * 0.06).toFixed(3);
  const specularAlpha = (0.10 + clamped * 0.28).toFixed(3);
  const specularRim = (0.20 + clamped * 0.65).toFixed(3);
  const fresnelTop = (0.16 + clamped * 0.22).toFixed(3);
  const fresnelEdge = (0.07 + clamped * 0.11).toFixed(3);
  const fresnelBottom = (0.03 + clamped * 0.06).toFixed(3);
  const sheenTop = (0.06 + clamped * 0.08).toFixed(3);
  const sheenMid = (0.02 + clamped * 0.025).toFixed(3);
  const insetAlpha = (0.12 + clamped * 0.52).toFixed(3);
  const rowAlpha = (0.08 + clamped * 0.44).toFixed(3);
  const dockAlpha = (0.34 + clamped * 0.50).toFixed(3);
  const dockBlurPx = Math.round(14 + clamped * 14);
  const dialAlpha = (0.20 + clamped * 0.48).toFixed(3);
  const pillAlpha = (0.05 + clamped * 0.05).toFixed(3);
  const pillHoverAlpha = (0.10 + clamped * 0.06).toFixed(3);
  const glowMult = (0.24 + clamped * 0.68).toFixed(3);
  const modalBgAlpha = (0.74 + clamped * 0.20).toFixed(3);
  const modalBlurPx = Math.round(18 + clamped * 12);
  const textShadowRule =
    clamped < 0.30
      ? `0 1px 4px rgba(0, 0, 0, ${(0.85 * (1 - clamped / 0.30)).toFixed(2)})`
      : '0 1px 10px rgba(0, 0, 0, 0.22)';

  root.style.setProperty('--glass-opacity', clamped.toString());
  root.style.setProperty('--glass-surface-bg', `rgba(18, 22, 32, ${bgAlpha})`);
  root.style.setProperty('--bg-surface', `rgba(18, 22, 32, ${bgAlpha})`);
  root.style.setProperty('--surface-tonal', `rgba(26, 32, 46, ${(0.12 + clamped * 0.64).toFixed(3)})`);
  root.style.setProperty('--bg-surface-hover', `rgba(30, 38, 54, ${(0.10 + clamped * 0.62).toFixed(3)})`);
  root.style.setProperty('--bg-elevated', `rgba(24, 30, 44, ${(0.12 + clamped * 0.64).toFixed(3)})`);
  root.style.setProperty('--surface-blur', `blur(${blurPx}px) saturate(${satPct}%) brightness(${brightPct})`);
  root.style.setProperty('--glass-blur', `${blurPx}px`);
  root.style.setProperty('--border-specular', `rgba(255, 255, 255, ${specularAlpha})`);
  root.style.setProperty('--border-subtle', `rgba(255, 255, 255, ${(0.05 + clamped * 0.11).toFixed(3)})`);
  root.style.setProperty('--glass-fresnel-top', `rgba(255, 255, 255, ${fresnelTop})`);
  root.style.setProperty('--glass-fresnel-edge', `rgba(255, 255, 255, ${fresnelEdge})`);
  root.style.setProperty('--glass-fresnel-bottom', `rgba(255, 255, 255, ${fresnelBottom})`);
  root.style.setProperty('--glass-sheen-top', `rgba(255, 255, 255, ${sheenTop})`);
  root.style.setProperty('--glass-sheen-mid', `rgba(196, 220, 255, ${sheenMid})`);
  root.style.setProperty('--glass-specular-opacity', specularRim);
  root.style.setProperty('--glass-inset-bg', `rgba(24, 30, 44, ${insetAlpha})`);
  root.style.setProperty('--glass-row-bg', `rgba(15, 19, 28, ${rowAlpha})`);
  root.style.setProperty('--glass-dock-bg', `rgba(12, 16, 26, ${dockAlpha})`);
  root.style.setProperty('--glass-dock-blur', `blur(${dockBlurPx}px) saturate(${Math.min(200, satPct + 15)}%) brightness(1.05)`);
  root.style.setProperty('--glass-dial-bg', `rgba(14, 18, 28, ${dialAlpha})`);
  root.style.setProperty('--glass-pill-bg', `rgba(255, 255, 255, ${pillAlpha})`);
  root.style.setProperty('--glass-pill-hover-bg', `rgba(255, 255, 255, ${pillHoverAlpha})`);
  root.style.setProperty('--glass-glow-mult', glowMult);
  root.style.setProperty('--glass-modal-bg', `rgba(11, 14, 22, ${modalBgAlpha})`);
  root.style.setProperty('--glass-modal-blur', `blur(${modalBlurPx}px) saturate(190%) brightness(1.04)`);
  root.style.setProperty('--glass-text-shadow', textShadowRule);
}

export interface InterfaceStyleContextValue {
  theme: CanonicalThemeId;
  setTheme: (next: InterfaceStyle) => void;
  restartWithTheme: (next: InterfaceStyle) => void;
  accent: AccentColorId;
  setAccent: (next: AccentColorId) => void;
  interfaceStyle: InterfaceStyle;
  setInterfaceStyle: (next: InterfaceStyle) => void;
  style: InterfaceStyle;
  setStyle: (next: InterfaceStyle) => void;
  activeEngine: ThemeEngineDefinition;
  availableThemes: readonly ThemeEngineDefinition[];
  engine: string;
  setEngine: (next: string) => void;
  isOnyx: boolean;
  isFintech: boolean;
  isClassic: boolean;
  isClassicV2: boolean;
  isTrantor: boolean;
  isMaterialYou: boolean;
  isFluent: boolean;
  isFluentGlass: boolean;
  isLiquidGlass: boolean;
  isAetherial: boolean;
  isMaterial: boolean;
  materialMode: MaterialAppearanceMode;
  setMaterialMode: (mode: MaterialAppearanceMode) => void;
  isAero: boolean;
  isDusk: boolean;
  aeroPalette: AeroPaletteId;
  setAeroPalette: (palette: AeroPaletteId) => void;
  aeroAccentColor: string;
  isBrutalist: boolean;
  brutalistMode: BrutalistAppearanceMode;
  setBrutalistMode: (mode: BrutalistAppearanceMode) => void;
  brutalistPalette: BrutalistPaletteId;
  setBrutalistPalette: (palette: BrutalistPaletteId) => void;
  isMinimalist: boolean;
  isBespoke: boolean;
  classicPreset: ClassicPreset;
  setClassicPreset: (p: ClassicPreset) => void;
  m3Palette: M3Palette;
  setM3Palette: (p: M3Palette) => void;
  amoled: boolean;
  setAmoled: (a: boolean) => void;
  materialYouSeed: string;
  setMaterialYouSeed: (s: any) => void;
  materialYouAmoled: boolean;
  setMaterialYouAmoled: (a: boolean) => void;
  fluentOrbIntensity: number;
  setFluentOrbIntensity: (i: number) => void;
  fluentGlassStrength: number;
  setFluentGlassStrength: (s: number) => void;
  gpuThermalSafeguard: boolean;
  setGpuThermalSafeguard: (enabled: boolean) => void;
  ambientDriftEnabled: boolean;
  setAmbientDriftEnabled: (enabled: boolean) => void;
  glassEngine: GlassEngineType;
  setGlassEngine: (engine: GlassEngineType) => void;
  targetFps: number;
  setTargetFps: (fps: number) => void;
  fluentBlurStrength: number;
  setFluentBlurStrength: (b: number) => void;
  fluentSpecularHighlight: number;
  setFluentSpecularHighlight: (s: number) => void;
  minimalistBorderWidth: string;
  setMinimalistBorderWidth: (b: string) => void;
  minimalistTypography: string;
  setMinimalistTypography: (t: string) => void;
  minimalistTelemetryDensity: string;
  setMinimalistTelemetryDensity: (d: string) => void;
  classicV2Surface: string;
  setClassicV2Surface: (s: string) => void;
  classicV2Accent: string;
  setClassicV2Accent: (a: string) => void;
  trantorSurface: string;
  setTrantorSurface: (s: string) => void;
  trantorAccent: string;
  setTrantorAccent: (a: string) => void;
}

export const InterfaceStyleContext = createContext<InterfaceStyleContextValue | undefined>(undefined);

export function useInterfaceStyle(): InterfaceStyleContextValue {
  const context = useContext(InterfaceStyleContext);
  if (!context) {
    throw new Error('useInterfaceStyle must be used within an InterfaceStyleProvider');
  }
  return context;
}

export const useTheme = useInterfaceStyle;
```

---

### E.3 Achievement Tiers & Identity Card System (`AchievementBadgeChip.tsx` & `ZeroProfilePreviewCard.tsx`)
When a new app includes user profiles, ranks, streaks, or achievements, use the 7 curated tier palettes (`TIER_STYLES`) and the 3-column Identity Card anatomy (`Emblem Well + Callsign/Rank Badge/Subtitle + Target KPI Box`):

1. **7 Badge Tier Palettes (`gold | emerald | cyan | indigo | amber | rose | platinum`):**
   - Each tier defines `unlockedBox`, `pill`, `iconBg`, `bar`, and `label` classes (e.g., `gold`: `from-amber-300/20 via-yellow-500/15 to-amber-600/20 border-amber-300/80 shadow-[0_0_20px_rgba(251,191,36,0.28)]`; `platinum`: `from-white/15 via-zinc-300/10 to-amber-200/15 border-white/80`; `emerald/cyan/indigo/amber/rose`: semantic `-950/40` background with `-400/15` pill and `-400 text-black` icon square).
2. **`ZeroSupporterGoldenBadge` Brutalist Override (`data-gold-badge="true"`):**
   - Renders `rounded-[6px] font-mono font-extrabold uppercase tracking-wider` with `var(--nb-pop)` / `var(--nb-pop-secondary)`, `2px solid var(--nb-border-color)`, and `2px 2px 0 0 var(--nb-shadow-color)`.
3. **`ZeroProfilePreviewCard` 3-Column Identity Card:**
   - Left: `w-14 h-14` (`rounded-[10px]` Brutalist / `rounded-2xl` M3/Fluent) displaying `<ZeroEmblemIcon emblem={emblem} size={28} />` (`opacity={0.32}` Brutalist bg layer vs `0.22` standard).
   - Center: Uppercase display callsign + rank pill + `@handle • #Mission`.
   - Right: High-contrast `tabular-nums` Target KPI box (`rounded-[10px]` bordered box in Brutalist / M3 tonal container / `.liquid-inset` in Fluent).


---

## Appendix F: Complete Verbatim Core Primitives (`GlassCard.tsx`, `AmbientBackground.tsx`, `LiquidDock.tsx`)

Copy these three battle-tested React UI primitives directly into `src/components/` in any new application so two-tier cards, compositor-strict ambient backgrounds, and floating multi-engine navigation docks behave identically to `zero-app`.

### F.1 Complete Verbatim `src/components/GlassCard.tsx`
```tsx
import React, { type CSSProperties } from 'react';
import type { ObsidianCardProps } from './ObsidianCard';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

export type GlassCardProps = ObsidianCardProps;

/**
 * Adaptive Surface Card:
 * - Fluent Glass: Frosted acrylic glass with subtle specular highlight
 * - Material Dusk: Material 3 tonal filled container (no specular glare)
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  headerContent,
  footerContent,
  overlays,
  ambientGlow: _ambientGlow = false,
  fullWidth = true,
  staggerIndex,
  className = '',
  headerClassName,
  footerClassName,
  style,
  onClick,
  onSubmit,
  asButton = false,
  disabled = false,
  title,
  'aria-label': ariaLabel,
  'data-amoled-banner': dataAmoledBanner,
  'data-restricted-guide': dataRestrictedGuide,
}) => {
  const { isMaterial, isBrutalist } = useInterfaceStyle();
  const isFlatEngine = isMaterial || isBrutalist;
  const resolvedHeaderClass = headerClassName ?? 'p-4 sm:p-5';
  const resolvedFooterClass = footerClassName ?? 'px-4 sm:px-5 py-3';
  const widthClass = fullWidth ? 'w-full' : '';

  const interactiveClasses =
    onClick && !disabled
      ? 'cursor-pointer liquid-spring zn-hover-float hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]'
      : '';

  const staggerClass = typeof staggerIndex === 'number' ? 'zn-stagger-item' : '';

  const sharedClassName = `relative flex flex-col justify-between ${widthClass} ${
    isBrutalist ? 'rounded-[12px]' : isMaterial ? 'rounded-[20px]' : 'rounded-[22px]'
  } overflow-hidden liquid-glass font-sans ${staggerClass} ${interactiveClasses} ${className}`;

  // Strip opaque classic/bespoke style overrides so active theme surface styling stays clean
  const cleanedStyle: CSSProperties | undefined = style
    ? (() => {
        const {
          background: _bg,
          backgroundColor: _bgc,
          border: _b,
          borderColor: _bc,
          boxShadow: _bs,
          ...rest
        } = style;
        return rest;
      })()
    : undefined;

  const passthroughStyle: CSSProperties | undefined =
    typeof staggerIndex === 'number'
      ? {
          ...cleanedStyle,
          '--zn-stagger-idx': staggerIndex,
        } as CSSProperties
      : cleanedStyle;

  const innerMarkup = (
    <>
      {/* Top Specular Optical Highlight Rim (Fluent Glass only) */}
      {!isFlatEngine && (
        <>
          <div
            aria-hidden="true"
            className="absolute top-0 left-4 right-4 h-[1px] pointer-events-none z-20"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 18%, rgba(255,255,255,0.78) 50%, rgba(255,255,255,0.28) 82%, transparent 100%)',
              opacity: 'var(--glass-specular-opacity, 0.525)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-10 rounded-[inherit]"
            style={{
              background:
                'radial-gradient(120% 60% at 14% 0%, rgba(255,255,255,0.06) 0%, transparent 55%)',
            }}
          />
        </>
      )}

      {overlays}

      {/* Tier 1: Primary Content */}
      <div className={`relative z-10 ${resolvedHeaderClass}`}>{headerContent}</div>

      {/* Tier 2: Footer Strip */}
      {footerContent && (
        <div
          className="relative z-10 shrink-0 border-t"
          style={{
            borderColor: isBrutalist
              ? 'var(--nb-border-color, #111111)'
              : isMaterial
              ? 'var(--md-sys-color-outline-variant)'
              : 'rgba(255,255,255,0.08)',
            borderTopWidth: isBrutalist ? '2px' : undefined,
            backgroundColor: isBrutalist
              ? 'var(--nb-surface-alt, #F6ECDA)'
              : isMaterial
              ? 'var(--md-sys-color-surface-container)'
              : 'var(--glass-row-bg, rgba(0, 0, 0, 0.35))',
          }}
        >
          <div className={resolvedFooterClass}>{footerContent}</div>
        </div>
      )}
    </>
  );

  if (onSubmit) {
    return (
      <form
        onSubmit={onSubmit}
        onClick={onClick}
        title={title}
        aria-label={ariaLabel}
        data-obsidian-card="true"
        data-liquid-card="true"
        data-amoled-banner={dataAmoledBanner}
        data-restricted-guide={dataRestrictedGuide}
        className={sharedClassName}
        style={passthroughStyle}
      >
        {innerMarkup}
      </form>
    );
  }

  if (asButton && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title}
        aria-label={ariaLabel}
        data-obsidian-card="true"
        data-liquid-card="true"
        data-amoled-banner={dataAmoledBanner}
        data-restricted-guide={dataRestrictedGuide}
        className={`items-stretch text-left ${sharedClassName}`}
        style={passthroughStyle}
      >
        {innerMarkup}
      </button>
    );
  }

  return (
    <div
      onClick={disabled ? undefined : onClick}
      onKeyDown={
        onClick && !disabled
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      title={title}
      aria-label={ariaLabel}
      data-obsidian-card="true"
      data-liquid-card="true"
      data-amoled-banner={dataAmoledBanner}
      data-restricted-guide={dataRestrictedGuide}
      className={sharedClassName}
      style={passthroughStyle}
    >
      {innerMarkup}
    </div>
  );
};
```

---

### F.2 Complete Verbatim `src/components/AmbientBackground.tsx`
```tsx
import React, { memo } from 'react';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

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
```

---

### F.3 Complete Verbatim `src/components/LiquidDock.tsx` *(Customize `TABS` & Grid Column Count)*
To adapt `LiquidDock` to any new application with 3–5 routes, update `ZeroNavTab`, `TABS`, the `<div className="grid grid-cols-5 ...">` column count in Material/Brutalist mode (e.g., `grid-cols-3`, `grid-cols-4`, or `grid-cols-5`), and the icon switch inside `TABS.map(...)` (note `translate3d(${activeIdx * 54}px, 0, 0)` works automatically for any number of `48px` buttons with `6px` gap):

```tsx
import React from 'react';
import { Timer, Heart, Settings, BarChart3, LayoutGrid } from '../icons';
import { haptics } from '../utils/haptics';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

export type ZeroNavTab = 'dial' | 'dashboard' | 'zerotube' | 'schedules' | 'support';

interface LiquidDockProps {
  activeTab: ZeroNavTab;
  ticketCount?: number;
  onSelectTab: (tab: ZeroNavTab) => void;
}

const TABS: Array<{ id: ZeroNavTab; label: string }> = [
  { id: 'dial', label: 'Focus' },
  { id: 'dashboard', label: 'Insights' },
  { id: 'zerotube', label: 'Zero Studio' },
  { id: 'schedules', label: 'Settings & OS' },
  { id: 'support', label: 'Support' },
];

export const LiquidDock: React.FC<LiquidDockProps> = React.memo(function LiquidDock({
  activeTab,
  ticketCount: _ticketCount,
  onSelectTab,
}) {
  const { isMaterial, isBrutalist } = useInterfaceStyle();
  const isFlatDock = isMaterial || isBrutalist;
  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav
      aria-label="Primary Navigation"
      className={
        isFlatDock
          ? 'fixed left-3 right-3 z-40 max-w-md mx-auto pointer-events-auto'
          : 'fixed left-0 right-0 z-40 flex justify-center pointer-events-none'
      }
      style={{ bottom: 'calc(16px + var(--zero-safe-bottom))' }}
    >
      <div
        className={`liquid-dock relative overflow-hidden pointer-events-auto ${
          isBrutalist
            ? 'p-1.5 rounded-[14px]'
            : isMaterial
            ? 'p-1.5 rounded-3xl'
            : 'p-1.5 rounded-full inline-flex'
        }`}
        style={
          !isFlatDock
            ? {
                background: 'rgba(12, 12, 16, 0.72)',
                backdropFilter: 'blur(24px) saturate(180%)',
                WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(255, 255, 255, 0.06), 0 12px 32px -4px rgba(0, 0, 0, 0.65)',
              }
            : undefined
        }
      >
        <div
          className={
            isFlatDock
              ? `grid grid-cols-5 relative ${isBrutalist ? 'gap-1' : ''}`
              : 'flex items-center gap-1.5 relative'
          }
        >
          {/* Active Destination Indicator: Floating Frosted Glass Circle in Fluent Glass only */}
          {!isFlatDock && (
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 w-12 h-12 pointer-events-none"
              style={{
                transform: `translate3d(${activeIdx * 54}px, 0, 0)`,
                transition: 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
              }}
            >
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    'linear-gradient(160deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 52%, rgba(255, 255, 255, 0.13) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.30)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.10), 0 4px 16px -2px rgba(0, 0, 0, 0.45)',
                }}
              />
            </div>
          )}

          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const iconColor = isBrutalist
              ? active
                ? 'var(--nb-pop-ink, #111111)'
                : 'var(--nb-ink-secondary, #27272A)'
              : isMaterial
              ? active
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-surface-variant)'
              : active
              ? '#FFFFFF'
              : 'rgba(255, 255, 255, 0.72)';
            const labelColor = isBrutalist
              ? active
                ? 'var(--nb-pop-ink, #111111)'
                : 'var(--nb-ink-secondary, #27272A)'
              : isMaterial
              ? active
                ? 'var(--md-sys-color-on-surface)'
                : 'var(--md-sys-color-on-surface-variant)'
              : undefined;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  haptics.tick(900);
                  onSelectTab(tab.id);
                }}
                aria-label={tab.label}
                title={tab.label}
                aria-current={active ? 'page' : undefined}
                className={`relative z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none liquid-spring ${
                  isBrutalist
                    ? 'min-h-[48px] flex-col py-1.5 px-1 rounded-[9px]'
                    : isMaterial
                    ? 'min-h-[48px] flex-col py-1.5 px-1 rounded-2xl'
                    : `w-12 h-12 rounded-full ${active ? 'text-white' : 'text-white/75 hover:text-white'}`
                }`}
                style={
                  isBrutalist && active
                    ? {
                        backgroundColor: 'var(--nb-pop, #FFE500)',
                        border: '2px solid var(--nb-border-color, #111111)',
                        boxShadow: '2px 2px 0 0 var(--nb-shadow-color, #111111)',
                      }
                    : isBrutalist
                    ? { border: '2px solid transparent' }
                    : !isMaterial
                    ? { border: '1px solid transparent' }
                    : undefined
                }
              >
                <div
                  className={
                    isMaterial
                      ? 'relative flex items-center justify-center w-14 h-7 rounded-full overflow-hidden'
                      : 'relative flex items-center justify-center'
                  }
                  style={
                    isBrutalist
                      ? {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -0.5px, 0)' : 'translate3d(0, 0, 0)',
                          transition: 'transform 0.14s cubic-bezier(0.16, 1, 0.3, 1), color 0.14s ease',
                        }
                      : isMaterial
                      ? {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -1px, 0) scale(1.06)' : 'translate3d(0, 0, 0) scale(1)',
                          transition: 'transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.18s ease',
                        }
                      : {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -0.5px, 0) scale(1.08)' : 'translate3d(0, 0, 0) scale(1)',
                          transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.18s ease',
                        }
                  }
                >
                  {isMaterial && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary-container)',
                        opacity: active ? 1 : 0,
                        transform: active ? 'scaleX(1)' : 'scaleX(0.55)',
                        transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease',
                      }}
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center">
                    {tab.id === 'dial' && <Timer size={18} strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85} />}
                    {tab.id === 'dashboard' && <BarChart3 size={18} strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85} />}
                    {tab.id === 'zerotube' && <LayoutGrid size={18} strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85} />}
                    {tab.id === 'schedules' && <Settings size={18} strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85} />}
                    {tab.id === 'support' && (
                      <Heart size={18} strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85} fill={active ? 'currentColor' : 'none'} />
                    )}
                  </span>
                </div>
                {isFlatDock && (
                  <span
                    className={`text-[10px] mt-1 tracking-tight whitespace-nowrap font-sans transition-opacity duration-150 ${
                      isBrutalist
                        ? active
                          ? 'font-extrabold opacity-100'
                          : 'font-bold opacity-90'
                        : active
                        ? 'font-bold opacity-100'
                        : 'font-medium opacity-85'
                    }`}
                    style={labelColor ? { color: labelColor } : undefined}
                  >
                    {tab.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
});
```
