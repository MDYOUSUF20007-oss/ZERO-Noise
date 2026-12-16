/**
 * ZERO Studio Suite Policy & Pure Functional Utilities
 *
 * Unifies ZeroTube (Zt), ZeroDocs (Zd), and ZeroNotes (Zn) under the
 * ZERO Studio creative & study suite umbrella with deterministic state helpers.
 */

import { extractNoteTimestamps, formatTimestampTag } from './zeroDocsPolicy';

export type ZeroSuiteAppId = 'suite' | 'catalog' | 'docs' | 'notes';
export type ZeroTubeDurationFilter = 'all' | 'quick' | 'deep';
export type ZeroTubeSortOrder = 'latest' | 'longest' | 'shortest';

export interface ZeroSuiteAppDescriptor {
  id: ZeroSuiteAppId;
  monogram: 'Zl' | 'Zt' | 'Zd' | 'Zn' | 'Zp';
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  tintHex: string;
  accentRgb: string;
  softBg: string;
  borderHex: string;
  coverGradient: string;
}

export const ZERO_SUITE_BRAND_NAME = 'ZERO Lyceum';
export const ZERO_SUITE_TAGLINE = 'Distraction-Free Study Suite';

export const BRUTALIST_SUITE_COLORS: Record<
  ZeroSuiteAppId,
  { bg: string; ink: string; paperText: string }
> = {
  catalog: { bg: '#F43F5E', ink: '#FFFFFF', paperText: '#BE123C' },
  docs: { bg: '#0EA5E9', ink: '#FFFFFF', paperText: '#0369A1' },
  notes: { bg: '#8B5CF6', ink: '#FFFFFF', paperText: '#6D28D9' },
  suite: { bg: '#F59E0B', ink: '#111111', paperText: '#B45309' },
};

export const ZERO_SUITE_APPS: readonly ZeroSuiteAppDescriptor[] = [
  {
    id: 'catalog',
    monogram: 'Zt',
    name: 'ZeroTube',
    shortName: 'ZeroTube',
    tagline: 'Whitelist-locked full-length lectures & chapters',
    accentHex: '#FB7185',
    tintHex: '#FDA4AF',
    accentRgb: '244, 63, 94',
    softBg: 'rgba(244, 63, 94, 0.16)',
    borderHex: 'rgba(251, 113, 133, 0.45)',
    coverGradient: 'linear-gradient(135deg, #F43F5E 0%, #EC4899 52%, #FB923C 100%)',
  },
  {
    id: 'docs',
    monogram: 'Zd',
    name: 'ZeroDocs',
    shortName: 'ZeroDocs',
    tagline: '100% offline vertical PDF reader & local PDF toolkit',
    accentHex: '#5AC2F4',
    tintHex: '#9EE9EC',
    accentRgb: '47, 118, 246',
    softBg: 'rgba(59, 130, 246, 0.16)',
    borderHex: 'rgba(90, 194, 244, 0.45)',
    coverGradient: 'linear-gradient(135deg, #2F76F6 0%, #5AC2F4 52%, #8CE4EC 100%)',
  },
  {
    id: 'notes',
    monogram: 'Zp',
    name: 'ZeroPad',
    shortName: 'Pad',
    tagline: 'Timestamped formulas & lecture jump pins',
    accentHex: '#C084FC',
    tintHex: '#DDD6FE',
    accentRgb: '168, 85, 247',
    softBg: 'rgba(168, 85, 247, 0.16)',
    borderHex: 'rgba(192, 132, 252, 0.45)',
    coverGradient: 'linear-gradient(135deg, #8B5CF6 0%, #D946EF 58%, #EC4899 100%)',
  },
  {
    id: 'suite',
    monogram: 'Zl',
    name: 'ZERO Lyceum',
    shortName: 'Lyceum',
    tagline: 'Unified Creative & Study Hub with split workspaces',
    accentHex: '#FBBF24',
    tintHex: '#FDE68A',
    accentRgb: '245, 158, 11',
    softBg: 'rgba(245, 158, 11, 0.16)',
    borderHex: 'rgba(251, 191, 36, 0.45)',
    coverGradient: 'linear-gradient(135deg, #F59E0B 0%, #FB923C 52%, #EC4899 100%)',
  },
] as const;

