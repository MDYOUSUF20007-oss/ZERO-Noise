import React, { useState, useEffect, useRef, useCallback, useMemo, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Play,
  Pause,
  Search,
  Bookmark,
  Clock,
  Settings,
  Plus,
  Trash2,
  ShieldCheck,
  ShieldBan,
  RotateCcw,
  RotateCw,
  Headphones,
  MonitorPlay,
  Maximize2,
  Minimize2,
  Lock,
  Unlock,
  Undo2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  ExternalLink,
  Shield,
  RefreshCw,
  ChevronDown,
  Tv,
  ListOrdered,
  ListVideo,
  Rss,
  Timer,
  Columns2,
} from '../icons';
import { haptics } from '../utils/haptics';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { OfficialYouTubeGuardCard } from './OfficialYouTubeGuardCard';
import { ZeroTubeVideoCard, type ActiveLecturePayload } from './zerotube/ZeroTubeVideoCard';
import { ZeroTubeFeedSkeleton } from './zerotube/ZeroTubeFeedSkeleton';
import { ZeroTubeContinueWatching } from './zerotube/ZeroTubeContinueWatching';
import { ZeroTubeEmptyState } from './zerotube/ZeroTubeEmptyState';
import { ZeroTubeChaptersBar } from './zerotube/ZeroTubeChaptersBar';
import { ZeroTubePlaylistsPanel } from './zerotube/ZeroTubePlaylistsPanel';
import {
  createStudyPlaylist,
  deleteStudyPlaylist,
  getStudyPlaylists,
  removeVideoFromPlaylist,
  toggleVideoInPlaylist,
  type StudyPlaylist,
} from '../utils/zeroTubeLibrary';
import { fetchWhitelistedRssFeed, type RssFeedVideo } from '../utils/zeroTubeRss';
import { ZeroSuiteAppBadge } from './zerosuite/ZeroSuiteAppBadge';
import { ZeroSuiteMiniPlayer } from './zerosuite/ZeroSuiteMiniPlayer';
import { ZeroStudioAmbientLayer } from './zerosuite/ZeroStudioAmbientLayer';
import { extractNoteTimestamps, formatTimestampTag } from '../utils/zeroDocsPolicy';
import { getRecentZeroDocs } from '../utils/zeroDocsStorage';
import {
  BRUTALIST_SUITE_COLORS,
  filterAndSortFeedVideos,
  findActiveChapterIndex,
  formatFocusCountdown,
  getZeroSuiteAppDescriptor,
  getZeroSuiteThemeTokens,
  resolveVideoChapters,
  type ZeroSuiteAppId,
  type ZeroSuitePairedWorkspace,
  type ZeroTubeDurationFilter,
  type ZeroTubeQueueItem,
  type ZeroTubeSortOrder,
} from '../utils/zeroSuitePolicy';
import {
  addLectureToStudyQueue,
  clearStudyQueue,
  getStudyQueue,
  getSuitePairedWorkspaces,
  popNextStudyQueueLecture,
  removeFromStudyQueue,
  removeSuitePairedWorkspace,
  saveSuitePairedWorkspace,
} from '../utils/zeroSuiteStorage';
import {
  ZeroTube,
  isZeroTubeNativeAvailable,
  type WhitelistedChannel,
  type ZeroTubeSearchVideo,
  type ZeroTubeStreamResult,
  type ZeroTubeMuxedStream,
} from '../plugins/zeroTube';
import {
  STORAGE_KEY_STUDY_NOTES,
  ZEROTUBE_WHITELIST_EVENT,
  MIN_FULL_LENGTH_SECONDS,
  extractYouTubeVideoId,
  extractYouTubeChannelId,
  extractYouTubeChannelHandle,
  isYouTubeShortsUrl,
  isDirectYouTubeUrlOrId,
  matchWhitelistedChannel,
  formatDurationSeconds,
  getWhitelistedChannels,
  saveWhitelistedChannel,
  removeWhitelistedChannel,
  getSavedZeroTubeLectures,
  saveZeroTubeLecture,
  removeSavedZeroTubeLecture,
  getChannelKey,
  getAllVideoProgress,
  getVideoProgress,
  saveVideoProgress,
  clearVideoProgress,
  type SavedZeroTubeLecture,
  type VideoWatchProgress,
} from '../utils/zeroTubeWhitelist';

const ZeroDocsPanel = lazy(() =>
  import('./zerodocs/ZeroDocsPanel').then((m) => ({ default: m.ZeroDocsPanel }))
);

const ZeroSuiteHome = lazy(() =>
  import('./zerosuite/ZeroSuiteHome').then((m) => ({ default: m.ZeroSuiteHome }))
);

const ZeroBoardPanel = lazy(() =>
  import('./zeronotes/ZeroBoardPanel').then((m) => ({ default: m.ZeroBoardPanel }))
);

export type ZeroTubeStudyTab = ZeroSuiteAppId;

interface ZeroTubeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchMorphApp?: () => void;
  initialVideoId?: string;
  initialTab?: ZeroTubeStudyTab;
  onOpenSettingsStudio?: () => void;
}

type ActiveLectureState = ActiveLecturePayload;

interface ZeroNativeTubeBridge {
  launchYouTubeOrMorphApp?: () => boolean;
  launchBagApp?: (pkg: string) => boolean;
}

interface BlockedNotice {
  reason: 'short_form' | 'not_whitelisted' | 'unverifiable';
  title: string;
  message: string;
  videoTitle?: string;
  channelName?: string;
  channelHandle?: string;
  channelId?: string;
}

type PlayerEngineMode = 'idle' | 'loading' | 'native' | 'fallback_iframe';

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

