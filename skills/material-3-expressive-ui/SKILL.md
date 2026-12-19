---
name: material-3-expressive-ui
description: Build and review UIs using Google Material 3 Expressive (M3E). Includes exact m3.material.io motion physics springs & web cubic-bezier conversions, 10-level corner radius scale, 35-shape library & morphing rules, 30-style emphasized typography scale, 26+ tonal color roles, 8dp spacing scale, 5 adaptive breakpoints, state layers, and expressive components.
metadata:
  source: https://m3.material.io/blog/building-with-m3-expressive
  updated: 2026-12-19
  version: 3.0.0
---

# Material 3 Expressive (M3E) UI Skill

Material 3 Expressive is Google's evolution of Material Design 3, grounded in **46 UX studies with 18,000+ participants**. Users spot key actions up to **4× faster** when UIs combine intentional **shape, color, size, motion, containment, and emphasized typography**.

## The 7 Expressive Design Tactics

1. **Variety of Shapes**: Mix round pills (`9999px`) with softer rounded containers (`20px`–`28px`). Break from uniform shapes to draw attention to essential actions.
2. **Rich, Nuanced Colors**: Use `primary`, `secondary`, and `tertiary` roles plus surface tones so key elements never blend into the background.
3. **Emphasized Typography**: Pair baseline styles with emphasized styles (heavier weight, tighter tracking) for editorial hierarchy.
4. **Containment for Emphasis**: Group related controls inside distinct tonal surface containers (`surface-container-lowest` → `surface-container-highest`).
5. **Fluid, Natural Motion**: Use spring-based **spatial** (bouncy) and **effects** (critically damped, zero overshoot) motion tokens.
6. **Component Flexibility**: Adapt layout and controls across breakpoints (e.g., navigation bar on compact → navigation rail on medium+).
7. **Hero Moments with Restraint**: Stick to **1–2 hero moments per view** so expressive highlights stay impactful instead of overwhelming.

## 1. Motion Physics System (Exact `m3.material.io` Values)

### Expressive Scheme (Default for Hero & Interactive Moments)
| Token | Use Case | Native Spring (Damping / Stiffness) | Web CSS Conversion |
|---|---|---|---|
| `fast-spatial` | Buttons, switches, chips, shape morphs | `0.6` / `800` | `350ms cubic-bezier(0.42, 1.67, 0.21, 0.90)` |
| `default-spatial` | Sheets, menus, FAB menus, dialogs, cards | `0.8` / `380` | `500ms cubic-bezier(0.38, 1.21, 0.22, 1.00)` |
| `slow-spatial` | Full-screen / large container transitions | `0.8` / `200` | `650ms cubic-bezier(0.39, 1.29, 0.35, 0.98)` |
| `fast-effects` | Hover/press tint, small opacity & color | `1.0` / `3800` | `150ms cubic-bezier(0.31, 0.94, 0.34, 1.00)` |
| `default-effects` | Standard fades, scrims, state layers | `1.0` / `1600` | `200ms cubic-bezier(0.34, 0.80, 0.34, 1.00)` |
| `slow-effects` | Large area fades | `1.0` / `800` | `300ms cubic-bezier(0.34, 0.88, 0.34, 1.00)` |

### Standard Scheme (Calmer Utility Controls)
| Token | Native Spring (Damping / Stiffness) | Web CSS Conversion |
|---|---|---|
| `fast-spatial` | `0.9` / `1400` | `350ms cubic-bezier(0.27, 1.06, 0.18, 1.00)` |
| `default-spatial` | `0.9` / `700` | `500ms cubic-bezier(0.27, 1.06, 0.18, 1.00)` |
| `slow-spatial` | `0.9` / `300` | `750ms cubic-bezier(0.27, 1.06, 0.18, 1.00)` |

*Always collapse spatial bounces under `@media (prefers-reduced-motion: reduce)`.*

## 2. Color Roles & Elevation (Surface Tint Deprecated)

