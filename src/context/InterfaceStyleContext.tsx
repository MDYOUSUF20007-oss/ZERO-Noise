import {
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import {
  type CanonicalThemeId,
  type MaterialAppearanceMode,
  type BrutalistAppearanceMode,
  type BrutalistPaletteId,
  type AccentColorId,
  type InterfaceStyle,
  type ThemeEngineDefinition,
  THEME_ENGINES,
  AVAILABLE_THEMES,
  normalizeThemeId,
} from '../themes';
import type { ThemeConfig } from '../types';
import { initActiveThemeMod, removeActiveModStyles } from '../utils/themeMods';
import { setNativeTargetFps } from '../plugins/zeroBridge';
import {
  InterfaceStyleContext,
  type InterfaceStyleContextValue,
  type GlassEngineType,
  type AeroPaletteId,
  type AmoledAccent,
  isAmoledAccent,
  applyGlassTokens,
} from './interfaceStyleStore';

export type {
  CanonicalThemeId,
  BrutalistAppearanceMode,
  BrutalistPaletteId,
  AccentColorId,
  InterfaceStyle,
  ThemeEngineDefinition,
  GlassEngineType,
  AeroPaletteId,
  AmoledAccent,
  InterfaceStyleContextValue,
};

const STORAGE_KEY_THEME = 'zero_isolated_theme_engine_v5';
const STORAGE_KEY_MATERIAL_MODE = 'zero_material_mode_v1';
const STORAGE_KEY_BRUTALIST_MODE = 'zero_brutalist_mode_v1';
const STORAGE_KEY_BRUTALIST_PALETTE = 'zero_brutalist_palette_v1';
const STORAGE_KEY_ACCENT = 'zero_theme_accent_seed_v5';
const STORAGE_KEY_AERO_PALETTE = 'zero_aero_palette_v1';
const STORAGE_KEY_GLOW = 'zero_ambient_glow_intensity_v1';
const STORAGE_KEY_GLASS_STRENGTH = 'zero_fluent_glass_strength_v1';
const STORAGE_KEY_GPU_SAFEGUARD = 'zero_gpu_thermal_safeguard_v1';
const STORAGE_KEY_AMBIENT_DRIFT = 'zero_ambient_drift_enabled_v1';
const STORAGE_KEY_GLASS_ENGINE = 'zero_glass_engine_v1';
const STORAGE_KEY_TARGET_FPS = 'zero_target_fps_v1';
const STYLE_TAG_ID = 'zero-active-theme-engine';

const LEGACY_STORAGE_KEYS = [
  'zero_theme',
  'zero_interface_style',
  'interface_style',
  'interfaceStyle',
  'app_theme',
  'theme',
  'custom_theme',
  'theme_studio_config',
  'zero_custom_theme',
  'zero_theme_v2',
  'zero_clean_theme_v3',
  'zero_isolated_theme_engine_v4',
];

const LEGACY_CLASSES = [
  'theme-classic',
  'theme-minimalist',
  'theme-minimal',
  'theme-fluent',
  'theme-glass',
  'theme-liquid-glass',
  'theme-amoled',
  'theme-onyx',
  'theme-fintech',
  'theme-material',
  'theme-kindle',
  'classic',
  'minimalist',
  'fluent',
  'amoled',
  'material',
];

const MATERIAL_PALETTE_TOKENS: Record<
  AeroPaletteId,
  { light: string; dark: string; rgbLight: string; rgbDark: string }
> = {
  orange: { light: '#E69F86', dark: '#E69F86', rgbLight: '230, 159, 134', rgbDark: '230, 159, 134' },
  espresso: { light: '#353B5B', dark: '#B8C0E0', rgbLight: '53, 59, 91', rgbDark: '184, 192, 224' },
  teal: { light: '#2B7A78', dark: '#80CBC4', rgbLight: '43, 122, 120', rgbDark: '128, 203, 196' },
  sage: { light: '#4D6B55', dark: '#A3C9AD', rgbLight: '77, 107, 85', rgbDark: '163, 201, 173' },
  plum: { light: '#7B527A', dark: '#D8B2D6', rgbLight: '123, 82, 122', rgbDark: '216, 178, 214' },
  ochre: { light: '#9A6B2F', dark: '#E5BD84', rgbLight: '154, 107, 47', rgbDark: '229, 189, 132' },
  volt: { light: '#4D7C0F', dark: '#C6F432', rgbLight: '77, 124, 15', rgbDark: '198, 244, 50' },
  coral: { light: '#D93829', dark: '#FF6B5B', rgbLight: '217, 56, 41', rgbDark: '255, 107, 91' },
  ember: { light: '#C2410C', dark: '#EC6745', rgbLight: '194, 65, 12', rgbDark: '236, 103, 69' },
  violet: { light: '#6D28D9', dark: '#A78BFA', rgbLight: '109, 40, 217', rgbDark: '167, 139, 250' },
  cryo: { light: '#0E7490', dark: '#22D3EE', rgbLight: '14, 116, 144', rgbDark: '34, 211, 238' },
  magenta: { light: '#BE185D', dark: '#F472B6', rgbLight: '190, 24, 93', rgbDark: '244, 114, 182' },
};

const FLUENT_ACCENT_TOKENS: Record<
  string,
  { hex: string; rgb: string; tint: string; glow: string; softGlow: string }
> = {
  crimson: { hex: '#f43f5e', rgb: '244, 63, 94', tint: '#fb7185', glow: 'rgba(244, 63, 94, 0.40)', softGlow: 'rgba(244, 63, 94, 0.18)' },
  emerald: { hex: '#10b981', rgb: '16, 185, 129', tint: '#34d399', glow: 'rgba(16, 185, 129, 0.40)', softGlow: 'rgba(16, 185, 129, 0.18)' },
  silver: { hex: '#e2e8f0', rgb: '226, 232, 240', tint: '#cbd5e1', glow: 'rgba(226, 232, 240, 0.30)', softGlow: 'rgba(226, 232, 240, 0.14)' },
  azure: { hex: '#0ea5e9', rgb: '14, 165, 233', tint: '#38bdf8', glow: 'rgba(14, 165, 233, 0.40)', softGlow: 'rgba(14, 165, 233, 0.18)' },
  cyan: { hex: '#0ea5e9', rgb: '14, 165, 233', tint: '#38bdf8', glow: 'rgba(14, 165, 233, 0.40)', softGlow: 'rgba(14, 165, 233, 0.18)' },
  indigo: { hex: '#6366f1', rgb: '99, 102, 241', tint: '#818cf8', glow: 'rgba(99, 102, 241, 0.38)', softGlow: 'rgba(99, 102, 241, 0.18)' },
  purple: { hex: '#a855f7', rgb: '168, 85, 247', tint: '#c084fc', glow: 'rgba(168, 85, 247, 0.40)', softGlow: 'rgba(168, 85, 247, 0.18)' },
  amber: { hex: '#f59e0b', rgb: '245, 158, 11', tint: '#fbbf24', glow: 'rgba(245, 158, 11, 0.40)', softGlow: 'rgba(245, 158, 11, 0.18)' },
  lime: { hex: '#84cc16', rgb: '132, 204, 22', tint: '#a3e635', glow: 'rgba(132, 204, 22, 0.38)', softGlow: 'rgba(132, 204, 22, 0.18)' },
  volt: { hex: '#C6F432', rgb: '198, 244, 50', tint: '#D9FA66', glow: 'rgba(198, 244, 50, 0.40)', softGlow: 'rgba(198, 244, 50, 0.18)' },
  coral: { hex: '#FF6B5B', rgb: '255, 107, 91', tint: '#FF8E82', glow: 'rgba(255, 107, 91, 0.40)', softGlow: 'rgba(255, 107, 91, 0.18)' },
  ember: { hex: '#EC6745', rgb: '236, 103, 69', tint: '#F48466', glow: 'rgba(236, 103, 69, 0.40)', softGlow: 'rgba(236, 103, 69, 0.18)' },
  cryo: { hex: '#22D3EE', rgb: '34, 211, 238', tint: '#67E8F9', glow: 'rgba(34, 211, 238, 0.40)', softGlow: 'rgba(34, 211, 238, 0.18)' },
  magenta: { hex: '#EC4899', rgb: '236, 72, 153', tint: '#F472B6', glow: 'rgba(236, 72, 153, 0.40)', softGlow: 'rgba(236, 72, 153, 0.18)' },
  mint: { hex: '#34D399', rgb: '52, 211, 153', tint: '#6EE7B7', glow: 'rgba(52, 211, 153, 0.40)', softGlow: 'rgba(52, 211, 153, 0.18)' },
};

function isAeroPaletteId(val: unknown): val is AeroPaletteId {
  return typeof val === 'string' && Object.prototype.hasOwnProperty.call(MATERIAL_PALETTE_TOKENS, val);
}

const BRUTALIST_PALETTE_SET = new Set<string>([
  'volt',
  'cobalt',
  'crimson',
  'mint',
  'tangerine',
  'lavender',
  'bauhaus',
  'lime',
  'indigo',
  'ember',
  'magenta',
  'cyan',
]);

function mountIsolatedThemeEngine(
  themeId: CanonicalThemeId,
  accent: AccentColorId,
  glowIntensity = 0.35,
  glassStrength = 0.50,
  materialMode: MaterialAppearanceMode = 'dark',
  aeroPalette: AeroPaletteId = 'orange',
  brutalistMode: BrutalistAppearanceMode = 'paper',
  brutalistPalette: BrutalistPaletteId = 'volt'
): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const body = document.body;

  // 1. Wipe all inline styles on <html> and <body> so nothing overrides the active engine
  root.removeAttribute('style');
  if (body) {
    body.removeAttribute('style');
    body.removeAttribute('data-theme');
    body.removeAttribute('data-engine');
    body.removeAttribute('data-accent');
    body.removeAttribute('data-style');
    body.removeAttribute('data-material-mode');
    body.removeAttribute('data-brutalist-mode');
    body.removeAttribute('data-brutalist-palette');
    body.classList.remove(...LEGACY_CLASSES);
  }

  // 2. Set strict DOM attributes
  root.classList.remove(...LEGACY_CLASSES);
  root.removeAttribute('data-style');
  const isMaterialEngine = themeId === 'material' || themeId === 'aero' || themeId === 'dusk';
  const isBrutalistEngine = themeId === 'brutalist';
  const resolvedMode: MaterialAppearanceMode =
    themeId === 'aero' ? 'light' : themeId === 'dusk' ? 'dark' : materialMode;

  if (isBrutalistEngine) {
    root.removeAttribute('data-interface-style');
    root.removeAttribute('data-material-mode');
    root.removeAttribute('data-aero-palette');
    root.setAttribute('data-theme', 'brutalist');
    root.setAttribute('data-engine', 'brutalist');
    root.setAttribute('data-brutalist-mode', brutalistMode);
    root.setAttribute('data-brutalist-palette', brutalistPalette);
    root.setAttribute('data-accent', accent);
    if (brutalistMode === 'night') {
      root.classList.remove('light');
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    const paletteTokens: Record<
      BrutalistPaletteId,
      { hex: string; rgb: string; secondary: string; soft: string; textAccent: string }
    > = {
      volt: { hex: '#C6F432', rgb: '198, 244, 50', secondary: '#EC6745', soft: '#E8FCA6', textAccent: '#0B0B0C' },
      cobalt: { hex: '#3B82F6', rgb: '59, 130, 246', secondary: '#FF6B5B', soft: '#DBEAFE', textAccent: '#1E3A8A' },
      crimson: { hex: '#FF6B5B', rgb: '255, 107, 91', secondary: '#F4EDE0', soft: '#FFE4E0', textAccent: '#14213D' },
      mint: { hex: '#34D399', rgb: '52, 211, 153', secondary: '#8B5CF6', soft: '#D1FAE5', textAccent: '#064E3B' },
      tangerine: { hex: '#EC6745', rgb: '236, 103, 69', secondary: '#234E4B', soft: '#FDE3DC', textAccent: '#234E4B' },
      lavender: { hex: '#8B5CF6', rgb: '139, 92, 246', secondary: '#E8DCC4', soft: '#EDE9FE', textAccent: '#1F3D2B' },
      bauhaus: { hex: '#EF4444', rgb: '239, 68, 68', secondary: '#22D3EE', soft: '#FEE2E2', textAccent: '#991B1B' },
      lime: { hex: '#84CC16', rgb: '132, 204, 22', secondary: '#EC4899', soft: '#ECFCCB', textAccent: '#365314' },
      indigo: { hex: '#6366F1', rgb: '99, 102, 241', secondary: '#C6F432', soft: '#E0E7FF', textAccent: '#312E81' },
      ember: { hex: '#F59E0B', rgb: '245, 158, 11', secondary: '#14213D', soft: '#FEF3C7', textAccent: '#78350F' },
      magenta: { hex: '#EC4899', rgb: '236, 72, 153', secondary: '#C6F432', soft: '#FCE7F3', textAccent: '#831843' },
      cyan: { hex: '#22D3EE', rgb: '34, 211, 238', secondary: '#0B0B0C', soft: '#CFFAFE', textAccent: '#164E63' },
    };
    const cfg = paletteTokens[brutalistPalette] || paletteTokens.volt;
    root.style.setProperty('--nb-pop', cfg.hex);
    root.style.setProperty('--nb-pop-secondary', cfg.secondary);
    root.style.setProperty('--accent-primary', cfg.hex);
    root.style.setProperty('--accent-secondary', cfg.secondary);
    root.style.setProperty(
      '--accent-hex',
      brutalistMode === 'night' ? cfg.secondary : cfg.textAccent
    );
    root.style.setProperty('--accent-rgb', cfg.rgb);
    root.style.setProperty('--zero-accent', cfg.hex);
    root.style.setProperty('--zero-dial-stroke', cfg.secondary);
    try {
      window.ZeroNative?.setActiveThemeAccent?.(
        cfg.hex,
        cfg.rgb,
        brutalistMode === 'night' ? '#121318' : '#FFF6E5'
      );
    } catch {}
  } else if (isMaterialEngine) {
    root.removeAttribute('data-brutalist-mode');
    root.removeAttribute('data-brutalist-palette');
    root.setAttribute('data-theme', 'material');
    root.setAttribute('data-engine', 'material');
    root.setAttribute('data-material-mode', resolvedMode);
    root.setAttribute('data-interface-style', resolvedMode === 'light' ? 'aero' : 'dusk');
    root.setAttribute('data-aero-palette', aeroPalette);
    root.setAttribute('data-accent', accent);
    if (resolvedMode === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    const palEntry = MATERIAL_PALETTE_TOKENS[aeroPalette] ?? MATERIAL_PALETTE_TOKENS.orange;
    const palColor = resolvedMode === 'light' ? palEntry.light : palEntry.dark;
    const palRgb = resolvedMode === 'light' ? palEntry.rgbLight : palEntry.rgbDark;
    root.style.setProperty('--aero-palette-color', palColor);
    root.style.setProperty('--aero-ink-primary', resolvedMode === 'light' ? '#1D1B2E' : '#F2ECF4');
    root.style.setProperty('--accent-primary', palColor);
    root.style.setProperty('--accent-hex', palColor);
    root.style.setProperty('--accent-rgb', palRgb);
    root.style.setProperty('--liquid-accent-tint', palColor);
    root.style.setProperty('--zero-accent', palColor);
    root.style.setProperty('--zero-dial-stroke', palColor);
    try {
      window.ZeroNative?.setActiveThemeAccent?.(
        palColor,
        palRgb,
        resolvedMode === 'light' ? '#F6F1EC' : '#151725'
      );
    } catch {}
  } else {
    // Fluent Glass (Flagship / Default)
    root.removeAttribute('data-interface-style');
    root.removeAttribute('data-material-mode');
    root.removeAttribute('data-aero-palette');
    root.removeAttribute('data-brutalist-mode');
    root.removeAttribute('data-brutalist-palette');
    root.classList.remove('light');
    root.classList.add('dark');
    root.setAttribute('data-theme', 'fluent');
    root.setAttribute('data-engine', 'fluent');
    root.setAttribute('data-accent', accent);

    const cfg = FLUENT_ACCENT_TOKENS[accent] || FLUENT_ACCENT_TOKENS.crimson;
    root.style.setProperty('--accent-primary', cfg.hex);
    root.style.setProperty('--accent-secondary', cfg.tint);
    root.style.setProperty('--accent-soft', `rgba(${cfg.rgb}, 0.18)`);
    root.style.setProperty('--accent-border', `rgba(${cfg.rgb}, 0.55)`);
    root.style.setProperty('--accent-glow', cfg.glow);
    root.style.setProperty('--accent-hex', cfg.hex);
    root.style.setProperty('--accent-rgb', cfg.rgb);
    root.style.setProperty('--liquid-accent-vibrant', cfg.hex);
    root.style.setProperty('--liquid-accent-tint', cfg.tint);
    root.style.setProperty('--liquid-accent-glow', cfg.glow);
    root.style.setProperty('--liquid-accent-soft-glow', cfg.softGlow);
    root.style.setProperty('--zero-accent', cfg.hex);
    root.style.setProperty('--zero-dial-stroke', cfg.hex);
    try {
      window.ZeroNative?.setActiveThemeAccent?.(cfg.hex, cfg.rgb, '#000000');
    } catch {}

    // Set real-time ambient glow parameters
    root.style.setProperty('--ambient-glow-opacity', glowIntensity.toString());
    root.style.setProperty('--ambient-glow-scale', (0.75 + glowIntensity * 0.45).toString());
    // Set real-time fluent glass parameters
    applyGlassTokens(root, glassStrength);
  }

  // Restore GPU Battery & Thermal Safeguard, Glass Engine, Target FPS & optional Ambient Drift attributes
  try {
    if (window.localStorage.getItem(STORAGE_KEY_GPU_SAFEGUARD) === 'true') {
      root.setAttribute('data-gpu-safeguard', 'true');
    }
    const savedGlass = window.localStorage.getItem(STORAGE_KEY_GLASS_ENGINE);
    if (savedGlass === 'eco') {
      root.setAttribute('data-glass-engine', 'eco');
    } else {
      root.setAttribute('data-glass-engine', 'acrylic');
    }
    const savedFps = window.localStorage.getItem(STORAGE_KEY_TARGET_FPS);
    if (savedFps) {
      root.setAttribute('data-target-fps', savedFps);
      root.style.setProperty('--zero-target-fps', savedFps);
    }
    const savedDrift = window.localStorage.getItem(STORAGE_KEY_AMBIENT_DRIFT);
    if (savedDrift === null || savedDrift === 'true') {
      root.setAttribute('data-ambient-drift', 'true');
    } else {
      root.removeAttribute('data-ambient-drift');
    }
  } catch {
    // ignore
  }

  // 3. Destroy previous theme engine CSS and mount ONLY the active theme engine file's CSS
  let styleTag = document.getElementById(STYLE_TAG_ID) as HTMLStyleElement | null;
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = STYLE_TAG_ID;
    styleTag.setAttribute('type', 'text/css');
    document.head.appendChild(styleTag);
  }

  const engineKey: CanonicalThemeId = isMaterialEngine
    ? 'material'
    : isBrutalistEngine
    ? 'brutalist'
    : themeId;
  const engine = THEME_ENGINES[engineKey] ?? THEME_ENGINES.material;
  styleTag.textContent = engine.css;
}

export interface InterfaceStyleProviderProps {
  children: ReactNode;
  engine?: string;
  setEngine?: (engine: string) => void;
  interfaceStyle?: InterfaceStyle;
  setInterfaceStyle?: (next: any) => void;
  materialYouSeed?: string;
  setMaterialYouSeed?: (s: any) => void;
  materialYouAmoled?: boolean;
  setMaterialYouAmoled?: (a: boolean) => void;
  themeConfig?: ThemeConfig;
  setThemeConfig?: (next: ThemeConfig) => void;
}

export function InterfaceStyleProvider({
  children,
  interfaceStyle: interfaceStyleProp,
  setInterfaceStyle: setInterfaceStyleProp,
  materialYouSeed: materialYouSeedProp,
  setMaterialYouSeed: setMaterialYouSeedProp,
}: InterfaceStyleProviderProps) {
  const isBespokeActive = interfaceStyleProp === 'bespoke' || interfaceStyleProp === 'minimalist';

  const [accent, setAccentState] = useState<AccentColorId>(() => {
    if (typeof window === 'undefined') return 'azure';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_ACCENT);
      if (saved === 'cyan') return 'azure';
      if (isAmoledAccent(saved)) {
        return saved as AccentColorId;
      }
    } catch {}
    if (isAmoledAccent(materialYouSeedProp)) {
      return (materialYouSeedProp === 'cyan' ? 'azure' : materialYouSeedProp) as AccentColorId;
    }
    return 'azure';
  });

  const [aeroPalette, setAeroPaletteState] = useState<AeroPaletteId>(() => {
    if (typeof window === 'undefined') return 'orange';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_AERO_PALETTE);
      if (isAeroPaletteId(saved)) {
        return saved;
      }
      if (saved === 'ink') return 'espresso';
      if (saved === 'terracotta' || saved === 'azure' || saved === 'emerald' || saved === 'amber') return 'orange';
    } catch {}
    return 'orange';
  });

  const aeroAccentColor = (MATERIAL_PALETTE_TOKENS[aeroPalette] ?? MATERIAL_PALETTE_TOKENS.orange).light;

  const setAeroPalette = useCallback((nextPalette: AeroPaletteId) => {
    setAeroPaletteState(nextPalette);
    try {
      window.localStorage.setItem(STORAGE_KEY_AERO_PALETTE, nextPalette);
    } catch {}
  }, []);

  const [fluentOrbIntensity, setFluentOrbIntensityState] = useState<number>(() => {
    if (typeof window === 'undefined') return 0.35;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_GLOW);
      if (saved !== null) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) return parsed;
      }
      return 0.35;
    } catch {
      return 0.35;
    }
  });

  const [fluentGlassStrength, setFluentGlassStrengthState] = useState<number>(() => {
    if (typeof window === 'undefined') return 0.50;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_GLASS_STRENGTH);
      if (saved !== null) {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed) && parsed >= 0.05 && parsed <= 1) return parsed;
      }
      return 0.50;
    } catch {
      return 0.50;
    }
  });

  const [gpuThermalSafeguard, setGpuThermalSafeguardState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_GPU_SAFEGUARD);
      if (saved !== null) return saved === 'true';
      if (window.matchMedia && window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  });

  const [ambientDriftEnabled, setAmbientDriftEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_AMBIENT_DRIFT);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [glassEngine, setGlassEngineState] = useState<GlassEngineType>(() => {
    if (typeof window === 'undefined') return 'acrylic';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_GLASS_ENGINE);
      return saved === 'eco' ? 'eco' : 'acrylic';
    } catch {
      return 'acrylic';
    }
  });

  const [targetFps, setTargetFpsState] = useState<number>(() => {
    if (typeof window === 'undefined') return 120;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_TARGET_FPS);
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed)) return parsed;
      }
      return 120;
    } catch {
      return 120;
    }
  });

  const [materialMode, setMaterialModeState] = useState<MaterialAppearanceMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const savedMode = window.localStorage.getItem(STORAGE_KEY_MATERIAL_MODE);
      if (savedMode === 'light' || savedMode === 'dark') return savedMode;
      const savedTheme = window.localStorage.getItem(STORAGE_KEY_THEME)?.toLowerCase().trim();
      if (savedTheme === 'aero' || savedTheme === 'aero_ui' || savedTheme === 'light') {
        return 'light';
      }
    } catch {}
    return 'dark';
  });

  const [brutalistMode, setBrutalistModeState] = useState<BrutalistAppearanceMode>(() => {
    if (typeof window === 'undefined') return 'paper';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_BRUTALIST_MODE);
      if (saved === 'paper' || saved === 'night') return saved;
    } catch {}
    return 'paper';
  });

  const [brutalistPalette, setBrutalistPaletteState] = useState<BrutalistPaletteId>(() => {
    if (typeof window === 'undefined') return 'volt';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_BRUTALIST_PALETTE);
      if (saved && BRUTALIST_PALETTE_SET.has(saved)) {
        return saved as BrutalistPaletteId;
      }
    } catch {}
    return 'volt';
  });

  const [theme, setThemeState] = useState<CanonicalThemeId>(() => {
    if (typeof window === 'undefined') return 'fluent';
    try {
      for (const oldKey of LEGACY_STORAGE_KEYS) {
        window.localStorage.removeItem(oldKey);
      }
      const saved = window.localStorage.getItem(STORAGE_KEY_THEME);
      return saved ? normalizeThemeId(saved) : 'fluent';
    } catch {
      return 'fluent';
    }
  });

  const setFluentOrbIntensity = useCallback((intensity: number) => {
    const clamped = Math.max(0, Math.min(1, Math.round(intensity * 100) / 100));
    setFluentOrbIntensityState(clamped);
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--ambient-glow-opacity', clamped.toString());
      document.documentElement.style.setProperty('--ambient-glow-scale', (0.75 + clamped * 0.45).toString());
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_GLOW, clamped.toString());
    } catch {
      // ignore
    }
  }, []);

  const setFluentGlassStrength = useCallback((strength: number) => {
    const clamped = Math.max(0.05, Math.min(1, Math.round(strength * 100) / 100));
    setFluentGlassStrengthState(clamped);
    if (typeof document !== 'undefined') {
      applyGlassTokens(document.documentElement, clamped);
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_GLASS_STRENGTH, clamped.toString());
    } catch {
      // ignore
    }
  }, []);

  const setGpuThermalSafeguard = useCallback((enabled: boolean) => {
    setGpuThermalSafeguardState(enabled);
    if (typeof document !== 'undefined') {
      if (enabled) {
        document.documentElement.setAttribute('data-gpu-safeguard', 'true');
      } else {
        document.documentElement.removeAttribute('data-gpu-safeguard');
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_GPU_SAFEGUARD, enabled.toString());
    } catch {
      // ignore
    }
  }, []);

  const setAmbientDriftEnabled = useCallback((enabled: boolean) => {
    setAmbientDriftEnabledState(enabled);
    if (typeof document !== 'undefined') {
      if (enabled) {
        document.documentElement.setAttribute('data-ambient-drift', 'true');
      } else {
        document.documentElement.removeAttribute('data-ambient-drift');
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_AMBIENT_DRIFT, enabled.toString());
    } catch {
      // ignore
    }
  }, []);

  const setGlassEngine = useCallback((engine: GlassEngineType) => {
    setGlassEngineState(engine);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-glass-engine', engine);
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_GLASS_ENGINE, engine);
    } catch {
      // ignore
    }
  }, []);

  const setTargetFps = useCallback((fps: number) => {
    setTargetFpsState(fps);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-target-fps', fps.toString());
      document.documentElement.style.setProperty('--zero-target-fps', fps.toString());
    }
    try {
      window.localStorage.setItem(STORAGE_KEY_TARGET_FPS, fps.toString());
    } catch {
      // ignore
    }
    void setNativeTargetFps(fps);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-glass-engine', glassEngine);
    }
  }, [glassEngine]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-target-fps', targetFps.toString());
      document.documentElement.style.setProperty('--zero-target-fps', targetFps.toString());
    }
    void setNativeTargetFps(targetFps);
  }, [targetFps]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (ambientDriftEnabled) {
        document.documentElement.setAttribute('data-ambient-drift', 'true');
      } else {
        document.documentElement.removeAttribute('data-ambient-drift');
      }
    }
  }, [ambientDriftEnabled]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (gpuThermalSafeguard) {
        document.documentElement.setAttribute('data-gpu-safeguard', 'true');
      } else {
        document.documentElement.removeAttribute('data-gpu-safeguard');
      }
    }
  }, [gpuThermalSafeguard]);

  useEffect(() => {
    const currentGlow = isBespokeActive ? 0 : fluentOrbIntensity;
    const currentGlass = isBespokeActive ? 0.05 : fluentGlassStrength;
    mountIsolatedThemeEngine(
      theme,
      accent,
      currentGlow,
      currentGlass,
      materialMode,
      aeroPalette,
      brutalistMode,
      brutalistPalette
    );
    initActiveThemeMod();
    try {
      window.localStorage.setItem(STORAGE_KEY_THEME, theme);
      window.localStorage.setItem(STORAGE_KEY_MATERIAL_MODE, materialMode);
      window.localStorage.setItem(STORAGE_KEY_BRUTALIST_MODE, brutalistMode);
      window.localStorage.setItem(STORAGE_KEY_BRUTALIST_PALETTE, brutalistPalette);
      window.localStorage.setItem(STORAGE_KEY_ACCENT, accent);
      window.localStorage.setItem(STORAGE_KEY_GLOW, fluentOrbIntensity.toString());
      window.localStorage.setItem(STORAGE_KEY_GLASS_STRENGTH, fluentGlassStrength.toString());
    } catch {
      // Ignore storage errors
    }
  }, [
    theme,
    accent,
    fluentOrbIntensity,
    fluentGlassStrength,
    isBespokeActive,
    materialMode,
    aeroPalette,
    brutalistMode,
    brutalistPalette,
  ]);

  const setBrutalistMode = useCallback(
    (nextMode: BrutalistAppearanceMode) => {
      setBrutalistModeState(nextMode);
      setThemeState('brutalist');
      setInterfaceStyleProp?.('brutalist');
      try {
        window.localStorage.setItem(STORAGE_KEY_BRUTALIST_MODE, nextMode);
        window.localStorage.setItem(STORAGE_KEY_THEME, 'brutalist');
      } catch {}
      mountIsolatedThemeEngine(
        'brutalist',
        accent,
        0,
        fluentGlassStrength,
        materialMode,
        aeroPalette,
        nextMode,
        brutalistPalette
      );
    },
    [accent, fluentGlassStrength, materialMode, aeroPalette, brutalistPalette, setInterfaceStyleProp]
  );

  const setBrutalistPalette = useCallback(
    (nextPalette: BrutalistPaletteId) => {
      setBrutalistPaletteState(nextPalette);
      setThemeState('brutalist');
      setInterfaceStyleProp?.('brutalist');
      try {
        window.localStorage.setItem(STORAGE_KEY_BRUTALIST_PALETTE, nextPalette);
        window.localStorage.setItem(STORAGE_KEY_THEME, 'brutalist');
      } catch {}
      mountIsolatedThemeEngine(
        'brutalist',
        accent,
        0,
        fluentGlassStrength,
        materialMode,
        aeroPalette,
        brutalistMode,
        nextPalette
      );
    },
    [accent, fluentGlassStrength, materialMode, aeroPalette, brutalistMode, setInterfaceStyleProp]
  );

  const setMaterialMode = useCallback(
    (nextMode: MaterialAppearanceMode) => {
      setMaterialModeState(nextMode);
      setThemeState('material');
      setInterfaceStyleProp?.('material');
      try {
        window.localStorage.setItem(STORAGE_KEY_MATERIAL_MODE, nextMode);
        window.localStorage.setItem(STORAGE_KEY_THEME, 'material');
      } catch {}
      mountIsolatedThemeEngine(
        'material',
        accent,
        fluentOrbIntensity,
        fluentGlassStrength,
        nextMode,
        aeroPalette,
        brutalistMode,
        brutalistPalette
      );
    },
    [accent, fluentOrbIntensity, fluentGlassStrength, aeroPalette, brutalistMode, brutalistPalette, setInterfaceStyleProp]
  );

  const setInterfaceStyle = useCallback((next: InterfaceStyle) => {
    const isNextBespoke = next === 'bespoke' || next === 'minimalist';
    const raw = typeof next === 'string' ? next.toLowerCase().trim() : '';
    const nextMode: MaterialAppearanceMode =
      raw === 'aero' || raw === 'aero_ui' || raw === 'aeroui' || raw === 'light'
        ? 'light'
        : raw === 'dusk' || raw === 'twilight' || raw === 'night'
        ? 'dark'
        : materialMode;
    if (nextMode !== materialMode) {
      setMaterialModeState(nextMode);
      try {
        window.localStorage.setItem(STORAGE_KEY_MATERIAL_MODE, nextMode);
      } catch {}
    }
    const normalized = normalizeThemeId(next);
    setInterfaceStyleProp?.(isNextBespoke ? 'bespoke' : normalized);
    setThemeState(normalized);
    try {
      window.localStorage.setItem(STORAGE_KEY_THEME, normalized);
    } catch {
      // ignore
    }
    mountIsolatedThemeEngine(
      normalized,
      accent,
      isNextBespoke ? 0 : (fluentOrbIntensity > 0 ? fluentOrbIntensity : 0.35),
      isNextBespoke ? 0.05 : fluentGlassStrength,
      nextMode,
      aeroPalette,
      brutalistMode,
      brutalistPalette
    );
  }, [setInterfaceStyleProp, accent, fluentOrbIntensity, fluentGlassStrength, materialMode, aeroPalette, brutalistMode, brutalistPalette]);

  const restartWithTheme = useCallback((nextTheme: InterfaceStyle) => {
    if (typeof window === 'undefined') return;
    try {
      const normalized = normalizeThemeId(nextTheme);
      window.localStorage.setItem(STORAGE_KEY_THEME, normalized);
      document.documentElement.removeAttribute('style');
      if (document.body) document.body.removeAttribute('style');
    } catch {
      // ignore
    }
    window.location.reload();
  }, []);

  const setAccent = useCallback((nextAccent: AccentColorId) => {
    const safeAccent: AccentColorId = nextAccent === 'cyan' ? 'azure' : (isAmoledAccent(nextAccent) ? nextAccent : 'crimson');
    removeActiveModStyles();
    mountIsolatedThemeEngine(
      theme,
      safeAccent,
      isBespokeActive ? 0 : fluentOrbIntensity,
      fluentGlassStrength,
      materialMode,
      aeroPalette,
      brutalistMode,
      brutalistPalette
    );
    setAccentState(safeAccent);
    setMaterialYouSeedProp?.(safeAccent);
    try {
      window.localStorage.setItem(STORAGE_KEY_ACCENT, safeAccent);
    } catch {
      // Ignore storage errors
    }
  }, [theme, fluentOrbIntensity, fluentGlassStrength, isBespokeActive, setMaterialYouSeedProp, materialMode, aeroPalette, brutalistMode, brutalistPalette]);

  const isMaterialResolved =
    (theme === 'material' || theme === 'aero' || theme === 'dusk') && !isBespokeActive;
  const resolvedMaterialMode: MaterialAppearanceMode =
    theme === 'aero' ? 'light' : theme === 'dusk' ? 'dark' : materialMode;
  const isBrutalistResolved = theme === 'brutalist' && !isBespokeActive;

  const value = useMemo<InterfaceStyleContextValue>(
    () => ({
      theme,
      setTheme: setInterfaceStyle,
      restartWithTheme,
      accent,
      setAccent,
      interfaceStyle: isBespokeActive ? 'bespoke' : theme,
      setInterfaceStyle,
      style: isBespokeActive ? 'bespoke' : theme,
      setStyle: setInterfaceStyle,
      activeEngine: THEME_ENGINES[theme] ?? THEME_ENGINES.material,
      availableThemes: AVAILABLE_THEMES,

      engine: isBespokeActive ? 'bespoke' : theme,
      setEngine: setInterfaceStyle,
      isOnyx: false,
      isFintech: false,
      isClassic: false,
      isClassicV2: false,
      isTrantor: false,
      isMaterialYou: isMaterialResolved,
      isMaterial: isMaterialResolved,
      materialMode: resolvedMaterialMode,
      setMaterialMode,
      isFluent: theme === 'fluent' && !isBespokeActive,
      isFluentGlass: theme === 'fluent' && !isBespokeActive,
      isLiquidGlass: theme === 'fluent' && !isBespokeActive,
      isAetherial: theme === 'aetherial' && !isBespokeActive,
      isAero: isMaterialResolved && resolvedMaterialMode === 'light',
      isDusk: isMaterialResolved && resolvedMaterialMode === 'dark',
      aeroPalette,
      setAeroPalette,
      aeroAccentColor: theme === 'fluent' ? '#00f0ff' : aeroAccentColor,
      isBrutalist: isBrutalistResolved,
      brutalistMode,
      setBrutalistMode,
      brutalistPalette,
      setBrutalistPalette,
      isMinimalist: isBespokeActive,
      isBespoke: isBespokeActive,

      classicPreset: 'amoled',
      setClassicPreset: () => {},
      m3Palette: accent === 'cyan' ? 'cyber-cyan' : 'deep-purple',
      setM3Palette: () => {},
      amoled: true,
      setAmoled: () => {},
      materialYouSeed: accent,
      setMaterialYouSeed: (s: any) => {
        setAccent(isAmoledAccent(s) ? s : 'cyan');
      },
      materialYouAmoled: true,
      setMaterialYouAmoled: () => {},
      fluentOrbIntensity,
      setFluentOrbIntensity,
      fluentGlassStrength,
      setFluentGlassStrength,
      gpuThermalSafeguard,
      setGpuThermalSafeguard,
      ambientDriftEnabled,
      setAmbientDriftEnabled,
      glassEngine,
      setGlassEngine,
      targetFps,
      setTargetFps,
      fluentBlurStrength: Math.round(2 + fluentGlassStrength * 22),
      setFluentBlurStrength: (b: number) => {
        const normalized = Math.max(0.05, Math.min(1, (b - 2) / 22));
        setFluentGlassStrength(normalized);
      },
      fluentSpecularHighlight: Math.round((0.12 + fluentGlassStrength * 0.68) * 100) / 100,
      setFluentSpecularHighlight: (s: number) => {
        const normalized = Math.max(0.05, Math.min(1, (s - 0.12) / 0.68));
        setFluentGlassStrength(normalized);
      },
      minimalistBorderWidth: '1px',
      setMinimalistBorderWidth: () => {},
      minimalistTypography: 'sans',
      setMinimalistTypography: () => {},
      minimalistTelemetryDensity: 'standard',
      setMinimalistTelemetryDensity: () => {},
      classicV2Surface: 'obsidian',
      setClassicV2Surface: () => {},
      classicV2Accent: accent === 'cyan' ? '#00f0ff' : '#a855f7',
      setClassicV2Accent: () => {},
      trantorSurface: 'matte',
      setTrantorSurface: () => {},
      trantorAccent: accent === 'cyan' ? '#67d4ff' : '#d0bcff',
      setTrantorAccent: () => {},
    }),
    [
      theme,
      isBespokeActive,
      isMaterialResolved,
      resolvedMaterialMode,
      setMaterialMode,
      setInterfaceStyle,
      restartWithTheme,
      accent,
      setAccent,
      fluentOrbIntensity,
      setFluentOrbIntensity,
      fluentGlassStrength,
      setFluentGlassStrength,
      gpuThermalSafeguard,
      setGpuThermalSafeguard,
      ambientDriftEnabled,
      setAmbientDriftEnabled,
      glassEngine,
      setGlassEngine,
      targetFps,
      setTargetFps,
      aeroPalette,
      setAeroPalette,
      aeroAccentColor,
      isBrutalistResolved,
      brutalistMode,
      setBrutalistMode,
      brutalistPalette,
      setBrutalistPalette,
    ]
  );

  return (
    <InterfaceStyleContext.Provider value={value}>
      {children}
    </InterfaceStyleContext.Provider>
  );
}

export const ThemeProvider = InterfaceStyleProvider;