export const ZeroTubeModal: React.FC<ZeroTubeModalProps> = ({
  isOpen,
  onClose,
  onLaunchMorphApp,
  initialVideoId,
  initialTab = 'suite',
  onOpenSettingsStudio,
}) => {
  const { isMaterial, isBrutalist, isAero, isDusk, materialMode } = useInterfaceStyle();
  const isLightMaterial = isMaterial && materialMode === 'light';
  const [whitelistedChannels, setWhitelistedChannels] = useState<WhitelistedChannel[]>(() =>
    getWhitelistedChannels()
  );
  const [savedLectures, setSavedLectures] = useState<SavedZeroTubeLecture[]>(() =>
    getSavedZeroTubeLectures()
  );
  const [selectedChannelKey, setSelectedChannelKey] = useState<string>('all');

  // Channel videos feed cache & loading state
  const [feedMode, setFeedMode] = useState<'channels' | 'rss'>('channels');
  const [channelVideosCache, setChannelVideosCache] = useState<Record<string, ZeroTubeSearchVideo[]>>({});
  const [channelAvatars, setChannelAvatars] = useState<Record<string, string>>({});
  const [isLoadingFeed, setIsLoadingFeed] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [rssFeedVideos, setRssFeedVideos] = useState<RssFeedVideo[]>([]);
  const [isLoadingRss, setIsLoadingRss] = useState(false);
  const [rssError, setRssError] = useState('');

  // Local Study Playlists (no-login collections)
  const [studyPlaylists, setStudyPlaylists] = useState<StudyPlaylist[]>(() => getStudyPlaylists());
  const [showPlaylistsDrawer, setShowPlaylistsDrawer] = useState(false);

  // Search & paste bar state
  const [searchOrUrlInput, setSearchOrUrlInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<ZeroTubeSearchVideo[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastSearchQuery, setLastSearchQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [blockedNotice, setBlockedNotice] = useState<BlockedNotice | null>(null);

  // Quick drawers inside header
  const [showQuickAddChannel, setShowQuickAddChannel] = useState(false);
  const [showAppGuardPanel, setShowAppGuardPanel] = useState(false);
  const [channelAddInput, setChannelAddInput] = useState('');
  const [isResolvingChannel, setIsResolvingChannel] = useState(false);
  const [channelAddFeedback, setChannelAddFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Suite Navigation & Study Filters (ZERO Studio: Suite | ZeroTube | ZeroDocs | ZeroNotes)
  const [activeTab, setActiveTab] = useState<ZeroTubeStudyTab>(initialTab);

  useEffect(() => {
    const win = window as unknown as { __pendingScorciaApp?: string };
    const pending = win.__pendingScorciaApp;
    if (pending === 'catalog' || pending === 'docs' || pending === 'notes') {
      win.__pendingScorciaApp = undefined;
      setActiveTab(pending);
    }
    const onOpenTab = (e: Event) => {
      const appId = (e as CustomEvent<{ appId?: string }>).detail?.appId;
      if (appId === 'catalog' || appId === 'docs' || appId === 'notes') {
        win.__pendingScorciaApp = undefined;
        setActiveTab(appId);
      }
    };
    window.addEventListener('zero-scorcia-open-tab', onOpenTab);
    return () => window.removeEventListener('zero-scorcia-open-tab', onOpenTab);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);
  const [durationFilter, setDurationFilter] = useState<ZeroTubeDurationFilter>('all');
  const [sortOrder, setSortOrder] = useState<ZeroTubeSortOrder>('latest');
  const [splitViewEnabled, setSplitViewEnabled] = useState<boolean>(false);
  const [preferredDocId, setPreferredDocId] = useState<string | undefined>(undefined);
  const [preferredDocPage, setPreferredDocPage] = useState<number | undefined>(undefined);
  const [activePdfDoc, setActivePdfDoc] = useState<{ docId: string; name: string; page: number } | null>(null);
  const [recentDocsList, setRecentDocsList] = useState(() => getRecentZeroDocs());
  const [studyQueue, setStudyQueue] = useState<ZeroTubeQueueItem[]>(() => getStudyQueue());
  const [pairedWorkspaces, setPairedWorkspaces] = useState<ZeroSuitePairedWorkspace[]>(() =>
    getSuitePairedWorkspaces()
  );
  const [showSpeedPicker, setShowSpeedPicker] = useState<boolean>(false);
  const [showQueueDrawer, setShowQueueDrawer] = useState<boolean>(false);
  const [sleepTimerMode, setSleepTimerMode] = useState<'off' | 'end' | 'countdown'>('off');
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);
  const [pinnedNoteFeedback, setPinnedNoteFeedback] = useState<string>('');
  const [studyNotes, setStudyNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_STUDY_NOTES) || '';
    } catch {
      return '';
    }
  });

  // Dual-Engine Player state
  const [activeLecture, setActiveLecture] = useState<ActiveLectureState | null>(null);
  const [previousLecture, setPreviousLecture] = useState<{
    lecture: ActiveLectureState;
    savedTime: number;
  } | null>(null);
  const [pendingSwitchLecture, setPendingSwitchLecture] = useState<ActiveLectureState | null>(null);
  const [videoProgressMap, setVideoProgressMap] = useState<Record<string, VideoWatchProgress>>(() =>
    getAllVideoProgress()
  );
  const [resumedAtSeconds, setResumedAtSeconds] = useState<number | null>(null);
  const [iframeStartSeconds, setIframeStartSeconds] = useState<number>(0);

  // Fullscreen & touch-lock state
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const [showFsControls, setShowFsControls] = useState(true);
  const [isScreenTouchLocked, setIsScreenTouchLocked] = useState(false);

  const [engineMode, setEngineMode] = useState<PlayerEngineMode>('idle');
  const [streamData, setStreamData] = useState<ZeroTubeStreamResult | null>(null);
  const [selectedMuxedIndex, setSelectedMuxedIndex] = useState(0);
  const [audioOnlyMode, setAudioOnlyMode] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [fallbackReason, setFallbackReason] = useState('');

  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const pendingSeekTimeRef = useRef<number | null>(null);
  const shouldResumeAfterSwapRef = useRef<boolean>(false);
  const lastSavedSecRef = useRef<number>(-10);
  const activeLectureRef = useRef<ActiveLectureState | null>(null);
  const currentTimeRef = useRef<number>(0);
  const mediaDurationRef = useRef<number>(0);
  const fsControlsTimerRef = useRef<number | null>(null);
  const feedRequestSeqRef = useRef<number>(0);
  const channelVideosCacheRef = useRef<Record<string, ZeroTubeSearchVideo[]>>({});

  useEffect(() => {
    activeLectureRef.current = activeLecture;
    currentTimeRef.current = currentTime;
    mediaDurationRef.current = mediaDuration;
  });

  const persistCurrentWatchProgress = useCallback((force = false) => {
    const lec = activeLectureRef.current;
    if (!lec || lec.isLive) return;
    if (pendingSeekTimeRef.current !== null) return;
    const el = mediaRef.current;
    const t = el && Number.isFinite(el.currentTime) ? el.currentTime : currentTimeRef.current;
    const d =
      el && Number.isFinite(el.duration) && el.duration > 0
        ? el.duration
        : mediaDurationRef.current || lec.duration || 0;
    if (t < 3) return;
    if (!force && Math.abs(t - lastSavedSecRef.current) < 2) return;
    lastSavedSecRef.current = t;
    const nextMap = saveVideoProgress(lec.videoId, t, d);
    setVideoProgressMap(nextMap);
  }, []);

  const applyPendingSeek = useCallback(() => {
    const el = mediaRef.current;
    if (!el) return;
    const seekTarget = pendingSeekTimeRef.current;
    if (seekTarget !== null && Number.isFinite(seekTarget) && seekTarget >= 2) {
      const clampedSeek =
        Number.isFinite(el.duration) && el.duration > 5
          ? Math.min(seekTarget, Math.max(0, el.duration - 3))
          : seekTarget;
      try {
        el.currentTime = clampedSeek;
        setCurrentTime(clampedSeek);
        lastSavedSecRef.current = clampedSeek;
        pendingSeekTimeRef.current = null;
      } catch {
        // Will retry on canplay/loadeddata
      }
    } else {
      pendingSeekTimeRef.current = null;
    }
  }, []);

  const handleRestartFromBeginning = useCallback(() => {
    if (!activeLecture) return;
    haptics.tick(500);
    setVideoProgressMap(clearVideoProgress(activeLecture.videoId));
    setResumedAtSeconds(null);
    lastSavedSecRef.current = 0;
    pendingSeekTimeRef.current = null;
    setCurrentTime(0);
    currentTimeRef.current = 0;
    if (engineMode === 'native' && mediaRef.current) {
      mediaRef.current.currentTime = 0;
    }
    if (engineMode === 'fallback_iframe') {
      setIframeStartSeconds(0);
      try {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'seekTo', args: [0, true] }),
          'https://www.youtube-nocookie.com'
        );
      } catch {
        // Handled by key remount
      }
    }
  }, [activeLecture, engineMode]);

  const exitVideoFullscreen = useCallback(() => {
    setIsVideoFullscreen(false);
    setIsScreenTouchLocked(false);
    setShowFsControls(true);
    try {
      window.ZeroNative?.setVideoFullscreenMode?.(false);
    } catch {
      // Ignore on web preview
    }
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
  }, []);

  const enterVideoFullscreen = useCallback(() => {
    setIsVideoFullscreen(true);
    setShowFsControls(true);
    setIsScreenTouchLocked(false);
    try {
      window.ZeroNative?.setVideoFullscreenMode?.(true);
    } catch {
      // Ignore on web preview
    }
    try {
      const container = playerContainerRef.current;
      if (container && container.requestFullscreen && !window.ZeroNative?.setVideoFullscreenMode) {
        void container.requestFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
  }, []);

  // Ensure native landscape/immersive fullscreen always cleans up on close or unmount
  useEffect(() => {
    if (!isOpen && isVideoFullscreen) {
      const timer = window.setTimeout(() => exitVideoFullscreen(), 0);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, isVideoFullscreen, exitVideoFullscreen]);

  useEffect(() => {
    return () => {
      persistCurrentWatchProgress(true);
      try {
        window.ZeroNative?.setVideoFullscreenMode?.(false);
      } catch {
        // Ignore
      }
    };
  }, [persistCurrentWatchProgress]);

  // Auto-hide fullscreen controls after 3.5s while playing
  const scheduleHideFsControls = useCallback(() => {
    if (fsControlsTimerRef.current !== null) {
      window.clearTimeout(fsControlsTimerRef.current);
      fsControlsTimerRef.current = null;
    }
    if (isVideoFullscreen && isPlaying && !isScreenTouchLocked) {
      fsControlsTimerRef.current = window.setTimeout(() => {
        setShowFsControls(false);
      }, 3500);
    }
  }, [isVideoFullscreen, isPlaying, isScreenTouchLocked]);

  useEffect(() => {
    scheduleHideFsControls();
    return () => {
      if (fsControlsTimerRef.current !== null) {
        window.clearTimeout(fsControlsTimerRef.current);
      }
    };
  }, [scheduleHideFsControls, showFsControls]);

  // Escape key exits fullscreen cleanly
  useEffect(() => {
    if (!isVideoFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        exitVideoFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVideoFullscreen, exitVideoFullscreen]);

  // Sync whitelist with Settings Studio
  useEffect(() => {
    const syncWhitelist = () => {
      setWhitelistedChannels(getWhitelistedChannels());
      setSavedLectures(getSavedZeroTubeLectures());
    };
    window.addEventListener(ZEROTUBE_WHITELIST_EVENT, syncWhitelist);
    return () => window.removeEventListener(ZEROTUBE_WHITELIST_EVENT, syncWhitelist);
  }, []);

  // Track playback time in YouTube iframe via YouTube IFrame API postMessage & polling
  useEffect(() => {
    if (engineMode !== 'fallback_iframe' || !activeLecture || !isOpen) return;

    const handleWindowMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube-nocookie.com' ||
        !iframeRef.current?.contentWindow ||
        event.source !== iframeRef.current.contentWindow
      ) {
        return;
      }
      if (typeof event.data !== 'string') return;
      try {
        const payload = JSON.parse(event.data);
        if (payload?.event === 'infoDelivery' && payload?.info) {
          const info = payload.info;
          if (typeof info.currentTime === 'number' && Number.isFinite(info.currentTime)) {
            const t = Math.floor(info.currentTime);
            if (t >= 0) {
              setCurrentTime(t);
              currentTimeRef.current = t;
              if (t >= 3) {
                const dur =
                  typeof info.duration === 'number' && info.duration > 0
                    ? info.duration
                    : mediaDurationRef.current || activeLecture.duration || 0;
                if (dur > 0 && Math.abs(dur - mediaDurationRef.current) > 1) {
                  setMediaDuration(dur);
                  mediaDurationRef.current = dur;
                }
                if (Math.abs(t - lastSavedSecRef.current) >= 3) {
                  lastSavedSecRef.current = t;
                  const nextMap = saveVideoProgress(activeLecture.videoId, t, dur);
                  setVideoProgressMap(nextMap);
                }
              }
            }
          }
          if (typeof info.playerState === 'number') {
            // 1: PLAYING, 2: PAUSED, 0: ENDED
            setIsPlaying(info.playerState === 1);
            if (info.playerState === 0) {
              setVideoProgressMap(clearVideoProgress(activeLecture.videoId));
            }
          }
        }
      } catch {
        // Non-JSON message from other origins
      }
    };

    window.addEventListener('message', handleWindowMessage);

    // Initial handshake to tell YouTube iframe API to emit infoDelivery events
    const handshakeTimer = setTimeout(() => {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'listening' }),
          'https://www.youtube-nocookie.com'
        );
      } catch {
        // Ignore
      }
    }, 1200);

    // Poll getCurrentTime every 2s to request continuous time update from YouTube iframe
    const pollInterval = setInterval(() => {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'getCurrentTime' }),
          'https://www.youtube-nocookie.com'
        );
      } catch {
        // Ignore
      }
    }, 2000);

    return () => {
      window.removeEventListener('message', handleWindowMessage);
      clearTimeout(handshakeTimer);
      clearInterval(pollInterval);
    };
  }, [engineMode, activeLecture, isOpen]);

  const pickPreferredMuxedIndex = useCallback((streams: ZeroTubeMuxedStream[]): number => {
    if (streams.length === 0) return 0;
    const mp4720 = streams.findIndex(
      (s) => s.format.toLowerCase() === 'mp4' && s.height === 720
    );
    if (mp4720 !== -1) return mp4720;
    const any720 = streams.findIndex((s) => s.height === 720);
    if (any720 !== -1) return any720;
    const mp4360 = streams.findIndex(
      (s) => s.format.toLowerCase() === 'mp4' && s.height === 360
    );
    if (mp4360 !== -1) return mp4360;
    return 0;
  }, []);

  const loadLectureIntoPlayer = useCallback(
    async (
      lecture: ActiveLectureState,
      preloadedStream?: ZeroTubeStreamResult,
      options?: { skipSavePrevious?: boolean; overrideResumeSeconds?: number }
    ) => {
      // Save current video's exact timestamp BEFORE switching & push to previousLecture
      const prevLec = activeLectureRef.current;
      if (prevLec && prevLec.videoId !== lecture.videoId) {
        const el = mediaRef.current;
        const prevTime =
          el && Number.isFinite(el.currentTime) ? el.currentTime : currentTimeRef.current;
        const prevDur =
          el && Number.isFinite(el.duration) && el.duration > 0
            ? el.duration
            : mediaDurationRef.current || prevLec.duration || 0;
        if (!prevLec.isLive && prevTime >= 3) {
          const nextMap = saveVideoProgress(prevLec.videoId, prevTime, prevDur);
          setVideoProgressMap(nextMap);
        }
        if (!options?.skipSavePrevious) {
          setPreviousLecture({
            lecture: prevLec,
            savedTime: Math.floor(Math.max(0, prevTime)),
          });
        }
      }

      // Check for saved watch progress on the incoming video
      const savedEntry = !lecture.isLive ? getVideoProgress(lecture.videoId) : null;
      const resumeSec =
        typeof options?.overrideResumeSeconds === 'number'
          ? Math.max(0, options.overrideResumeSeconds)
          : savedEntry && savedEntry.currentTime >= 3
          ? savedEntry.currentTime
          : 0;

      setPendingSwitchLecture(null);
      setBlockedNotice(null);
      setFallbackReason('');
      setActiveLecture(lecture);
      setCurrentTime(resumeSec);
      setResumedAtSeconds(resumeSec >= 3 ? Math.floor(resumeSec) : null);
      setIframeStartSeconds(Math.floor(resumeSec));
      setMediaDuration(lecture.duration > 0 ? lecture.duration : 0);
      setIsPlaying(false);
      lastSavedSecRef.current = resumeSec;
      pendingSeekTimeRef.current = resumeSec >= 3 ? resumeSec : null;
      shouldResumeAfterSwapRef.current = true;

      const updatedLectures = saveZeroTubeLecture({
        videoId: lecture.videoId,
        url: lecture.url,
        title: lecture.title,
        uploaderName: lecture.uploaderName,
        uploaderChannelId: lecture.uploaderChannelId,
        uploaderHandle: lecture.uploaderHandle,
        duration: lecture.duration,
        thumbnailUrl: lecture.thumbnailUrl,
        isLive: lecture.isLive,
        savedAt: Date.now(),
      });
      setSavedLectures(updatedLectures);

      const activateStream = (stream: ZeroTubeStreamResult) => {
        const hasMuxed = stream.muxedStreams.length > 0;
        const hasAudio = stream.audioStreams.length > 0;
        const hasHls = Boolean(stream.hlsUrl);
        if (hasMuxed || hasAudio || hasHls) {
          setStreamData(stream);
          setSelectedMuxedIndex(pickPreferredMuxedIndex(stream.muxedStreams));
          if (!hasMuxed && !hasHls && hasAudio) {
            setAudioOnlyMode(true);
          }
          setEngineMode('native');
        } else {
          setStreamData(null);
          setFallbackReason('No direct stream available — using No-Cookie embed');
          setEngineMode('fallback_iframe');
        }
      };

      if (preloadedStream) {
        activateStream(preloadedStream);
        return;
      }

      if (!isZeroTubeNativeAvailable()) {
        setStreamData(null);
        setFallbackReason('Web preview mode — using No-Cookie embed');
        setEngineMode('fallback_iframe');
        return;
      }

      setEngineMode('loading');
      try {
        const extracted = await ZeroTube.getStream({
          videoUrl: lecture.url || `https://www.youtube.com/watch?v=${lecture.videoId}`,
        });
        activateStream(extracted);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Native extraction unavailable';
        setStreamData(null);
        setFallbackReason(`${msg} — switched to No-Cookie embed`);
        setEngineMode('fallback_iframe');
      }
    },
    [pickPreferredMuxedIndex]
  );

  /**
   * Misclick guard: if a lecture is actively playing and the user taps a different video card,
   * prompt briefly before switching so stray thumb taps never interrupt your current lecture.
   */
  const requestLectureSwitch = useCallback(
    (candidate: ActiveLectureState) => {
      if (activeLecture && activeLecture.videoId === candidate.videoId) {
        // Already watching this video — keep playing!
        setPendingSwitchLecture(null);
        return;
      }
      if (activeLecture && engineMode !== 'idle' && isPlaying) {
        haptics.tick(450);
        setPendingSwitchLecture(candidate);
        return;
      }
      haptics.tick(600);
      void loadLectureIntoPlayer(candidate);
    },
    [activeLecture, engineMode, isPlaying, loadLectureIntoPlayer]
  );

  const handleSwitchBackToPrevious = useCallback(() => {
    if (!previousLecture) return;
    haptics.tick(650);
    const target = previousLecture;
    void loadLectureIntoPlayer(target.lecture, undefined, {
      overrideResumeSeconds: target.savedTime,
    });
  }, [previousLecture, loadLectureIntoPlayer]);

  // Fetch uploaded full-length videos for one or all whitelisted channels
  const fetchChannelVideosFeed = useCallback(
    async (
      targetKey: string,
      channelsList: WhitelistedChannel[],
      forceRefresh = false
    ) => {
      if (channelsList.length === 0) {
        setFeedError('');
        setIsLoadingFeed(false);
        return;
      }
      if (!isZeroTubeNativeAvailable()) {
        setFeedError('');
        setIsLoadingFeed(false);
        return;
      }

      const targetChannels =
        targetKey === 'all'
          ? channelsList.slice(0, 6)
          : channelsList.filter((c) => getChannelKey(c) === targetKey);

      if (targetChannels.length === 0) return;

      const missingChannels = forceRefresh
        ? targetChannels
        : targetChannels.filter((c) => !channelVideosCacheRef.current[getChannelKey(c)]);

      if (missingChannels.length === 0) {
        setFeedError('');
        return;
      }

      const seq = ++feedRequestSeqRef.current;
      setIsLoadingFeed(true);
      setFeedError('');

      try {
        const perChannelLimit = targetKey === 'all' ? 10 : 24;
        const settled = await Promise.allSettled(
          missingChannels.map(async (ch) => {
            const res = await ZeroTube.getChannelVideos({
              channelUrl: ch.url,
              channelId: ch.id,
              channelHandle: ch.handle,
              channelName: ch.name,
              limit: perChannelLimit,
            });
            return { key: getChannelKey(ch), res };
          })
        );

        if (seq !== feedRequestSeqRef.current) return;

        const nextVideosMap: Record<string, ZeroTubeSearchVideo[]> = {};
        const nextAvatarsMap: Record<string, string> = {};
        let successCount = 0;
        let firstErrMsg = '';

        for (const outcome of settled) {
          if (outcome.status === 'fulfilled') {
            successCount++;
            nextVideosMap[outcome.value.key] = outcome.value.res.videos || [];
            if (outcome.value.res.avatarUrl) {
              nextAvatarsMap[outcome.value.key] = outcome.value.res.avatarUrl;
            }
          } else if (!firstErrMsg) {
            firstErrMsg =
              outcome.reason instanceof Error
                ? outcome.reason.message
                : 'Could not load channel videos.';
          }
        }

        if (Object.keys(nextVideosMap).length > 0) {
          channelVideosCacheRef.current = {
            ...channelVideosCacheRef.current,
            ...nextVideosMap,
          };
          setChannelVideosCache((prev) => ({ ...prev, ...nextVideosMap }));
        }
        if (Object.keys(nextAvatarsMap).length > 0) {
          setChannelAvatars((prev) => ({ ...prev, ...nextAvatarsMap }));
        }
        if (successCount === 0 && firstErrMsg) {
          setFeedError(firstErrMsg);
        }
      } catch (err) {
        if (seq === feedRequestSeqRef.current) {
          setFeedError(err instanceof Error ? err.message : 'Failed to load channel videos.');
        }
      } finally {
        if (seq === feedRequestSeqRef.current) {
          setIsLoadingFeed(false);
        }
      }
    },
    []
  );

  // Fetch public YouTube Atom RSS feeds for whitelisted channels
  const loadRssFeed = useCallback(
    async (channelsList: WhitelistedChannel[], forceRefresh = false) => {
      if (channelsList.length === 0) {
        setRssFeedVideos([]);
        setRssError('');
        setIsLoadingRss(false);
        return;
      }
      setIsLoadingRss(true);
      setRssError('');
      try {
        const { videos } = await fetchWhitelistedRssFeed(channelsList, forceRefresh);
        setRssFeedVideos(videos);
      } catch (err) {
        setRssError(err instanceof Error ? err.message : 'Failed to load RSS feeds.');
      } finally {
        setIsLoadingRss(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!isOpen || feedMode !== 'rss') return;
    const timer = window.setTimeout(() => {
      void loadRssFeed(whitelistedChannels, false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, feedMode, whitelistedChannels, loadRssFeed]);

  // Lock-screen & background MediaSession controls for native / audio-only playback
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    if (!activeLecture || engineMode !== 'native') {
      ms.metadata = null;
      ms.playbackState = 'none';
      return;
    }

    try {
      ms.metadata = new MediaMetadata({
        title: activeLecture.title,
        artist: activeLecture.uploaderName || 'ZeroTube Study',
        album: audioOnlyMode ? 'ZeroTube Audio' : 'ZeroTube Study',
        artwork: activeLecture.thumbnailUrl
          ? [{ src: activeLecture.thumbnailUrl, sizes: '512x512', type: 'image/jpeg' }]
          : [],
      });
      ms.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {
      // Ignore MediaMetadata errors on older WebViews
    }

    const safeSetHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported actions
      }
    };

    safeSetHandler('play', () => {
      void mediaRef.current?.play().catch(() => {});
    });
    safeSetHandler('pause', () => {
      mediaRef.current?.pause();
    });
    safeSetHandler('seekbackward', (details) => {
      const el = mediaRef.current;
      if (el) {
        el.currentTime = Math.max(0, el.currentTime - (details.seekOffset || 10));
      }
    });
    safeSetHandler('seekforward', (details) => {
      const el = mediaRef.current;
      if (el) {
        const maxDur = Number.isFinite(el.duration) ? el.duration : el.currentTime + 10;
        el.currentTime = Math.min(maxDur, el.currentTime + (details.seekOffset || 10));
      }
    });
    safeSetHandler('seekto', (details) => {
      const el = mediaRef.current;
      if (el && typeof details.seekTime === 'number' && Number.isFinite(details.seekTime)) {
        el.currentTime = details.seekTime;
      }
    });

    return () => {
      safeSetHandler('play', null);
      safeSetHandler('pause', null);
      safeSetHandler('seekbackward', null);
      safeSetHandler('seekforward', null);
      safeSetHandler('seekto', null);
    };
  }, [activeLecture, engineMode, isPlaying, audioOnlyMode]);

  // Sync on modal open & auto-load channel videos feed
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      const channels = getWhitelistedChannels();
      const lectures = getSavedZeroTubeLectures();
      setWhitelistedChannels(channels);
      setSavedLectures(lectures);
      setVideoProgressMap(getAllVideoProgress());
      setRecentDocsList(getRecentZeroDocs());
      setStudyQueue(getStudyQueue());
      setPairedWorkspaces(getSuitePairedWorkspaces());
      setBlockedNotice(null);
      setSearchError('');
      if (initialTab) {
        setActiveTab(initialTab);
      }

      if (initialVideoId) {
        const existing = lectures.find((l) => l.videoId === initialVideoId);
        if (existing) {
          void loadLectureIntoPlayer({
            videoId: existing.videoId,
            url: existing.url,
            title: existing.title,
            uploaderName: existing.uploaderName,
            uploaderChannelId: existing.uploaderChannelId,
            uploaderHandle: existing.uploaderHandle,
            duration: existing.duration,
            thumbnailUrl: existing.thumbnailUrl,
            isLive: Boolean(existing.isLive),
          });
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialVideoId]);

  // Automatically fetch channel videos whenever modal is open, selected pill changes, or channels change
  useEffect(() => {
    if (!isOpen) return;
    if (whitelistedChannels.length === 0) return;
    const timer = window.setTimeout(() => {
      void fetchChannelVideosFeed(selectedChannelKey, whitelistedChannels, false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, selectedChannelKey, whitelistedChannels, fetchChannelVideosFeed]);

  // Compute active media source URL for HTML5 <video>
  const activeMediaSrc = useMemo(() => {
    if (engineMode !== 'native' || !streamData) return '';
    if (audioOnlyMode && streamData.audioStreams.length > 0) {
      return streamData.audioStreams[0].url;
    }
    if (streamData.isLive && streamData.hlsUrl) {
      return streamData.hlsUrl;
    }
    const chosen =
      streamData.muxedStreams[selectedMuxedIndex] || streamData.muxedStreams[0];
    if (chosen?.url) return chosen.url;
    if (streamData.hlsUrl) return streamData.hlsUrl;
    if (streamData.audioStreams[0]?.url) return streamData.audioStreams[0].url;
    return '';
  }, [engineMode, streamData, audioOnlyMode, selectedMuxedIndex]);

  const activeResolutionLabel = useMemo(() => {
    if (engineMode !== 'native' || !streamData) return '';
    if (audioOnlyMode && streamData.audioStreams.length > 0) {
      const audio = streamData.audioStreams[0];
      return `${audio.format.toUpperCase()} Audio`;
    }
    if (streamData.isLive && streamData.hlsUrl) return 'LIVE HLS';
    const chosen =
      streamData.muxedStreams[selectedMuxedIndex] || streamData.muxedStreams[0];
    return chosen?.resolution || 'Auto';
  }, [engineMode, streamData, audioOnlyMode, selectedMuxedIndex]);

  useEffect(() => {
    const el = mediaRef.current;
    if (el) {
      el.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed, activeMediaSrc]);

  const handleMediaLoadedMetadata = () => {
    const el = mediaRef.current;
    if (!el) return;
    el.playbackRate = playbackSpeed;
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setMediaDuration(el.duration);
      mediaDurationRef.current = el.duration;
    }
    applyPendingSeek();
    if (shouldResumeAfterSwapRef.current) {
      shouldResumeAfterSwapRef.current = false;
      void el.play().catch(() => {
        setIsPlaying(false);
      });
    }
  };

  const handleMediaError = () => {
    if (engineMode === 'native' && activeLecture) {
      persistCurrentWatchProgress(true);
      setIframeStartSeconds(Math.floor(currentTimeRef.current));
      setFallbackReason('Stream playback error — switched to No-Cookie embed');
      setEngineMode('fallback_iframe');
      setIsPlaying(false);
    }
  };

  const handleClosePlayer = () => {
    haptics.tick(450);
    persistCurrentWatchProgress(true);
    if (isVideoFullscreen) {
      exitVideoFullscreen();
    }
    if (mediaRef.current) {
      mediaRef.current.pause();
    }
    setIsPlaying(false);
    setPendingSwitchLecture(null);
    setActiveLecture(null);
    setStreamData(null);
    setEngineMode('idle');
  };

  const handleTogglePlayPause = () => {
    const el = mediaRef.current;
    if (!el) return;
    haptics.tick(500);
    if (el.paused) {
      void el.play().catch(() => {});
    } else {
      el.pause();
      persistCurrentWatchProgress(true);
    }
  };

  const handleSkipSeconds = (delta: number) => {
    const el = mediaRef.current;
    if (!el) return;
    haptics.tick(450);
    const maxTime = Number.isFinite(el.duration) ? el.duration : mediaDuration || 0;
    const next = Math.max(
      0,
      Math.min(maxTime > 0 ? maxTime : el.currentTime + delta, el.currentTime + delta)
    );
    el.currentTime = next;
    setCurrentTime(next);
    persistCurrentWatchProgress(true);
  };

  const handleCycleSpeed = () => {
    haptics.tick(550);
    const idx = PLAYBACK_SPEEDS.indexOf(playbackSpeed as (typeof PLAYBACK_SPEEDS)[number]);
    const nextSpeed = PLAYBACK_SPEEDS[(idx + 1) % PLAYBACK_SPEEDS.length];
    setPlaybackSpeed(nextSpeed);
  };

  const handleCycleResolution = () => {
    if (!streamData || streamData.muxedStreams.length <= 1) return;
    haptics.tick(550);
    const el = mediaRef.current;
    if (el) {
      pendingSeekTimeRef.current = el.currentTime;
      shouldResumeAfterSwapRef.current = !el.paused;
    }
    setAudioOnlyMode(false);
    setSelectedMuxedIndex((prev) => (prev + 1) % streamData.muxedStreams.length);
  };

  const handleToggleAudioOnly = () => {
    if (!streamData || streamData.audioStreams.length === 0) return;
    haptics.tick(600);
    const el = mediaRef.current;
    if (el) {
      pendingSeekTimeRef.current = el.currentTime;
      shouldResumeAfterSwapRef.current = !el.paused;
    }
    setAudioOnlyMode((prev) => !prev);
  };

  const handleSeekBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    const el = mediaRef.current;
    if (el && Number.isFinite(val)) {
      el.currentTime = val;
      setCurrentTime(val);
      if (activeLecture && !activeLecture.isLive) {
        const nextMap = saveVideoProgress(
          activeLecture.videoId,
          val,
          mediaDuration || activeLecture.duration || 0
        );
        setVideoProgressMap(nextMap);
      }
    }
  };

  const handleFullscreen = () => {
    haptics.tick(500);
    if (isVideoFullscreen) {
      exitVideoFullscreen();
    } else {
      enterVideoFullscreen();
    }
  };

  // Search & Direct URL Paste Handler
  const handleSearchOrPasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = searchOrUrlInput.trim();
    if (!raw) return;

    haptics.tick(600);
    setBlockedNotice(null);
    setSearchError('');

    const pastedVideoId = extractYouTubeVideoId(raw);

    // CASE 1: Direct Video URL or 11-char Video ID pasted
    if (pastedVideoId || isDirectYouTubeUrlOrId(raw)) {
      if (isYouTubeShortsUrl(raw)) {
        haptics.thud();
        setBlockedNotice({
          reason: 'short_form',
          title: 'YouTube Shorts Blocked',
          message:
            'ZeroTube strictly strips all YouTube Shorts and videos under 2 minutes to protect deep focus.',
        });
        return;
      }

      if (!pastedVideoId) {
        setChannelAddInput(raw);
        setShowQuickAddChannel(true);
        setSearchError('Channel link detected — tap Add below to whitelist and browse its videos.');
        return;
      }

      if (whitelistedChannels.length === 0) {
        haptics.thud();
        setBlockedNotice({
          reason: 'not_whitelisted',
          title: 'Channel Whitelist Is Empty',
          message:
            'Add at least one study channel to your deterministic whitelist before playing pasted video links.',
        });
        return;
      }

      if (!isZeroTubeNativeAvailable()) {
        haptics.thud();
        setBlockedNotice({
          reason: 'unverifiable',
          title: 'Native Verification Required',
          message:
            'Channel ownership verification for pasted YouTube links runs locally through the Android NewPipeExtractor engine.',
        });
        return;
      }

      setIsSearching(true);
      const videoUrl = `https://www.youtube.com/watch?v=${pastedVideoId}`;

      try {
        const extracted = await ZeroTube.getStream({ videoUrl });

        if (
          extracted.isShort ||
          (!extracted.isLive &&
            (!Number.isFinite(extracted.duration) || extracted.duration < MIN_FULL_LENGTH_SECONDS))
        ) {
          haptics.thud();
          setBlockedNotice({
            reason: 'short_form',
            title: 'Short-Form Video Blocked (< 2 min)',
            videoTitle: extracted.title,
            channelName: extracted.uploaderName,
            channelHandle: extracted.uploaderHandle,
            channelId: extracted.uploaderChannelId,
            message:
              'Videos shorter than 120 seconds are automatically stripped to prevent dopamine loops.',
          });
          setIsSearching(false);
          return;
        }

        let matched = matchWhitelistedChannel(
          {
            channelId: extracted.uploaderChannelId,
            handle: extracted.uploaderHandle,
            uploaderUrl: extracted.uploaderUrl,
            uploaderName: extracted.uploaderName,
          },
          whitelistedChannels
        );

        let resolvedHandle = extracted.uploaderHandle;
        let resolvedId = extracted.uploaderChannelId;
        if (!matched && extracted.uploaderUrl) {
          try {
            const chInfo = await ZeroTube.resolveChannel({ input: extracted.uploaderUrl });
            resolvedId = chInfo.id || resolvedId;
            resolvedHandle = chInfo.handle || resolvedHandle;
            matched = matchWhitelistedChannel(
              {
                channelId: resolvedId,
                handle: resolvedHandle,
                uploaderUrl: chInfo.url,
                uploaderName: chInfo.name || extracted.uploaderName,
              },
              whitelistedChannels
            );
          } catch {
            // Keep initial mismatch result
          }
        }

        if (!matched) {
          haptics.thud();
          setBlockedNotice({
            reason: 'not_whitelisted',
            title: 'Blocked: Channel Not Whitelisted',
            videoTitle: extracted.title,
            channelName: extracted.uploaderName || 'Unknown Channel',
            channelHandle: resolvedHandle || undefined,
            channelId: resolvedId || undefined,
            message:
              'Deterministic Whitelist Lock is active. Only full-length videos from your explicitly whitelisted study channels are permitted.',
          });
          setIsSearching(false);
          return;
        }

        haptics.tick(900);
        setSearchOrUrlInput('');
        await loadLectureIntoPlayer(
          {
            videoId: extracted.videoId || pastedVideoId,
            url: videoUrl,
            title: extracted.title || `Lecture (${pastedVideoId})`,
            uploaderName: matched.name || extracted.uploaderName,
            uploaderChannelId: resolvedId || matched.id,
            uploaderHandle: resolvedHandle || matched.handle,
            duration: extracted.duration,
            thumbnailUrl: extracted.thumbnailUrl,
            isLive: extracted.isLive,
          },
          extracted
        );
      } catch {
        try {
          const resolved = await ZeroTube.resolveChannel({ input: videoUrl });
          const resolvedDur =
            typeof resolved.videoDuration === 'number' && Number.isFinite(resolved.videoDuration)
              ? resolved.videoDuration
              : -1;
          if (resolved.isShort || (!resolved.isLive && resolvedDur < MIN_FULL_LENGTH_SECONDS)) {
            haptics.thud();
            setBlockedNotice({
              reason: 'short_form',
              title: 'Short-Form Video Blocked (< 2 min)',
              videoTitle: resolved.videoTitle,
              channelName: resolved.name,
              channelHandle: resolved.handle,
              channelId: resolved.id,
              message:
                'Videos shorter than 120 seconds are automatically stripped to prevent dopamine loops.',
            });
            setIsSearching(false);
            return;
          }

          const matched = matchWhitelistedChannel(
            {
              channelId: resolved.id,
              handle: resolved.handle,
              uploaderUrl: resolved.url,
              uploaderName: resolved.name,
            },
            whitelistedChannels
          );

          if (!matched) {
            haptics.thud();
            setBlockedNotice({
              reason: 'not_whitelisted',
              title: 'Blocked: Channel Not Whitelisted',
              videoTitle: resolved.videoTitle,
              channelName: resolved.name || 'Unknown Channel',
              channelHandle: resolved.handle || undefined,
              channelId: resolved.id || undefined,
              message:
                'Deterministic Whitelist Lock is active. Only full-length videos from your explicitly whitelisted study channels are permitted.',
            });
            setIsSearching(false);
            return;
          }

          setSearchOrUrlInput('');
          setActiveLecture({
            videoId: resolved.videoId || pastedVideoId,
            url: videoUrl,
            title: resolved.videoTitle || `Lecture (${pastedVideoId})`,
            uploaderName: matched.name || resolved.name,
            uploaderChannelId: resolved.id || matched.id,
            uploaderHandle: resolved.handle || matched.handle,
            duration: resolved.videoDuration ?? -1,
            thumbnailUrl: resolved.videoThumbnailUrl || '',
            isLive: Boolean(resolved.isLive),
          });
          setStreamData(null);
          setFallbackReason('Stream extraction error — switched to No-Cookie embed');
          setEngineMode('fallback_iframe');
        } catch (resolveErr) {
          haptics.thud();
          setBlockedNotice({
            reason: 'unverifiable',
            title: 'Could Not Verify Video Channel',
            message:
              resolveErr instanceof Error
                ? resolveErr.message
                : 'Unable to verify channel ownership. Unverified videos are blocked by default.',
          });
        }
      } finally {
        setIsSearching(false);
      }
      return;
    }

    // CASE 2: Topic Search (strictly whitelisted channels only)
    if (whitelistedChannels.length === 0) {
      setSearchError('Add at least one study channel to your whitelist before searching.');
      setShowQuickAddChannel(true);
      return;
    }

    if (!isZeroTubeNativeAvailable()) {
      setSearchError('Local YouTube search runs natively on Android via NewPipeExtractor.');
      return;
    }

    const activePillChannel =
      selectedChannelKey === 'all'
        ? null
        : whitelistedChannels.find((c) => getChannelKey(c) === selectedChannelKey) || null;

    const scopedWhitelist = activePillChannel ? [activePillChannel] : whitelistedChannels;
    const effectiveQuery =
      activePillChannel && !raw.toLowerCase().includes(activePillChannel.name.toLowerCase())
        ? `${raw} ${activePillChannel.name}`
        : raw;

    setIsSearching(true);
    setHasSearched(true);
    setLastSearchQuery(raw);

    try {
      const res = await ZeroTube.searchVideos({
        query: effectiveQuery,
        whitelistedChannels: scopedWhitelist.map((c) => ({
          id: c.id,
          handle: c.handle,
          name: c.name,
          url: c.url,
        })),
      });
      setSearchResults(res.videos || []);
    } catch (err) {
      setSearchResults([]);
      setSearchError(err instanceof Error ? err.message : 'Search failed. Check your connection.');
    } finally {
      setIsSearching(false);
    }
  };

  // Inline Quick Add Study Channel
  const handleQuickAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = channelAddInput.trim();
    if (!raw) return;

    haptics.tick(600);
    setIsResolvingChannel(true);
    setChannelAddFeedback(null);

    try {
      if (isZeroTubeNativeAvailable()) {
        const resolved = await ZeroTube.resolveChannel({ input: raw });
        const updated = saveWhitelistedChannel({
          id: resolved.id,
          handle: resolved.handle,
          name: resolved.name,
          url: resolved.url,
          avatarUrl: resolved.avatarUrl,
        });
        setWhitelistedChannels(updated);
        const addedKey = getChannelKey({
          id: resolved.id,
          handle: resolved.handle,
          name: resolved.name,
        });
        setSelectedChannelKey(addedKey);
        setChannelAddInput('');
        setShowQuickAddChannel(false);
        setChannelAddFeedback({
          type: 'success',
          text: `Whitelisted ${resolved.name}${resolved.handle ? ` (${resolved.handle})` : ''}`,
        });
        haptics.tick(900);
      } else {
        const id = extractYouTubeChannelId(raw);
        const handle = extractYouTubeChannelHandle(raw);
        if (!id && !handle) {
          setChannelAddFeedback({
            type: 'error',
            text: 'Enter a valid @handle, UC... channel ID, or YouTube channel URL.',
          });
          setIsResolvingChannel(false);
          return;
        }
        const updated = saveWhitelistedChannel({
          id,
          handle,
          name: handle || id,
          url: id
            ? `https://www.youtube.com/channel/${id}`
            : `https://www.youtube.com/${handle}`,
        });
        setWhitelistedChannels(updated);
        setChannelAddInput('');
        setChannelAddFeedback({
          type: 'success',
          text: `Whitelisted ${handle || id}`,
        });
      }
    } catch (err) {
      haptics.thud();
      setChannelAddFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to resolve channel.',
      });
    } finally {
      setIsResolvingChannel(false);
    }
  };

  const handleRemoveChannel = (ch: WhitelistedChannel) => {
    haptics.thud();
    const key = getChannelKey(ch);
    const updated = removeWhitelistedChannel({ id: ch.id, handle: ch.handle, name: ch.name });
    setWhitelistedChannels(updated);
    if (selectedChannelKey === key) {
      setSelectedChannelKey('all');
    }
  };

  const handleDeleteSavedLecture = (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation();
    haptics.tick(700);
    setSavedLectures(removeSavedZeroTubeLecture(videoId));
  };

  const handleSaveNotes = useCallback((text: string) => {
    setStudyNotes(text);
    try {
      localStorage.setItem(STORAGE_KEY_STUDY_NOTES, text);
    } catch {
      // Ignore
    }
  }, []);

  const handleLaunchExternalApp = () => {
    haptics.tick(700);
    if (onLaunchMorphApp) {
      onLaunchMorphApp();
      return;
    }
    const pkg = 'app.morphe.android.youtube';
    const nativeBridge =
      typeof window !== 'undefined' ? (window.ZeroNative as ZeroNativeTubeBridge | undefined) : undefined;
    if (nativeBridge?.launchYouTubeOrMorphApp?.()) {
      return;
    }
    nativeBridge?.launchBagApp?.(pkg);
  };

  const handlePinTimestampNote = useCallback(() => {
    if (!activeLecture) return;
    haptics.tick(650);
    const stamp = formatTimestampTag(currentTimeRef.current);
    const prefix = studyNotes && !studyNotes.endsWith('\n') ? '\n' : '';
    const line = `${prefix}[${stamp}] ${activeLecture.title}: `;
    const updated = `${studyNotes}${line}`;
    handleSaveNotes(updated);
    setPinnedNoteFeedback(`Pinned @${stamp}`);
    window.setTimeout(() => setPinnedNoteFeedback(''), 2200);
  }, [activeLecture, studyNotes, handleSaveNotes]);

  const handleSeekToTimestamp = useCallback(
    (seconds: number, switchToVideo = false) => {
      if (!activeLecture) return;
      haptics.tick(520);
      if (engineMode === 'native' && mediaRef.current) {
        const maxDur = Number.isFinite(mediaRef.current.duration)
          ? mediaRef.current.duration
          : mediaDuration || seconds;
        const clamped = Math.max(0, Math.min(maxDur > 0 ? maxDur : seconds, seconds));
        mediaRef.current.currentTime = clamped;
        setCurrentTime(clamped);
        persistCurrentWatchProgress(true);
      } else if (engineMode === 'fallback_iframe') {
        setIframeStartSeconds(Math.floor(seconds));
        setCurrentTime(seconds);
      }
      if (switchToVideo) {
        setActiveTab('catalog');
      }
    },
    [activeLecture, engineMode, mediaDuration, persistCurrentWatchProgress]
  );

  // Lecture Focus Sleep / Stop Countdown Timer
  useEffect(() => {
    if (sleepTimerMode !== 'countdown' || !isPlaying || sleepRemainingSec <= 0) return;
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          if (mediaRef.current && !mediaRef.current.paused) {
            mediaRef.current.pause();
          }
          persistCurrentWatchProgress(true);
          haptics.thud();
          setSleepTimerMode('off');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepTimerMode, isPlaying, sleepRemainingSec, persistCurrentWatchProgress]);

  const handleCycleSleepTimer = useCallback(() => {
    haptics.tick(550);
    if (sleepTimerMode === 'off') {
      setSleepTimerMode('countdown');
      setSleepRemainingSec(15 * 60);
    } else if (sleepTimerMode === 'countdown' && sleepRemainingSec > 35 * 60) {
      setSleepTimerMode('end');
      setSleepRemainingSec(0);
    } else if (sleepTimerMode === 'countdown' && sleepRemainingSec > 20 * 60) {
      setSleepRemainingSec(45 * 60);
    } else if (sleepTimerMode === 'countdown') {
      setSleepRemainingSec(30 * 60);
    } else {
      setSleepTimerMode('off');
      setSleepRemainingSec(0);
    }
  }, [sleepTimerMode, sleepRemainingSec]);

  const handleEnqueueLecture = useCallback((lecture: ActiveLecturePayload) => {
    haptics.tick(580);
    setStudyQueue(addLectureToStudyQueue(lecture));
  }, []);

  const handleRemoveQueuedLecture = useCallback((videoId: string) => {
    haptics.tick(450);
    setStudyQueue(removeFromStudyQueue(videoId));
  }, []);

  const handleClearQueue = useCallback(() => {
    haptics.thud();
    setStudyQueue(clearStudyQueue());
  }, []);

  const handleAdvanceQueuedOrFinish = useCallback(() => {
    setIsPlaying(false);
    if (activeLecture) {
      setVideoProgressMap(clearVideoProgress(activeLecture.videoId));
    }
    if (sleepTimerMode === 'end') {
      setSleepTimerMode('off');
      haptics.thud();
      return;
    }
    const popped = popNextStudyQueueLecture();
    setStudyQueue(popped.remaining);
    if (popped.next) {
      haptics.tick(650);
      void loadLectureIntoPlayer(popped.next);
    }
  }, [activeLecture, sleepTimerMode, loadLectureIntoPlayer]);

  const handlePairActiveWithPdf = useCallback(() => {
    const lecture = activeLecture || savedLectures[0] || null;
    const targetDoc = activePdfDoc
      ? { docId: activePdfDoc.docId, name: activePdfDoc.name, lastPage: activePdfDoc.page }
      : recentDocsList[0]
      ? { docId: recentDocsList[0].docId, name: recentDocsList[0].name, lastPage: recentDocsList[0].lastPage }
      : null;
    if (!lecture || !targetDoc) return;
    haptics.tick(720);
    const updated = saveSuitePairedWorkspace({
      label: `${lecture.title} + ${targetDoc.name}`,
      videoId: lecture.videoId,
      videoTitle: lecture.title,
      videoUrl: lecture.url,
      uploaderName: lecture.uploaderName,
      uploaderChannelId: lecture.uploaderChannelId,
      uploaderHandle: lecture.uploaderHandle,
      videoDuration: lecture.duration,
      videoThumbnailUrl: lecture.thumbnailUrl,
      docId: targetDoc.docId,
      docName: targetDoc.name,
      docLastPage: targetDoc.lastPage,
      updatedAt: Date.now(),
    });
    setPairedWorkspaces(updated);
  }, [activeLecture, savedLectures, activePdfDoc, recentDocsList]);

  const handleOpenPairedWorkspace = useCallback(
    (pair: ZeroSuitePairedWorkspace) => {
      haptics.tick(700);
      setPreferredDocId(pair.docId);
      setSplitViewEnabled(true);
      setActiveTab('docs');
      void loadLectureIntoPlayer({
        videoId: pair.videoId,
        url: pair.videoUrl,
        title: pair.videoTitle,
        uploaderName: pair.uploaderName,
        uploaderChannelId: pair.uploaderChannelId,
        uploaderHandle: pair.uploaderHandle,
        duration: pair.videoDuration,
        thumbnailUrl: pair.videoThumbnailUrl,
        isLive: false,
      });
    },
    [loadLectureIntoPlayer]
  );

  const handleRemovePairedWorkspace = useCallback((pairId: string) => {
    haptics.thud();
    setPairedWorkspaces(removeSuitePairedWorkspace(pairId));
  }, []);

  const handleActiveDocChange = useCallback(
    (doc: { docId: string; name: string; page: number } | null) => {
      setActivePdfDoc(doc);
      setRecentDocsList(getRecentZeroDocs());
    },
    []
  );

  const videoChapters = useMemo(
    () => resolveVideoChapters(streamData?.chapters, streamData?.description),
    [streamData?.chapters, streamData?.description]
  );

  const activeChapterTitle = useMemo(() => {
    const idx = findActiveChapterIndex(videoChapters, currentTime);
    return idx >= 0 ? videoChapters[idx]?.title : undefined;
  }, [videoChapters, currentTime]);

  const queuedIdSet = useMemo(
    () => new Set(studyQueue.map((item) => item.videoId)),
    [studyQueue]
  );

  const noteTimestamps = useMemo(() => extractNoteTimestamps(studyNotes), [studyNotes]);

  const selectedChannelObj = useMemo(
    () =>
      selectedChannelKey === 'all'
        ? null
        : whitelistedChannels.find((c) => getChannelKey(c) === selectedChannelKey) || null,
    [selectedChannelKey, whitelistedChannels]
  );

  // Merge channel videos for either RSS Latest mode, selected channel pill, OR All Channels
  const feedVideos = useMemo(() => {
    if (feedMode === 'rss') {
      if (!selectedChannelObj) return rssFeedVideos;
      return rssFeedVideos.filter((v) =>
        Boolean(
          matchWhitelistedChannel(
            {
              channelId: v.uploaderChannelId,
              handle: v.uploaderHandle,
              uploaderUrl: v.uploaderUrl,
              uploaderName: v.uploaderName,
            },
            [selectedChannelObj]
          )
        )
      );
    }
    if (selectedChannelObj) {
      return channelVideosCache[getChannelKey(selectedChannelObj)] || [];
    }
    const lists = whitelistedChannels
      .map((ch) => channelVideosCache[getChannelKey(ch)] || [])
      .filter((arr) => arr.length > 0);
    if (lists.length === 0) return [];
    const merged: ZeroTubeSearchVideo[] = [];
    const seen = new Set<string>();
    const maxLen = Math.max(...lists.map((l) => l.length));
    for (let i = 0; i < maxLen; i++) {
      for (const list of lists) {
        const item = list[i];
        if (item && !seen.has(item.videoId)) {
          seen.add(item.videoId);
          merged.push(item);
        }
      }
    }
    return merged;
  }, [feedMode, rssFeedVideos, selectedChannelObj, whitelistedChannels, channelVideosCache]);

  const visibleSearchResults = useMemo(() => {
    if (!selectedChannelObj) return searchResults;
    return searchResults.filter((v) =>
      Boolean(
        matchWhitelistedChannel(
          {
            channelId: v.uploaderChannelId,
            handle: v.uploaderHandle,
            uploaderUrl: v.uploaderUrl,
            uploaderName: v.uploaderName,
          },
          [selectedChannelObj]
        )
      )
    );
  }, [searchResults, selectedChannelObj]);

  const visibleSavedLectures = useMemo(() => {
    if (!selectedChannelObj) return savedLectures;
    return savedLectures.filter((l) =>
      Boolean(
        matchWhitelistedChannel(
          {
            channelId: l.uploaderChannelId,
            handle: l.uploaderHandle,
            uploaderName: l.uploaderName,
          },
          [selectedChannelObj]
        )
      )
    );
  }, [savedLectures, selectedChannelObj]);

  const filteredFeedVideos = useMemo(
    () =>
      filterAndSortFeedVideos(
        feedVideos,
        hasSearched ? '' : searchOrUrlInput,
        durationFilter,
        sortOrder
      ),
    [feedVideos, hasSearched, searchOrUrlInput, durationFilter, sortOrder]
  );

  const avatarLookupMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const ch of whitelistedChannels) {
      const key = getChannelKey(ch);
      const url = ch.avatarUrl || channelAvatars[key];
      if (url) {
        if (ch.id) map[ch.id] = url;
        if (ch.name) map[ch.name.toLowerCase()] = url;
      }
    }
    return map;
  }, [whitelistedChannels, channelAvatars]);

  const renderVideoCard = useCallback(
    (vid: ZeroTubeSearchVideo, idx: number) => {
      const avatarSrc =
        avatarLookupMap[vid.uploaderChannelId] ||
        avatarLookupMap[vid.uploaderName.toLowerCase()];
      return (
        <ZeroTubeVideoCard
          key={vid.videoId}
          video={vid}
          isCurrent={activeLecture?.videoId === vid.videoId}
          isQueued={queuedIdSet.has(vid.videoId)}
          savedProgress={!vid.isLive ? videoProgressMap[vid.videoId] : undefined}
          avatarUrl={avatarSrc}
          staggerIndex={idx}
          onSelect={requestLectureSwitch}
          onEnqueue={handleEnqueueLecture}
        />
      );
    },
    [avatarLookupMap, activeLecture?.videoId, queuedIdSet, videoProgressMap, requestLectureSwitch, handleEnqueueLecture]
  );

  if (!isOpen) return null;

  const hasLoadedLecture =
    engineMode !== 'idle' && Boolean(activeLecture || engineMode === 'loading');
  const showExpandedPlayer =
    hasLoadedLecture && (activeTab === 'catalog' || splitViewEnabled || isVideoFullscreen);
  const showSuiteMiniBar =
    hasLoadedLecture &&
    !showExpandedPlayer &&
    Boolean(activeLecture) &&
    (activeTab === 'suite' || activeTab === 'docs' || activeTab === 'notes');
  const activeDescriptor = getZeroSuiteAppDescriptor(activeTab);
  const activeTokens = getZeroSuiteThemeTokens(activeTab, isBrutalist, isMaterial, isLightMaterial);

  const isFluentGlass = !(isBrutalist || isMaterial || isAero || isDusk);
  const studioRimActive = false;
  const studioStaticRim =
    (activeTab === 'catalog' && Boolean(activeLecture) && isPlaying) || activeTab === 'docs';

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeDescriptor.name} — ZERO Lyceum`}
      data-zero-studio-rim={studioRimActive ? 'true' : undefined}
      data-zero-studio-static-rim={studioStaticRim ? 'true' : undefined}
      className="fixed inset-0 z-[120] flex flex-col select-none font-sans overflow-hidden animate-fadeIn"
      style={
        {
          backgroundColor: 'var(--bg-primary)',
          color: 'var(--text-primary)',
          paddingTop: 'var(--zero-safe-top, 0px)',
          paddingBottom: 'var(--zero-safe-bottom, 0px)',
          ...(isBrutalist
            ? {
                '--nb-pop': BRUTALIST_SUITE_COLORS[activeTab].bg,
                '--nb-pop-ink': BRUTALIST_SUITE_COLORS[activeTab].ink,
                '--nb-pop-secondary': BRUTALIST_SUITE_COLORS[activeTab].paperText,
              }
            : isMaterial
            ? undefined
            : {
                '--accent-primary': activeDescriptor.accentHex,
                '--accent-secondary': activeDescriptor.tintHex,
                '--accent-soft': activeDescriptor.softBg,
                '--accent-border': activeDescriptor.borderHex,
                '--accent-hex': activeDescriptor.accentHex,
                '--accent-rgb': activeDescriptor.accentRgb,
                '--accent-glow': activeDescriptor.borderHex,
                '--liquid-accent-vibrant': activeDescriptor.accentHex,
                '--liquid-accent-tint': activeDescriptor.tintHex,
                '--liquid-accent-glow': activeDescriptor.borderHex,
                '--liquid-accent-soft-glow': activeDescriptor.softBg,
                '--md-sys-color-primary': activeDescriptor.accentHex,
                '--md-sys-color-primary-container': activeDescriptor.softBg,
                '--md-sys-color-on-primary-container': activeDescriptor.accentHex,
              }),
        } as React.CSSProperties
      }
    >
      {/* Per-App Fluent Glass Ambient Drift Layer */}
      <ZeroStudioAmbientLayer activeTab={activeTab} />
      {studioRimActive && (
        <style>{`
          @property --studio-rim-angle {
            syntax: '<angle>';
            inherits: false;
            initial-value: 0deg;
          }
          @keyframes studioRimOrbit {
            to {
              --studio-rim-angle: 360deg;
            }
          }
          [data-zero-studio-rim="true"] .dock-rim-orbit {
            animation-duration: 17s !important;
          }
          [data-zero-studio-static-rim="true"] .dock-rim-orbit,
          [data-zero-studio-static-rim="true"] button:not([role="tab"]):not([data-no-rim="true"])::after {
            animation: none !important;
          }
          :where([data-zero-studio-rim="true"] button:not([role="tab"]):not([data-no-rim="true"])) {
            position: relative;
          }
          [data-zero-studio-rim="true"] button:not([role="tab"]):not([data-no-rim="true"]) {
            transition: filter 160ms ease, transform 160ms ease;
          }
          [data-zero-studio-rim="true"] button:not([role="tab"]):not([data-no-rim="true"]):hover:not(:disabled) {
            filter: brightness(1.08);
          }
          [data-zero-studio-rim="true"] button:not([role="tab"]):not([data-no-rim="true"])::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: inherit;
            padding: 1.5px;
            pointer-events: none;
            background: conic-gradient(
              from var(--studio-rim-angle),
              transparent 0deg,
              color-mix(in srgb, var(--btn-rim-color, var(--accent-primary, #f43f5e)) 36%, transparent) 45deg,
              color-mix(in srgb, var(--btn-rim-color, var(--accent-primary, #f43f5e)) 62%, transparent) 95deg,
              color-mix(in srgb, var(--btn-rim-color, var(--accent-primary, #f43f5e)) 24%, transparent) 145deg,
              transparent 200deg,
              transparent 360deg
            );
            opacity: calc(var(--ambient-glow-opacity, 0.35) * 1.45);
            mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
            mask-composite: exclude;
            -webkit-mask-composite: xor;
          }
          [data-zero-studio-rim="true"] button:not([role="tab"]):not([data-no-rim="true"]):disabled::after {
            opacity: calc(var(--ambient-glow-opacity, 0.35) * 0.65);
          }
          html[data-ambient-drift="true"]:not([data-gpu-safeguard="true"]):not([data-glass-engine="eco"]) [data-zero-studio-rim="true"]:not([data-zero-studio-static-rim="true"]) button:not([role="tab"]):not([data-no-rim="true"])::after {
            animation: studioRimOrbit 17s linear infinite;
          }
        `}</style>
      )}

      {/* Top ZERO Studio Unified App Header */}
      <div
        className={`relative z-10 px-3.5 sm:px-4 py-2.5 flex flex-col gap-2 shrink-0 ${
          isMaterial || isBrutalist || isAero || isDusk ? '' : 'backdrop-blur-md'
        }`}
        style={{
          borderBottom: isBrutalist ? '2.5px solid var(--nb-border-color)' : '1px solid var(--border-subtle)',
          backgroundColor: isBrutalist
            ? 'var(--nb-surface)'
            : isMaterial
            ? 'var(--md-sys-color-surface-container)'
            : 'var(--glass-dock-bg, var(--surface-tonal))',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ZeroSuiteAppBadge appId={activeTab} size="md" />
            <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
              <span
                className="text-sm font-display font-bold tracking-tight truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                {activeTab === 'suite' ? 'ZERO Lyceum' : activeDescriptor.name}
              </span>
              <span
                data-force-white={
                  isBrutalist && BRUTALIST_SUITE_COLORS[activeTab].ink === '#FFFFFF'
                    ? 'true'
                    : undefined
                }
                className={`px-2 py-0.5 text-[10px] font-mono font-bold inline-flex items-center gap-1 shrink-0 ${
                  isBrutalist ? 'rounded-[6px] font-extrabold' : 'rounded-full'
                }`}
                style={
                  isBrutalist
                    ? {
                        backgroundColor: BRUTALIST_SUITE_COLORS[activeTab].bg,
                        color: BRUTALIST_SUITE_COLORS[activeTab].ink,
                        border: '1.5px solid var(--nb-border-color)',
                      }
                    : {
                        backgroundColor: activeTokens.badgeBg,
                        color: activeTokens.badgeInk,
                        border: `1px solid ${activeTokens.border}`,
                      }
                }
              >
                <ShieldCheck size={9} />
                {activeTab === 'suite' ? 'Suite' : activeTab === 'docs' ? 'PDF Engine' : activeTab === 'notes' ? 'Scratchpad' : 'Study Feed'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {studyQueue.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setShowQueueDrawer((prev) => !prev);
                  if (activeTab !== 'catalog') setActiveTab('catalog');
                }}
                aria-label="Toggle Study Queue"
                style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0 liquid-spring ${
                  showQueueDrawer ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
              >
                <ListOrdered size={11} />
                <span>{studyQueue.length}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                haptics.tick(500);
                setShowPlaylistsDrawer((prev) => !prev);
                if (activeTab !== 'catalog') setActiveTab('catalog');
              }}
              aria-label="Toggle Study Playlists"
              style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0 liquid-spring ${
                showPlaylistsDrawer ? 'liquid-pill-active' : 'liquid-pill-inactive'
              }`}
            >
              <ListVideo size={11} />
              <span>{studyPlaylists.length > 0 ? studyPlaylists.length : 'Lists'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tick(500);
                setShowAppGuardPanel((prev) => !prev);
              }}
              aria-label="Toggle YouTube App Guard"
              style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0 liquid-spring ${
                showAppGuardPanel ? 'liquid-pill-active' : 'liquid-pill-inactive'
              }`}
            >
              <Shield size={11} />
              <span>Guard</span>
            </button>

            {onOpenSettingsStudio && (
              <button
                type="button"
                aria-label="Open Studio Settings"
                onClick={() => {
                  haptics.tick(600);
                  onOpenSettingsStudio();
                }}
                style={
                  activeTab === 'suite'
                    ? ({ '--btn-rim-color': 'rgba(255, 255, 255, 0.55)' } as React.CSSProperties)
                    : undefined
                }
                className="w-8 h-8 rounded-full liquid-pill-inactive liquid-spring flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Settings size={14} />
              </button>
            )}

            <button
              type="button"
              aria-label="Close ZERO Lyceum"
              onClick={() => {
                haptics.thud();
                persistCurrentWatchProgress(true);
                if (isVideoFullscreen) {
                  exitVideoFullscreen();
                }
                onClose();
              }}
              style={
                activeTab === 'suite'
                  ? ({ '--btn-rim-color': 'rgba(255, 255, 255, 0.55)' } as React.CSSProperties)
                  : undefined
              }
              className="w-8 h-8 rounded-full liquid-pill-inactive liquid-spring flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Creative Cloud-Style Suite App Switcher: Studio | ZeroTube | ZeroDocs | Notes */}
        <div
          role="tablist"
          aria-label="ZERO Lyceum Suite Apps"
          className="grid grid-cols-4 gap-1.5 w-full max-w-2xl"
        >
          {(['suite', 'catalog', 'docs', 'notes'] as ZeroSuiteAppId[]).map((tabId) => {
            const appMeta = getZeroSuiteAppDescriptor(tabId);
            const isSel = activeTab === tabId;
            const brutalTab = BRUTALIST_SUITE_COLORS[tabId];
            const tabTokens = getZeroSuiteThemeTokens(tabId, isBrutalist, isMaterial, isLightMaterial);
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={isSel}
                data-force-white={isBrutalist && isSel && brutalTab.ink === '#FFFFFF' ? 'true' : undefined}
                onClick={() => {
                  haptics.tick(tabId === 'docs' ? 520 : 500);
                  if (tabId === 'suite') {
                    setRecentDocsList(getRecentZeroDocs());
                  }
                  setActiveTab(tabId);
                }}
                style={
                  isSel
                    ? isBrutalist
                      ? {
                          backgroundColor: brutalTab.bg,
                          color: brutalTab.ink,
                          border: '2px solid var(--nb-border-color)',
                          boxShadow: '2px 2px 0 0 var(--nb-shadow-color)',
                        }
                      : {
                          background: tabTokens.badgeBg,
                          border: `1px solid ${tabTokens.border}`,
                          color: tabTokens.badgeInk,
                        }
                    : undefined
                }
                className={`relative overflow-hidden min-h-[36px] px-1 sm:px-2 py-1 font-bold flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer liquid-spring rounded-[14px] ${
                  isSel ? '' : 'liquid-pill-inactive'
                }`}
              >
                {!(isBrutalist || isMaterial || isAero || isDusk) && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[inherit] p-[1px] pointer-events-none overflow-hidden"
                    style={{
                      mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      maskComposite: 'exclude',
                      WebkitMaskComposite: 'xor',
                    }}
                  >
                    <div
                      className="dock-rim-orbit absolute left-1/2 top-1/2 w-[240%] aspect-square pointer-events-none"
                      style={{
                        background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(${appMeta.accentRgb}, 0.38) 45deg, rgba(${appMeta.accentRgb}, 0.64) 95deg, rgba(${appMeta.accentRgb}, 0.24) 145deg, transparent 200deg, transparent 360deg)`,
                        opacity: isSel
                          ? 'calc(var(--ambient-glow-opacity, 0.35) * 1.45)'
                          : 'calc(var(--ambient-glow-opacity, 0.35) * 1.05)',
                      }}
                    />
                  </div>
                )}
                <span className="hidden min-[410px]:inline-flex shrink-0">
                  <ZeroSuiteAppBadge appId={tabId} size="xs" active />
                </span>
                <span className="truncate" style={{ fontSize: '10.5px' }}>
                  {tabId === 'notes' && noteTimestamps.length > 0
                    ? `Notes (${noteTimestamps.length})`
                    : appMeta.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Persistent Suite Mini-Player Bar when reading ZeroDocs, taking Notes, or viewing Studio Home */}
      {showSuiteMiniBar && activeLecture && (
        <div className="relative z-10 w-full shrink-0">
          <ZeroSuiteMiniPlayer
            lecture={activeLecture}
            isNative={engineMode === 'native'}
            isPlaying={isPlaying}
            audioOnlyMode={audioOnlyMode}
            currentTime={currentTime}
            mediaDuration={mediaDuration}
            activeChapterTitle={activeChapterTitle}
            splitViewEnabled={splitViewEnabled}
            pinnedFeedback={pinnedNoteFeedback}
            onTogglePlayPause={handleTogglePlayPause}
            onSkipSeconds={handleSkipSeconds}
            onPinTimestamp={handlePinTimestampNote}
            onToggleSplitView={() => {
              haptics.tick(550);
              setSplitViewEnabled((prev) => !prev);
            }}
            onExpandToZeroTube={() => {
              haptics.tick(500);
              setSplitViewEnabled(false);
              setActiveTab('catalog');
            }}
            onClosePlayer={handleClosePlayer}
          />
        </div>
      )}

      {/* Mounted Dual-Engine Video Player (stays alive across Suite tabs; supports Split Mode & Fullscreen) */}
      {hasLoadedLecture && (
        <div
          ref={playerContainerRef}
          className={
            !showExpandedPlayer
              ? 'hidden'
              : isVideoFullscreen
              ? 'fixed inset-0 z-[200] flex flex-col justify-center bg-black'
              : 'relative z-10 w-full shrink-0'
          }
          style={
            isVideoFullscreen || !showExpandedPlayer
              ? undefined
              : {
                  backgroundColor:
                    isBrutalist || isMaterial || isAero || isDusk
                      ? 'var(--bg-primary)'
                      : 'var(--glass-dock-bg, rgba(12, 16, 26, 0.59))',
                  borderBottom: '1px solid var(--border-subtle)',
                }
          }
        >
          <div className={isVideoFullscreen ? 'w-full h-full flex flex-col relative' : 'w-full max-w-3xl mx-auto'}>
            <div
              className={
                isVideoFullscreen
                  ? 'w-full h-full relative overflow-hidden flex items-center justify-center bg-black isolate'
                  : splitViewEnabled && (activeTab === 'docs' || activeTab === 'notes')
                  ? 'w-full aspect-video max-h-[28vh] relative overflow-hidden flex items-center justify-center isolate'
                  : 'w-full aspect-video relative overflow-hidden flex items-center justify-center isolate'
              }
              style={{ transform: 'translateZ(0)' }}
              onClick={() => {
                if (!isVideoFullscreen || isScreenTouchLocked) return;
                setShowFsControls((prev) => !prev);
              }}
            >
              {engineMode === 'loading' && (
                <div
                  className="w-full h-full flex flex-col items-center justify-center gap-2.5 p-6 text-center"
                  style={{ backgroundColor: 'var(--bg-primary)' }}
                >
                  <Loader2
                    size={26}
                    className="animate-spin"
                    style={{ color: 'var(--accent-primary)' }}
                  />
                  <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Extracting ad-free stream locally...
                  </p>
                </div>
              )}

              {engineMode === 'native' && activeLecture && activeMediaSrc && (
                <>
                  <video
                    ref={mediaRef}
                    key={activeMediaSrc}
                    src={activeMediaSrc}
                    playsInline
                    preload="metadata"
                    onLoadedMetadata={handleMediaLoadedMetadata}
                    onLoadedData={applyPendingSeek}
                    onCanPlay={applyPendingSeek}
                    onTimeUpdate={() => {
                      if (mediaRef.current) {
                        if (pendingSeekTimeRef.current !== null) return;
                        const t = mediaRef.current.currentTime;
                        if (t < 2 && resumedAtSeconds && resumedAtSeconds >= 3) return;
                        setCurrentTime(t);
                        persistCurrentWatchProgress(false);
                      }
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => {
                      setIsPlaying(false);
                      persistCurrentWatchProgress(true);
                    }}
                    onEnded={handleAdvanceQueuedOrFinish}
                    onError={handleMediaError}
                    onClick={(e) => {
                      if (isVideoFullscreen) {
                        if (isScreenTouchLocked) {
                          e.stopPropagation();
                          return;
                        }
                        return;
                      }
                      handleTogglePlayPause();
                    }}
                    className={
                      audioOnlyMode ? 'sr-only' : 'w-full h-full object-contain cursor-pointer'
                    }
                  />

                  {audioOnlyMode && (
                    <div
                      className="w-full h-full flex flex-col items-center justify-center p-5 text-center gap-2.5"
                      style={{ backgroundColor: 'var(--surface-tonal, var(--bg-surface))' }}
                    >
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          border: '1px solid var(--accent-border)',
                          color: 'var(--accent-primary)',
                        }}
                      >
                        <Headphones size={26} />
                      </div>
                      <div className="max-w-md px-2">
                        <p
                          className="text-xs font-bold line-clamp-2"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {activeLecture.title}
                        </p>
                        <p
                          className="text-[11px] font-mono mt-1"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          Audio-Only Lecture Mode • {activeResolutionLabel}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Fullscreen Landscape Overlay Controls (auto-hides after 3.5s, supports Touch Lock) */}
                  {isVideoFullscreen && isScreenTouchLocked && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        haptics.tick(500);
                        setIsScreenTouchLocked(false);
                        setShowFsControls(true);
                      }}
                      className="absolute top-4 right-5 z-20 px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'rgba(10, 10, 14, 0.78)',
                        border: '1px solid var(--accent-border)',
                        color: 'var(--accent-primary)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      <Lock size={12} />
                      <span>Tap to Unlock</span>
                    </button>
                  )}

                  {isVideoFullscreen && !isScreenTouchLocked && showFsControls && (
                    <div
                      className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-5"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 38%, rgba(0,0,0,0.18) 62%, rgba(0,0,0,0.82) 100%)',
                      }}
                    >
                      {/* Fullscreen Top Bar */}
                      <div
                        className="flex items-center justify-between gap-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">
                            {activeLecture.title}
                          </p>
                          <p
                            className="text-[11px] font-mono truncate"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            {activeLecture.uploaderName} • {activeResolutionLabel}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              haptics.tick(500);
                              setIsScreenTouchLocked(true);
                              setShowFsControls(false);
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer text-white"
                            style={{
                              backgroundColor: 'rgba(24, 24, 30, 0.8)',
                              border: '1px solid rgba(255,255,255,0.18)',
                              '--btn-rim-color': '#F43F5E',
                            } as React.CSSProperties}
                          >
                            <Unlock size={12} />
                            <span>Lock Screen</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleFullscreen}
                            aria-label="Exit Fullscreen"
                            className="px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--accent-primary)',
                              color: 'var(--text-on-accent)',
                              '--btn-rim-color': '#F43F5E',
                            } as React.CSSProperties}
                          >
                            <Minimize2 size={13} />
                            <span>Exit</span>
                          </button>
                        </div>
                      </div>

                      {/* Fullscreen Center Transport */}
                      <div
                        className="flex items-center justify-center gap-6"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!activeLecture.isLive && (
                          <button
                            type="button"
                            onClick={() => {
                              handleSkipSeconds(-10);
                              scheduleHideFsControls();
                            }}
                            className="w-12 h-12 rounded-full flex flex-col items-center justify-center text-white cursor-pointer"
                            style={{
                              backgroundColor: 'rgba(20, 20, 26, 0.72)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              '--btn-rim-color': '#F43F5E',
                            } as React.CSSProperties}
                          >
                            <RotateCcw size={16} />
                            <span className="text-[10px] font-mono">-10s</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            handleTogglePlayPause();
                            scheduleHideFsControls();
                          }}
                          className="w-16 h-16 rounded-full flex items-center justify-center cursor-pointer shadow-lg"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--text-on-accent)',
                            '--btn-rim-color': '#F43F5E',
                          } as React.CSSProperties}
                        >
                          {isPlaying ? (
                            <Pause size={26} fill="currentColor" />
                          ) : (
                            <Play size={26} fill="currentColor" className="ml-0.5" />
                          )}
                        </button>
                        {!activeLecture.isLive && (
                          <button
                            type="button"
                            onClick={() => {
                              handleSkipSeconds(10);
                              scheduleHideFsControls();
                            }}
                            className="w-12 h-12 rounded-full flex flex-col items-center justify-center text-white cursor-pointer"
                            style={{
                              backgroundColor: 'rgba(20, 20, 26, 0.72)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              '--btn-rim-color': '#F43F5E',
                            } as React.CSSProperties}
                          >
                            <RotateCw size={16} />
                            <span className="text-[10px] font-mono">+10s</span>
                          </button>
                        )}
                      </div>

                      {/* Fullscreen Bottom Seek + Speed/Quality */}
                      <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                        {!activeLecture.isLive && (
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono tabular-nums text-white shrink-0">
                              {formatDurationSeconds(currentTime)}
                            </span>
                            <input
                              type="range"
                              min={0}
                              max={Math.max(1, mediaDuration || activeLecture.duration || 1)}
                              step={1}
                              value={Math.min(
                                currentTime,
                                mediaDuration || activeLecture.duration || currentTime
                              )}
                              onChange={handleSeekBarChange}
                              aria-label="Seek lecture timeline"
                              className="flex-1 h-2 rounded-full cursor-pointer"
                              style={{ accentColor: 'var(--accent-primary)' }}
                            />
                            <span className="text-xs font-mono tabular-nums text-zinc-300 shrink-0">
                              {formatDurationSeconds(mediaDuration || activeLecture.duration)}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleCycleSpeed}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold text-white cursor-pointer"
                            style={{
                              backgroundColor: 'rgba(24, 24, 30, 0.8)',
                              border: '1px solid rgba(255,255,255,0.18)',
                              '--btn-rim-color': '#F43F5E',
                            } as React.CSSProperties}
                          >
                            {playbackSpeed}x
                          </button>
                          {streamData && streamData.muxedStreams.length > 1 && (
                            <button
                              type="button"
                              onClick={handleCycleResolution}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold text-white flex items-center gap-1 cursor-pointer"
                              style={{
                                backgroundColor: 'rgba(24, 24, 30, 0.8)',
                                border: '1px solid rgba(255,255,255,0.18)',
                                '--btn-rim-color': '#F43F5E',
                              } as React.CSSProperties}
                            >
                              <MonitorPlay size={12} />
                              <span>{activeResolutionLabel}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {engineMode === 'fallback_iframe' && activeLecture && (
                <>
                  <iframe
                    ref={iframeRef}
                    key={`${activeLecture.videoId}-${iframeStartSeconds}`}
                    title={activeLecture.title}
                    src={`https://www.youtube-nocookie.com/embed/${activeLecture.videoId}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1&origin=${encodeURIComponent(typeof window !== 'undefined' ? window.location.origin : 'http://localhost')}${iframeStartSeconds >= 2 ? `&start=${iframeStartSeconds}` : ''}`}
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                  {isVideoFullscreen && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFullscreen();
                      }}
                      className="absolute top-3 right-4 z-20 px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      <Minimize2 size={13} />
                      <span>Exit Fullscreen</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Native Study Controls Bar (hidden while in landscape fullscreen overlay) */}
            {!isVideoFullscreen && engineMode === 'native' && activeLecture && (
              <div
                className="px-3.5 py-2 space-y-2"
                style={{
                  backgroundColor: 'var(--surface-tonal, var(--bg-surface))',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                {!activeLecture.isLive && (
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-mono tabular-nums shrink-0"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {formatDurationSeconds(currentTime)}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, mediaDuration || activeLecture.duration || 1)}
                      step={1}
                      value={Math.min(
                        currentTime,
                        mediaDuration || activeLecture.duration || currentTime
                      )}
                      onChange={handleSeekBarChange}
                      aria-label="Seek lecture timeline"
                      className="flex-1 h-1.5 rounded-full cursor-pointer"
                      style={{ accentColor: 'var(--accent-primary)' }}
                    />
                    <span
                      className="text-[10px] font-mono tabular-nums shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {formatDurationSeconds(mediaDuration || activeLecture.duration)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      {isPlaying ? (
                        <Pause size={12} fill="currentColor" />
                      ) : (
                        <Play size={12} fill="currentColor" />
                      )}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    {!activeLecture.isLive && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSkipSeconds(-10)}
                          className="px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                            '--btn-rim-color': '#F43F5E',
                          } as React.CSSProperties}
                        >
                          <RotateCcw size={11} />
                          <span>-10s</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSkipSeconds(10)}
                          className="px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                            '--btn-rim-color': '#F43F5E',
                          } as React.CSSProperties}
                        >
                          <RotateCw size={11} />
                          <span>+10s</span>
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        haptics.tick(500);
                        setShowSpeedPicker((prev) => !prev);
                      }}
                      title="Playback speed selector"
                      className="px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold cursor-pointer shrink-0"
                      style={{
                        backgroundColor:
                          playbackSpeed !== 1 || showSpeedPicker ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        border: `1px solid ${playbackSpeed !== 1 || showSpeedPicker ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                        color:
                          playbackSpeed !== 1 || showSpeedPicker ? 'var(--accent-primary)' : 'var(--text-primary)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      {playbackSpeed}x
                    </button>

                    <button
                      type="button"
                      onClick={handleCycleSleepTimer}
                      title="Lecture auto-stop focus timer"
                      className="px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                      style={{
                        backgroundColor:
                          sleepTimerMode !== 'off' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        border: `1px solid ${sleepTimerMode !== 'off' ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                        color:
                          sleepTimerMode !== 'off' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      <Timer size={11} />
                      <span>
                        {sleepTimerMode === 'countdown'
                          ? formatFocusCountdown(sleepRemainingSec)
                          : sleepTimerMode === 'end'
                          ? 'End Stop'
                          : 'Timer'}
                      </span>
                    </button>

                    {!audioOnlyMode && streamData && streamData.muxedStreams.length > 0 && (
                      <button
                        type="button"
                        onClick={handleCycleResolution}
                        disabled={streamData.muxedStreams.length <= 1}
                        className="px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-70"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-primary)',
                          '--btn-rim-color': '#F43F5E',
                        } as React.CSSProperties}
                      >
                        <MonitorPlay size={11} />
                        <span>{activeResolutionLabel}</span>
                      </button>
                    )}

                    {streamData && streamData.audioStreams.length > 0 && (
                      <button
                        type="button"
                        onClick={handleToggleAudioOnly}
                        className="px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                        style={{
                          backgroundColor: audioOnlyMode
                            ? 'var(--accent-soft)'
                            : 'var(--bg-surface)',
                          border: `1px solid ${audioOnlyMode ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
                          color: audioOnlyMode
                            ? 'var(--accent-primary)'
                            : 'var(--text-secondary)',
                          '--btn-rim-color': '#F43F5E',
                        } as React.CSSProperties}
                      >
                        <Headphones size={11} />
                        <span>{audioOnlyMode ? 'Video' : 'Audio'}</span>
                      </button>
                    )}

                    {!audioOnlyMode && (
                      <button
                        type="button"
                        onClick={handleFullscreen}
                        aria-label="Fullscreen"
                        className="p-1.5 rounded-lg cursor-pointer shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                          '--btn-rim-color': '#F43F5E',
                        } as React.CSSProperties}
                      >
                        <Maximize2 size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {showSpeedPicker && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                    {PLAYBACK_SPEEDS.map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => {
                          haptics.tick(520);
                          setPlaybackSpeed(spd);
                          setShowSpeedPicker(false);
                        }}
                        style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold cursor-pointer shrink-0 ${
                          playbackSpeed === spd ? 'liquid-pill-active' : 'liquid-pill-inactive'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Active Lecture Title Strip, Chapters & Split Mode Controls */}
            {!isVideoFullscreen && activeLecture && !(splitViewEnabled && (activeTab === 'docs' || activeTab === 'notes')) && (
              <div
                className="px-4 py-2 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h4
                      className="text-xs font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {activeLecture.title}
                    </h4>
                    <div className="flex items-center gap-2 flex-wrap mt-0.5">
                      <span
                        className="text-[10px] font-mono truncate"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {activeLecture.uploaderName}
                      </span>
                      <span
                        className="text-[10px] font-mono px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--surface-tonal)',
                          color: 'var(--text-muted)',
                          border: '1px solid var(--border-subtle)',
                        }}
                        title={fallbackReason}
                      >
                        {engineMode === 'native'
                          ? `Native • ${activeResolutionLabel}`
                          : 'No-Cookie Embed'}
                      </span>
                      {resumedAtSeconds !== null && resumedAtSeconds >= 3 && (
                        <div className="flex items-center gap-1">
                          <span
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded-full"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-primary)',
                              border: '1px solid var(--accent-border)',
                            }}
                          >
                            Resumed {formatDurationSeconds(resumedAtSeconds)}
                          </span>
                          <button
                            type="button"
                            data-no-rim="true"
                            onClick={handleRestartFromBeginning}
                            className="text-[10px] font-mono underline opacity-80 hover:opacity-100 cursor-pointer"
                            style={{ color: 'var(--text-secondary)' }}
                            title="Restart lecture from 00:00"
                          >
                            Restart
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!activeLecture.isLive && (
                      <button
                        type="button"
                        onClick={handlePinTimestampNote}
                        title="Pin current timestamp to Study Notes"
                        className="px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer shrink-0 liquid-spring"
                        style={
                          isFluentGlass
                            ? ({
                                backgroundColor: 'rgba(139, 92, 246, 0.14)',
                                border: '1px solid rgba(139, 92, 246, 0.42)',
                                color: '#C4B5FD',
                                '--btn-rim-color': '#8B5CF6',
                              } as React.CSSProperties)
                            : {
                                backgroundColor: 'var(--accent-soft)',
                                border: '1px solid var(--accent-border)',
                                color: 'var(--accent-primary)',
                              }
                        }
                      >
                        <Bookmark size={11} />
                        <span>{pinnedNoteFeedback || `@${formatTimestampTag(currentTime)}`}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        haptics.tick(550);
                        setSplitViewEnabled(true);
                        setActiveTab('docs');
                      }}
                      title="Watch lecture alongside ZeroDocs PDF"
                      style={
                        isFluentGlass
                          ? ({ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties)
                          : undefined
                      }
                      className="px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0 liquid-pill-inactive"
                    >
                      <Columns2 size={11} />
                      <span>Split PDF</span>
                    </button>
                    {engineMode === 'fallback_iframe' && (
                      <button
                        type="button"
                        onClick={handleFullscreen}
                        aria-label="Fullscreen"
                        className="p-1.5 rounded-xl cursor-pointer shrink-0"
                        style={{
                          backgroundColor: 'var(--surface-tonal)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-secondary)',
                          '--btn-rim-color': '#F43F5E',
                        } as React.CSSProperties}
                      >
                        <Maximize2 size={12} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClosePlayer}
                      className="px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      style={{
                        backgroundColor: 'var(--surface-tonal)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      <ChevronDown size={12} />
                      <span>Hide</span>
                    </button>
                  </div>
                </div>

                {!activeLecture.isLive && videoChapters.length > 0 && (
                  <ZeroTubeChaptersBar
                    chapters={videoChapters}
                    currentTime={currentTime}
                    onJumpToChapter={(sec) => handleSeekToTimestamp(sec, false)}
                  />
                )}

                {previousLecture && previousLecture.lecture.videoId !== activeLecture.videoId && (
                  <button
                    type="button"
                    onClick={handleSwitchBackToPrevious}
                    className="w-full px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center justify-between gap-2 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      border: '1px solid var(--accent-border)',
                      color: 'var(--accent-primary)',
                      '--btn-rim-color': '#F43F5E',
                    } as React.CSSProperties}
                  >
                    <span className="flex items-center gap-1.5 min-w-0 truncate">
                      <Undo2 size={12} className="shrink-0" />
                      <span className="truncate">
                        Switch back: {previousLecture.lecture.title}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] shrink-0">
                      {previousLecture.savedTime >= 3
                        ? formatDurationSeconds(previousLecture.savedTime)
                        : 'Return'}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Scrollable YouTube-Style Feed Container */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto">
        <div className="w-full max-w-3xl mx-auto p-3.5 sm:p-4 space-y-3.5">
          {/* Official YouTube App Guard Drawer */}
          {showAppGuardPanel && (
            <div className="animate-fadeIn">
              <OfficialYouTubeGuardCard compact />
            </div>
          )}

          {activeTab === 'suite' ? (
            <Suspense
              fallback={
                <div className="liquid-glass py-12 flex flex-col items-center justify-center gap-2.5">
                  <Loader2 size={24} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Loading ZERO Lyceum Hub...
                  </p>
                </div>
              }
            >
              <ZeroSuiteHome
                channelCount={whitelistedChannels.length}
                recentDocs={recentDocsList}
                savedLectures={savedLectures}
                progressMap={videoProgressMap}
                activeLecture={activeLecture}
                noteTimestampCount={noteTimestamps.length}
                queueCount={studyQueue.length}
                pairedWorkspaces={pairedWorkspaces}
                onSelectApp={(appId) => {
                  haptics.tick(520);
                  if (appId !== 'docs' && appId !== 'notes') {
                    setSplitViewEnabled(false);
                  }
                  setActiveTab(appId);
                }}
                onLaunchSplitStudy={(target = 'docs') => {
                  haptics.tick(650);
                  setSplitViewEnabled(true);
                  setActiveTab(target);
                  if (!activeLecture && savedLectures[0]) {
                    const lec = savedLectures[0];
                    void loadLectureIntoPlayer({
                      videoId: lec.videoId,
                      url: lec.url,
                      title: lec.title,
                      uploaderName: lec.uploaderName,
                      uploaderChannelId: lec.uploaderChannelId,
                      uploaderHandle: lec.uploaderHandle,
                      duration: lec.duration,
                      thumbnailUrl: lec.thumbnailUrl,
                      isLive: Boolean(lec.isLive),
                    });
                  }
                }}
                onResumeLecture={(lec) => {
                  haptics.tick(600);
                  setActiveTab('catalog');
                  void loadLectureIntoPlayer(lec);
                }}
                onPairActiveWithRecentPdf={handlePairActiveWithPdf}
                onOpenPairedWorkspace={handleOpenPairedWorkspace}
                onRemovePairedWorkspace={handleRemovePairedWorkspace}
              />
            </Suspense>
          ) : activeTab === 'catalog' ? (
            <>
              {/* Local Study Playlists Panel */}
              {showPlaylistsDrawer && (
                <ZeroTubePlaylistsPanel
                  playlists={studyPlaylists}
                  activeLecture={activeLecture}
                  progressMap={videoProgressMap}
                  onCreatePlaylist={(name) => {
                    haptics.tick(520);
                    setStudyPlaylists(createStudyPlaylist(name));
                  }}
                  onDeletePlaylist={(id) => {
                    haptics.thud();
                    setStudyPlaylists(deleteStudyPlaylist(id));
                  }}
                  onToggleLectureInPlaylist={(playlistId, lec) => {
                    haptics.tick(500);
                    setStudyPlaylists(toggleVideoInPlaylist(playlistId, lec));
                  }}
                  onRemoveFromPlaylist={(playlistId, videoId) => {
                    haptics.tick(450);
                    setStudyPlaylists(removeVideoFromPlaylist(playlistId, videoId));
                  }}
                  onPlayLecture={(lec) => {
                    haptics.tick(600);
                    void loadLectureIntoPlayer(lec);
                  }}
                  onEnqueuePlaylist={(playlist) => {
                    haptics.tick(600);
                    let nextQ = studyQueue;
                    for (const item of playlist.items) {
                      nextQ = addLectureToStudyQueue({
                        videoId: item.videoId,
                        url: item.url,
                        title: item.title,
                        uploaderName: item.uploaderName,
                        uploaderChannelId: item.uploaderChannelId,
                        uploaderHandle: item.uploaderHandle,
                        duration: item.duration,
                        thumbnailUrl: item.thumbnailUrl,
                        isLive: Boolean(item.isLive),
                      });
                    }
                    setStudyQueue(nextQ);
                    setShowQueueDrawer(true);
                  }}
                />
              )}

              {/* Search & Paste Bar with Clear Button */}
              <form onSubmit={handleSearchOrPasteSubmit} className="flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={searchOrUrlInput}
                    onChange={(e) => setSearchOrUrlInput(e.target.value)}
                    placeholder={
                      selectedChannelObj
                        ? `Filter or search ${selectedChannelObj.name} / paste URL...`
                        : 'Filter feed, search topics, or paste YouTube URL...'
                    }
                    className="w-full obsidian-input pl-9 pr-8 py-2.5 rounded-xl text-xs focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {searchOrUrlInput && (
                    <button
                      type="button"
                      aria-label="Clear search query"
                      onClick={() => {
                        setSearchOrUrlInput('');
                        if (hasSearched) {
                          setHasSearched(false);
                          setSearchResults([]);
                        }
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full cursor-pointer opacity-70 hover:opacity-100"
                      style={{ color: 'var(--text-muted)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !searchOrUrlInput.trim()}
                  className="px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50 liquid-spring"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--text-on-accent)',
                    boxShadow: '0 4px 14px -2px var(--liquid-accent-soft-glow)',
                    '--btn-rim-color': '#F43F5E',
                  } as React.CSSProperties}
                >
                  {isSearching ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Search size={13} />
                  )}
                  <span>{isSearching ? 'Checking' : 'Go'}</span>
                </button>
              </form>

              {/* Whitelist Channel Pill Bar (YouTube Filter Chips Style) */}
              <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    setSelectedChannelKey('all');
                    setHasSearched(false);
                  }}
                  style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer liquid-spring ${
                    selectedChannelKey === 'all' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                  }`}
                >
                  All Channels ({whitelistedChannels.length})
                </button>

                {whitelistedChannels.map((ch) => {
                  const key = getChannelKey(ch);
                  const isSelected = selectedChannelKey === key;
                  return (
                    <div
                      key={key}
                      className={`inline-flex items-center rounded-full shrink-0 overflow-hidden ${
                        isSelected ? 'liquid-pill-active' : 'liquid-pill-inactive'
                      }`}
                    >
                      <button
                        type="button"
                        data-no-rim="true"
                        onClick={() => {
                          haptics.tick(450);
                          setSelectedChannelKey(key);
                          setHasSearched(false);
                        }}
                        className="pl-3 pr-2 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                      >
                        {ch.name || ch.handle || ch.id}
                      </button>
                      <button
                        type="button"
                        data-no-rim="true"
                        aria-label={`Remove ${ch.name}`}
                        onClick={() => handleRemoveChannel(ch)}
                        className="pr-2.5 pl-0.5 py-1.5 cursor-pointer opacity-70 hover:opacity-100"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(500);
                    setShowQuickAddChannel((prev) => !prev);
                    setChannelAddFeedback(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer liquid-spring ${
                    showQuickAddChannel ? 'liquid-pill-active' : 'liquid-pill-inactive'
                  }`}
                  style={
                    !showQuickAddChannel
                      ? ({ color: 'var(--accent-primary)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties)
                      : ({ '--btn-rim-color': '#F43F5E' } as React.CSSProperties)
                  }
                >
                  <Plus size={12} />
                  <span>Add Channel</span>
                </button>
              </div>

              {/* Inline Add Channel Drawer */}
              {showQuickAddChannel && (
                <form
                  onSubmit={handleQuickAddChannel}
                  className="liquid-inset p-3 space-y-2 animate-fadeIn"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-semibold flex items-center gap-1.5"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <SlidersHorizontal size={12} style={{ color: 'var(--accent-primary)' }} />
                      <span>Resolve &amp; Whitelist Study Channel</span>
                    </span>
                    <button
                      type="button"
                      data-no-rim="true"
                      onClick={() => setShowQuickAddChannel(false)}
                      className="text-[10px] cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Close
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={channelAddInput}
                      onChange={(e) => setChannelAddInput(e.target.value)}
                      placeholder="@handle, channel URL, UC... ID, or sample video URL"
                      className="flex-1 min-w-0 obsidian-input px-3 py-2 rounded-xl text-xs focus:outline-none"
                      style={{
                        backgroundColor: 'var(--bg-input)',
                        border: '1px solid var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={isResolvingChannel || !channelAddInput.trim()}
                      className="px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50 liquid-spring"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        '--btn-rim-color': '#F43F5E',
                      } as React.CSSProperties}
                    >
                      {isResolvingChannel ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Plus size={13} />
                      )}
                      <span>{isResolvingChannel ? 'Resolving' : 'Add'}</span>
                    </button>
                  </div>
                  {channelAddFeedback && (
                    <p
                      className="text-[11px] flex items-center gap-1.5"
                      style={{
                        color:
                          channelAddFeedback.type === 'success'
                            ? 'var(--status-success)'
                            : 'var(--status-danger)',
                      }}
                    >
                      {channelAddFeedback.type === 'success' ? (
                        <CheckCircle2 size={12} />
                      ) : (
                        <AlertCircle size={12} />
                      )}
                      <span>{channelAddFeedback.text}</span>
                    </p>
                  )}
                </form>
              )}

              {/* Search Error Banner */}
              {searchError && (
                <div
                  className="p-3 rounded-xl text-xs flex items-start gap-2"
                  style={{
                    backgroundColor: 'var(--surface-tonal)',
                    border: '1px solid var(--status-warning)',
                    color: 'var(--status-warning)',
                  }}
                >
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{searchError}</span>
                </div>
              )}

              {/* Instant Block Card (Non-Whitelisted Channel or Short) */}
              {blockedNotice && (
                <div
                  className="p-4 rounded-2xl space-y-2.5 animate-fadeIn"
                  style={{
                    backgroundColor: 'var(--surface-tonal)',
                    border: '1px solid var(--status-danger)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--status-danger)',
                          color: 'var(--status-danger)',
                        }}
                      >
                        <ShieldBan size={16} />
                      </div>
                      <div>
                        <h4
                          className="text-xs font-bold"
                          style={{ color: 'var(--status-danger)' }}
                        >
                          {blockedNotice.title}
                        </h4>
                        {blockedNotice.videoTitle && (
                          <p
                            className="text-[11px] font-medium line-clamp-1 mt-0.5"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {blockedNotice.videoTitle}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBlockedNotice(null)}
                      aria-label="Close blocked notice"
                      className="p-1 rounded-full cursor-pointer"
                      style={{ color: 'var(--text-muted)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                    >
                      <X size={13} />
                    </button>
                  </div>

                  <p
                    className="text-[11px] leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {blockedNotice.message}
                  </p>

                  {(blockedNotice.channelName ||
                    blockedNotice.channelHandle ||
                    blockedNotice.channelId) && (
                    <div
                      className="px-3 py-2 rounded-xl text-[10px] font-mono flex flex-wrap items-center gap-x-3 gap-y-1"
                      style={{
                        backgroundColor: 'var(--bg-primary)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {blockedNotice.channelName && (
                        <span>Channel: {blockedNotice.channelName}</span>
                      )}
                      {blockedNotice.channelHandle && (
                        <span>Handle: {blockedNotice.channelHandle}</span>
                      )}
                      {blockedNotice.channelId && <span>ID: {blockedNotice.channelId}</span>}
                    </div>
                  )}

                  {blockedNotice.reason === 'not_whitelisted' && (
                    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                      {onOpenSettingsStudio && (
                        <button
                          type="button"
                          onClick={() => {
                            haptics.tick(600);
                            onOpenSettingsStudio();
                          }}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-strong)',
                            color: 'var(--text-primary)',
                            '--btn-rim-color': '#F43F5E',
                          } as React.CSSProperties}
                        >
                          Manage Whitelist in Studio
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setBlockedNotice(null)}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-muted)',
                          '--btn-rim-color': '#F43F5E',
                        } as React.CSSProperties}
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Active Channel Profile Strip (when a specific channel pill is selected) */}
              {selectedChannelObj && !hasSearched && (
                <div
                  className="p-3 rounded-2xl flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--surface-tonal)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-sm font-bold"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        border: '1px solid var(--accent-border)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      {selectedChannelObj.avatarUrl ||
                      channelAvatars[getChannelKey(selectedChannelObj)] ? (
                        <img
                          src={
                            selectedChannelObj.avatarUrl ||
                            channelAvatars[getChannelKey(selectedChannelObj)]
                          }
                          alt={selectedChannelObj.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        selectedChannelObj.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3
                        className="text-xs font-bold truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {selectedChannelObj.name}
                      </h3>
                      <p
                        className="text-[10px] font-mono truncate"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {selectedChannelObj.handle || selectedChannelObj.id} •{' '}
                        {feedVideos.length} full-length videos
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoadingFeed}
                    onClick={() => {
                      haptics.tick(500);
                      void fetchChannelVideosFeed(
                        selectedChannelKey,
                        whitelistedChannels,
                        true
                      );
                    }}
                    className="px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      '--btn-rim-color': '#F43F5E',
                    } as React.CSSProperties}
                  >
                    <RefreshCw size={11} className={isLoadingFeed ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                  </button>
                </div>
              )}

              {/* Continue Watching Horizontal Carousel */}
              {!hasSearched && (
                <ZeroTubeContinueWatching
                  savedLectures={visibleSavedLectures}
                  progressMap={videoProgressMap}
                  activeVideoId={activeLecture?.videoId}
                  onResume={requestLectureSwitch}
                />
              )}

              {/* Search Results OR YouTube-Style Channel Videos Feed */}
              {hasSearched ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-0.5">
                    <span
                      className="text-[10px] font-mono tracking-wider"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      SEARCH RESULTS FOR &quot;{lastSearchQuery}&quot; (
                      {visibleSearchResults.length})
                    </span>
                    <button
                      type="button"
                      data-no-rim="true"
                      onClick={() => {
                        setHasSearched(false);
                        setSearchResults([]);
                      }}
                      className="text-[10px] font-semibold cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Back to Channel Feed
                    </button>
                  </div>

                  {visibleSearchResults.length === 0 && !isSearching ? (
                    <div
                      className="p-6 rounded-2xl text-center space-y-1.5"
                      style={{
                        backgroundColor: 'var(--surface-tonal)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <p
                        className="text-xs font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        No whitelisted full-length matches
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        Non-whitelisted channels, Shorts (&lt;2 min), and mixes were stripped
                        automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {visibleSearchResults.map(renderVideoCard)}
                    </div>
                  )}
                </div>
              ) : whitelistedChannels.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-0.5 gap-2 flex-wrap">
                    <span
                      className="text-[10px] font-mono tracking-wider flex items-center gap-1.5"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Tv size={11} style={{ color: 'var(--accent-primary)' }} />
                      <span>
                        {selectedChannelObj
                          ? 'CHANNEL VIDEOS (SHORTS STRIPPED)'
                          : 'WHITELISTED STUDY FEED'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          haptics.tick(480);
                          setFeedMode((prev) => (prev === 'channels' ? 'rss' : 'channels'));
                        }}
                        style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                        className={`px-2 py-0.5 rounded-xl text-[10px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          feedMode === 'rss' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                        }`}
                      >
                        <Rss size={10} />
                        <span>{feedMode === 'rss' ? 'RSS: Latest' : 'RSS Feed'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          haptics.tick(450);
                          setDurationFilter((prev) =>
                            prev === 'all' ? 'deep' : prev === 'deep' ? 'quick' : 'all'
                          );
                        }}
                        style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                        className={`px-2 py-0.5 rounded-xl text-[10px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          durationFilter !== 'all' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                        }`}
                      >
                        <Clock size={10} />
                        <span>
                          {durationFilter === 'deep'
                            ? '20m+ Deep'
                            : durationFilter === 'quick'
                            ? '<20m Quick'
                            : 'All Lengths'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          haptics.tick(450);
                          setSortOrder((prev) =>
                            prev === 'latest' ? 'longest' : prev === 'longest' ? 'shortest' : 'latest'
                          );
                        }}
                        style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                        className={`px-2 py-0.5 rounded-xl text-[10px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer ${
                          sortOrder !== 'latest' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                        }`}
                      >
                        <span>
                          {sortOrder === 'longest'
                            ? 'Sort: Longest'
                            : sortOrder === 'shortest'
                            ? 'Sort: Shortest'
                            : 'Sort: Latest'}
                        </span>
                      </button>
                      {!selectedChannelObj && (
                        <button
                          type="button"
                          data-no-rim="true"
                          disabled={feedMode === 'rss' ? isLoadingRss : isLoadingFeed}
                          onClick={() => {
                            haptics.tick(500);
                            if (feedMode === 'rss') {
                              void loadRssFeed(whitelistedChannels, true);
                            } else {
                              void fetchChannelVideosFeed('all', whitelistedChannels, true);
                            }
                          }}
                          className="text-[10px] font-mono flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          style={{ color: 'var(--accent-hex, var(--accent-primary))' }}
                        >
                          <RefreshCw
                            size={10}
                            className={(feedMode === 'rss' ? isLoadingRss : isLoadingFeed) ? 'animate-spin' : ''}
                          />
                          <span>Refresh</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {(feedMode === 'rss' ? isLoadingRss : isLoadingFeed) && feedVideos.length === 0 ? (
                    <ZeroTubeFeedSkeleton count={4} />
                  ) : (feedMode === 'rss' ? rssError : feedError) && feedVideos.length === 0 ? (
                    <div
                      className="p-5 rounded-2xl text-center space-y-2.5"
                      style={{
                        backgroundColor: 'var(--surface-tonal)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <AlertCircle
                        size={20}
                        className="mx-auto"
                        style={{ color: 'var(--status-warning)' }}
                      />
                      <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Could not load channel videos
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {feedError}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          void fetchChannelVideosFeed(
                            selectedChannelKey,
                            whitelistedChannels,
                            true
                          )
                        }
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--text-on-accent)',
                          '--btn-rim-color': '#F43F5E',
                        } as React.CSSProperties}
                      >
                        Retry
                      </button>
                    </div>
                  ) : filteredFeedVideos.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredFeedVideos.map(renderVideoCard)}
                    </div>
                  ) : (
                    <div
                      className="p-6 rounded-2xl text-center space-y-2"
                      style={{
                        backgroundColor: 'var(--surface-tonal)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {durationFilter !== 'all' && feedVideos.length > 0
                          ? `No ${durationFilter === 'deep' ? '20m+ deep' : '<20m quick'} lectures match filter`
                          : searchOrUrlInput.trim() && feedVideos.length > 0
                          ? `No loaded feed titles match "${searchOrUrlInput.trim()}"`
                          : isZeroTubeNativeAvailable()
                          ? 'No full-length videos returned for this channel'
                          : 'Channel videos load natively on Android'}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {durationFilter !== 'all' && feedVideos.length > 0
                          ? 'Cycle the duration pill above back to All Lengths.'
                          : searchOrUrlInput.trim() && feedVideos.length > 0
                          ? 'Tap Go to search across YouTube or clear filter.'
                          : 'Tap Refresh above or search a specific topic in the search bar.'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                !showQuickAddChannel && (
                  <ZeroTubeEmptyState onAddChannel={() => setShowQuickAddChannel(true)} />
                )
              )}

              {/* Up Next Study Queue Drawer */}
              {showQueueDrawer && studyQueue.length > 0 && !hasSearched && (
                <div className="liquid-inset rounded-2xl p-3 space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1.5"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <ListOrdered size={11} />
                      <span>Up Next Study Queue ({studyQueue.length})</span>
                    </span>
                    <button
                      type="button"
                      data-no-rim="true"
                      onClick={handleClearQueue}
                      className="text-[10px] font-mono cursor-pointer opacity-80 hover:opacity-100"
                      style={{ color: 'var(--status-danger)' }}
                    >
                      Clear Queue
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {studyQueue.map((item, idx) => (
                      <div
                        key={item.videoId}
                        className="liquid-row p-2 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          data-no-rim="true"
                          onClick={() => {
                            setStudyQueue(removeFromStudyQueue(item.videoId));
                            void loadLectureIntoPlayer(item);
                          }}
                          className="min-w-0 flex-1 text-left cursor-pointer flex items-center gap-2"
                        >
                          <span
                            className="text-[10px] font-mono font-bold shrink-0"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            {idx + 1}.
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className="text-xs font-semibold truncate"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {item.title}
                            </p>
                            <p
                              className="text-[10px] font-mono truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {item.uploaderName} • {formatDurationSeconds(item.duration, item.isLive)}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label="Remove from queue"
                          onClick={() => handleRemoveQueuedLecture(item.videoId)}
                          className="p-1 rounded-lg cursor-pointer opacity-70 hover:opacity-100 shrink-0"
                          style={{ color: 'var(--text-muted)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recently Watched Lectures Strip */}
              {visibleSavedLectures.length > 0 && !hasSearched && (
                <div className="space-y-2 pt-2">
                  <div
                    className="text-[10px] font-mono tracking-wider px-0.5"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    RECENTLY WATCHED ({visibleSavedLectures.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {visibleSavedLectures.slice(0, 6).map((lec) => {
                      const isCurrent = activeLecture?.videoId === lec.videoId;
                      const savedProg = !lec.isLive ? videoProgressMap[lec.videoId] : undefined;
                      return (
                        <div
                          key={lec.videoId}
                          className={`p-2.5 flex items-start justify-between gap-2 transition-all ${
                            isCurrent ? 'liquid-inset' : 'liquid-row'
                          }`}
                          style={isCurrent ? { borderColor: 'var(--accent-border)' } : undefined}
                        >
                          <button
                            type="button"
                            data-no-rim="true"
                            onClick={() => {
                              requestLectureSwitch({
                                videoId: lec.videoId,
                                url: lec.url,
                                title: lec.title,
                                uploaderName: lec.uploaderName,
                                uploaderChannelId: lec.uploaderChannelId,
                                uploaderHandle: lec.uploaderHandle,
                                duration: lec.duration,
                                thumbnailUrl: lec.thumbnailUrl,
                                isLive: Boolean(lec.isLive),
                              });
                            }}
                            className="min-w-0 flex-1 text-left cursor-pointer space-y-0.5"
                          >
                            <p
                              className="text-xs font-semibold line-clamp-1"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {lec.title}
                            </p>
                            <p
                              className="text-[10px] font-mono truncate"
                              style={{ color: 'var(--accent-primary)' }}
                            >
                              {lec.uploaderName} •{' '}
                              {savedProg && savedProg.currentTime >= 3
                                ? `Resume ${formatDurationSeconds(savedProg.currentTime)}`
                                : formatDurationSeconds(lec.duration, lec.isLive)}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label="Remove lecture"
                            onClick={(e) => handleDeleteSavedLecture(e, lec.videoId)}
                            className="p-1 rounded-lg shrink-0 cursor-pointer opacity-70 hover:opacity-100"
                            style={{ color: 'var(--text-muted)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {onLaunchMorphApp && (
                <div className="pt-1 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLaunchExternalApp}
                    style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                    className="px-3.5 py-2 rounded-xl liquid-pill-inactive liquid-spring text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink size={12} />
                    <span>Open External YouTube App</span>
                  </button>
                </div>
              )}
            </>
          ) : activeTab === 'docs' ? (
            /* ZeroDocs Built-In Offline PDF Reader */
            <Suspense
              fallback={
                <div className="liquid-glass py-12 flex flex-col items-center justify-center gap-2.5">
                  <Loader2 size={24} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Loading ZeroDocs PDF Engine...
                  </p>
                </div>
              }
            >
              <ZeroDocsPanel
                preferredDocId={preferredDocId}
                preferredPage={preferredDocPage}
                onActiveDocChange={handleActiveDocChange}
              />
            </Suspense>
          ) : (
            /* ZeroBoard (ZeroNotes) Tab: Ink Canvas, Sticky Notes, Highlights & Bookmarks */
            <Suspense
              fallback={
                <div className="liquid-glass py-12 flex flex-col items-center justify-center gap-2.5">
                  <Loader2 size={24} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Loading ZeroBoard...
                  </p>
                </div>
              }
            >
              <ZeroBoardPanel
                studyNotes={studyNotes}
                onSaveNotes={handleSaveNotes}
                activeLecture={activeLecture}
                currentTime={currentTime}
                noteTimestamps={noteTimestamps}
                onPinTimestamp={handlePinTimestampNote}
                onSeekToTimestamp={handleSeekToTimestamp}
                onOpenDocPage={(docId, page) => {
                  setPreferredDocId(docId);
                  setPreferredDocPage(page);
                  setActiveTab('docs');
                }}
                splitViewEnabled={splitViewEnabled}
                isBrutalist={isBrutalist}
              />
            </Suspense>
          )}
        </div>
      </div>

      {/* Accidental Misclick Guard Confirmation Toast */}
      {pendingSwitchLecture && !isVideoFullscreen && (
        <div
          className="fixed bottom-4 left-4 right-4 z-[150] max-w-xl mx-auto modal-glass rounded-2xl p-3.5 shadow-2xl space-y-2.5 animate-fadeIn"
          style={{
            borderColor: 'var(--accent-border)',
          }}
        >
          <div className="min-w-0">
            <p
              className="text-[10px] font-mono font-bold tracking-wider"
              style={{ color: 'var(--accent-primary)' }}
            >
              ACCIDENTAL TAP GUARD • CURRENT SAVED AT {formatDurationSeconds(currentTime)}
            </p>
            <p
              className="text-xs font-semibold line-clamp-1 mt-0.5"
              style={{ color: 'var(--text-primary)' }}
            >
              Switch to: {pendingSwitchLecture.title}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                haptics.tick(450);
                setPendingSwitchLecture(null);
              }}
              className="flex-1 py-2 rounded-xl liquid-pill-inactive liquid-spring text-xs font-bold cursor-pointer"
              style={{ color: 'var(--text-primary)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
            >
              Keep Watching
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tick(650);
                const nextTarget = pendingSwitchLecture;
                setPendingSwitchLecture(null);
                void loadLectureIntoPlayer(nextTarget);
              }}
              className="flex-1 py-2 rounded-full text-xs font-bold cursor-pointer liquid-spring"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--text-on-accent)',
                boxShadow: '0 4px 14px -2px var(--liquid-accent-soft-glow)',
                '--btn-rim-color': '#F43F5E',
              } as React.CSSProperties}
            >
              Switch Video
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
