import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Clock,
  CursorClick,
  Eraser,
  Highlighter,
  Maximize2,
  Minimize2,
  PenNib,
  Plus,
  RotateCw,
  StickyNote,
  Trash2,
  Undo2,
  X,
} from '../../icons';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';
import { formatTimestampTag, type ZeroDocsTimestampMatch } from '../../utils/zeroDocsPolicy';
import {
  BRUTALIST_SUITE_COLORS,
  getZeroSuiteThemeTokens,
} from '../../utils/zeroSuitePolicy';
import { haptics } from '../../utils/haptics';
import {
  loadZeroBoardScratchHtml,
  loadZeroBoardSpots,
  loadZeroBoardStickies,
  loadZeroBoardStrokes,
  sanitizeZeroBoardHtml,
  saveZeroBoardScratchHtml,
  saveZeroBoardSpots,
  saveZeroBoardStickies,
  saveZeroBoardStrokes,
  STICKY_COLOR_ORDER,
  STICKY_COLOR_THEMES,
  stripHtmlToText,
  ZEROBOARD_SYNC_EVENT,
  type StickyColor,
  type ZeroBoardBookmarkSpot,
  type ZeroBoardPoint,
  type ZeroBoardSticky,
  type ZeroBoardStroke,
} from '../../utils/zeroBoardStorage';
import type { ActiveLecturePayload } from '../zerotube/ZeroTubeVideoCard';

export interface ZeroBoardPanelProps {
  studyNotes: string;
  onSaveNotes: (text: string) => void;
  activeLecture: ActiveLecturePayload | null;
  currentTime: number;
  noteTimestamps: ZeroDocsTimestampMatch[];
  onPinTimestamp: () => void;
  onSeekToTimestamp: (seconds: number, switchToVideo?: boolean) => void;
  onOpenDocPage?: (docId: string, page: number) => void;
  splitViewEnabled: boolean;
  isBrutalist?: boolean;
}

type BoardTool = 'select' | 'pen' | 'highlighter' | 'eraser';

type InkHistoryEntry =
  | { target: 'board'; action: 'add' | 'erase'; stroke: ZeroBoardStroke }
  | { target: 'sticky'; stickyId: string; action: 'add' | 'erase'; stroke: ZeroBoardStroke };

const INK_COLORS = [
  { hex: '#FACC15', label: 'Yellow' },
  { hex: '#38BDF8', label: 'Sky' },
  { hex: '#34D399', label: 'Emerald' },
  { hex: '#FB7185', label: 'Rose' },
  { hex: '#A78BFA', label: 'Violet' },
  { hex: '#F8FAFC', label: 'White' },
  { hex: '#111827', label: 'Ink' },
] as const;

const HIGHLIGHT_SWATCHES = [
  { color: 'rgba(250, 204, 21, 0.45)', label: 'Yellow', dot: '#FACC15' },
  { color: 'rgba(52, 211, 153, 0.42)', label: 'Mint', dot: '#34D399' },
  { color: 'rgba(56, 189, 248, 0.42)', label: 'Sky', dot: '#38BDF8' },
  { color: 'rgba(251, 113, 133, 0.42)', label: 'Rose', dot: '#FB7185' },
] as const;

const STROKE_SIZES = [
  { id: 's', label: 'S', pen: 2.5, hl: 12 },
  { id: 'm', label: 'M', pen: 4.5, hl: 20 },
  { id: 'l', label: 'L', pen: 7.5, hl: 30 },
] as const;

