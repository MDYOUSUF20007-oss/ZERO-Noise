import type { ThemeModConfig } from '../types';

const STORAGE_KEY_CUSTOM_MODS = 'zero_custom_theme_mods_v1';
const STORAGE_KEY_ACTIVE_MOD_ID = 'zero_active_theme_mod_id_v1';
const STYLE_TAG_MOD_ID = 'zero-theme-mod-styles';

export function getBundledMods(): ThemeModConfig[] {
  return [];
}

export function getUserCustomMods(): ThemeModConfig[] {
  return [];
}

export function getAllThemeMods(): ThemeModConfig[] {
  return [];
}

export function getActiveThemeModId(): string | null {
  return null;
}

export function setActiveThemeModId(_modId: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_ACTIVE_MOD_ID);
    localStorage.removeItem(STORAGE_KEY_CUSTOM_MODS);
  } catch {
    // ignore
  }
}

export function validateThemeModJson(
  _rawJson: string
): { ok: true; mod: ThemeModConfig } | { ok: false; error: string } {
  return {
    ok: false,
    error: 'Theme mods are disabled in unified Aurora Glass mode.',
  };
}

export function saveUserCustomMod(_mod: ThemeModConfig): boolean {
  return false;
}

export function deleteUserCustomMod(_modId: string): boolean {
  return false;
}

export function applyThemeModStyles(_mod: ThemeModConfig): void {
  removeActiveModStyles();
}

export function removeActiveModStyles(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.removeAttribute('data-zero-mod');
    const styleTag = document.getElementById(STYLE_TAG_MOD_ID);
    if (styleTag && styleTag.parentNode) {
      styleTag.parentNode.removeChild(styleTag);
    }
  }
  setActiveThemeModId(null);
}

export function initActiveThemeMod(): void {
  removeActiveModStyles();
}