- **Surface Ladder**: `surface` · `surface-dim` · `surface-bright` · `surface-container-lowest` · `surface-container-low` · `surface-container` · `surface-container-high` · `surface-container-highest`
- **Accent Roles**: `primary` / `on-primary` / `primary-container` / `on-primary-container` · `secondary` (+ container/on-) · `tertiary` (+ container/on-) · `error` (+ container/on-)
- **State Layers** (`40dp` inside `48×48dp` min touch target): Hover `+8%` · Focus `+10%` · Press `+10%` · Drag `+16%`
- **Scrim**: `32%` opacity (`rgba(..., 0.32)`) for modals and expanded menus.
- **Elevation Levels `0`–`5`**:
  - `Level 0` (`0dp`): Filled/outlined cards, buttons, button groups, split buttons, nav rail, sliders
  - `Level +1` (`1dp`): Elevated cards/buttons, modal bottom/side sheets, banners
  - `Level +2` (`3dp`): Navigation bar, scrolled app bar, menus, toolbars
  - `Level +3` (`6dp`): Dialogs, FAB, extended FAB, search, date/time pickers
  - `Level +4` (`8dp`) / `+5` (`12dp`): Interaction only (hover / dragged)

## 3. Shape Scale (10 Levels) & Morphing

- `none (0px)` · `extra-small (4px)` · `small (8px)` · `medium (12px)` · `large (16px)` · `large-increased (20px)` · `extra-large (28px)` · `extra-large-increased (32px)` · `extra-extra-large (48px)` · `full (9999px)`
- Nested rounded radii rule: **`outer radius - padding = inner radius`**.
- **35-Shape Library**: Use organic/geometric SVG shapes (squircle, clover, 7-sided cookie, burst, arch, flower, gem, scallop) for avatars, badges, and loading indicators.
- **Shape Morphing**: Pill buttons morph toward `12px`–`16px` on press; cards tighten (`28px` → `20px`); connected button groups keep `9999px` outer corners and `4px`–`6px` inner corners that morph to `full` when selected.

## 4. Typography (30 Styles = 15 Baseline + 15 Emphasized)

- **Roles**: `Display`, `Headline`, `Title`, `Body`, `Label` × (`Large`, `Medium`, `Small`).
- **Emphasized**: Step weight up (e.g., `400 → 500`, `500 → 700`) and tighten tracking for high-impact headings, key metrics, and primary CTAs.
- **Line Length**: Keep body copy at **40–60 characters per line**.
- **Script Support**: Use tabular numerals for aligned metrics; avoid altering font sizes arbitrarily when customizing scales.

## 5. Adaptive Breakpoints & 8dp Spacing Scale

| Breakpoint | Width | Panes | Margins / Spacer | Navigation |
|---|---|---|---|---|
| **Compact** | `<600dp` | `1` | `16dp` margins | Nav bar |
| **Medium** | `600–839dp` | `1` (or `2`) | `24dp` margins / `24dp` spacer | Nav rail or bar |
| **Expanded** | `840–1199dp` | `1–2` | `24dp` margins / `24dp` spacer | Nav rail |
| **Large** | `1200–1599dp` | `1–2` | `24dp` margins / `24dp` spacer | Nav rail |
| **Extra-large** | `1600dp+` | `1–3` | `24dp` margins / `24dp` spacer | Nav rail |

- **8dp Spacing Tokens**: `space0 (0)` · `space25 (2)` · `space50 (4)` · `space75 (6)` · `space100 (8)` · `space150 (12)` · `space200 (16)` · `space250 (20)` · `space300 (24)` · `space400 (32)` · `space500 (40)` · `space600 (48)` · `space700 (56)` · `space800 (64)` · `space900 (72)`.

## 6. Key Expressive Components

- **Button Groups** (Standard squeeze & Connected `2px` gap) — replace legacy segmented buttons.
- **Split Buttons** — primary action + `2px` gap + menu trigger (arrow rotates `180°` and morphs).
- **FAB Menu** — expands into `2–6` labeled actions; never pair with a floating toolbar or nav rail.
- **Floating / Docked Toolbars** — never display simultaneously with a navigation bar.
- **Loading Indicator** — morphs across 7 organic shapes for short waits (`200ms–5s`).
- **Flexible Navigation Bar** — active destination label uses `secondary` color role.
- **Accessibility Checklist**: Contrast ≥ `4.5:1` (text) / `3:1` (large text & grouped controls), `48×48dp` targets, visible `:focus-visible` ring, AP-style sentence-case copy.