function buildSmoothSvgPath(points: readonly ZeroBoardPoint[], width: number, height: number): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const x = points[0].x * width;
    const y = points[0].y * height;
    return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + 0.5).toFixed(1)} ${(y + 0.5).toFixed(1)}`;
  }
  const pts = points.map((p) => ({ x: p.x * width, y: p.y * height }));
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

function escapePlainTextToHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

export const ZeroBoardPanel: React.FC<ZeroBoardPanelProps> = ({
  studyNotes,
  onSaveNotes,
  activeLecture,
  currentTime,
  noteTimestamps,
  onPinTimestamp,
  onSeekToTimestamp,
  onOpenDocPage,
  splitViewEnabled,
  isBrutalist = false,
}) => {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const scratchRef = useRef<HTMLDivElement | null>(null);
  const stickyRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [activeTool, setActiveTool] = useState<BoardTool>('select');
  const [inkColor, setInkColor] = useState<string>('#FACC15');
  const [sizePreset, setSizePreset] = useState<'s' | 'm' | 'l'>('m');
  const [boardHeight, setBoardHeight] = useState<number>(560);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 560,
  });

  const [stickies, setStickies] = useState<ZeroBoardSticky[]>(() => loadZeroBoardStickies());
  const [strokes, setStrokes] = useState<ZeroBoardStroke[]>(() => loadZeroBoardStrokes());
  const [undoStack, setUndoStack] = useState<InkHistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<InkHistoryEntry[]>([]);
  const [spots, setSpots] = useState<ZeroBoardBookmarkSpot[]>(() => loadZeroBoardSpots());
  const [activeStroke, setActiveStroke] = useState<ZeroBoardStroke | null>(null);
  const [activeStickyStroke, setActiveStickyStroke] = useState<{
    stickyId: string;
    stroke: ZeroBoardStroke;
  } | null>(null);
  const isDrawingStickyRef = useRef<string | null>(null);

  // Live-sync stickies when ZeroDocs pins a highlight
  useEffect(() => {
    const syncStickies = () => {
      const next = loadZeroBoardStickies();
      setStickies((prev) => {
        const unchanged =
          next.length === prev.length &&
          next.every((s, i) => s.id === prev[i]?.id && s.updatedAt === prev[i]?.updatedAt);
        return unchanged ? prev : next;
      });
    };
    window.addEventListener(ZEROBOARD_SYNC_EVENT, syncStickies);
    window.addEventListener('storage', syncStickies);
    return () => {
      window.removeEventListener(ZEROBOARD_SYNC_EVENT, syncStickies);
      window.removeEventListener('storage', syncStickies);
    };
  }, []);

  const [showSpotInput, setShowSpotInput] = useState(false);
  const [spotLabelDraft, setSpotLabelDraft] = useState('');
  const [placeBookmarkMode, setPlaceBookmarkMode] = useState(false);
  const [pulsingId, setPulsingId] = useState<string | null>(null);

  const isDrawingRef = useRef(false);
  const dragStateRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origXPct: number;
    origYPx: number;
  } | null>(null);
  const resizeStateRef = useRef<{
    id: string;
    axis: 'x' | 'y' | 'xy';
    startClientX: number;
    startClientY: number;
    origW: number;
    origH: number;
  } | null>(null);

  // Initialize scratchpad HTML once, or sync when studyNotes changes externally (e.g. + Pin @mm:ss)
  const lastPlainSyncedRef = useRef<string>('');
  useEffect(() => {
    const el = scratchRef.current;
    if (!el) return;
    const savedHtml = loadZeroBoardScratchHtml();
    if (savedHtml && stripHtmlToText(savedHtml) === studyNotes.trim()) {
      el.innerHTML = savedHtml;
      lastPlainSyncedRef.current = studyNotes;
    } else if (studyNotes) {
      el.innerHTML = escapePlainTextToHtml(studyNotes);
      lastPlainSyncedRef.current = studyNotes;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = scratchRef.current;
    if (!el) return;
    if (studyNotes !== lastPlainSyncedRef.current) {
      const currentPlain = stripHtmlToText(el.innerHTML);
      if (studyNotes.trim() !== currentPlain) {
        el.innerHTML = escapePlainTextToHtml(studyNotes);
        saveZeroBoardScratchHtml(el.innerHTML);
      }
      lastPlainSyncedRef.current = studyNotes;
    }
  }, [studyNotes]);

  // Measure board container for crisp SVG ink coordinate mapping
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [boardHeight]);

  // Ensure board grows if stickies or spots are lower
  useEffect(() => {
    const maxStickyY = stickies.reduce((m, s) => Math.max(m, s.yPx + 180), 560);
    const maxSpotY = spots.reduce((m, s) => Math.max(m, s.yPx + 80), 560);
    const needed = Math.max(560, maxStickyY, maxSpotY);
    if (needed > boardHeight) {
      setBoardHeight(needed);
    }
  }, [stickies, spots, boardHeight]);

  const persistStickies = useCallback((next: ZeroBoardSticky[]) => {
    setStickies(next);
    saveZeroBoardStickies(next);
  }, []);

  const persistStrokes = useCallback((next: ZeroBoardStroke[]) => {
    setStrokes(next);
    saveZeroBoardStrokes(next);
  }, []);

  const persistSpots = useCallback((next: ZeroBoardBookmarkSpot[]) => {
    setSpots(next);
    saveZeroBoardSpots(next);
  }, []);

  const handleScratchInput = useCallback(() => {
    const el = scratchRef.current;
    if (!el) return;
    const sanitized = sanitizeZeroBoardHtml(el.innerHTML);
    saveZeroBoardScratchHtml(sanitized);
    const plain = stripHtmlToText(sanitized);
    lastPlainSyncedRef.current = plain;
    onSaveNotes(plain);
  }, [onSaveNotes]);

  // Rich text formatting for active selection (works in scratchpad OR any sticky note)
  const applyTextFormat = useCallback(
    (command: 'underline' | 'strikeThrough' | 'hiliteColor' | 'removeHighlight', value?: string) => {
      haptics.tick(480);
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      try {
        if (command === 'removeHighlight') {
          document.execCommand('hiliteColor', false, 'transparent');
        } else if (command === 'hiliteColor') {
          document.execCommand('hiliteColor', false, value || 'rgba(250, 204, 21, 0.45)');
        } else {
          document.execCommand(command, false);
        }
      } catch {
        // Fallback ignored in unsupported environments
      }
      // Persist whichever container owns the selection
      const anchorNode = sel.anchorNode;
      if (anchorNode && scratchRef.current?.contains(anchorNode)) {
        handleScratchInput();
      } else {
        for (const sticky of stickies) {
          const sEl = stickyRefs.current[sticky.id];
          if (sEl && anchorNode && sEl.contains(anchorNode)) {
            const sanitized = sanitizeZeroBoardHtml(sEl.innerHTML);
            persistStickies(
              stickies.map((item) =>
                item.id === sticky.id ? { ...item, html: sanitized, updatedAt: Date.now() } : item
              )
            );
            break;
          }
        }
      }
    },
    [handleScratchInput, persistStickies, stickies]
  );

  const handleAddSticky = useCallback(() => {
    haptics.tick(620);
    const count = stickies.length;
    const color = STICKY_COLOR_ORDER[count % STICKY_COLOR_ORDER.length];
    const xPct = 8 + ((count * 17) % 48);
    const yPx = 190 + ((count * 44) % 240);
    const nextSticky: ZeroBoardSticky = {
      id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      html: '',
      xPct,
      yPx,
      color,
      bookmarked: false,
      updatedAt: Date.now(),
    };
    setActiveTool('select');
    persistStickies([...stickies, nextSticky]);
    window.setTimeout(() => {
      stickyRefs.current[nextSticky.id]?.focus();
    }, 40);
  }, [stickies, persistStickies]);

  const handleCycleStickyColor = useCallback(
    (id: string) => {
      haptics.tick(450);
      persistStickies(
        stickies.map((s) => {
          if (s.id !== id) return s;
          const idx = STICKY_COLOR_ORDER.indexOf(s.color);
          const nextColor: StickyColor = STICKY_COLOR_ORDER[(idx + 1) % STICKY_COLOR_ORDER.length];
          return { ...s, color: nextColor, updatedAt: Date.now() };
        })
      );
    },
    [stickies, persistStickies]
  );

  const handleToggleStickyBookmark = useCallback(
    (id: string) => {
      haptics.tick(560);
      persistStickies(
        stickies.map((s) =>
          s.id === id ? { ...s, bookmarked: !s.bookmarked, updatedAt: Date.now() } : s
        )
      );
    },
    [stickies, persistStickies]
  );

  const handleToggleStickyMinimize = useCallback(
    (id: string) => {
      haptics.tick(480);
      persistStickies(
        stickies.map((s) =>
          s.id === id ? { ...s, minimized: !s.minimized, updatedAt: Date.now() } : s
        )
      );
    },
    [stickies, persistStickies]
  );

  const handleDeleteSticky = useCallback(
    (id: string) => {
      haptics.thud();
      persistStickies(stickies.filter((s) => s.id !== id));
    },
    [stickies, persistStickies]
  );

  const handleAddBookmarkSpot = useCallback(() => {
    const label = spotLabelDraft.trim() || `Pin #${spots.length + 1}`;
    haptics.tick(600);
    const boardEl = boardRef.current;
    const parentScrollTop = boardEl?.parentElement?.scrollTop || 0;
    const yPx = Math.max(24, Math.min(boardHeight - 48, parentScrollTop + 140));
    const nextSpot: ZeroBoardBookmarkSpot = {
      id: `bm_${Date.now()}`,
      label: label.slice(0, 36),
      yPx,
      color: inkColor,
      createdAt: Date.now(),
    };
    persistSpots([...spots, nextSpot]);
    setSpotLabelDraft('');
    setShowSpotInput(false);
  }, [spotLabelDraft, spots, boardHeight, inkColor, persistSpots]);

  const handleJumpToBookmark = useCallback((id: string, yPx: number) => {
    haptics.tick(500);
    setPulsingId(id);
    window.setTimeout(() => setPulsingId(null), 1600);
    const targetSticky = stickyRefs.current[id];
    if (targetSticky) {
      targetSticky.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const boardEl = boardRef.current;
    if (boardEl) {
      const rect = boardEl.getBoundingClientRect();
      window.scrollBy({ top: rect.top + yPx - window.innerHeight * 0.35, behavior: 'smooth' });
    }
  }, []);

  // Sticky note drag handlers
  const handleStickyDragStart = useCallback(
    (e: React.PointerEvent, sticky: ZeroBoardSticky) => {
      if (activeTool !== 'select') return;
      e.stopPropagation();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      dragStateRef.current = {
        id: sticky.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origXPct: sticky.xPct,
        origYPx: sticky.yPx,
      };
    },
    [activeTool]
  );

  const handleStickyDragMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;
      const dxPct = (dx / Math.max(280, canvasSize.width)) * 100;
      const nextXPct = Math.max(1, Math.min(72, drag.origXPct + dxPct));
      const nextYPx = Math.max(8, Math.min(boardHeight - 110, drag.origYPx + dy));
      setStickies((prev) =>
        prev.map((s) => (s.id === drag.id ? { ...s, xPct: nextXPct, yPx: nextYPx } : s))
      );
    },
    [canvasSize.width, boardHeight]
  );

  const handleStickyDragEnd = useCallback(() => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    setStickies((prev) => {
      saveZeroBoardStickies(prev);
      return prev;
    });
  }, []);

  // Sticky note resize handlers (horizontal, vertical, diagonal)
  const handleStickyResizeStart = useCallback(
    (e: React.PointerEvent, sticky: ZeroBoardSticky, axis: 'x' | 'y' | 'xy') => {
      if (activeTool !== 'select') return;
      e.stopPropagation();
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      resizeStateRef.current = {
        id: sticky.id,
        axis,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origW: sticky.widthPx ?? 220,
        origH: sticky.heightPx ?? 132,
      };
    },
    [activeTool]
  );

  const handleStickyResizeMove = useCallback((e: React.PointerEvent) => {
    const r = resizeStateRef.current;
    if (!r) return;
    const dx = e.clientX - r.startClientX;
    const dy = e.clientY - r.startClientY;
    const nextW = r.axis === 'y' ? r.origW : Math.max(140, Math.min(460, Math.round(r.origW + dx)));
    const nextH = r.axis === 'x' ? r.origH : Math.max(100, Math.min(420, Math.round(r.origH + dy)));
    setStickies((prev) =>
      prev.map((s) => (s.id === r.id ? { ...s, widthPx: nextW, heightPx: nextH } : s))
    );
  }, []);

  const handleStickyResizeEnd = useCallback(() => {
    if (!resizeStateRef.current) return;
    resizeStateRef.current = null;
    setStickies((prev) => {
      saveZeroBoardStickies(prev);
      return prev;
    });
  }, []);

  const handleBoardClickForBookmark = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!placeBookmarkMode) return;
      const el = boardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const xPct = Math.max(2, Math.min(84, ((e.clientX - rect.left) / Math.max(200, rect.width)) * 100));
      const yPx = Math.max(16, Math.min(boardHeight - 36, e.clientY - rect.top));
      const label = spotLabelDraft.trim() || `Pin #${spots.length + 1}`;
      haptics.tick(600);
      const nextSpot: ZeroBoardBookmarkSpot = {
        id: `bm_${Date.now()}`,
        label: label.slice(0, 36),
        xPct,
        yPx,
        color: inkColor,
        createdAt: Date.now(),
      };
      persistSpots([...spots, nextSpot]);
      setSpotLabelDraft('');
      setShowSpotInput(false);
      setPlaceBookmarkMode(false);
    },
    [placeBookmarkMode, boardHeight, spotLabelDraft, spots, inkColor, persistSpots]
  );

  // Ink drawing & erasing handlers on the board canvas
  const toNormalizedPoint = useCallback((clientX: number, clientY: number): ZeroBoardPoint | null => {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
    };
  }, []);

  const eraseStrokeAtPoint = useCallback(
    (pt: ZeroBoardPoint) => {
      const threshold = 0.035;
      const erased: ZeroBoardStroke[] = [];
      const filtered = strokes.filter((stroke) => {
        const hit = stroke.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < threshold);
        if (hit) erased.push(stroke);
        return !hit;
      });
      if (erased.length > 0) {
        haptics.tick(380);
        persistStrokes(filtered);
        setUndoStack((prev) => [
          ...prev,
          ...erased.map((stroke) => ({ target: 'board' as const, action: 'erase' as const, stroke })),
        ]);
        setRedoStack([]);
      }
    },
    [strokes, persistStrokes]
  );

  const toStickyNormalizedPoint = useCallback(
    (svgEl: SVGSVGElement, clientX: number, clientY: number): ZeroBoardPoint | null => {
      const rect = svgEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return {
        x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      };
    },
    []
  );

  const eraseStickyStrokeAtPoint = useCallback(
    (stickyId: string, pt: ZeroBoardPoint) => {
      const targetSticky = stickies.find((s) => s.id === stickyId);
      const currentStrokes = targetSticky?.strokes ?? [];
      if (currentStrokes.length === 0) return;

      const threshold = 0.055;
      const erased: ZeroBoardStroke[] = [];
      const filtered = currentStrokes.filter((stroke) => {
        const hit = stroke.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < threshold);
        if (hit) erased.push(stroke);
        return !hit;
      });

      if (erased.length > 0) {
        haptics.tick(380);
        persistStickies(
          stickies.map((s) =>
            s.id === stickyId ? { ...s, strokes: filtered, updatedAt: Date.now() } : s
          )
        );
        setUndoStack((prev) => [
          ...prev,
          ...erased.map((stroke) => ({
            target: 'sticky' as const,
            stickyId,
            action: 'erase' as const,
            stroke,
          })),
        ]);
        setRedoStack([]);
      }
    },
    [stickies, persistStickies]
  );

  const handleStickyInkPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>, stickyId: string) => {
      if (activeTool === 'select') return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      const pt = toStickyNormalizedPoint(e.currentTarget, e.clientX, e.clientY);
      if (!pt) return;

      isDrawingStickyRef.current = stickyId;
      if (activeTool === 'eraser') {
        eraseStickyStrokeAtPoint(stickyId, pt);
        return;
      }

      const preset = STROKE_SIZES.find((s) => s.id === sizePreset) || STROKE_SIZES[1];
      const stroke: ZeroBoardStroke = {
        id: `stk_ink_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        tool: activeTool === 'highlighter' ? 'highlighter' : 'pen',
        color: inkColor,
        size: activeTool === 'highlighter' ? preset.hl : preset.pen,
        points: [pt],
      };
      setActiveStickyStroke({ stickyId, stroke });
    },
    [activeTool, toStickyNormalizedPoint, eraseStickyStrokeAtPoint, sizePreset, inkColor]
  );

  const handleStickyInkPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>, stickyId: string) => {
      if (isDrawingStickyRef.current !== stickyId || activeTool === 'select') return;
      e.stopPropagation();
      const pt = toStickyNormalizedPoint(e.currentTarget, e.clientX, e.clientY);
      if (!pt) return;

      if (activeTool === 'eraser') {
        eraseStickyStrokeAtPoint(stickyId, pt);
        return;
      }

      setActiveStickyStroke((prev) => {
        if (!prev || prev.stickyId !== stickyId) return prev;
        const last = prev.stroke.points[prev.stroke.points.length - 1];
        if (last && Math.hypot(last.x - pt.x, last.y - pt.y) < 0.006) {
          return prev;
        }
        return {
          ...prev,
          stroke: { ...prev.stroke, points: [...prev.stroke.points, pt] },
        };
      });
    },
    [activeTool, toStickyNormalizedPoint, eraseStickyStrokeAtPoint]
  );

  const handleStickyInkPointerUp = useCallback(() => {
    const stickyId = isDrawingStickyRef.current;
    if (!stickyId) return;
    isDrawingStickyRef.current = null;
    if (
      activeStickyStroke &&
      activeStickyStroke.stickyId === stickyId &&
      activeStickyStroke.stroke.points.length > 0
    ) {
      const committed = activeStickyStroke.stroke;
      persistStickies(
        stickies.map((s) =>
          s.id === stickyId
            ? { ...s, strokes: [...(s.strokes ?? []), committed], updatedAt: Date.now() }
            : s
        )
      );
      setUndoStack((prev) => [...prev, { target: 'sticky', stickyId, action: 'add', stroke: committed }]);
      setRedoStack([]);
    }
    setActiveStickyStroke(null);
  }, [activeStickyStroke, stickies, persistStickies]);

  const handleInkPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (activeTool === 'select') return;
      e.preventDefault();
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
      const pt = toNormalizedPoint(e.clientX, e.clientY);
      if (!pt) return;

      isDrawingRef.current = true;
      if (activeTool === 'eraser') {
        eraseStrokeAtPoint(pt);
        return;
      }

      const preset = STROKE_SIZES.find((s) => s.id === sizePreset) || STROKE_SIZES[1];
      const stroke: ZeroBoardStroke = {
        id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        tool: activeTool === 'highlighter' ? 'highlighter' : 'pen',
        color: inkColor,
        size: activeTool === 'highlighter' ? preset.hl : preset.pen,
        points: [pt],
      };
      setActiveStroke(stroke);
    },
    [activeTool, toNormalizedPoint, eraseStrokeAtPoint, sizePreset, inkColor]
  );

  const handleInkPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!isDrawingRef.current || activeTool === 'select') return;
      const pt = toNormalizedPoint(e.clientX, e.clientY);
      if (!pt) return;

      if (activeTool === 'eraser') {
        eraseStrokeAtPoint(pt);
        return;
      }

      setActiveStroke((prev) => {
        if (!prev) return null;
        const last = prev.points[prev.points.length - 1];
        if (last && Math.hypot(last.x - pt.x, last.y - pt.y) < 0.004) {
          return prev;
        }
        return { ...prev, points: [...prev.points, pt] };
      });
    },
    [activeTool, toNormalizedPoint, eraseStrokeAtPoint]
  );

  const handleInkPointerUp = useCallback(() => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (activeStroke && activeStroke.points.length > 0) {
      persistStrokes([...strokes, activeStroke]);
      setUndoStack((prev) => [...prev, { target: 'board', action: 'add', stroke: activeStroke }]);
      setRedoStack([]);
    }
    setActiveStroke(null);
  }, [activeStroke, strokes, persistStrokes]);

  const handleUndoStroke = useCallback(() => {
    if (undoStack.length === 0) return;
    haptics.tick(450);
    const entry = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, entry]);

    if (entry.target === 'board') {
      if (entry.action === 'add') {
        persistStrokes(strokes.filter((s) => s.id !== entry.stroke.id));
      } else {
        persistStrokes([...strokes, entry.stroke]);
      }
    } else {
      persistStickies(
        stickies.map((s) => {
          if (s.id !== entry.stickyId) return s;
          const current = s.strokes ?? [];
          const nextStrokes =
            entry.action === 'add'
              ? current.filter((st) => st.id !== entry.stroke.id)
              : [...current, entry.stroke];
          return { ...s, strokes: nextStrokes, updatedAt: Date.now() };
        })
      );
    }
  }, [undoStack, strokes, stickies, persistStrokes, persistStickies]);

  const handleRedoStroke = useCallback(() => {
    if (redoStack.length === 0) return;
    haptics.tick(480);
    const entry = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, entry]);

    if (entry.target === 'board') {
      if (entry.action === 'add') {
        persistStrokes([...strokes, entry.stroke]);
      } else {
        persistStrokes(strokes.filter((s) => s.id !== entry.stroke.id));
      }
    } else {
      persistStickies(
        stickies.map((s) => {
          if (s.id !== entry.stickyId) return s;
          const current = s.strokes ?? [];
          const nextStrokes =
            entry.action === 'add'
              ? [...current, entry.stroke]
              : current.filter((st) => st.id !== entry.stroke.id);
          return { ...s, strokes: nextStrokes, updatedAt: Date.now() };
        })
      );
    }
  }, [redoStack, strokes, stickies, persistStrokes, persistStickies]);

  const handleClearInk = useCallback(() => {
    if (strokes.length === 0) return;
    haptics.thud();
    persistStrokes([]);
    setUndoStack((prev) => prev.filter((e) => e.target !== 'board'));
    setRedoStack((prev) => prev.filter((e) => e.target !== 'board'));
  }, [strokes.length, persistStrokes]);

  const bookmarkedItems = useMemo(() => {
    const stickyBookmarks = stickies
      .filter((s) => s.bookmarked)
      .map((s) => {
        const plain = stripHtmlToText(s.html);
        const firstLine = plain.split('\n')[0]?.trim() || 'Sticky Note';
        return {
          id: s.id,
          kind: 'sticky' as const,
          label: (s.bookmarkLabel || firstLine).slice(0, 28),
          yPx: s.yPx,
          color: STICKY_COLOR_THEMES[s.color].dot,
        };
      });

    const spotBookmarks = spots.map((sp) => ({
      id: sp.id,
      kind: 'spot' as const,
      label: sp.label,
      yPx: sp.yPx,
      color: sp.color,
    }));

    return [...stickyBookmarks, ...spotBookmarks].sort((a, b) => a.yPx - b.yPx);
  }, [stickies, spots]);

  const {
    isMaterial,
    materialMode,
    isAero,
    isDusk,
    isBrutalist: isBrutalistStyle,
  } = useInterfaceStyle();
  const isLightMaterial = isMaterial && materialMode === 'light';
  const showBoardRimGlow = !(isBrutalist || isBrutalistStyle || isMaterial || isAero || isDusk);
  const isDrawMode = activeTool !== 'select';
  const notesTokens = getZeroSuiteThemeTokens('notes', isBrutalist, isMaterial, isLightMaterial);
  const brutalNotes = BRUTALIST_SUITE_COLORS.notes;
  const notesAccentText = isBrutalist ? brutalNotes.paperText : notesTokens.text;

  return (
    <div className="flex flex-col space-y-2.5 min-h-[64vh]">
      {/* Header Row */}
      <div className="flex items-center justify-between text-[10px] font-mono tracking-wider px-0.5 flex-wrap gap-1.5">
        <div className="flex items-center gap-2">
          <span className="font-bold" style={{ color: 'var(--text-secondary)' }}>
            ZEROBOARD
          </span>
          <span className="font-semibold" style={{ color: notesAccentText }}>
            • Auto-Saved
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {activeLecture && !activeLecture.isLive && (
            <button
              type="button"
              onClick={onPinTimestamp}
              className="px-2 py-0.5 rounded-md font-bold cursor-pointer"
              style={
                isBrutalist
                  ? {
                      backgroundColor: brutalNotes.bg,
                      color: brutalNotes.ink,
                      border: '1.5px solid var(--nb-border-color)',
                    }
                  : {
                      backgroundColor: notesTokens.badgeBg,
                      color: notesTokens.badgeInk,
                      border: `1px solid ${notesTokens.border}`,
                    }
              }
            >
              + Pin @{formatTimestampTag(currentTime)}
            </button>
          )}
        </div>
      </div>

      {/* Lecture Timestamp Jump Chips */}
      {noteTimestamps.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {noteTimestamps.map((ts) => (
            <button
              key={`${ts.seconds}-${ts.label}`}
              type="button"
              disabled={!activeLecture}
              onClick={() => onSeekToTimestamp(ts.seconds, !splitViewEnabled)}
              title={activeLecture ? `Jump lecture to ${ts.label}` : 'Play a lecture to seek to timestamp'}
              className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold whitespace-nowrap shrink-0 cursor-pointer liquid-pill-inactive disabled:opacity-50 inline-flex items-center gap-1"
            >
              <Clock size={10} />
              <span>
                {ts.label}
                {ts.title ? ` • ${ts.title}` : ''}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Primary ZeroBoard Toolbar: Mode + Stickies + Text Format + Bookmarks */}
      <div
        className={`p-2 flex flex-wrap items-center justify-between gap-2 ${
          isBrutalist ? 'rounded-[12px]' : 'rounded-2xl'
        }`}
        style={{
          backgroundColor: 'var(--bg-input)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Left: Select/Type vs Draw Tools */}
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => {
              haptics.tick(450);
              setActiveTool('select');
            }}
            style={
              activeTool === 'select' && isMaterial
                ? {
                    backgroundColor: notesTokens.badgeBg,
                    color: notesTokens.badgeInk,
                    border: `1px solid ${notesTokens.border}`,
                  }
                : undefined
            }
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
              activeTool === 'select' ? (isMaterial ? '' : 'liquid-pill-active') : 'liquid-pill-inactive'
            }`}
          >
            <CursorClick size={13} />
            <span>Type & Move</span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tick(520);
              setActiveTool(activeTool === 'pen' ? 'select' : 'pen');
            }}
            style={
              activeTool === 'pen' && isMaterial
                ? {
                    backgroundColor: notesTokens.badgeBg,
                    color: notesTokens.badgeInk,
                    border: `1px solid ${notesTokens.border}`,
                  }
                : undefined
            }
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
              activeTool === 'pen' ? (isMaterial ? '' : 'liquid-pill-active') : 'liquid-pill-inactive'
            }`}
          >
            <PenNib size={13} />
            <span>Pen</span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tick(520);
              setActiveTool(activeTool === 'highlighter' ? 'select' : 'highlighter');
            }}
            style={
              activeTool === 'highlighter' && isMaterial
                ? {
                    backgroundColor: notesTokens.badgeBg,
                    color: notesTokens.badgeInk,
                    border: `1px solid ${notesTokens.border}`,
                  }
                : undefined
            }
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
              activeTool === 'highlighter' ? (isMaterial ? '' : 'liquid-pill-active') : 'liquid-pill-inactive'
            }`}
          >
            <Highlighter size={13} />
            <span>Highlighter</span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tick(450);
              setActiveTool(activeTool === 'eraser' ? 'select' : 'eraser');
            }}
            style={
              activeTool === 'eraser' && isMaterial
                ? {
                    backgroundColor: notesTokens.badgeBg,
                    color: notesTokens.badgeInk,
                    border: `1px solid ${notesTokens.border}`,
                  }
                : undefined
            }
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-all ${
              activeTool === 'eraser' ? (isMaterial ? '' : 'liquid-pill-active') : 'liquid-pill-inactive'
            }`}
            title="Tap ink strokes to erase"
          >
            <Eraser size={13} />
            <span>Eraser</span>
          </button>
        </div>

        {/* Right: Undo, Redo, + Sticky & + Bookmark */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndoStroke}
            title="Undo last ink stroke"
            className="px-2 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive disabled:opacity-40"
          >
            <Undo2 size={12} />
            <span>Undo</span>
          </button>

          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedoStroke}
            title="Redo last undone ink stroke"
            className="px-2 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive disabled:opacity-40"
          >
            <RotateCw size={12} />
            <span>Redo</span>
          </button>

          <button
            type="button"
            onClick={handleAddSticky}
            data-force-white={isBrutalist ? 'true' : undefined}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer liquid-spring"
            style={
              isBrutalist
                ? {
                    backgroundColor: brutalNotes.bg,
                    color: brutalNotes.ink,
                    border: '2px solid var(--nb-border-color)',
                    boxShadow: '2px 2px 0 0 var(--nb-shadow-color)',
                  }
                : {
                    backgroundColor: notesTokens.badgeBg,
                    color: notesTokens.badgeInk,
                    border: `1px solid ${notesTokens.border}`,
                  }
            }
          >
            <StickyNote size={12} />
            <span>+ Sticky</span>
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.tick(480);
              setActiveTool('select');
              setPlaceBookmarkMode((prev) => !prev);
              setShowSpotInput((prev) => !prev);
            }}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
              placeBookmarkMode ? 'liquid-pill-active' : 'liquid-pill-inactive'
            }`}
            title="Tap anywhere on the board to drop a bookmark"
          >
            <Bookmark size={12} />
            <span>{placeBookmarkMode ? 'Tap Board...' : '+ Bookmark'}</span>
          </button>
        </div>
      </div>

      {/* Contextual Sub-Bar: Ink Controls (when drawing) OR Text Styling (when typing) */}
      {isDrawMode ? (
        <div
          className="px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 flex-wrap animate-fadeIn"
          style={{
            backgroundColor: 'var(--surface-tonal)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-1.5 flex-wrap">
            {INK_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                aria-label={`Ink color ${c.label}`}
                onClick={() => {
                  haptics.tick(400);
                  setInkColor(c.hex);
                  if (activeTool === 'eraser') setActiveTool('pen');
                }}
                className="w-5 h-5 rounded-full cursor-pointer transition-transform"
                style={{
                  backgroundColor: c.hex,
                  border:
                    inkColor === c.hex
                      ? '2px solid var(--accent-primary)'
                      : '1px solid rgba(255,255,255,0.28)',
                  transform: inkColor === c.hex ? 'scale(1.18)' : 'scale(1)',
                }}
              />
            ))}

            <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: 'var(--border-subtle)' }} />

            {STROKE_SIZES.map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() => {
                  haptics.tick(400);
                  setSizePreset(sz.id);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold cursor-pointer ${
                  sizePreset === sz.id ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
              >
                {sz.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={handleUndoStroke}
              className="px-2 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive disabled:opacity-40"
            >
              <Undo2 size={11} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={handleClearInk}
              className="px-2 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive disabled:opacity-40"
              style={{ color: '#FB7185' }}
            >
              <Trash2 size={11} />
              <span>Clear Ink</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          className="px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 flex-wrap"
          style={{
            backgroundColor: 'var(--surface-tonal)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-mono mr-0.5" style={{ color: 'var(--text-muted)' }}>
              TEXT:
            </span>
            {HIGHLIGHT_SWATCHES.map((sw) => (
              <button
                key={sw.label}
                type="button"
                title={`Highlight ${sw.label}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => applyTextFormat('hiliteColor', sw.color)}
                className="w-5 h-5 rounded-md cursor-pointer flex items-center justify-center"
                style={{
                  backgroundColor: sw.color,
                  border: `1px solid ${sw.dot}`,
                }}
              >
                <span className="text-[10px] font-bold text-black/80">H</span>
              </button>
            ))}
            <button
              type="button"
              title="Remove highlight"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyTextFormat('removeHighlight')}
              className="px-1.5 py-0.5 rounded-md text-[10px] font-mono cursor-pointer liquid-pill-inactive"
            >
              No H
            </button>

            <span className="mx-0.5 h-4 w-[1px]" style={{ backgroundColor: 'var(--border-subtle)' }} />

            <button
              type="button"
              title="Underline selected text"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyTextFormat('underline')}
              className="px-2 py-0.5 rounded-md text-[11px] font-bold underline cursor-pointer liquid-pill-inactive"
            >
              U
            </button>
            <button
              type="button"
              title="Strikethrough selected text"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyTextFormat('strikeThrough')}
              className="px-2 py-0.5 rounded-md text-[11px] font-bold line-through cursor-pointer liquid-pill-inactive"
            >
              S
            </button>
          </div>

          <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
            Select text to format
          </span>
        </div>
      )}

      {/* Inline Add Bookmark Spot Form */}
      {showSpotInput && (
        <div
          className="p-2 rounded-xl flex items-center gap-2 animate-fadeIn"
          style={{
            backgroundColor: 'var(--bg-input)',
            border: '1px solid var(--accent-border)',
          }}
        >
          <Bookmark size={13} style={{ color: 'var(--accent-primary)' }} />
          <input
            type="text"
            value={spotLabelDraft}
            onChange={(e) => setSpotLabelDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddBookmarkSpot();
            }}
            placeholder="Bookmark label (e.g. Calculus Proof, Key Diagram)..."
            className="flex-1 bg-transparent text-xs focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
            autoFocus
          />
          <button
            type="button"
            onClick={handleAddBookmarkSpot}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--text-on-accent)',
            }}
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setShowSpotInput(false)}
            className="p-1 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-muted)' }}
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Bookmarks Strip */}
      {bookmarkedItems.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <span
            className="text-[10px] font-mono font-bold shrink-0 inline-flex items-center gap-1"
            style={{ color: 'var(--text-muted)' }}
          >
            <Bookmark size={10} />
            BOOKMARKS:
          </span>
          {bookmarkedItems.map((bm) => (
            <div
              key={bm.id}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold shrink-0 liquid-pill-inactive"
            >
              <button
                type="button"
                onClick={() => handleJumpToBookmark(bm.id, bm.yPx)}
                className="inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: bm.color }} />
                <span>{bm.label}</span>
              </button>
              {bm.kind === 'spot' && (
                <button
                  type="button"
                  aria-label={`Remove bookmark ${bm.label}`}
                  onClick={() => persistSpots(spots.filter((sp) => sp.id !== bm.id))}
                  className="ml-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X size={10} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Main Dot-Grid ZeroBoard Canvas */}
      <div
        ref={boardRef}
        onClick={handleBoardClickForBookmark}
        className={`relative w-full overflow-hidden select-none ${
          isBrutalist ? 'rounded-[14px]' : 'rounded-2xl'
        } ${placeBookmarkMode ? 'cursor-crosshair ring-2 ring-[var(--accent-primary)]' : ''}`}
        style={{
          minHeight: `${boardHeight}px`,
          height: `${boardHeight}px`,
          backgroundColor: 'var(--bg-input)',
          border: '1px solid var(--border-subtle)',
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {/* Ultra-subtle Fluent Glass edge-only rim glow */}
        {showBoardRimGlow && (
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[inherit] p-[1px] pointer-events-none overflow-hidden z-20"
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
                minWidth: `${Math.ceil(boardHeight * 2.4)}px`,
                background:
                  'conic-gradient(from 0deg at 50% 50%, rgba(139, 92, 246, 0.28) 0deg, rgba(255, 255, 255, 0.12) 24deg, transparent 72deg, transparent 170deg, rgba(139, 92, 246, 0.24) 195deg, rgba(255, 255, 255, 0.10) 216deg, transparent 260deg, transparent 345deg, rgba(139, 92, 246, 0.28) 360deg)',
                opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 0.42)',
              }}
            />
          </div>
        )}

        {/* Main Scratchpad Card (Rich Text + Lecture Pins) */}
        <div className="relative z-10 p-3 sm:p-4">
          <div
            ref={scratchRef}
            contentEditable={!isDrawMode}
            suppressContentEditableWarning
            onInput={handleScratchInput}
            data-placeholder="Type formulas, notes, or [12:34] lecture timestamps here..."
            className="zeroboard-editable w-full min-h-[150px] p-3 rounded-xl text-xs font-mono leading-relaxed focus:outline-none select-text"
            style={{
              backgroundColor: 'var(--surface-tonal)',
              border: isBrutalist ? '1.5px dashed var(--nb-border-color)' : '1px dashed var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* Spot Bookmark Flags */}
        {spots.map((sp) => (
          <div
            key={sp.id}
            style={{
              left: sp.xPct !== undefined ? `${sp.xPct}%` : '8px',
              top: `${sp.yPx}px`,
              borderColor: sp.color,
              boxShadow: pulsingId === sp.id ? `0 0 0 3px ${sp.color}` : undefined,
            }}
            className="absolute z-15 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-r-full text-[10px] font-mono font-bold backdrop-blur-md bg-black/60 text-white border-l-4 transition-shadow"
          >
            <Bookmark size={10} style={{ color: sp.color }} />
            <span>{sp.label}</span>
          </div>
        ))}

        {/* Draggable Sticky Notes */}
        {stickies.map((sticky) => {
          const theme = STICKY_COLOR_THEMES[sticky.color];
          const isPulsing = pulsingId === sticky.id;
          return (
            <div
              key={sticky.id}
              style={{
                left: `${sticky.xPct}%`,
                top: `${sticky.yPx}px`,
                width: `${sticky.widthPx ?? 220}px`,
                maxWidth: '92%',
                height: !sticky.minimized && sticky.heightPx ? `${sticky.heightPx}px` : undefined,
                backgroundColor: theme.bg,
                border: isPulsing ? '2px solid var(--accent-primary)' : `1.5px solid ${theme.border}`,
                color: theme.text,
                boxShadow: isPulsing
                  ? '0 0 0 4px var(--accent-soft), 0 12px 24px -6px rgba(0,0,0,0.45)'
                  : '0 10px 22px -6px rgba(0,0,0,0.38)',
              }}
              className={`absolute z-20 rounded-xl overflow-hidden flex flex-col transition-shadow ${
                isDrawMode ? 'opacity-95' : ''
              }`}
            >
              {/* Sticky Header / Drag Handle */}
              <div
                onPointerDown={(e) => handleStickyDragStart(e, sticky)}
                onPointerMove={handleStickyDragMove}
                onPointerUp={handleStickyDragEnd}
                onPointerCancel={handleStickyDragEnd}
                className="px-2.5 py-1.5 flex items-center justify-between gap-1 cursor-grab active:cursor-grabbing touch-none"
                style={{ backgroundColor: 'rgba(0,0,0,0.06)' }}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <button
                    type="button"
                    title="Cycle sticky color"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => handleCycleStickyColor(sticky.id)}
                    className="w-3.5 h-3.5 shrink-0 rounded-full cursor-pointer border border-black/20"
                    style={{ backgroundColor: theme.dot }}
                  />
                  {sticky.minimized && (
                    <span
                      className="text-[11px] font-semibold truncate opacity-85 select-none"
                      style={{ color: theme.text }}
                    >
                      {stripHtmlToText(sticky.html).split('\n')[0]?.trim() || 'Sticky Note'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
                  {sticky.sourceDocId && sticky.sourcePage && onOpenDocPage && (
                    <button
                      type="button"
                      title={`Jump to ${sticky.sourceDocName || 'PDF'} page ${sticky.sourcePage}`}
                      onClick={() => {
                        haptics.tick(500);
                        onOpenDocPage(sticky.sourceDocId!, sticky.sourcePage!);
                      }}
                      className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold hover:bg-black/15 cursor-pointer"
                      style={{ backgroundColor: 'rgba(0,0,0,0.08)', color: theme.text }}
                    >
                      p.{sticky.sourcePage}
                    </button>
                  )}
                  <button
                    type="button"
                    title={sticky.bookmarked ? 'Remove bookmark' : 'Bookmark sticky'}
                    onClick={() => handleToggleStickyBookmark(sticky.id)}
                    className="p-1 rounded hover:bg-black/10 cursor-pointer"
                  >
                    <Bookmark
                      size={12}
                      fill={sticky.bookmarked ? theme.dot : 'none'}
                      color={sticky.bookmarked ? theme.dot : theme.text}
                    />
                  </button>
                  <button
                    type="button"
                    title={sticky.minimized ? 'Expand sticky' : 'Minimize sticky'}
                    onClick={() => handleToggleStickyMinimize(sticky.id)}
                    className="p-1 rounded hover:bg-black/10 cursor-pointer opacity-75 hover:opacity-100"
                  >
                    {sticky.minimized ? (
                      <Maximize2 size={12} color={theme.text} />
                    ) : (
                      <Minimize2 size={12} color={theme.text} />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Delete sticky"
                    onClick={() => handleDeleteSticky(sticky.id)}
                    className="p-1 rounded hover:bg-black/10 cursor-pointer opacity-70 hover:opacity-100"
                  >
                    <X size={12} color={theme.text} />
                  </button>
                </div>
              </div>

              {/* Editable Sticky Body + Per-Sticky Ink Layer */}
              {!sticky.minimized && (
                <div className="relative flex-1 min-h-[82px] flex flex-col overflow-hidden">
                <div
                  ref={(el) => {
                    stickyRefs.current[sticky.id] = el;
                    if (el && el.innerHTML !== sticky.html && document.activeElement !== el) {
                      el.innerHTML = sticky.html;
                    }
                  }}
                  contentEditable={!isDrawMode}
                  suppressContentEditableWarning
                  onInput={(e) => {
                    const sanitized = sanitizeZeroBoardHtml(e.currentTarget.innerHTML);
                    persistStickies(
                      stickies.map((s) =>
                        s.id === sticky.id ? { ...s, html: sanitized, updatedAt: Date.now() } : s
                      )
                    );
                  }}
                  data-placeholder="Sticky note..."
                  className="zeroboard-editable flex-1 min-h-[82px] overflow-y-auto px-2.5 py-2 text-xs leading-snug focus:outline-none select-text"
                />

                {(() => {
                  const svgW = sticky.widthPx ?? 220;
                  const svgH = Math.max(82, (sticky.heightPx ?? 132) - 28);
                  const stickyStrokes = sticky.strokes ?? [];
                  const currentActive =
                    activeStickyStroke?.stickyId === sticky.id ? activeStickyStroke.stroke : null;
                  return (
                    <svg
                      viewBox={`0 0 ${svgW} ${svgH}`}
                      preserveAspectRatio="none"
                      onPointerDown={(e) => handleStickyInkPointerDown(e, sticky.id)}
                      onPointerMove={(e) => handleStickyInkPointerMove(e, sticky.id)}
                      onPointerUp={handleStickyInkPointerUp}
                      onPointerCancel={handleStickyInkPointerUp}
                      className={`absolute inset-0 w-full h-full ${
                        isDrawMode
                          ? 'z-30 pointer-events-auto touch-none cursor-crosshair'
                          : 'z-10 pointer-events-none'
                      }`}
                    >
                      {stickyStrokes
                        .filter((st) => st.tool === 'highlighter')
                        .map((st) => (
                          <path
                            key={st.id}
                            d={buildSmoothSvgPath(st.points, svgW, svgH)}
                            fill="none"
                            stroke={st.color}
                            strokeWidth={st.size}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={0.36}
                          />
                        ))}
                      {currentActive && currentActive.tool === 'highlighter' && (
                        <path
                          d={buildSmoothSvgPath(currentActive.points, svgW, svgH)}
                          fill="none"
                          stroke={currentActive.color}
                          strokeWidth={currentActive.size}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={0.36}
                        />
                      )}
                      {stickyStrokes
                        .filter((st) => st.tool === 'pen')
                        .map((st) => (
                          <path
                            key={st.id}
                            d={buildSmoothSvgPath(st.points, svgW, svgH)}
                            fill="none"
                            stroke={st.color}
                            strokeWidth={st.size}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={0.96}
                          />
                        ))}
                      {currentActive && currentActive.tool === 'pen' && (
                        <path
                          d={buildSmoothSvgPath(currentActive.points, svgW, svgH)}
                          fill="none"
                          stroke={currentActive.color}
                          strokeWidth={currentActive.size}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity={0.96}
                        />
                      )}
                    </svg>
                  );
                })()}
                </div>
              )}

              {/* Resize Handles (Right, Bottom, Corner) */}
              {!isDrawMode && !sticky.minimized && (
                <>
                  <div
                    onPointerDown={(e) => handleStickyResizeStart(e, sticky, 'x')}
                    onPointerMove={handleStickyResizeMove}
                    onPointerUp={handleStickyResizeEnd}
                    onPointerCancel={handleStickyResizeEnd}
                    title="Drag to resize width"
                    className="absolute top-7 right-0 bottom-3 w-2 cursor-ew-resize touch-none"
                  />
                  <div
                    onPointerDown={(e) => handleStickyResizeStart(e, sticky, 'y')}
                    onPointerMove={handleStickyResizeMove}
                    onPointerUp={handleStickyResizeEnd}
                    onPointerCancel={handleStickyResizeEnd}
                    title="Drag to resize height"
                    className="absolute left-2 right-3 bottom-0 h-2 cursor-ns-resize touch-none"
                  />
                  <div
                    onPointerDown={(e) => handleStickyResizeStart(e, sticky, 'xy')}
                    onPointerMove={handleStickyResizeMove}
                    onPointerUp={handleStickyResizeEnd}
                    onPointerCancel={handleStickyResizeEnd}
                    title="Drag to resize sticky note"
                    className="absolute right-0 bottom-0 w-3.5 h-3.5 cursor-nwse-resize touch-none flex items-end justify-end p-0.5 opacity-60 hover:opacity-100"
                  >
                    <span className="w-1.5 h-1.5 border-r-2 border-b-2 border-current rounded-[1px]" />
                  </div>
                </>
              )}
            </div>
          );
        })}

        {/* Freehand Pen & Highlighter SVG Ink Layer */}
        <svg
          viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
          preserveAspectRatio="none"
          onPointerDown={handleInkPointerDown}
          onPointerMove={handleInkPointerMove}
          onPointerUp={handleInkPointerUp}
          onPointerCancel={handleInkPointerUp}
          className={`absolute inset-0 w-full h-full ${
            isDrawMode ? 'z-30 pointer-events-auto touch-none cursor-crosshair' : 'z-25 pointer-events-none'
          }`}
        >
          {/* Render highlighter strokes underneath pen strokes so pen ink stays crisp */}
          {strokes
            .filter((st) => st.tool === 'highlighter')
            .map((st) => (
              <path
                key={st.id}
                d={buildSmoothSvgPath(st.points, canvasSize.width, canvasSize.height)}
                fill="none"
                stroke={st.color}
                strokeWidth={st.size}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.36}
              />
            ))}
          {activeStroke && activeStroke.tool === 'highlighter' && (
            <path
              d={buildSmoothSvgPath(activeStroke.points, canvasSize.width, canvasSize.height)}
              fill="none"
              stroke={activeStroke.color}
              strokeWidth={activeStroke.size}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.36}
            />
          )}
          {strokes
            .filter((st) => st.tool === 'pen')
            .map((st) => (
              <path
                key={st.id}
                d={buildSmoothSvgPath(st.points, canvasSize.width, canvasSize.height)}
                fill="none"
                stroke={st.color}
                strokeWidth={st.size}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.96}
              />
            ))}
          {activeStroke && activeStroke.tool === 'pen' && (
            <path
              d={buildSmoothSvgPath(activeStroke.points, canvasSize.width, canvasSize.height)}
              fill="none"
              stroke={activeStroke.color}
              strokeWidth={activeStroke.size}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.96}
            />
          )}
        </svg>
      </div>

      {/* Bottom Bookmarks Strip (under horizontal border) */}
      <div
        className="pt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        <span
          className="text-[10px] font-mono font-bold shrink-0 inline-flex items-center gap-1"
          style={{ color: 'var(--text-muted)' }}
        >
          <Bookmark size={10} />
          BOOKMARKS:
        </span>
        {bookmarkedItems.length === 0 ? (
          <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
            Tap + Bookmark then click anywhere on the board
          </span>
        ) : (
          bookmarkedItems.map((bm) => (
            <div
              key={`bottom-${bm.id}`}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold shrink-0 liquid-pill-inactive"
            >
              <button
                type="button"
                onClick={() => handleJumpToBookmark(bm.id, bm.yPx)}
                className="inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: bm.color }} />
                <span>{bm.label}</span>
              </button>
              {bm.kind === 'spot' && (
                <button
                  type="button"
                  aria-label={`Remove bookmark ${bm.label}`}
                  onClick={() => persistSpots(spots.filter((sp) => sp.id !== bm.id))}
                  className="ml-0.5 opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X size={10} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Expand Board Height Footer */}
      <div className="flex items-center justify-between text-[10px] font-mono px-0.5">
        <span style={{ color: 'var(--text-muted)' }}>
          {stickies.length} {stickies.length === 1 ? 'sticky' : 'stickies'} • {strokes.length}{' '}
          {strokes.length === 1 ? 'stroke' : 'strokes'}
        </span>
        <button
          type="button"
          onClick={() => {
            haptics.tick(450);
            const oldHeight = boardHeight;
            const newHeight = oldHeight + 240;
            if (strokes.length > 0 && oldHeight > 0) {
              const scaleY = oldHeight / newHeight;
              persistStrokes(
                strokes.map((st) => ({
                  ...st,
                  points: st.points.map((p) => ({ x: p.x, y: p.y * scaleY })),
                }))
              );
            }
            setBoardHeight(newHeight);
          }}
          className="px-2 py-0.5 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive"
        >
          <Plus size={10} />
          <span>Expand Board</span>
        </button>
      </div>

      <style>{`
        .zeroboard-editable:empty:before {
          content: attr(data-placeholder);
          opacity: 0.45;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};
