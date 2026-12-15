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
export type AeroPaletteId = 'aurora' | (string & {});

export interface AmoledAccent {
  id: AccentColorId;
  name: string;
  subtitle: string;
  color: string;
  glow: string;
  bg: string;
}

export const AMOLED_ACCENTS: readonly AmoledAccent[] = [
  {
    id: 'aurora',
    name: 'Aurora Glass',
    subtitle: 'Unified Zero-Distraction',
    color: '#E03A8C',
    glow: 'rgba(224, 58, 140, 0.22)',
    bg: '#060608',
  },
] as const;

export function isAmoledAccent(val: unknown): val is AccentColorId {
  return val === 'aurora';
}

export function applyGlassTokens(root: HTMLElement, _strength = 0.70): void {
  root.style.setProperty('--glass-opacity', '0.70');
  root.style.setProperty('--glass-surface-bg', 'rgba(24, 24, 29, 0.70)');
  root.style.setProperty('--bg-surface', 'rgba(24, 24, 29, 0.70)');
  root.style.setProperty('--surface-tonal', 'rgba(16, 16, 21, 0.88)');
  root.style.setProperty('--bg-surface-hover', 'rgba(255, 255, 255, 0.08)');
  root.style.setProperty('--bg-elevated', '#0E0E12');
  root.style.setProperty('--surface-blur', 'blur(22px) saturate(140%)');
  root.style.setProperty('--glass-blur', '22px');
  root.style.setProperty('--border-specular', 'rgba(255, 255, 255, 0.13)');
  root.style.setProperty('--border-subtle', 'rgba(255, 255, 255, 0.09)');
  root.style.setProperty('--glass-fresnel-top', 'rgba(255, 255, 255, 0.13)');
  root.style.setProperty('--glass-fresnel-edge', 'rgba(255, 255, 255, 0.09)');
  root.style.setProperty('--glass-fresnel-bottom', 'rgba(255, 255, 255, 0.04)');
  root.style.setProperty('--glass-sheen-top', 'rgba(255, 255, 255, 0.10)');
  root.style.setProperty('--glass-sheen-mid', 'rgba(255, 255, 255, 0.03)');
  root.style.setProperty('--glass-specular-opacity', '0.13');
  root.style.setProperty('--glass-inset-bg', 'rgba(24, 24, 29, 0.70)');
  root.style.setProperty('--glass-row-bg', 'rgba(16, 16, 21, 0.88)');
  root.style.setProperty('--glass-dock-bg', 'rgba(16, 16, 21, 0.88)');
  root.style.setProperty('--glass-dock-blur', 'blur(22px) saturate(140%)');
  root.style.setProperty('--glass-dial-bg', 'rgba(16, 16, 21, 0.88)');
  root.style.setProperty('--glass-pill-bg', 'rgba(255, 255, 255, 0.055)');
  root.style.setProperty('--glass-pill-hover-bg', 'rgba(255, 255, 255, 0.10)');
  root.style.setProperty('--glass-glow-mult', '0.22');
  root.style.setProperty('--glass-modal-bg', 'rgba(16, 16, 21, 0.88)');
  root.style.setProperty('--glass-modal-blur', 'blur(24px) saturate(140%)');
  root.style.setProperty('--glass-text-shadow', '0 1px 10px rgba(0, 0, 0, 0.28)');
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

  // Compatibility properties for zero-noise components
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
  setMaterialYouSeed: (s: unknown) => void;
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
