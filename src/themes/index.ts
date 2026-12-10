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
