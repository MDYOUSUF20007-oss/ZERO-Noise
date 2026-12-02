/**
 * ZeroDocs Pure Policy & Formatting Helpers + ZeroTube Lecture Timestamp Utilities
 *
 * Pure, deterministic TypeScript helpers with zero DOM dependencies so they run both in
 * React components and in Node verification tests.
 */

export type ZeroDocsPaperMode = 'original' | 'warm' | 'dark';

export interface ZeroDocsRecentItem {
  docId: string;
  name: string;
  fileSize: number;
  pageCount: number;
  lastPage: number;
  scale: number;
  openedAt: number;
}

export interface ZeroDocsTimestampMatch {
  raw: string;
  seconds: number;
  label: string;
  title?: string;
}

export const ZERODOCS_MAX_RECENTS = 5;
export const ZERODOCS_MAX_FILE_BYTES = 45 * 1024 * 1024; // 45 MB per cached PDF
export const ZERODOCS_MIN_SCALE = 0.6;
export const ZERODOCS_MAX_SCALE = 2.4;
export const ZERODOCS_READER_MIN_ZOOM = 1;
export const ZERODOCS_READER_MAX_ZOOM = 3;
export const ZERODOCS_VIRTUAL_BUFFER_PAGES = 2;

export interface ZeroDocsReaderPrefs {
  gapless: boolean;
  nightInvert: boolean;
}

export type PageRotationDegrees = 0 | 90 | 180 | 270;

export function clampZeroDocsReaderZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  const rounded = Math.round(zoom * 100) / 100;
  return Math.min(ZERODOCS_READER_MAX_ZOOM, Math.max(ZERODOCS_READER_MIN_ZOOM, rounded));
}

export function normalizeZeroDocsReaderPrefs(raw: unknown): ZeroDocsReaderPrefs {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    gapless: Boolean(obj.gapless),
    nightInvert: Boolean(obj.nightInvert),
  };
}

/**
 * Computes the 1-indexed page window to keep mounted on canvas (visible pages +/- buffer).
 */
export function computeVirtualPageWindow(
  visiblePages: readonly number[],
  totalPages: number,
  buffer = ZERODOCS_VIRTUAL_BUFFER_PAGES
): Set<number> {
  const safeTotal = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1;
  const safeBuffer = Math.max(0, Math.floor(buffer));
  const result = new Set<number>();

  if (visiblePages.length === 0) {
    for (let p = 1; p <= Math.min(safeTotal, 1 + safeBuffer); p++) {
      result.add(p);
    }
    return result;
  }

  for (const rawPage of visiblePages) {
    if (!Number.isFinite(rawPage)) continue;
    const center = clampZeroDocsPage(rawPage, safeTotal);
    const start = Math.max(1, center - safeBuffer);
    const end = Math.min(safeTotal, center + safeBuffer);
    for (let p = start; p <= end; p++) {
      result.add(p);
    }
  }
  return result;
}

/**
 * Parses a human page-range expression like "1-3, 5, 8-10" into 1-indexed page numbers.
 */
export function parseZeroDocsPageRanges(
  input: string,
  totalPages: number
): { pages: number[]; error?: string } {
  const safeTotal = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 0;
  if (safeTotal < 1) {
    return { pages: [], error: 'Load a PDF first.' };
  }
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return { pages: [], error: 'Enter page numbers or ranges (e.g. 1-3, 5).' };
  }

  const tokens = trimmed
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    return { pages: [], error: 'Enter page numbers or ranges (e.g. 1-3, 5).' };
  }

  const pages: number[] = [];
  const seen = new Set<number>();

  for (const token of tokens) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > safeTotal || end > safeTotal) {
        return { pages: [], error: `Range "${token}" is outside 1-${safeTotal}.` };
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (!seen.has(p)) {
          seen.add(p);
          pages.push(p);
        }
      }
      continue;
    }

    if (/^\d+$/.test(token)) {
      const single = Number(token);
      if (single < 1 || single > safeTotal) {
        return { pages: [], error: `Page ${single} is outside 1-${safeTotal}.` };
      }
      if (!seen.has(single)) {
        seen.add(single);
        pages.push(single);
      }
      continue;
    }

    return { pages: [], error: `Invalid range token "${token}". Use formats like 1-4, 7.` };
  }

  return { pages };
}

