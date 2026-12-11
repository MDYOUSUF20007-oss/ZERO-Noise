import type { StickyColor } from './zeroBoardStorage';
import {
  clampZeroDocsPage,
  clampZeroDocsScale,
  normalizeZeroDocsPaperMode,
  normalizeZeroDocsReaderPrefs,
  toggleZeroDocsBookmark,
  upsertZeroDocsRecentList,
  ZERODOCS_MAX_FILE_BYTES,
  type ZeroDocsPaperMode,
  type ZeroDocsReaderPrefs,
  type ZeroDocsRecentItem,
} from './zeroDocsPolicy';

const STORAGE_KEY_RECENT = 'zero_docs_recent_v1';
const STORAGE_KEY_PAPER_MODE = 'zero_docs_paper_mode_v1';
const STORAGE_KEY_READER_PREFS = 'zero_docs_reader_prefs_v1';
const STORAGE_KEY_PROGRESS_MAP = 'zero_docs_progress_map_v1';
const BOOKMARKS_PREFIX = 'zero_docs_bookmarks_v1_';
const NOTES_PREFIX = 'zero_docs_notes_v1_';
const HIGHLIGHTS_PREFIX = 'zero_docs_highlights_v1_';

const IDB_NAME = 'zero_docs_pdf_cache_v1';
const IDB_STORE = 'pdfs';
const IDB_VERSION = 1;

function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openPdfCacheDb(): Promise<IDBDatabase | null> {
  if (!isIndexedDbAvailable()) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'docId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function cachePdfBytesOffline(docId: string, bytes: ArrayBuffer): Promise<boolean> {
  if (!docId || bytes.byteLength === 0 || bytes.byteLength > ZERODOCS_MAX_FILE_BYTES) {
    return false;
  }
  const db = await openPdfCacheDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put({ docId, bytes, updatedAt: Date.now() });
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function loadCachedPdfBytes(docId: string): Promise<ArrayBuffer | null> {
  if (!docId) return null;
  const db = await openPdfCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(docId);
      req.onsuccess = () => {
        db.close();
        const result = req.result as { bytes?: ArrayBuffer } | undefined;
        resolve(result?.bytes instanceof ArrayBuffer ? result.bytes : null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function deleteCachedPdfBytes(docIds: string[]): Promise<void> {
  if (docIds.length === 0) return;
  const db = await openPdfCacheDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      for (const docId of docIds) {
        store.delete(docId);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export function getRecentZeroDocs(): ZeroDocsRecentItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECENT);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ZeroDocsRecentItem[]) : [];
  } catch {
    return [];
  }
}

export function saveRecentZeroDoc(item: ZeroDocsRecentItem): ZeroDocsRecentItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const existing = getRecentZeroDocs();
    const { next, evictedIds } = upsertZeroDocsRecentList(existing, item);
    localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(next));
    if (evictedIds.length > 0) {
      void deleteCachedPdfBytes(evictedIds);
    }
    return next;
  } catch {
    return getRecentZeroDocs();
  }
}

export function updateRecentZeroDocProgress(
  docId: string,
  lastPage: number,
  scale: number
): ZeroDocsRecentItem[] {
  saveZeroDocsFileProgress(docId, lastPage, scale);
  if (typeof localStorage === 'undefined' || !docId) return [];
  try {
    const existing = getRecentZeroDocs();
    const next = existing.map((entry) =>
      entry.docId === docId
        ? {
            ...entry,
            lastPage: clampZeroDocsPage(lastPage, entry.pageCount),
            scale: clampZeroDocsScale(scale),
            openedAt: Date.now(),
          }
        : entry
    );
    localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(next));
    return next;
  } catch {
    return getRecentZeroDocs();
  }
}

export interface ZeroDocsProgressRecord {
  lastPage: number;
  scale: number;
  updatedAt: number;
}

function readProgressMap(): Record<string, ZeroDocsProgressRecord> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROGRESS_MAP);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, ZeroDocsProgressRecord>) : {};
  } catch {
    return {};
  }
}

export function getZeroDocsFileProgress(docId: string): ZeroDocsProgressRecord | null {
  if (!docId) return null;
  const map = readProgressMap();
  const entry = map[docId];
  if (entry && Number.isFinite(entry.lastPage) && entry.lastPage >= 1) {
    return entry;
  }
  const recent = getRecentZeroDocs().find((r) => r.docId === docId);
  if (recent) {
    return {
      lastPage: recent.lastPage,
      scale: recent.scale,
      updatedAt: recent.openedAt,
    };
  }
  return null;
}

