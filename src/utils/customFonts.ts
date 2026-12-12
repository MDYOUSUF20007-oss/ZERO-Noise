export interface CustomFontEntry {
  id: string;
  name: string;
  /** 'uploaded' = base64 dataUrl stored locally; 'system' = OS/device installed font name */
  source: 'uploaded' | 'system';
  dataUrl?: string;
  createdAt: number;
}

const CUSTOM_FONTS_STORAGE_KEY = 'zero_custom_fonts_v1';
const ACTIVE_CUSTOM_FONT_KEY = 'zero_active_custom_font_v1';
const STYLE_ELEMENT_ID = 'zero-custom-font-face';

export function loadCustomFonts(): CustomFontEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_FONTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomFonts(fonts: CustomFontEntry[]): boolean {
  try {
    localStorage.setItem(CUSTOM_FONTS_STORAGE_KEY, JSON.stringify(fonts));
    return true;
  } catch {
    return false;
  }
}

export function getActiveCustomFontId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_CUSTOM_FONT_KEY) || null;
  } catch {
    return null;
  }
}

export function setActiveCustomFontId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_CUSTOM_FONT_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_CUSTOM_FONT_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  applySavedCustomFont();
}

export function applySavedCustomFont(): void {
  if (typeof document === 'undefined') return;

  const activeId = getActiveCustomFontId();
  const root = document.documentElement;
  let styleEl = document.getElementById(STYLE_ELEMENT_ID) as HTMLStyleElement | null;

  if (!activeId) {
    root.style.removeProperty('--custom-font-family');
    if (styleEl) styleEl.textContent = '';
    return;
  }

  const fonts = loadCustomFonts();
  const activeFont = fonts.find((f) => f.id === activeId);

  if (!activeFont) {
    root.style.removeProperty('--custom-font-family');
    if (styleEl) styleEl.textContent = '';
    return;
  }

  if (activeFont.source === 'uploaded' && activeFont.dataUrl) {
    const safeFamily = `ZeroCustom_${activeFont.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ELEMENT_ID;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
@font-face {
  font-family: '${safeFamily}';
  src: url('${activeFont.dataUrl}');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}`;
    root.style.setProperty(
      '--custom-font-family',
      `'${safeFamily}', system-ui, -apple-system, sans-serif`
    );
  } else {
    if (styleEl) styleEl.textContent = '';
    const escapedName = activeFont.name.replace(/'/g, "\\'");
    root.style.setProperty(
      '--custom-font-family',
      `'${escapedName}', system-ui, -apple-system, sans-serif`
    );
  }
}
