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
} from '../themes';
import type { ThemeConfig } from '../types';
import { removeActiveModStyles } from '../utils/themeMods';
import { setNativeTargetFps } from '../plugins/zeroBridge';
import {
  InterfaceStyleContext,
  type InterfaceStyleContextValue,
  type GlassEngineType,
  type AeroPaletteId,
  type AmoledAccent,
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

const STORAGE_KEY_GPU_SAFEGUARD = 'zero_gpu_thermal_safeguard_v1';
const STORAGE_KEY_AMBIENT_DRIFT = 'zero_ambient_drift_enabled_v1';
const STORAGE_KEY_GLASS_ENGINE = 'zero_glass_engine_v1';
const STORAGE_KEY_TARGET_FPS = 'zero_target_fps_v1';
const STYLE_TAG_ID = 'zero-active-theme-engine';

const LEGACY_STORAGE_KEYS = [
  'zero_isolated_theme_engine_v5',
  'zero_material_mode_v1',
  'zero_brutalist_mode_v1',
  'zero_brutalist_palette_v1',
  'zero_theme_accent_seed_v5',
  'zero_aero_palette_v1',
  'zero_ambient_glow_intensity_v1',
  'zero_fluent_glass_strength_v1',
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
  'zero_active_theme_mod_id_v1',
];

const LEGACY_CLASSES = [
  'light',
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

function mountAuroraGlassEngine(): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const body = document.body;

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

  root.classList.remove(...LEGACY_CLASSES);
  root.classList.add('dark');
  root.removeAttribute('data-style');
  root.removeAttribute('data-zero-style');
  root.removeAttribute('data-interface-style');
  root.removeAttribute('data-material-mode');
  root.removeAttribute('data-aero-palette');
  root.removeAttribute('data-brutalist-mode');
  root.removeAttribute('data-brutalist-palette');
  root.removeAttribute('data-accent');
  root.removeAttribute('data-zero-mod');

  root.setAttribute('data-theme', 'aurora-glass');
  root.setAttribute('data-engine', 'aurora-glass');

  applyGlassTokens(root, 0.70);

  try {
    window.ZeroNative?.setActiveThemeAccent?.('#E03A8C', '224, 58, 140', '#060608');
  } catch {
    // Graceful fallback outside Android Capacitor
  }

  try {
    if (window.localStorage.getItem(STORAGE_KEY_GPU_SAFEGUARD) === 'true') {
      root.setAttribute('data-gpu-safeguard', 'true');
    }
    const savedGlass = window.localStorage.getItem(STORAGE_KEY_GLASS_ENGINE);
    root.setAttribute('data-glass-engine', savedGlass === 'eco' ? 'eco' : 'acrylic');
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
    // ignore storage errors
  }

  let styleTag = document.getElementById(STYLE_TAG_ID) as HTMLStyleElement | null;
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = STYLE_TAG_ID;
    styleTag.setAttribute('type', 'text/css');
    document.head.appendChild(styleTag);
  }
  styleTag.textContent = THEME_ENGINES['aurora-glass'].css;
}

export interface InterfaceStyleProviderProps {
  children: ReactNode;
  engine?: string;
  setEngine?: (engine: string) => void;
  interfaceStyle?: InterfaceStyle;
  setInterfaceStyle?: (next: unknown) => void;
  materialYouSeed?: string;
  setMaterialYouSeed?: (s: unknown) => void;
  materialYouAmoled?: boolean;
  setMaterialYouAmoled?: (a: boolean) => void;
  themeConfig?: ThemeConfig;
  setThemeConfig?: (next: ThemeConfig) => void;
}

export function InterfaceStyleProvider({ children }: InterfaceStyleProviderProps) {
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
    try {
      for (const oldKey of LEGACY_STORAGE_KEYS) {
        window.localStorage.removeItem(oldKey);
      }
    } catch {
      // ignore
    }
    removeActiveModStyles();
    mountAuroraGlassEngine();
  }, []);

  const noop = useCallback(() => {}, []);
  const restartWithTheme = useCallback((_nextTheme: InterfaceStyle) => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, []);

  const value = useMemo<InterfaceStyleContextValue>(
    () => ({
      theme: 'aurora-glass',
      setTheme: noop,
      restartWithTheme,
      accent: 'aurora',
      setAccent: noop,
      interfaceStyle: 'aurora-glass',
      setInterfaceStyle: noop,
      style: 'aurora-glass',
      setStyle: noop,
      activeEngine: THEME_ENGINES['aurora-glass'],
      availableThemes: AVAILABLE_THEMES,

      engine: 'aurora-glass',
      setEngine: noop,
      isOnyx: false,
      isFintech: false,
      isClassic: false,
      isClassicV2: false,
      isTrantor: false,
      isMaterialYou: false,
      isMaterial: false,
      materialMode: 'dark',
      setMaterialMode: noop,
      isFluent: false,
      isFluentGlass: false,
      isLiquidGlass: false,
      isAetherial: false,
      isAero: false,
      isDusk: false,
      aeroPalette: 'aurora',
      setAeroPalette: noop,
      aeroAccentColor: '#E03A8C',
      isBrutalist: false,
      brutalistMode: 'night',
      setBrutalistMode: noop,
      brutalistPalette: 'aurora',
      setBrutalistPalette: noop,
      isMinimalist: false,
      isBespoke: false,

      classicPreset: 'amoled',
      setClassicPreset: noop,
      m3Palette: 'deep-purple',
      setM3Palette: noop,
      amoled: true,
      setAmoled: noop,
      materialYouSeed: 'aurora',
      setMaterialYouSeed: noop,
      materialYouAmoled: true,
      setMaterialYouAmoled: noop,
      fluentOrbIntensity: 0.22,
      setFluentOrbIntensity: noop,
      fluentGlassStrength: 0.70,
      setFluentGlassStrength: noop,
      gpuThermalSafeguard,
      setGpuThermalSafeguard,
      ambientDriftEnabled,
      setAmbientDriftEnabled,
      glassEngine,
      setGlassEngine,
      targetFps,
      setTargetFps,
      fluentBlurStrength: 22,
      setFluentBlurStrength: noop,
      fluentSpecularHighlight: 0.13,
      setFluentSpecularHighlight: noop,
      minimalistBorderWidth: '1px',
      setMinimalistBorderWidth: noop,
      minimalistTypography: 'sans',
      setMinimalistTypography: noop,
      minimalistTelemetryDensity: 'standard',
      setMinimalistTelemetryDensity: noop,
      classicV2Surface: 'obsidian',
      setClassicV2Surface: noop,
      classicV2Accent: '#E03A8C',
      setClassicV2Accent: noop,
      trantorSurface: 'matte',
      setTrantorSurface: noop,
      trantorAccent: '#E03A8C',
      setTrantorAccent: noop,
    }),
    [
      noop,
      restartWithTheme,
      gpuThermalSafeguard,
      setGpuThermalSafeguard,
      ambientDriftEnabled,
      setAmbientDriftEnabled,
      glassEngine,
      setGlassEngine,
      targetFps,
      setTargetFps,
    ]
  );

  return (
    <InterfaceStyleContext.Provider value={value}>
      {children}
    </InterfaceStyleContext.Provider>
  );
}

export const ThemeProvider = InterfaceStyleProvider;
