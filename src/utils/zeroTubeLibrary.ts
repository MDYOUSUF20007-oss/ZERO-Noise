import type { SavedZeroTubeLecture } from './zeroTubeWhitelist';

const STORAGE_KEY_PLAYLISTS = 'zero_tube_playlists_v1';
const MAX_PLAYLISTS = 24;
const MAX_ITEMS_PER_PLAYLIST = 80;

export interface StudyPlaylist {
  id: string;
  name: string;
  items: SavedZeroTubeLecture[];
  createdAt: number;
  updatedAt: number;
}

function persistPlaylists(playlists: StudyPlaylist[]): StudyPlaylist[] {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_PLAYLISTS, JSON.stringify(playlists));
    } catch {
      // Ignore storage quota errors
    }
  }
  return playlists;
}

export function getStudyPlaylists(): StudyPlaylist[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PLAYLISTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is StudyPlaylist =>
        Boolean(p && typeof p.id === 'string' && typeof p.name === 'string' && Array.isArray(p.items))
    );
  } catch {
    return [];
  }
}

export function createStudyPlaylist(name: string): StudyPlaylist[] {
  const cleanName = name.trim().slice(0, 48);
  if (!cleanName) return getStudyPlaylists();

  const existing = getStudyPlaylists();
  const duplicate = existing.find(
    (p) => p.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) return existing;

  const now = Date.now();
  const created: StudyPlaylist = {
    id: `pl_${now}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    items: [],
    createdAt: now,
    updatedAt: now,
  };

  return persistPlaylists([created, ...existing].slice(0, MAX_PLAYLISTS));
}

export function deleteStudyPlaylist(playlistId: string): StudyPlaylist[] {
  const next = getStudyPlaylists().filter((p) => p.id !== playlistId);
  return persistPlaylists(next);
}

export function toggleVideoInPlaylist(
  playlistId: string,
  lecture: Omit<SavedZeroTubeLecture, 'savedAt'>
): StudyPlaylist[] {
  const existing = getStudyPlaylists();
  const now = Date.now();

  const next = existing.map((pl) => {
    if (pl.id !== playlistId) return pl;
    const hasVideo = pl.items.some((item) => item.videoId === lecture.videoId);
    const updatedItems = hasVideo
      ? pl.items.filter((item) => item.videoId !== lecture.videoId)
      : [{ ...lecture, savedAt: now }, ...pl.items].slice(0, MAX_ITEMS_PER_PLAYLIST);
    return {
      ...pl,
      items: updatedItems,
      updatedAt: now,
    };
  });

  return persistPlaylists(next);
}

export function removeVideoFromPlaylist(
  playlistId: string,
  videoId: string
): StudyPlaylist[] {
  const existing = getStudyPlaylists();
  const now = Date.now();
  const next = existing.map((pl) => {
    if (pl.id !== playlistId) return pl;
    return {
      ...pl,
      items: pl.items.filter((item) => item.videoId !== videoId),
      updatedAt: now,
    };
  });
  return persistPlaylists(next);
}

export function getPlaylistsContainingVideo(
  playlists: StudyPlaylist[],
  videoId: string
): string[] {
  return playlists
    .filter((pl) => pl.items.some((item) => item.videoId === videoId))
    .map((pl) => pl.id);
}
