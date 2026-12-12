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
  | 'indigo'
  | 'ember'
  | 'magenta'
  | 'cyan';
export type AccentColorId =
  | 'crimson' // Rose Coral (Primary / Recommended)
  | 'emerald' // Neon Emerald
  | 'silver'  // Ice Platinum
  | 'azure'   // Liquid Sapphire (replaces Cyber Cyan)
  | 'amber'   // Sunset Amber
  | 'purple'  // Cosmic Violet
  | 'indigo'  // Electric Indigo
  | 'lime'    // Laser Volt
  | 'volt'    // Volt Lime (Northline)
  | 'coral'   // Solar Coral (Tidwell)
  | 'ember'   // Ember Coral (Ledgerly)
  | 'cryo'    // Cryo Cyan
  | 'magenta' // Hyper Magenta
  | 'mint'    // Glacier Mint
  | 'cyan';   // Backward compatibility alias for azure

// Prevents TypeScript TS2367 errors if any legacy component checks an interface style string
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
