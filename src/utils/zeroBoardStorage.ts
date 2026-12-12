export type StickyColor = 'amber' | 'mint' | 'sky' | 'lavender' | 'rose';

export interface StickyColorTheme {
  id: StickyColor;
  label: string;
  bg: string;
  border: string;
  text: string;
  dot: string;
}

export const STICKY_COLOR_THEMES: Record<StickyColor, StickyColorTheme> = {
  amber: {
    id: 'amber',
    label: 'Amber',
    bg: 'rgba(254, 243, 199, 0.94)',
    border: 'rgba(217, 119, 6, 0.45)',
    text: '#451A03',
    dot: '#F59E0B',
  },
  mint: {
    id: 'mint',
    label: 'Mint',
    bg: 'rgba(209, 250, 229, 0.94)',
    border: 'rgba(5, 150, 105, 0.45)',
    text: '#064E3B',
    dot: '#10B981',
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    bg: 'rgba(224, 242, 254, 0.94)',
    border: 'rgba(2, 132, 199, 0.45)',
    text: '#0C4A6E',
    dot: '#0EA5E9',
  },
  lavender: {
    id: 'lavender',
    label: 'Lavender',
    bg: 'rgba(237, 233, 254, 0.94)',
    border: 'rgba(124, 58, 237, 0.45)',
    text: '#2E1065',
    dot: '#8B5CF6',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    bg: 'rgba(255, 228, 230, 0.94)',
    border: 'rgba(225, 29, 72, 0.45)',
    text: '#4C0519',
    dot: '#F43F5E',
  },
};

export const STICKY_COLOR_ORDER: StickyColor[] = ['amber', 'mint', 'sky', 'lavender', 'rose'];

export interface ZeroBoardSticky {
  id: string;
  html: string;
  /** X position as percentage (0..82) of board width */
  xPct: number;
  /** Y position in px from top of board */
  yPx: number;
  /** Custom width in px (default 220) */
  widthPx?: number;
  /** Custom height in px (default 132) */
  heightPx?: number;
  color: StickyColor;
  bookmarked: boolean;
  bookmarkLabel?: string;
  sourceDocId?: string;
  sourceDocName?: string;
  sourcePage?: number;
  strokes?: ZeroBoardStroke[];
  minimized?: boolean;
  updatedAt: number;
}

export interface ZeroBoardPoint {
  /** Normalized 0..1 relative to canvas width */
  x: number;
  /** Normalized 0..1 relative to canvas height */
  y: number;
}

export interface ZeroBoardStroke {
  id: string;
  tool: 'pen' | 'highlighter';
  color: string;
  size: number;
  points: ZeroBoardPoint[];
}

export interface ZeroBoardBookmarkSpot {
  id: string;
  label: string;
  xPct?: number;
  yPx: number;
  color: string;
  createdAt: number;
}

const STORAGE_KEY_STICKIES = 'zero_board_stickies_v1';
const STORAGE_KEY_STROKES = 'zero_board_strokes_v1';
const STORAGE_KEY_SPOTS = 'zero_board_spots_v1';
const STORAGE_KEY_SCRATCH_HTML = 'zero_board_scratch_html_v1';

export const ZEROBOARD_SYNC_EVENT = 'zeroboard:sync';

export function notifyZeroBoardSync(): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(ZEROBOARD_SYNC_EVENT));
  } catch {
    // Ignore dispatch errors
  }
}

export function sanitizeZeroBoardHtml(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

export function loadZeroBoardStickies(): ZeroBoardSticky[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STICKIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ZeroBoardSticky =>
        Boolean(item && typeof item.id === 'string' && typeof item.xPct === 'number' && typeof item.yPx === 'number')
    );
  } catch {
    return [];
  }
}

export function saveZeroBoardStickies(stickies: ZeroBoardSticky[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_STICKIES, JSON.stringify(stickies));
    notifyZeroBoardSync();
  } catch {
    // Ignore storage quota errors
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function addStickyFromZeroDocsHighlight(params: {
  text: string;
  color: StickyColor;
  docId: string;
  docName: string;
  page: number;
}): ZeroBoardSticky {
  const existing = loadZeroBoardStickies();
  const idx = existing.length;
  const xPct = 6 + ((idx * 18) % 54);
  const yPx = 190 + Math.floor(idx / 3) * 145 + (idx % 3) * 18;
  const cleanText = params.text.trim().replace(/\s+/g, ' ');
  const shortDoc = params.docName.replace(/\.pdf$/i, '').slice(0, 22);
  const sticky: ZeroBoardSticky = {
    id: `sticky_zd_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    html: `<div>${escapeHtml(cleanText)}</div>`,
    xPct,
    yPx,
    color: params.color,
    bookmarked: true,
    bookmarkLabel: `${shortDoc} • p.${params.page}`,
    sourceDocId: params.docId,
    sourceDocName: params.docName,
    sourcePage: params.page,
    updatedAt: Date.now(),
  };
  saveZeroBoardStickies([...existing, sticky]);
  return sticky;
}

export function loadZeroBoardStrokes(): ZeroBoardStroke[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STROKES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is ZeroBoardStroke =>
        Boolean(s && typeof s.id === 'string' && Array.isArray(s.points) && s.points.length > 0)
    );
  } catch {
    return [];
  }
}

export function saveZeroBoardStrokes(strokes: ZeroBoardStroke[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_STROKES, JSON.stringify(strokes));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadZeroBoardSpots(): ZeroBoardBookmarkSpot[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SPOTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is ZeroBoardBookmarkSpot =>
        Boolean(b && typeof b.id === 'string' && typeof b.label === 'string' && typeof b.yPx === 'number')
    );
  } catch {
    return [];
  }
}

export function saveZeroBoardSpots(spots: ZeroBoardBookmarkSpot[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_SPOTS, JSON.stringify(spots));
  } catch {
    // Ignore
  }
}

export function loadZeroBoardScratchHtml(): string {
  if (typeof localStorage === 'undefined') return '';
  try {
    return localStorage.getItem(STORAGE_KEY_SCRATCH_HTML) || '';
  } catch {
    return '';
  }
}

export function saveZeroBoardScratchHtml(html: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_SCRATCH_HTML, sanitizeZeroBoardHtml(html));
  } catch {
    // Ignore
  }
}
