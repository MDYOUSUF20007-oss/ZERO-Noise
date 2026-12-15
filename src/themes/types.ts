export type CanonicalThemeId = 'aurora-glass';
export type MaterialAppearanceMode = 'dark' | 'light';
export type BrutalistAppearanceMode = 'paper' | 'night';
export type BrutalistPaletteId = 'aurora' | (string & {});
export type AccentColorId = 'aurora' | (string & {});

// Prevents TypeScript TS2367 errors if any legacy component checks an interface style string
export type InterfaceStyle = 'aurora-glass' | (string & {});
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