export function saveZeroDocsFileProgress(docId: string, lastPage: number, scale = 1): void {
  if (typeof localStorage === 'undefined' || !docId) return;
  try {
    const map = readProgressMap();
    map[docId] = {
      lastPage: Math.max(1, Math.floor(lastPage)),
      scale: Number.isFinite(scale) ? scale : 1,
      updatedAt: Date.now(),
    };
    const keys = Object.keys(map);
    if (keys.length > 60) {
      keys
        .sort((a, b) => (map[a]?.updatedAt || 0) - (map[b]?.updatedAt || 0))
        .slice(0, keys.length - 60)
        .forEach((k) => {
          delete map[k];
        });
    }
    localStorage.setItem(STORAGE_KEY_PROGRESS_MAP, JSON.stringify(map));
  } catch {
    // Ignore quota errors
  }
}

export function removeRecentZeroDoc(docId: string): ZeroDocsRecentItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const next = getRecentZeroDocs().filter((e) => e.docId !== docId);
    localStorage.setItem(STORAGE_KEY_RECENT, JSON.stringify(next));
    localStorage.removeItem(`${BOOKMARKS_PREFIX}${docId}`);
    localStorage.removeItem(`${NOTES_PREFIX}${docId}`);
    void deleteCachedPdfBytes([docId]);
    return next;
  } catch {
    return getRecentZeroDocs();
  }
}

export function getZeroDocsBookmarks(docId: string): number[] {
  if (typeof localStorage === 'undefined' || !docId) return [];
  try {
    const raw = localStorage.getItem(`${BOOKMARKS_PREFIX}${docId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
      : [];
  } catch {
    return [];
  }
}

export function toggleAndSaveZeroDocsBookmark(
  docId: string,
  page: number,
  totalPages: number
): number[] {
  const current = getZeroDocsBookmarks(docId);
  const next = toggleZeroDocsBookmark(current, page, totalPages);
  if (typeof localStorage !== 'undefined' && docId) {
    try {
      localStorage.setItem(`${BOOKMARKS_PREFIX}${docId}`, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return next;
}

export function getZeroDocsNotes(docId: string): string {
  if (typeof localStorage === 'undefined' || !docId) return '';
  try {
    return localStorage.getItem(`${NOTES_PREFIX}${docId}`) || '';
  } catch {
    return '';
  }
}

export function saveZeroDocsNotes(docId: string, text: string): void {
  if (typeof localStorage === 'undefined' || !docId) return;
  try {
    localStorage.setItem(`${NOTES_PREFIX}${docId}`, text);
  } catch {
    // Ignore quota errors
  }
}

export function getZeroDocsPaperMode(): ZeroDocsPaperMode {
  if (typeof localStorage === 'undefined') return 'original';
  try {
    return normalizeZeroDocsPaperMode(localStorage.getItem(STORAGE_KEY_PAPER_MODE));
  } catch {
    return 'original';
  }
}

export function saveZeroDocsPaperMode(mode: ZeroDocsPaperMode): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_PAPER_MODE, normalizeZeroDocsPaperMode(mode));
  } catch {
    // Ignore
  }
}

export function getZeroDocsReaderPrefs(): ZeroDocsReaderPrefs {
  if (typeof localStorage === 'undefined') {
    return { gapless: false, nightInvert: false };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY_READER_PREFS);
    if (!raw) return { gapless: false, nightInvert: false };
    return normalizeZeroDocsReaderPrefs(JSON.parse(raw));
  } catch {
    return { gapless: false, nightInvert: false };
  }
}

export function saveZeroDocsReaderPrefs(prefs: ZeroDocsReaderPrefs): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_READER_PREFS, JSON.stringify(normalizeZeroDocsReaderPrefs(prefs)));
  } catch {
    // Ignore
  }
}

export interface ZeroDocsHighlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ZeroDocsHighlight {
  id: string;
  page: number;
  text: string;
  color: StickyColor;
  rects: ZeroDocsHighlightRect[];
  stickyId?: string;
  createdAt: number;
}

export function getZeroDocsHighlights(docId: string): ZeroDocsHighlight[] {
  if (typeof localStorage === 'undefined' || !docId) return [];
  try {
    const raw = localStorage.getItem(`${HIGHLIGHTS_PREFIX}${docId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ZeroDocsHighlight[]) : [];
  } catch {
    return [];
  }
}

export function saveZeroDocsHighlights(docId: string, highlights: ZeroDocsHighlight[]): void {
  if (typeof localStorage === 'undefined' || !docId) return;
  try {
    localStorage.setItem(`${HIGHLIGHTS_PREFIX}${docId}`, JSON.stringify(highlights));
  } catch {
    // Ignore quota errors
  }
}

export function addZeroDocsHighlight(
  docId: string,
  highlight: ZeroDocsHighlight
): ZeroDocsHighlight[] {
  const next = [...getZeroDocsHighlights(docId), highlight];
  saveZeroDocsHighlights(docId, next);
  return next;
}

export function removeZeroDocsHighlight(docId: string, highlightId: string): ZeroDocsHighlight[] {
  const next = getZeroDocsHighlights(docId).filter((h) => h.id !== highlightId);
  saveZeroDocsHighlights(docId, next);
  return next;
}