export function normalizePageRotation(deg: number): PageRotationDegrees {
  if (!Number.isFinite(deg)) return 0;
  const wrapped = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
  if (wrapped === 90 || wrapped === 180 || wrapped === 270) return wrapped;
  return 0;
}

export function reorderZeroDocsPages<T>(
  items: readonly T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const copy = [...items];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function buildZeroDocsId(fileName: string, fileSize: number): string {
  const safeName = (fileName || 'study-document.pdf')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '_')
    .slice(0, 64);
  const safeSize = Number.isFinite(fileSize) && fileSize > 0 ? Math.floor(fileSize) : 0;
  return `${safeName}::${safeSize}`;
}

export function clampZeroDocsPage(page: number, totalPages: number): number {
  const safeTotal = Number.isFinite(totalPages) && totalPages >= 1 ? Math.floor(totalPages) : 1;
  if (!Number.isFinite(page)) return 1;
  return Math.min(safeTotal, Math.max(1, Math.floor(page)));
}

export function clampZeroDocsScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  const rounded = Math.round(scale * 100) / 100;
  return Math.min(ZERODOCS_MAX_SCALE, Math.max(ZERODOCS_MIN_SCALE, rounded));
}

export function formatZeroDocsFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function toggleZeroDocsBookmark(bookmarks: number[], page: number, totalPages: number): number[] {
  const validPage = clampZeroDocsPage(page, totalPages);
  const exists = bookmarks.includes(validPage);
  const next = exists
    ? bookmarks.filter((p) => p !== validPage)
    : [...bookmarks, validPage];
  return Array.from(new Set(next))
    .filter((p) => Number.isFinite(p) && p >= 1 && p <= Math.max(1, totalPages))
    .sort((a, b) => a - b);
}

export function upsertZeroDocsRecentList(
  existing: ZeroDocsRecentItem[],
  item: ZeroDocsRecentItem,
  maxItems = ZERODOCS_MAX_RECENTS
): { next: ZeroDocsRecentItem[]; evictedIds: string[] } {
  const sanitizedItem: ZeroDocsRecentItem = {
    ...item,
    lastPage: clampZeroDocsPage(item.lastPage, item.pageCount),
    scale: clampZeroDocsScale(item.scale),
  };
  const filtered = existing.filter((entry) => entry.docId !== sanitizedItem.docId);
  const combined = [sanitizedItem, ...filtered].sort((a, b) => b.openedAt - a.openedAt);
  const next = combined.slice(0, maxItems);
  const keptSet = new Set(next.map((e) => e.docId));
  const evictedIds = combined.filter((e) => !keptSet.has(e.docId)).map((e) => e.docId);
  return { next, evictedIds };
}

export function normalizeZeroDocsPaperMode(mode: unknown): ZeroDocsPaperMode {
  if (mode === 'warm' || mode === 'dark' || mode === 'original') return mode;
  return 'original';
}

export function formatTimestampTag(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0;
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Extracts clickable [mm:ss] or [h:mm:ss] timestamps from ZeroTube study notes.
 */
export function extractNoteTimestamps(notesText: string): ZeroDocsTimestampMatch[] {
  if (!notesText) return [];
  const regex = /\[(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\]([^\n]*)/g;
  const results: ZeroDocsTimestampMatch[] = [];
  const seenSeconds = new Set<number>();

  let match: RegExpExecArray | null;
  while ((match = regex.exec(notesText)) !== null) {
    const hrs = match[1] ? Number(match[1]) : 0;
    const mins = Number(match[2]);
    const secs = Number(match[3]);
    if (mins >= 60 || secs >= 60) continue;
    const totalSeconds = hrs * 3600 + mins * 60 + secs;
    if (seenSeconds.has(totalSeconds)) continue;
    seenSeconds.add(totalSeconds);
    const trailing = (match[4] || '').replace(/^[\s—–-]+/, '').trim().slice(0, 64);
    results.push({
      raw: match[0],
      seconds: totalSeconds,
      label: formatTimestampTag(totalSeconds),
      title: trailing || undefined,
    });
  }
  return results;
}
