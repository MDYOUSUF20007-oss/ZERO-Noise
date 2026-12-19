---
name: neo-brutalism-ui
description: Design and build bold, tactile Neo-Brutalist interfaces with crisp 2px ink borders, hard zero-blur offset poster shadows, Paper & Night modes, high-energy 60/30/10 pop palettes, and snappy physical press mechanics.
metadata:
  updated: 2026-12-19
  version: 1.0.0
---

# Neo-Brutalism UI Skill

Neo-Brutalism delivers **maximum clarity, personality, and tactile feedback** by stripping away soft gradients and blur in favor of **crisp borders, hard offset shadows, and bold poster-inspired color blocking**.

## Core Design Principles

1. **Crisp Ink Borders**: Frame cards, buttons, pills, and navigation docks with uniform `2px solid var(--nb-border-color)` (`#111111` in Paper mode).
2. **Hard Offset Poster Shadows**: Replace blurred drop shadows with solid zero-blur offsets (`4px 4px 0 0 var(--nb-shadow-color)` for cards, `2px 2px 0 0` for active buttons/tabs).
3. **Physical Press Snap**: On `:active`, translate the element down-right by its shadow offset and collapse the shadow to `0 0` so buttons feel like real mechanical switches.
4. **Paper & Night Parity**:
   - **Paper Mode**: Warm poster cream canvas (`#FFF6E5`), pure card surfaces, `#111111` ink/borders.
   - **Night Mode**: Deep charcoal canvas (`#121318`), subtle dot-grid texture, high-contrast `#F7F4EA` ink.
5. **60 / 30 / 10 Pop Palettes**: Keep 60% calm canvas, 30% structured neutral surface, and 10% punchy accent (`Volt Lime`, `Cobalt`, `Solar Coral`, `Ember Coral`, `Electric Violet`, etc.).

## Recommended Tokens

- `--nb-border-color`: `#111111` (Paper) / `#F7F4EA` (Night)
- `--nb-shadow-color`: `#111111` (Paper) / `#000000` (Night)
- `--radius-card`: `12px` · `--radius-btn`: `9px` · `--radius-dock`: `14px`
- Motion: Fast, crisp cubic-bezier (`140ms cubic-bezier(0.16, 1, 0.3, 1)`) — no mushy fades.

## Quality Checklist

- Ensure pop-accent fills always pair with high-contrast ink (`--nb-pop-ink`, usually `#111111`).
- Keep dot-grid background textures subtle (`12%–14%` opacity) so foreground text stays effortless to scan.
- Minimum touch target `48×48px` with clear `:focus-visible` outline.
