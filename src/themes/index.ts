import { type CanonicalThemeId, type ThemeEngineDefinition } from './types';
import { auroraGlassEngine } from './engine-aurora-glass';

export * from './types';
export { auroraGlassEngine } from './engine-aurora-glass';

export const THEME_ENGINES: Record<CanonicalThemeId, ThemeEngineDefinition> = {
  'aurora-glass': auroraGlassEngine,
};

export const AVAILABLE_THEMES: readonly ThemeEngineDefinition[] = [
  auroraGlassEngine,
] as const;

export function normalizeThemeId(_raw?: string | null): CanonicalThemeId {
  return 'aurora-glass';
}
