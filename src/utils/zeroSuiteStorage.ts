import {
  dequeueNextStudyLecture,
  enqueueStudyLecture,
  removeStudyQueueItem,
  upsertSuitePairedWorkspace,
  type ZeroSuitePairedWorkspace,
  type ZeroTubeQueueItem,
} from './zeroSuitePolicy';

const STORAGE_KEY_QUEUE = 'zero_suite_study_queue_v1';
const STORAGE_KEY_WORKSPACES = 'zero_suite_workspaces_v1';
const STORAGE_KEY_SHORTCUTS = 'zero_suite_shortcuts_v1';

export const ZERO_SUITE_SHORTCUTS_EVENT = 'zero-suite-shortcuts-updated';

export type ZeroSuiteShortcutId = 'catalog' | 'docs' | 'notes';

export interface ZeroSuiteShortcutsConfig {
  catalog: boolean;
  docs: boolean;
  notes: boolean;
}

const DEFAULT_SHORTCUTS: ZeroSuiteShortcutsConfig = {
  catalog: false,
  docs: false,
  notes: false,
};

export function getZeroSuiteShortcuts(): ZeroSuiteShortcutsConfig {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_SHORTCUTS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHORTCUTS);
    if (!raw) return { ...DEFAULT_SHORTCUTS };
    const parsed = JSON.parse(raw) as Partial<ZeroSuiteShortcutsConfig>;
    return {
      catalog: typeof parsed.catalog === 'boolean' ? parsed.catalog : false,
      docs: typeof parsed.docs === 'boolean' ? parsed.docs : false,
      notes: typeof parsed.notes === 'boolean' ? parsed.notes : false,
    };
  } catch {
    return { ...DEFAULT_SHORTCUTS };
  }
}

export function setZeroSuiteShortcuts(
  patch: Partial<ZeroSuiteShortcutsConfig>
): ZeroSuiteShortcutsConfig {
  const next: ZeroSuiteShortcutsConfig = {
    ...getZeroSuiteShortcuts(),
    ...patch,
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_SHORTCUTS, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ZERO_SUITE_SHORTCUTS_EVENT, { detail: next }));
  }
  return next;
}

export function toggleZeroSuiteShortcut(appId: ZeroSuiteShortcutId): ZeroSuiteShortcutsConfig {
  const current = getZeroSuiteShortcuts();
  return setZeroSuiteShortcuts({ [appId]: !current[appId] });
}

export function getStudyQueue(): ZeroTubeQueueItem[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUEUE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ZeroTubeQueueItem[]) : [];
  } catch {
    return [];
  }
}

export function addLectureToStudyQueue(
  lecture: Omit<ZeroTubeQueueItem, 'queuedAt'>
): ZeroTubeQueueItem[] {
  const next = enqueueStudyLecture(getStudyQueue(), lecture);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function popNextStudyQueueLecture(): {
  next: ZeroTubeQueueItem | null;
  remaining: ZeroTubeQueueItem[];
} {
  const result = dequeueNextStudyLecture(getStudyQueue());
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(result.remaining));
    } catch {
      // Ignore storage errors
    }
  }
  return result;
}

export function removeFromStudyQueue(videoId: string): ZeroTubeQueueItem[] {
  const next = removeStudyQueueItem(getStudyQueue(), videoId);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function clearStudyQueue(): ZeroTubeQueueItem[] {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY_QUEUE);
    } catch {
      // Ignore
    }
  }
  return [];
}

export function getSuitePairedWorkspaces(): ZeroSuitePairedWorkspace[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WORKSPACES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ZeroSuitePairedWorkspace[]) : [];
  } catch {
    return [];
  }
}

export function saveSuitePairedWorkspace(
  candidate: Omit<ZeroSuitePairedWorkspace, 'pairId'>
): ZeroSuitePairedWorkspace[] {
  const next = upsertSuitePairedWorkspace(getSuitePairedWorkspaces(), candidate);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_WORKSPACES, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}

export function removeSuitePairedWorkspace(pairId: string): ZeroSuitePairedWorkspace[] {
  const next = getSuitePairedWorkspaces().filter((w) => w.pairId !== pairId);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_WORKSPACES, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}
