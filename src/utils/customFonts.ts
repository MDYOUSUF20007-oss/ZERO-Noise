export interface CustomFontEntry {
  id: string;
  name: string;
  /** 'uploaded' = base64 dataUrl stored locally; 'system' = OS/device installed font name */
  source: 'uploaded' | 'system';
  dataUrl?: string;
  createdAt: number;
}

export interface BuiltInFontOption {
  id: string;
  name: string;
  familyStack: string;
}

export const BUILTIN_FONTS: BuiltInFontOption[] = [
  {
    id: 'builtin_krona_one',
    name: 'Krona One',
    familyStack: "'Krona One', system-ui, -apple-system, sans-serif",
  },
  {
    id: 'builtin_white_nt',
    name: 'White NT',
    familyStack: "'White NT', system-ui, -apple-system, sans-serif",
  },
];

const CUSTOM_FONTS_STORAGE_KEY = 'zero_custom_fonts_v1';
const ACTIVE_CUSTOM_FONT_KEY = 'zero_active_custom_font_v1';
const STYLE_ELEMENT_ID = 'zero-custom-font-face';

export function loadCustomFonts(): CustomFontEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_FONTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Filter out any legacy built-in entries saved into custom fonts storage
    return parsed.filter(
      (f: CustomFontEntry) =>
        f && typeof f.id === 'string' && !f.id.startsWith('builtin_')
    );
  } catch {
    return [];
  }
}

export function saveCustomFonts(fonts: CustomFontEntry[]): boolean {
  try {
    const filtered = fonts.filter((f) => !f.id.startsWith('builtin_'));
    localStorage.setItem(CUSTOM_FONTS_STORAGE_KEY, JSON.stringify(filtered));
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

function getOrCreateStyleEl(): HTMLStyleElement {
  let styleEl = document.getElementById(STYLE_ELEMENT_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
  }
  // Always keep it at the end of <head> so it wins over theme stylesheets
  document.head.appendChild(styleEl);
  return styleEl;
}

function buildOverrideCss(fontStack: string, fontFaceCss = ''): string {
  return `${fontFaceCss}
body,
body h1, body h2, body h3, body h4, body h5, body h6,
body p, body span, body div, body button, body input, body textarea, body select, body a, body label,
.font-sans, .font-display, .font-heading, .liquid-metric {
  font-family: ${fontStack} !important;
}
.font-mono, code, pre, kbd, samp {
  font-family: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace !important;
}`;
}

export function applySavedCustomFont(): void {
  if (typeof document === 'undefined') return;

  const activeId = getActiveCustomFontId();
  const root = document.documentElement;
  const defaultStack = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

  if (!activeId) {
    root.style.setProperty('--custom-font-family', defaultStack);
    const styleEl = getOrCreateStyleEl();
    styleEl.textContent = buildOverrideCss(defaultStack);
    return;
  }

  // 1. Check built-in fonts first
  const builtIn = BUILTIN_FONTS.find((b) => b.id === activeId);
  if (builtIn) {
    root.style.setProperty('--custom-font-family', builtIn.familyStack);
    const styleEl = getOrCreateStyleEl();
    styleEl.textContent = buildOverrideCss(builtIn.familyStack);
    return;
  }

  // 2. Check user-uploaded or device/system fonts
  const fonts = loadCustomFonts();
  const activeFont = fonts.find((f) => f.id === activeId);

  if (!activeFont) {
    root.style.setProperty('--custom-font-family', defaultStack);
    const styleEl = getOrCreateStyleEl();
    styleEl.textContent = buildOverrideCss(defaultStack);
    return;
  }

  if (activeFont.source === 'uploaded' && activeFont.dataUrl) {
    const safeFamily = `ZeroCustom_${activeFont.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const fontFaceCss = `
@font-face {
  font-family: '${safeFamily}';
  src: url('${activeFont.dataUrl}');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}`;
    const stack = `'${safeFamily}', system-ui, -apple-system, sans-serif`;
    root.style.setProperty('--custom-font-family', stack);
    const styleEl = getOrCreateStyleEl();
    styleEl.textContent = buildOverrideCss(stack, fontFaceCss);
  } else {
    const escapedName = activeFont.name.replace(/'/g, "\\'");
    const stack = `'${escapedName}', system-ui, -apple-system, sans-serif`;
    root.style.setProperty('--custom-font-family', stack);
    const styleEl = getOrCreateStyleEl();
    styleEl.textContent = buildOverrideCss(stack);
  }
}
