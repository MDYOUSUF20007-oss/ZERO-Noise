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
