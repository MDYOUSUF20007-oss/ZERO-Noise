---
name: fluent-glass-ui
description: Design and build translucent multi-layer acrylic / liquid glass dark interfaces inspired by Windows Fluent Design and VisionOS. Covers AMOLED obsidian bases, Fresnel specular highlight rims, GPU-safe ambient radial mesh lighting, and accessible glass contrast.
metadata:
  updated: 2026-12-19
  version: 1.0.0
---

# Fluent Glass (Liquid Glass) UI Skill

Fluent Glass combines deep **AMOLED obsidian** canvases with physically inspired **multi-layer translucent acrylic panels**, crisp top-edge **specular highlights**, and GPU-safe **ambient radial mesh lighting**.

## Core Design Principles

1. **Deep Obsidian Canvas**: Anchor the backdrop in `#08090C` (or `#000000` for pure AMOLED) so luminous accents and translucent panes float with high contrast.
2. **Calibrated Glass Density**: Expose a single glass density multiplier (`--glass-opacity`: `0.05`–`1.0`) that scales card fill alpha, backdrop blur (`blur(6px–32px)`), saturation (`145%–200%`), and border visibility together.
3. **Fresnel Specular Rim**: Place a subtle `1px` gradient highlight along the top edge (`rgba(255,255,255,0.28)` → `0.78` → `0.28`) to simulate overhead light catching beveled glass.
4. **Zero-Cost Ambient Mesh Orbs**: Prefer **pre-feathered radial gradients** instead of CSS `filter: blur(...)` on large drifting layers to stay smooth at 60/120fps on mobile GPUs.
5. **High-Contrast Typography**: Primary text `#F8FAFC`, secondary `#94A3B8`, muted `#64748B`. Add subtle text shadows only when glass opacity drops below `0.30`.

## Recommended Tokens

- `--bg-primary`: `#08090C`
- `--glass-surface-bg`: `rgba(18, 22, 32, 0.50)`
- `--glass-dock-bg`: `rgba(12, 16, 26, 0.72)`
- `--border-subtle`: `rgba(255, 255, 255, 0.09)`
- `--border-specular`: `rgba(255, 255, 255, 0.28)`
- `--radius-card`: `22px` · `--radius-pill`: `9999px` · `--radius-btn`: `14px`

## Quality Checklist

- Respect GPU thermal / reduced-motion safeguards by pausing ambient mesh drift.
- Never nest more than 2 heavy `backdrop-filter` layers inside one viewport.
- Verify text readability over both dark obsidian and bright ambient accent blooms (`>= 4.5:1`).