export function getZeroSuiteAppDescriptor(id: ZeroSuiteAppId): ZeroSuiteAppDescriptor {
  return ZERO_SUITE_APPS.find((app) => app.id === id) || ZERO_SUITE_APPS[3];
}

export function getZeroSuiteReadableAccent(id: ZeroSuiteAppId, isLightSurface: boolean): string {
  return isLightSurface ? BRUTALIST_SUITE_COLORS[id].paperText : getZeroSuiteAppDescriptor(id).accentHex;
}

export interface ZeroSuiteThemeTokens {
  softBg: string;
  text: string;
  border: string;
  solidBg: string;
  onSolid: string;
  badgeBg: string;
  badgeInk: string;
}

const MATERIAL_DUSK_SUITE_ROLES: Record<ZeroSuiteAppId, ZeroSuiteThemeTokens> = {
  suite: {
    softBg: 'var(--md-sys-color-primary-container)',
    text: 'var(--md-sys-color-primary)',
    border: 'var(--md-sys-color-outline)',
    solidBg: 'var(--md-sys-color-primary)',
    onSolid: 'var(--md-sys-color-on-primary)',
    badgeBg: 'var(--md-sys-color-primary-container)',
    badgeInk: 'var(--md-sys-color-on-primary-container)',
  },
  catalog: {
    softBg: 'var(--md-sys-color-tertiary-container)',
    text: 'var(--md-sys-color-tertiary)',
    border: 'var(--md-sys-color-outline)',
    solidBg: 'var(--md-sys-color-tertiary)',
    onSolid: 'var(--md-sys-color-on-tertiary)',
    badgeBg: 'var(--md-sys-color-tertiary-container)',
    badgeInk: 'var(--md-sys-color-on-tertiary-container)',
  },
  docs: {
    softBg: 'var(--md-sys-color-secondary-container)',
    text: 'var(--md-sys-color-secondary)',
    border: 'var(--md-sys-color-outline)',
    solidBg: 'var(--md-sys-color-secondary)',
    onSolid: 'var(--md-sys-color-on-secondary)',
    badgeBg: 'var(--md-sys-color-secondary-container)',
    badgeInk: 'var(--md-sys-color-on-secondary-container)',
  },
  notes: {
    softBg: 'var(--md-sys-color-primary-container)',
    text: 'var(--md-sys-color-primary)',
    border: 'var(--md-sys-color-outline)',
    solidBg: 'var(--md-sys-color-primary)',
    onSolid: 'var(--md-sys-color-on-primary)',
    badgeBg: 'var(--md-sys-color-primary-container)',
    badgeInk: 'var(--md-sys-color-on-primary-container)',
  },
};

export function getZeroSuiteThemeTokens(
  id: ZeroSuiteAppId,
  isBrutalist: boolean,
  isMaterial: boolean,
  isLightMaterial = false
): ZeroSuiteThemeTokens {
  if (isMaterial) {
    if (id === 'notes') {
      return isLightMaterial
        ? {
            softBg: 'rgba(139, 92, 246, 0.14)',
            text: '#5B21B6',
            border: 'rgba(109, 40, 217, 0.36)',
            solidBg: '#6D28D9',
            onSolid: '#FFFFFF',
            badgeBg: 'rgba(139, 92, 246, 0.14)',
            badgeInk: '#5B21B6',
          }
        : {
            softBg: 'rgba(167, 139, 250, 0.18)',
            text: '#C4B5FD',
            border: 'rgba(167, 139, 250, 0.42)',
            solidBg: '#8B5CF6',
            onSolid: '#FFFFFF',
            badgeBg: 'rgba(167, 139, 250, 0.18)',
            badgeInk: '#DDD6FE',
          };
    }
    return MATERIAL_DUSK_SUITE_ROLES[id];
  }
  if (isBrutalist) {
    const b = BRUTALIST_SUITE_COLORS[id];
    return {
      softBg: b.bg,
      text: b.paperText,
      border: 'var(--nb-border-color)',
      solidBg: b.bg,
      onSolid: b.ink,
      badgeBg: b.bg,
      badgeInk: b.ink,
    };
  }
  const app = getZeroSuiteAppDescriptor(id);
  return {
    softBg: app.softBg,
    text: app.accentHex,
    border: app.borderHex,
    solidBg: app.accentHex,
    onSolid: '#FFFFFF',
    badgeBg: app.coverGradient,
    badgeInk: '#FFFFFF',
  };
}

