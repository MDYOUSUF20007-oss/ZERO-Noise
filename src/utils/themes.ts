import type {
  ClassicPreset,
  EngineType,
  InterfaceStyle,
  M3Palette,
  MaterialYouSeed,
  ThemeConfig,
  ThemeFamily,
  ThemeStyle,
} from '../types';

export function normalizeInterfaceStyle(_value: unknown): InterfaceStyle {
  return 'aurora-glass';
}

export function normalizeEngineType(_value: unknown): EngineType {
  return 'fluent';
}

export function seedToM3Palette(_seed?: string | null): M3Palette {
  return 'deep-purple';
}

export function m3PaletteToSeed(_palette?: string | null): MaterialYouSeed {
  return 'purple';
}

export function familyToClassicPreset(_family?: ThemeFamily | string | null): ClassicPreset {
  return 'amoled';
}

export function classicPresetToFamily(_preset?: ClassicPreset | string | null): ThemeFamily {
  return 'amoled';
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  family: 'amoled',
  amoledGradient: 'pure',
  kindlePreset: 'classic',
  kindlePaperColor: '#060608',
  kindleInkAccent: '#E03A8C',
  mattePreset: 'graphite',
  matteBaseColor: '#060608',
  matteAccentColor: '#E03A8C',
};

export function normalizeHexColor(input: string | undefined, fallback: string): string {
  if (!input || typeof input !== 'string') return fallback;
  const cleaned = input.trim().toUpperCase();
  if (/^#[0-9A-F]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9A-F]{3}$/.test(cleaned)) {
    const r = cleaned[1];
    const g = cleaned[2];
    const b = cleaned[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHexColor(hex, '#060608').slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function mixHexColors(hexA: string, hexB: string, ratioB: number): string {
  const t = Math.max(0, Math.min(1, ratioB));
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return rgbToHex(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function computeDynamicAccentTokens(hexInput: string): {
  hex: string;
  rgb: string;
  badgeGradient: string;
  badgeText: string;
} {
  const hex = normalizeHexColor(hexInput, '#E03A8C');
  const { r, g, b } = hexToRgb(hex);
  return {
    hex,
    rgb: `${r}, ${g}, ${b}`,
    badgeGradient: 'linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%)',
    badgeText: '#F7F7FA',
  };
}

export interface ActiveAccentTokens {
  hex: string;
  rgb: string;
  badgeGradient: string;
  badgeText: string;
}

export function resolveActiveAccentTokens(
  _config?: ThemeConfig,
  _legacyFallback?: ActiveAccentTokens
): ActiveAccentTokens {
  return computeDynamicAccentTokens('#E03A8C');
}

export function migrateLegacyThemeStyle(_style?: ThemeStyle | null): ThemeFamily {
  return 'amoled';
}

export function sanitizeThemeConfig(
  _raw?: Partial<ThemeConfig> | null,
  _legacyTheme?: ThemeStyle
): ThemeConfig {
  return { ...DEFAULT_THEME_CONFIG };
}

export interface ComputedThemeRuntime {
  family: ThemeFamily;
  mode: 'dark' | 'light';
  metaThemeColor: string;
  cssVars: Record<string, string>;
}

export function computeThemeRuntime(_config?: ThemeConfig): ComputedThemeRuntime {
  return {
    family: 'amoled',
    mode: 'dark',
    metaThemeColor: '#060608',
    cssVars: {
      '--zero-bg-primary': '#060608',
      '--zero-bg-image':
        'radial-gradient(circle at 84% 12%, rgba(224, 58, 140, 0.22) 0%, rgba(255, 138, 76, 0.14) 28%, rgba(123, 66, 246, 0.16) 54%, rgba(6, 6, 8, 0) 78%)',
      '--zero-bg-size': '100% 100%',
      '--zero-surface-1': '#0E0E12',
      '--zero-surface-2': 'rgba(24, 24, 29, 0.70)',
      '--zero-surface-3': 'rgba(16, 16, 21, 0.88)',
      '--zero-border': 'rgba(255, 255, 255, 0.17)',
      '--zero-border-subtle': 'rgba(255, 255, 255, 0.09)',
      '--zero-ink-primary': '#F7F7FA',
      '--zero-ink-secondary': 'rgba(247, 247, 250, 0.64)',
      '--zero-ink-muted': 'rgba(247, 247, 250, 0.40)',
      '--zero-inverted-bg': '#F7F7FA',
      '--zero-inverted-text': '#0A0A0D',
      '--zero-accent': '#E03A8C',
      '--zero-dial-stroke': '#F7F7FA',
      '--zero-nav-bg': 'rgba(16, 16, 21, 0.88)',
      '--zero-backdrop': 'rgba(6, 6, 8, 0.88)',
    },
  };
}
