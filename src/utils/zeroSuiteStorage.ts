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