/**
 * Returns the surface fill for non-brutalist suite badges and active pills.
 * Material Dusk uses a clean M3 tonal tint; Fluent Glass keeps the deep acrylic gradient.
 */
export function getZeroSuiteTonalSurface(
  app: ZeroSuiteAppDescriptor,
  isMaterial: boolean
): string {
  return isMaterial
    ? app.softBg
    : `linear-gradient(145deg, ${app.softBg}, rgba(12, 14, 20, 0.85))`;
}

export interface ZeroTubeChapterItem {
  title: string;
  startTimeSeconds: number;
  label: string;
}

/**
 * Resolves sorted, deduplicated video chapters from native NewPipe StreamSegments first,
 * falling back to timestamped headings inside the video description if none exist.
 */
export function resolveVideoChapters(
  nativeChapters?: Array<{ title?: string; startTimeSeconds?: number }>,
  descriptionText?: string
): ZeroTubeChapterItem[] {
  const map = new Map<number, ZeroTubeChapterItem>();

  if (Array.isArray(nativeChapters)) {
    for (const seg of nativeChapters) {
      const start = Number(seg?.startTimeSeconds);
      const title = (seg?.title || '').trim();
      if (!Number.isFinite(start) || start < 0 || !title) continue;
      const rounded = Math.floor(start);
      if (!map.has(rounded)) {
        map.set(rounded, {
          title: title.slice(0, 72),
          startTimeSeconds: rounded,
          label: formatTimestampTag(rounded),
        });
      }
    }
  }

  // Fallback: parse plain or bracketed description timestamps like "12:34 Fourier Proof"
  if (map.size === 0 && descriptionText) {
    const bracketed = extractNoteTimestamps(descriptionText);
    for (const entry of bracketed) {
      if (!map.has(entry.seconds)) {
        map.set(entry.seconds, {
          title: (entry.title || `Chapter ${entry.label}`).slice(0, 72),
          startTimeSeconds: entry.seconds,
          label: entry.label,
        });
      }
    }

    if (map.size === 0) {
      const plainLineRegex = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\s+[-–—:]?\s*([^\n\r]{2,72})/gm;
      let match: RegExpExecArray | null;
      while ((match = plainLineRegex.exec(descriptionText)) !== null) {
        const hrs = match[1] ? Number(match[1]) : 0;
        const mins = Number(match[2]);
        const secs = Number(match[3]);
        if (mins >= 60 || secs >= 60) continue;
        const totalSeconds = hrs * 3600 + mins * 60 + secs;
        const title = (match[4] || '').trim();
        if (!title || map.has(totalSeconds)) continue;
        map.set(totalSeconds, {
          title: title.slice(0, 72),
          startTimeSeconds: totalSeconds,
          label: formatTimestampTag(totalSeconds),
        });
        if (map.size >= 40) break;
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.startTimeSeconds - b.startTimeSeconds);
}

/**
 * Returns index of the currently playing chapter at currentTimeSeconds, or -1 if none applies.
 */
export function findActiveChapterIndex(
  chapters: readonly ZeroTubeChapterItem[],
  currentTimeSeconds: number
): number {
  if (!chapters || chapters.length === 0) return -1;
  const safeTime = Number.isFinite(currentTimeSeconds) ? Math.max(0, currentTimeSeconds) : 0;
  let active = -1;
  for (let i = 0; i < chapters.length; i++) {
    if (chapters[i].startTimeSeconds <= safeTime + 0.5) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

export interface ZeroTubeQueueItem {
  videoId: string;
  url: string;
  title: string;
  uploaderName: string;
  uploaderChannelId: string;
  uploaderHandle: string;
  duration: number;
  thumbnailUrl: string;
  isLive: boolean;
  queuedAt: number;
}

export const ZEROTUBE_MAX_QUEUE = 25;

export function enqueueStudyLecture(
  queue: readonly ZeroTubeQueueItem[],
  lecture: Omit<ZeroTubeQueueItem, 'queuedAt'> & { queuedAt?: number },
  maxItems = ZEROTUBE_MAX_QUEUE
): ZeroTubeQueueItem[] {
  if (!lecture.videoId) return [...queue];
  const exists = queue.some((item) => item.videoId === lecture.videoId);
  if (exists) return [...queue];
  const nextItem: ZeroTubeQueueItem = {
    ...lecture,
    queuedAt: lecture.queuedAt ?? Date.now(),
  };
  return [...queue, nextItem].slice(0, maxItems);
}

export function dequeueNextStudyLecture(
  queue: readonly ZeroTubeQueueItem[]
): { next: ZeroTubeQueueItem | null; remaining: ZeroTubeQueueItem[] } {
  if (queue.length === 0) {
    return { next: null, remaining: [] };
  }
  const [next, ...remaining] = queue;
  return { next, remaining };
}

export function removeStudyQueueItem(
  queue: readonly ZeroTubeQueueItem[],
  videoId: string
): ZeroTubeQueueItem[] {
  return queue.filter((item) => item.videoId !== videoId);
}

export interface FilterableLectureVideo {
  videoId: string;
  title: string;
  uploaderName: string;
  duration: number;
  isLive: boolean;
}

export function filterAndSortFeedVideos<T extends FilterableLectureVideo>(
  videos: readonly T[],
  localQuery: string,
  durationFilter: ZeroTubeDurationFilter,
  sortOrder: ZeroTubeSortOrder
): T[] {
  const needle = localQuery.trim().toLowerCase();
  const filtered = videos.filter((vid) => {
    if (durationFilter === 'deep' && !vid.isLive && vid.duration < 1200) {
      return false;
    }
    if (durationFilter === 'quick' && (vid.isLive || vid.duration >= 1200)) {
      return false;
    }
    if (needle) {
      const hay = `${vid.title} ${vid.uploaderName}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  if (sortOrder === 'latest') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    const durA = a.isLive ? Number.MAX_SAFE_INTEGER : Math.max(0, a.duration);
    const durB = b.isLive ? Number.MAX_SAFE_INTEGER : Math.max(0, b.duration);
    return sortOrder === 'longest' ? durB - durA : durA - durB;
  });
}

export interface ZeroSuitePairedWorkspace {
  pairId: string;
  label: string;
  videoId: string;
  videoTitle: string;
  videoUrl: string;
  uploaderName: string;
  uploaderChannelId: string;
  uploaderHandle: string;
  videoDuration: number;
  videoThumbnailUrl: string;
  docId: string;
  docName: string;
  docLastPage: number;
  updatedAt: number;
}

export const ZERO_SUITE_MAX_WORKSPACES = 8;

export function buildSuitePairId(videoId: string, docId: string): string {
  return `${(videoId || '').trim()}::${(docId || '').trim()}`;
}

export function upsertSuitePairedWorkspace(
  existing: readonly ZeroSuitePairedWorkspace[],
  candidate: Omit<ZeroSuitePairedWorkspace, 'pairId'>,
  maxWorkspaces = ZERO_SUITE_MAX_WORKSPACES
): ZeroSuitePairedWorkspace[] {
  if (!candidate.videoId || !candidate.docId) return [...existing];
  const pairId = buildSuitePairId(candidate.videoId, candidate.docId);
  const entry: ZeroSuitePairedWorkspace = {
    ...candidate,
    pairId,
    label: (candidate.label || `${candidate.videoTitle} + ${candidate.docName}`).trim().slice(0, 96),
  };
  const rest = existing.filter((w) => w.pairId !== pairId);
  return [entry, ...rest].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, maxWorkspaces);
}

export function formatFocusCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
