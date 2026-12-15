import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TextLayer, type PDFDocumentProxy, type PDFPageProxy, type RenderTask } from 'pdfjs-dist';
import {
  AlignVerticalJustifyCenter,
  Bookmark,
  ChevronLeft,
  Copy,
  Highlighter,
  List,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  ScanSearch,
  Search,
  StickyNote,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from '../../icons';
import { haptics } from '../../utils/haptics';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';
import {
  addStickyFromZeroDocsHighlight,
  loadZeroBoardStickies,
  saveZeroBoardStickies,
  STICKY_COLOR_ORDER,
  STICKY_COLOR_THEMES,
  stripHtmlToText,
  ZEROBOARD_SYNC_EVENT,
  type StickyColor,
  type ZeroBoardSticky,
} from '../../utils/zeroBoardStorage';
import {
  addZeroDocsHighlight,
  getZeroDocsHighlights,
  type ZeroDocsHighlight,
  type ZeroDocsHighlightRect,
} from '../../utils/zeroDocsStorage';
import {
  clampZeroDocsPage,
  clampZeroDocsReaderZoom,
  computeVirtualPageWindow,
  ZERODOCS_VIRTUAL_BUFFER_PAGES,
} from '../../utils/zeroDocsPolicy';

export interface PdfOutlineEntry {
  title: string;
  pageNumber: number | null;
}

interface PdfSearchHit {
  page: number;
  snippet: string;
}

interface OcrWordBox {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface VirtualizedPageSlotProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  baseWidth: number;
  zoom: number;
  aspectRatio: number;
  shouldRender: boolean;
  nightInvert: boolean;
  highlightMode: boolean;
  pageHighlights: ZeroDocsHighlight[];
  ocrWords: OcrWordBox[];
  onAspectRatioResolved: (pageNumber: number, ratio: number) => void;
  registerElement: (pageNumber: number, el: HTMLDivElement | null) => void;
}

const VirtualizedPageSlot: React.FC<VirtualizedPageSlotProps> = React.memo(
  ({
    pdfDoc,
    pageNumber,
    baseWidth,
    zoom,
    aspectRatio,
    shouldRender,
    nightInvert,
    highlightMode,
    pageHighlights,
    ocrWords,
    onAspectRatioResolved,
    registerElement,
  }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const textLayerRef = useRef<HTMLDivElement | null>(null);
    const renderTaskRef = useRef<RenderTask | null>(null);
    const textLayerTaskRef = useRef<TextLayer | null>(null);
    const pageProxyRef = useRef<PDFPageProxy | null>(null);
    const [isRendered, setIsRendered] = useState(false);

    const cssWidth = Math.max(200, Math.floor(baseWidth * zoom));
    const cssHeight = Math.max(120, Math.floor(cssWidth * aspectRatio));

    useEffect(() => {
      let cancelled = false;

      const releaseCanvasMemory = () => {
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {
            // Ignore cancel error
          }
          renderTaskRef.current = null;
        }
        if (textLayerTaskRef.current) {
          try {
            textLayerTaskRef.current.cancel();
          } catch {
            // Ignore cancel error
          }
          textLayerTaskRef.current = null;
        }
        if (textLayerRef.current) {
          textLayerRef.current.innerHTML = '';
        }
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }
        if (pageProxyRef.current) {
          try {
            pageProxyRef.current.cleanup();
          } catch {
            // Ignore cleanup error
          }
          pageProxyRef.current = null;
        }
        setIsRendered(false);
      };

      if (!shouldRender) {
        releaseCanvasMemory();
        return;
      }

      const renderPage = async () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        try {
          const page = await pdfDoc.getPage(pageNumber);
          if (cancelled) {
            try {
              page.cleanup();
            } catch {
              // Ignore
            }
            return;
          }
          pageProxyRef.current = page;

          const baseViewport = page.getViewport({ scale: 1 });
          if (baseViewport.width > 0 && baseViewport.height > 0) {
            onAspectRatioResolved(pageNumber, baseViewport.height / baseViewport.width);
          }

          const targetScale = Math.max(0.2, cssWidth / Math.max(1, baseViewport.width));
          const viewport = page.getViewport({ scale: targetScale });
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          const activeCanvas = canvasRef.current;
          if (!activeCanvas || cancelled) return;

          activeCanvas.width = Math.max(1, Math.floor(viewport.width * dpr));
          activeCanvas.height = Math.max(1, Math.floor(viewport.height * dpr));
          activeCanvas.style.width = `${Math.floor(viewport.width)}px`;
          activeCanvas.style.height = `${Math.floor(viewport.height)}px`;

          const ctx = activeCanvas.getContext('2d', { alpha: false });
          if (!ctx) return;

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, viewport.width, viewport.height);

          const task = page.render({
            canvas: activeCanvas,
            canvasContext: ctx,
            viewport,
          });
          renderTaskRef.current = task;
          await task.promise;
          if (!cancelled) {
            renderTaskRef.current = null;
            setIsRendered(true);
          }

          if (highlightMode && textLayerRef.current && !cancelled) {
            const tlContainer = textLayerRef.current;
            tlContainer.innerHTML = '';
            tlContainer.style.setProperty('--total-scale-factor', String(targetScale));
            tlContainer.style.setProperty('--scale-factor', String(targetScale));
            const textContent = await page.getTextContent();
            if (!cancelled && textLayerRef.current === tlContainer) {
              const tl = new TextLayer({
                textContentSource: textContent,
                container: tlContainer,
                viewport,
              });
              textLayerTaskRef.current = tl;
              await tl.render();
            }
          }
        } catch (err) {
          const name = err instanceof Error ? err.name : '';
          if (name !== 'RenderingCancelledException' && name !== 'AbortException' && !cancelled) {
            setIsRendered(false);
          }
        }
      };

      void renderPage();

      return () => {
        cancelled = true;
        releaseCanvasMemory();
      };
    }, [pdfDoc, pageNumber, cssWidth, shouldRender, highlightMode, onAspectRatioResolved]);

    return (
      <div
        ref={(el) => registerElement(pageNumber, el)}
        data-page-number={pageNumber}
        className={`relative mx-auto shrink-0 flex items-center justify-center overflow-hidden ${
          highlightMode ? 'select-text' : 'select-none'
        }`}
        style={{
          width: `${cssWidth}px`,
          height: `${cssHeight}px`,
          backgroundColor: nightInvert ? '#09090b' : '#101014',
          contain: 'layout style paint',
        }}
      >
        {shouldRender ? (
          <>
            <canvas
              ref={canvasRef}
              className="block max-w-none"
              style={{
                filter: nightInvert ? 'invert(0.92) hue-rotate(180deg) contrast(0.95)' : 'none',
                transition: 'filter 180ms ease',
              }}
            />
            {pageHighlights.length > 0 && (
              <div className="absolute inset-0 pointer-events-none z-[1]">
                {pageHighlights.map((hl) => {
                  const theme = STICKY_COLOR_THEMES[hl.color];
                  return hl.rects.map((r, idx) => (
                    <div
                      key={`${hl.id}-${idx}`}
                      style={{
                        left: `${r.x * 100}%`,
                        top: `${r.y * 100}%`,
                        width: `${r.w * 100}%`,
                        height: `${r.h * 100}%`,
                        backgroundColor: theme.dot,
                        opacity: nightInvert ? 0.28 : 0.32,
                      }}
                      className="absolute rounded-[2px] mix-blend-multiply"
                    />
                  ));
                })}
              </div>
            )}
            {highlightMode && (
              <div
                ref={textLayerRef}
                className="zero-pdf-text-layer absolute inset-0 z-[2] select-text cursor-text"
              />
            )}
            {highlightMode && ocrWords.length > 0 && (
              <div className="absolute inset-0 z-[3] select-text cursor-text overflow-hidden">
                {ocrWords.map((w, idx) => (
                  <span
                    key={`${pageNumber}-ocr-${idx}`}
                    style={{
                      left: `${w.x * 100}%`,
                      top: `${w.y * 100}%`,
                      width: `${w.w * 100}%`,
                      height: `${w.h * 100}%`,
                      fontSize: `${Math.max(8, Math.round(w.h * cssHeight * 0.85))}px`,
                    }}
                    className="absolute text-transparent select-text whitespace-nowrap leading-none"
                  >
                    {w.text}{' '}
                  </span>
                ))}
              </div>
            )}
            {!isRendered && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="px-3 py-1.5 rounded-full bg-black/75 border border-white/10 text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
                  <Loader2 size={12} className="animate-spin" />
                  <span>p.{pageNumber}</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-[11px] font-mono text-zinc-700 select-none">Page {pageNumber}</div>
        )}
      </div>
    );
  }
);

VirtualizedPageSlot.displayName = 'VirtualizedPageSlot';

export interface ZeroDocsReaderProps {
  pdfDoc: PDFDocumentProxy;
  docId: string;
  docName: string;
  numPages: number;
  initialPage: number;
  initialZoom?: number;
  gapless: boolean;
  nightInvert: boolean;
  bookmarks: number[];
  outlineItems: PdfOutlineEntry[];
  docNotes: string;
  onToggleGapless: () => void;
  onToggleNightInvert: () => void;
  onToggleBookmark: (page: number) => void;
  onNotesChange: (text: string) => void;
  onProgressChange: (page: number, zoom: number) => void;
  onClose: () => void;
}

export const ZeroDocsReader: React.FC<ZeroDocsReaderProps> = ({
  pdfDoc,
  docId,
  docName,
  numPages,
  initialPage,
  initialZoom = 1,
  gapless,
  nightInvert,
  bookmarks,
  outlineItems,
  docNotes,
  onToggleGapless,
  onToggleNightInvert,
  onToggleBookmark,
  onNotesChange,
  onProgressChange,
  onClose,
}) => {
  const { isBrutalist, isMaterial } = useInterfaceStyle();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pageElementsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const visibleSetRef = useRef<Set<number>>(new Set([clampZeroDocsPage(initialPage, numPages)]));
  const observerRef = useRef<IntersectionObserver | null>(null);
  const searchAbortRef = useRef<boolean>(false);
  const hasRestoredScrollRef = useRef<boolean>(false);

  // Gesture state refs
  const pinchStateRef = useRef<{
    active: boolean;
    startDist: number;
    startZoom: number;
    liveScale: number;
  }>({ active: false, startDist: 0, startZoom: 1, liveScale: 1 });
  const pointerDownRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const lastTapRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const singleTapTimerRef = useRef<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(true);
  const [hudVisible, setHudVisible] = useState(true);
  const [currentPage, setCurrentPage] = useState(() => clampZeroDocsPage(initialPage, numPages));
  const currentPageRef = useRef(currentPage);
  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);
  const [scrubberPage, setScrubberPage] = useState<number | null>(null);
  const [zoom, setZoom] = useState(() => clampZeroDocsReaderZoom(initialZoom));
  const [pinchPreviewRatio, setPinchPreviewRatio] = useState(1);
  const [containerWidth, setContainerWidth] = useState(380);
  const [defaultAspectRatio, setDefaultAspectRatio] = useState(1.414);
  const [aspectRatios, setAspectRatios] = useState<Record<number, number>>({});
  const [visiblePages, setVisiblePages] = useState<number[]>([clampZeroDocsPage(initialPage, numPages)]);

  const [activeDrawer, setActiveDrawer] = useState<'none' | 'outline' | 'search' | 'bookmarks' | 'notes' | 'ocr'>('none');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingPdf, setIsSearchingPdf] = useState(false);
  const [searchHits, setSearchHits] = useState<PdfSearchHit[]>([]);

  const [ocrWordsByPage, setOcrWordsByPage] = useState<Record<number, OcrWordBox[]>>({});
  const [ocrState, setOcrState] = useState<{
    running: boolean;
    progress: number;
    page: number | null;
    text: string;
    error: string;
  }>({ running: false, progress: 0, page: null, text: '', error: '' });

  const runOcrOnPage = useCallback(
    async (targetPage: number) => {
      haptics.tick(520);
      setActiveDrawer('ocr');
      setOcrState({ running: true, progress: 5, page: targetPage, text: '', error: '' });
      try {
        const page = await pdfDoc.getPage(targetPage);
        const vp = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
          throw new Error('Canvas unavailable for OCR.');
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
        try {
          page.cleanup();
        } catch {
          // Ignore
        }

        const { recognize } = await import('tesseract.js');
        const result = await recognize(canvas, 'eng', {
          logger: (m) => {
            if (typeof m.progress === 'number') {
              setOcrState((prev) => ({
                ...prev,
                progress: Math.max(10, Math.min(99, Math.round(m.progress * 100))),
              }));
            }
          },
        });

        const words: OcrWordBox[] = [];
        const blocks = result.data?.blocks ?? [];
        for (const block of blocks) {
          for (const para of block.paragraphs ?? []) {
            for (const line of para.lines ?? []) {
              for (const w of line.words ?? []) {
                const b = w.bbox;
                if (!b || !w.text) continue;
                words.push({
                  text: w.text,
                  x: Math.max(0, Math.min(1, b.x0 / canvas.width)),
                  y: Math.max(0, Math.min(1, b.y0 / canvas.height)),
                  w: Math.max(0.01, Math.min(1, (b.x1 - b.x0) / canvas.width)),
                  h: Math.max(0.01, Math.min(1, (b.y1 - b.y0) / canvas.height)),
                });
              }
            }
          }
        }
        if (words.length > 0) {
          setOcrWordsByPage((prev) => ({ ...prev, [targetPage]: words }));
        }

        const extracted = (result.data?.text || '').trim();
        setOcrState({
          running: false,
          progress: 100,
          page: targetPage,
          text: extracted || 'No readable text found on this page.',
          error: '',
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'OCR failed on this page.';
        setOcrState({ running: false, progress: 0, page: targetPage, text: '', error: msg });
      }
    },
    [pdfDoc]
  );

  const [highlightMode, setHighlightMode] = useState(false);
  const [highlights, setHighlights] = useState<ZeroDocsHighlight[]>(() => getZeroDocsHighlights(docId));
  const [pendingSelection, setPendingSelection] = useState<{
    text: string;
    page: number;
    rects: ZeroDocsHighlightRect[];
  } | null>(null);
  const [pinnedToast, setPinnedToast] = useState<string | null>(null);
  const [notesTab, setNotesTab] = useState<'stickies' | 'notes'>('stickies');
  const [boardStickies, setBoardStickies] = useState<ZeroBoardSticky[]>(() => loadZeroBoardStickies());
  const [stickyDraft, setStickyDraft] = useState('');
  const [stickyColor, setStickyColor] = useState<StickyColor>('amber');

  useEffect(() => {
    const syncStickies = () => {
      setBoardStickies(loadZeroBoardStickies());
    };
    window.addEventListener(ZEROBOARD_SYNC_EVENT, syncStickies);
    window.addEventListener('storage', syncStickies);
    return () => {
      window.removeEventListener(ZEROBOARD_SYNC_EVENT, syncStickies);
      window.removeEventListener('storage', syncStickies);
    };
  }, []);

  useEffect(() => {
    setHighlights(getZeroDocsHighlights(docId));
    setPendingSelection(null);
  }, [docId]);

  const highlightsByPage = useMemo(() => {
    const map = new Map<number, ZeroDocsHighlight[]>();
    for (const h of highlights) {
      const list = map.get(h.page);
      if (list) list.push(h);
      else map.set(h.page, [h]);
    }
    return map;
  }, [highlights]);

  const captureActiveSelection = useCallback(() => {
    if (!highlightMode || typeof window === 'undefined') {
      setPendingSelection(null);
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setPendingSelection(null);
      return;
    }
    const text = sel.toString().trim();
    if (!text) {
      setPendingSelection(null);
      return;
    }
    const range = sel.getRangeAt(0);
    const anchorEl =
      range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? (range.commonAncestorContainer as HTMLElement)
        : range.commonAncestorContainer.parentElement;
    const pageSlot = anchorEl?.closest('[data-page-number]') as HTMLElement | null;
    const pageNum = pageSlot ? Number(pageSlot.getAttribute('data-page-number')) : currentPageRef.current;
    if (!pageSlot || !Number.isFinite(pageNum)) {
      setPendingSelection(null);
      return;
    }

    const slotRect = pageSlot.getBoundingClientRect();
    if (slotRect.width <= 0 || slotRect.height <= 0) return;

    const rawRects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
    const rects: ZeroDocsHighlightRect[] = rawRects.map((r) => ({
      x: Math.max(0, Math.min(1, (r.left - slotRect.left) / slotRect.width)),
      y: Math.max(0, Math.min(1, (r.top - slotRect.top) / slotRect.height)),
      w: Math.max(0.01, Math.min(1, r.width / slotRect.width)),
      h: Math.max(0.01, Math.min(1, r.height / slotRect.height)),
    }));

    setPendingSelection({ text, page: pageNum, rects });
  }, [highlightMode]);

  useEffect(() => {
    if (!highlightMode) {
      setPendingSelection(null);
      return;
    }
    let timer: number | null = null;
    const onSelChange = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(captureActiveSelection, 120);
    };
    document.addEventListener('selectionchange', onSelChange);
    document.addEventListener('pointerup', onSelChange);
    document.addEventListener('touchend', onSelChange);
    return () => {
      document.removeEventListener('selectionchange', onSelChange);
      document.removeEventListener('pointerup', onSelChange);
      document.removeEventListener('touchend', onSelChange);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [highlightMode, captureActiveSelection]);

  const handleSaveHighlightAsSticky = useCallback(
    (color: StickyColor) => {
      if (!pendingSelection) return;
      haptics.tick(620);
      const sticky = addStickyFromZeroDocsHighlight({
        text: pendingSelection.text,
        color,
        docId,
        docName,
        page: pendingSelection.page,
      });
      const next = addZeroDocsHighlight(docId, {
        id: `hl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        page: pendingSelection.page,
        text: pendingSelection.text,
        color,
        rects: pendingSelection.rects,
        stickyId: sticky.id,
        createdAt: Date.now(),
      });
      setHighlights(next);
      setPendingSelection(null);
      window.getSelection()?.removeAllRanges();
      setPinnedToast(`Saved to ZeroBoard (p.${pendingSelection.page})`);
      window.setTimeout(() => {
        setPinnedToast((prev) => (prev?.includes(`p.${pendingSelection.page}`) ? null : prev));
      }, 2200);
    },
    [pendingSelection, docId, docName]
  );

  // Measure page 1 aspect ratio immediately so initial scroll virtualization has crisp heights
  useEffect(() => {
    let cancelled = false;
    void pdfDoc
      .getPage(1)
      .then((p1) => {
        if (cancelled) return;
        const vp = p1.getViewport({ scale: 1 });
        if (vp.width > 0 && vp.height > 0) {
          const r = vp.height / vp.width;
          setDefaultAspectRatio(r);
          setAspectRatios((prev) => ({ ...prev, 1: r }));
        }
        try {
          p1.cleanup();
        } catch {
          // Ignore
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pdfDoc]);

  // Measure scroll viewport width for fit-to-width default
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const w = Math.floor(el.clientWidth);
      if (w > 120) setContainerWidth(w);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen]);

  const baseFitWidth = useMemo(() => {
    return Math.max(240, containerWidth - (gapless ? 0 : 12));
  }, [containerWidth, gapless]);

  const activeWindow = useMemo(
    () => computeVirtualPageWindow(visiblePages, numPages, ZERODOCS_VIRTUAL_BUFFER_PAGES),
    [visiblePages, numPages]
  );

  // Determine the centered page inside the scroll container
  const recomputeCurrentPageFromScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const viewportMid = container.scrollTop + container.clientHeight / 2;
    let bestPage = currentPageRef.current;
    let bestDist = Number.POSITIVE_INFINITY;

    for (const p of visibleSetRef.current) {
      const el = pageElementsRef.current.get(p);
      if (!el) continue;
      const elMid = el.offsetTop + el.offsetHeight / 2;
      const dist = Math.abs(elMid - viewportMid);
      if (dist < bestDist) {
        bestDist = dist;
        bestPage = p;
      }
    }

    if (bestPage !== currentPageRef.current) {
      setCurrentPage(bestPage);
    }
  }, []);

  // IntersectionObserver for memory-safe canvas virtualization
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const entry of entries) {
          const attr = entry.target.getAttribute('data-page-number');
          const pNum = attr ? Number(attr) : NaN;
          if (!Number.isFinite(pNum)) continue;
          if (entry.isIntersecting) {
            if (!visibleSetRef.current.has(pNum)) {
              visibleSetRef.current.add(pNum);
              changed = true;
            }
          } else if (visibleSetRef.current.has(pNum)) {
            visibleSetRef.current.delete(pNum);
            changed = true;
          }
        }
        if (changed) {
          const sorted = Array.from(visibleSetRef.current).sort((a, b) => a - b);
          if (sorted.length > 0) {
            setVisiblePages(sorted);
          }
        }
        recomputeCurrentPageFromScroll();
      },
      {
        root: container,
        rootMargin: '220px 0px',
        threshold: [0, 0.15, 0.5],
      }
    );

    observerRef.current = io;
    for (const el of pageElementsRef.current.values()) {
      io.observe(el);
    }

    return () => {
      io.disconnect();
      observerRef.current = null;
    };
  }, [numPages, isFullscreen, recomputeCurrentPageFromScroll]);

  const registerPageElement = useCallback((pageNumber: number, el: HTMLDivElement | null) => {
    const prev = pageElementsRef.current.get(pageNumber);
    if (prev && observerRef.current) {
      observerRef.current.unobserve(prev);
    }
    if (el) {
      pageElementsRef.current.set(pageNumber, el);
      if (observerRef.current) {
        observerRef.current.observe(el);
      }
    } else {
      pageElementsRef.current.delete(pageNumber);
    }
  }, []);

  const handleAspectRatioResolved = useCallback((pageNumber: number, ratio: number) => {
    setAspectRatios((prev) => {
      const existing = prev[pageNumber];
      if (existing !== undefined && Math.abs(existing - ratio) < 0.01) return prev;
      return { ...prev, [pageNumber]: ratio };
    });
  }, []);

  const jumpToPage = useCallback(
    (targetPage: number, smooth = false) => {
      const clamped = clampZeroDocsPage(targetPage, numPages);
      visibleSetRef.current = new Set([clamped]);
      setVisiblePages([clamped]);
      setCurrentPage(clamped);

      requestAnimationFrame(() => {
        const el = pageElementsRef.current.get(clamped);
        const container = scrollContainerRef.current;
        if (el && container) {
          container.scrollTo({
            top: Math.max(0, el.offsetTop - (gapless ? 0 : 8)),
            behavior: smooth ? 'smooth' : 'auto',
          });
        }
      });
    },
    [numPages, gapless]
  );

  // Restore last-read page on initial mount (and jump if initialPage changes externally)
  const prevInitialPageRef = useRef<number>(initialPage);
  useEffect(() => {
    if (!hasRestoredScrollRef.current) {
      hasRestoredScrollRef.current = true;
      prevInitialPageRef.current = initialPage;
      const target = clampZeroDocsPage(initialPage, numPages);
      if (target > 1) {
        const timer = window.setTimeout(() => {
          jumpToPage(target, false);
        }, 60);
        return () => window.clearTimeout(timer);
      }
      return;
    }
    if (prevInitialPageRef.current !== initialPage) {
      prevInitialPageRef.current = initialPage;
      jumpToPage(clampZeroDocsPage(initialPage, numPages), false);
    }
  }, [initialPage, numPages, jumpToPage]);

  // Persist reading progress automatically
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onProgressChange(currentPage, zoom);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [currentPage, zoom, onProgressChange]);

  // Cleanup tap timer on unmount
  useEffect(() => {
    return () => {
      searchAbortRef.current = true;
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  // Pinch-to-zoom touch handlers (two-finger pinch only; 1-finger scroll stays native)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        pinchStateRef.current = {
          active: true,
          startDist: dist,
          startZoom: zoom,
          liveScale: 1,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const pinch = pinchStateRef.current;
    if (!pinch.active || e.touches.length !== 2) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0 || pinch.startDist <= 0) return;

    const targetZoom = clampZeroDocsReaderZoom(pinch.startZoom * (dist / pinch.startDist));
    const ratio = targetZoom / pinch.startZoom;
    pinch.liveScale = ratio;
    setPinchPreviewRatio(ratio);
  };

  const handleTouchEnd = () => {
    const pinch = pinchStateRef.current;
    if (!pinch.active) return;
    const committedZoom = clampZeroDocsReaderZoom(pinch.startZoom * pinch.liveScale);
    pinchStateRef.current.active = false;
    setPinchPreviewRatio(1);
    if (Math.abs(committedZoom - zoom) > 0.02) {
      setZoom(committedZoom);
    }
  };

  // Center tap HUD toggle + Double-tap zoom
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    pointerDownRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (highlightMode) return;
    if (pinchStateRef.current.active) return;
    const down = pointerDownRef.current;
    pointerDownRef.current = null;
    if (!down) return;

    const moveDist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const elapsed = Date.now() - down.time;
    if (moveDist > 12 || elapsed > 360) return;

    const now = Date.now();
    const prevTap = lastTapRef.current;
    if (
      prevTap &&
      now - prevTap.time < 280 &&
      Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) < 32
    ) {
      // Double-tap zoom toggle (1x <-> 2x)
      if (singleTapTimerRef.current !== null) {
        window.clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastTapRef.current = null;
      haptics.tick(500);
      setZoom((z) => (z > 1.25 ? 1 : 2));
      return;
    }

    lastTapRef.current = { x: e.clientX, y: e.clientY, time: now };

    const container = scrollContainerRef.current;
    const rect = container?.getBoundingClientRect();
    const isCenterTap = rect
      ? e.clientX >= rect.left + rect.width * 0.15 &&
        e.clientX <= rect.left + rect.width * 0.85 &&
        e.clientY >= rect.top + rect.height * 0.12 &&
        e.clientY <= rect.top + rect.height * 0.88
      : true;

    if (!isCenterTap && !hudVisible) return;

    singleTapTimerRef.current = window.setTimeout(() => {
      singleTapTimerRef.current = null;
      setHudVisible((v) => !v);
    }, 240);
  };

  const handleSearchPdf = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const needle = searchQuery.trim().toLowerCase();
      if (!needle) {
        setSearchHits([]);
        return;
      }

      haptics.tick(520);
      searchAbortRef.current = false;
      setIsSearchingPdf(true);
      const hits: PdfSearchHit[] = [];

      try {
        for (let p = 1; p <= numPages; p++) {
          if (searchAbortRef.current) break;
          const page = await pdfDoc.getPage(p);
          const content = await page.getTextContent();
          const fullText = content.items
            .map((it) => ('str' in it && typeof it.str === 'string' ? it.str : ''))
            .filter(Boolean)
            .join(' ');
          try {
            page.cleanup();
          } catch {
            // Ignore
          }
          const idx = fullText.toLowerCase().indexOf(needle);
          if (idx !== -1) {
            const start = Math.max(0, idx - 26);
            const end = Math.min(fullText.length, idx + needle.length + 48);
            hits.push({
              page: p,
              snippet: `${start > 0 ? '…' : ''}${fullText.slice(start, end).trim()}${end < fullText.length ? '…' : ''}`,
            });
            if (hits.length >= 40) break;
          }
        }
        if (!searchAbortRef.current) {
          setSearchHits(hits);
        }
      } catch {
        // Ignore scan errors
      } finally {
        setIsSearchingPdf(false);
      }
    },
    [pdfDoc, numPages, searchQuery]
  );

  const isCurrentBookmarked = bookmarks.includes(currentPage);
  const displayedPage = scrubberPage ?? currentPage;

  const pageNumbers = useMemo(
    () => Array.from({ length: numPages }, (_, i) => i + 1),
    [numPages]
  );

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[140] flex flex-col select-none overflow-hidden'
          : 'relative w-full h-[64vh] min-h-[380px] rounded-2xl flex flex-col select-none overflow-hidden border'
      }
      style={
        {
          backgroundColor: '#000000',
          borderColor: isFullscreen ? undefined : 'var(--border-strong)',
          paddingTop: isFullscreen ? 'var(--zero-safe-top, 0px)' : undefined,
          paddingBottom: isFullscreen ? 'var(--zero-safe-bottom, 0px)' : undefined,
          ...(!isBrutalist && !isMaterial
            ? {
                '--accent-primary': '#0EA5E9',
                '--accent-soft': 'rgba(14, 165, 233, 0.14)',
                '--accent-border': 'rgba(14, 165, 233, 0.42)',
                '--text-on-accent': '#FFFFFF',
                '--btn-rim-color': '#0EA5E9',
              }
            : {}),
        } as React.CSSProperties
      }
    >
      {/* AMOLED Pitch-Black Infinite Vertical Scroll Stage */}
      <div
        ref={scrollContainerRef}
        onScroll={recomputeCurrentPageFromScroll}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        className="flex-1 min-h-0 overflow-auto overscroll-contain relative"
        style={{
          backgroundColor: '#000000',
          touchAction: 'pan-x pan-y',
        }}
      >
        <div
          className="min-w-full flex flex-col items-center"
          style={{
            gap: gapless ? '0px' : '10px',
            paddingTop: gapless ? '0px' : '8px',
            paddingBottom: gapless ? '0px' : '24px',
            transform: pinchPreviewRatio !== 1 ? `scale(${pinchPreviewRatio})` : undefined,
            transformOrigin: 'center top',
          }}
        >
          {pageNumbers.map((pageNum) => (
            <VirtualizedPageSlot
              key={pageNum}
              pdfDoc={pdfDoc}
              pageNumber={pageNum}
              baseWidth={baseFitWidth}
              zoom={zoom}
              aspectRatio={aspectRatios[pageNum] ?? defaultAspectRatio}
              shouldRender={activeWindow.has(pageNum)}
              nightInvert={nightInvert}
              highlightMode={highlightMode}
              pageHighlights={highlightsByPage.get(pageNum) ?? []}
              ocrWords={ocrWordsByPage[pageNum] ?? []}
              onAspectRatioResolved={handleAspectRatioResolved}
              registerElement={registerPageElement}
            />
          ))}
        </div>
      </div>

      {/* Minimal Overlay HUD — Top Bar */}
      {hudVisible && (
        <div
          className="absolute top-0 left-0 right-0 z-20 px-3 pt-2.5 pb-4 pointer-events-none animate-fadeIn"
          style={{
            paddingTop: isFullscreen ? 'calc(0.65rem + var(--zero-safe-top, 0px))' : '0.65rem',
            background: 'linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 65%, transparent 100%)',
          }}
        >
          <div
            className="max-w-3xl mx-auto flex items-center justify-between gap-2 px-2 py-1.5 rounded-2xl border pointer-events-auto shadow-xl"
            style={{
              backgroundColor: 'rgba(18, 18, 22, 0.78)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderColor: 'rgba(255, 255, 255, 0.12)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  haptics.tick(450);
                  onClose();
                }}
                aria-label="Close ZeroDocs reader"
                data-force-white="true"
                className="min-w-[34px] h-[34px] px-2.5 rounded-xl border flex items-center justify-center gap-1 cursor-pointer shrink-0 transition-colors hover:bg-white/10"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  borderColor: 'rgba(255,255,255,0.12)',
                  color: '#ffffff',
                }}
              >
                <ChevronLeft size={15} />
                <span className="text-[11px] font-semibold hidden sm:inline">Library</span>
              </button>
              <div className="min-w-0 pr-1">
                <p className="text-xs font-semibold truncate" style={{ color: '#ffffff' }}>
                  {docName}
                </p>
                <p className="text-[10px] font-mono tabular-nums" style={{ color: '#a1a1aa' }}>
                  p.{currentPage}/{numPages} • {Math.round(zoom * 100)}%
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 flex-wrap justify-end shrink-0 max-w-[68%] sm:max-w-none">
              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  onToggleGapless();
                }}
                title={gapless ? 'Gapless webtoon flow ON' : 'Standard page gaps'}
                aria-label="Toggle seamless gapless page flow"
                className="h-[34px] px-2.5 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer border shrink-0 transition-colors"
                style={
                  gapless
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                <AlignVerticalJustifyCenter size={12} />
                <span className="hidden md:inline">{gapless ? 'Gapless' : 'Paged'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  onToggleNightInvert();
                }}
                title="Toggle inverted night reading"
                aria-label="Toggle night inverted pages"
                className="h-[34px] px-2.5 rounded-xl text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer border shrink-0 transition-colors"
                style={
                  nightInvert
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                {nightInvert ? <Moon size={12} /> : <Sun size={12} />}
                <span className="hidden md:inline">Night</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setHighlightMode((m) => {
                    if (m) {
                      setPendingSelection(null);
                      window.getSelection()?.removeAllRanges();
                    }
                    return !m;
                  });
                }}
                aria-label="Highlight text to ZeroBoard sticky"
                title={highlightMode ? 'Highlight mode ON (select text)' : 'Highlight to Sticky Note'}
                className="w-[34px] h-[34px] rounded-xl flex items-center justify-center cursor-pointer border shrink-0 transition-colors"
                style={
                  highlightMode
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                <Highlighter size={14} />
              </button>

              <button
                type="button"
                onClick={() => void runOcrOnPage(currentPage)}
                disabled={ocrState.running}
                aria-label="OCR current page"
                title="OCR this page (extract text from scans)"
                className="w-[34px] h-[34px] rounded-xl flex items-center justify-center cursor-pointer border disabled:opacity-60 shrink-0 transition-colors"
                style={
                  activeDrawer === 'ocr'
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                {ocrState.running ? <Loader2 size={14} className="animate-spin" /> : <ScanSearch size={14} />}
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setActiveDrawer((d) => (d === 'search' ? 'none' : 'search'));
                }}
                aria-label="Search inside PDF"
                title="Search inside PDF"
                className="w-[34px] h-[34px] rounded-xl flex items-center justify-center cursor-pointer border shrink-0 transition-colors"
                style={
                  activeDrawer === 'search'
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                <Search size={14} />
              </button>

              {outlineItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(500);
                    setActiveDrawer((d) => (d === 'outline' ? 'none' : 'outline'));
                  }}
                  aria-label="Table of contents"
                  title="Table of contents"
                  className="w-[34px] h-[34px] rounded-xl flex items-center justify-center cursor-pointer border shrink-0 transition-colors"
                  style={
                    activeDrawer === 'outline'
                      ? {
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--text-on-accent)',
                          borderColor: 'var(--accent-primary)',
                        }
                      : {
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          color: '#e4e4e7',
                          borderColor: 'rgba(255,255,255,0.1)',
                        }
                  }
                >
                  <List size={14} />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setActiveDrawer((d) => (d === 'bookmarks' ? 'none' : 'bookmarks'));
                }}
                aria-label="Bookmarks"
                title="Bookmarks"
                className="w-[34px] h-[34px] rounded-xl flex items-center justify-center cursor-pointer border shrink-0 transition-colors"
                style={
                  activeDrawer === 'bookmarks' || isCurrentBookmarked
                    ? {
                        backgroundColor:
                          activeDrawer === 'bookmarks' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.08)',
                        color:
                          activeDrawer === 'bookmarks' ? 'var(--text-on-accent)' : 'var(--accent-primary)',
                        borderColor: 'var(--accent-border)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                <Bookmark size={14} fill={isCurrentBookmarked ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setActiveDrawer((d) => (d === 'notes' ? 'none' : 'notes'));
                }}
                aria-label="PDF study notes"
                title="Study notes"
                className="w-[34px] h-[34px] rounded-xl flex items-center justify-center cursor-pointer border shrink-0 transition-colors"
                style={
                  activeDrawer === 'notes'
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.1)',
                      }
                }
              >
                <StickyNote size={14} />
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(450);
                  setIsFullscreen((f) => !f);
                }}
                aria-label={isFullscreen ? 'Dock inside Studio' : 'Expand fullscreen'}
                title={isFullscreen ? 'Dock inside Studio' : 'Expand fullscreen'}
                className="w-[34px] h-[34px] rounded-xl bg-white/5 border border-white/10 text-zinc-200 flex items-center justify-center cursor-pointer shrink-0 hover:bg-white/10 transition-colors"
              >
                {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Context Drawer (Search / Outline / Bookmarks / Notes) */}
      {hudVisible && activeDrawer !== 'none' && (
        <div
          className="absolute left-3 right-3 z-30 rounded-2xl p-3.5 space-y-2.5 shadow-2xl border animate-fadeIn max-w-xl mx-auto"
          style={{
            top: isFullscreen ? 'calc(4.4rem + var(--zero-safe-top, 0px))' : '4.4rem',
            backgroundColor: 'rgba(14, 14, 18, 0.88)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderColor: 'rgba(255, 255, 255, 0.14)',
            color: '#f8fafc',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              {activeDrawer === 'search'
                ? 'In-Document Search'
                : activeDrawer === 'outline'
                ? 'Chapters / Outline'
                : activeDrawer === 'bookmarks'
                ? `Bookmarks (${bookmarks.length})`
                : activeDrawer === 'ocr'
                ? `OCR Page ${ocrState.page ?? currentPage}`
                : `Sticky Notes (${boardStickies.length})`}
            </span>
            <button
              type="button"
              onClick={() => setActiveDrawer('none')}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close drawer"
            >
              <X size={13} />
            </button>
          </div>

          {activeDrawer === 'ocr' && (
            <div className="space-y-2.5">
              {ocrState.running ? (
                <div className="py-5 flex flex-col items-center justify-center gap-2 text-xs text-zinc-300">
                  <Loader2 size={18} className="animate-spin" style={{ color: 'var(--accent-primary)' }} />
                  <span className="font-mono text-[11px]">
                    Scanning page {ocrState.page ?? currentPage}... {ocrState.progress}%
                  </span>
                </div>
              ) : ocrState.error ? (
                <div className="space-y-2">
                  <p className="text-xs text-amber-400">{ocrState.error}</p>
                  <button
                    type="button"
                    onClick={() => void runOcrOnPage(currentPage)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }}
                  >
                    Retry OCR
                  </button>
                </div>
              ) : (
                <>
                  <textarea
                    value={ocrState.text}
                    onChange={(e) => setOcrState((prev) => ({ ...prev, text: e.target.value }))}
                    className="w-full min-h-[120px] p-2.5 rounded-xl text-xs font-mono bg-zinc-900 border border-zinc-700 text-zinc-100 focus:outline-none resize-y select-text"
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => void runOcrOnPage(currentPage)}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-zinc-800 text-zinc-200 cursor-pointer"
                    >
                      Re-scan p.{currentPage}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!ocrState.text) return;
                          void navigator.clipboard?.writeText(ocrState.text);
                          haptics.tick(500);
                          setPinnedToast('OCR text copied');
                          window.setTimeout(() => setPinnedToast(null), 1800);
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold bg-zinc-800 text-zinc-100 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Copy size={12} />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const clean = ocrState.text.trim();
                          if (!clean) return;
                          haptics.tick(620);
                          addStickyFromZeroDocsHighlight({
                            text: clean,
                            color: 'amber',
                            docId,
                            docName,
                            page: ocrState.page ?? currentPage,
                          });
                          setBoardStickies(loadZeroBoardStickies());
                          setPinnedToast(`OCR pinned to ZeroBoard (p.${ocrState.page ?? currentPage})`);
                          window.setTimeout(() => setPinnedToast(null), 2200);
                        }}
                        className="px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }}
                      >
                        Pin as Sticky Note
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeDrawer === 'search' && (
            <>
              <form onSubmit={handleSearchPdf} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find text inside PDF..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl text-xs bg-zinc-900 border border-zinc-700 text-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSearchingPdf || !searchQuery.trim()}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }}
                >
                  {isSearchingPdf ? 'Scanning...' : 'Find'}
                </button>
              </form>
              {searchHits.length > 0 && (
                <div className="max-h-44 overflow-y-auto space-y-1.5">
                  {searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.page}-${idx}`}
                      type="button"
                      onClick={() => {
                        jumpToPage(hit.page, false);
                        setActiveDrawer('none');
                      }}
                      className="w-full p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-left flex items-start gap-2 cursor-pointer"
                    >
                      <span
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      >
                        p.{hit.page}
                      </span>
                      <span className="text-[11px] text-zinc-300 line-clamp-2">{hit.snippet}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {activeDrawer === 'outline' && (
            <div className="max-h-48 overflow-y-auto space-y-1">
              {outlineItems.map((item, idx) => (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  disabled={!item.pageNumber}
                  onClick={() => {
                    if (item.pageNumber) {
                      jumpToPage(item.pageNumber, false);
                      setActiveDrawer('none');
                    }
                  }}
                  className="w-full p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-left flex items-center justify-between gap-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  <span className="truncate text-zinc-100">{item.title}</span>
                  {item.pageNumber && (
                    <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--accent-primary)' }}>
                      p.{item.pageNumber}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {activeDrawer === 'bookmarks' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  haptics.tick(600);
                  onToggleBookmark(currentPage);
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }}
              >
                {isCurrentBookmarked ? `Remove Bookmark (p.${currentPage})` : `+ Bookmark Page ${currentPage}`}
              </button>
              {bookmarks.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {bookmarks.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        jumpToPage(p, false);
                        setActiveDrawer('none');
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-zinc-900 border border-zinc-700 text-zinc-200 cursor-pointer"
                    >
                      p.{p}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400">No pages bookmarked yet.</p>
              )}
            </div>
          )}

          {activeDrawer === 'notes' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setNotesTab('stickies')}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer"
                  style={
                    notesTab === 'stickies'
                      ? { backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }
                      : { backgroundColor: 'rgba(39,39,42,0.8)', color: '#a1a1aa' }
                  }
                >
                  Sticky Notes ({boardStickies.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNotesTab('notes')}
                  className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer"
                  style={
                    notesTab === 'notes'
                      ? { backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }
                      : { backgroundColor: 'rgba(39,39,42,0.8)', color: '#a1a1aa' }
                  }
                >
                  Doc Notes
                </button>
              </div>

              {notesTab === 'stickies' ? (
                <div className="space-y-2">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = stickyDraft.trim();
                      if (!clean) return;
                      haptics.tick(580);
                      addStickyFromZeroDocsHighlight({
                        text: clean,
                        color: stickyColor,
                        docId,
                        docName,
                        page: currentPage,
                      });
                      setStickyDraft('');
                      setBoardStickies(loadZeroBoardStickies());
                    }}
                    className="space-y-1.5"
                  >
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={stickyDraft}
                        onChange={(e) => setStickyDraft(e.target.value)}
                        placeholder={`Add sticky on p.${currentPage}...`}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl text-xs bg-zinc-900 border border-zinc-700 text-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!stickyDraft.trim()}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                        style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--text-on-accent)' }}
                      >
                        Pin
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {STICKY_COLOR_ORDER.map((c) => {
                        const t = STICKY_COLOR_THEMES[c];
                        return (
                          <button
                            key={c}
                            type="button"
                            data-no-rim="true"
                            onClick={() => setStickyColor(c)}
                            aria-label={`Sticky color ${t.label}`}
                            className={`w-4 h-4 rounded-full cursor-pointer border ${
                              stickyColor === c ? 'ring-2 ring-white border-white' : 'border-white/25'
                            }`}
                            style={{ backgroundColor: t.dot }}
                          />
                        );
                      })}
                    </div>
                  </form>

                  {boardStickies.length === 0 ? (
                    <p className="text-xs text-zinc-400 py-2">
                      No sticky notes yet. Highlight text or add one above—it syncs with ZeroBoard.
                    </p>
                  ) : (
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-0.5">
                      {[...boardStickies].reverse().map((st) => {
                        const theme = STICKY_COLOR_THEMES[st.color];
                        const plain = stripHtmlToText(st.html) || '(Empty sticky)';
                        return (
                          <div
                            key={st.id}
                            className="p-2 rounded-xl flex items-start justify-between gap-2 text-xs"
                            style={{
                              backgroundColor: theme.bg,
                              color: theme.text,
                              border: `1px solid ${theme.border}`,
                            }}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="leading-snug break-words">{plain}</p>
                              {st.sourcePage && (
                                <button
                                  type="button"
                                  data-no-rim="true"
                                  onClick={() => {
                                    if (st.sourceDocId === docId || !st.sourceDocId) {
                                      jumpToPage(st.sourcePage!, false);
                                      setActiveDrawer('none');
                                    }
                                  }}
                                  className="mt-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold cursor-pointer"
                                  style={{ backgroundColor: 'rgba(0,0,0,0.08)' }}
                                >
                                  p.{st.sourcePage}
                                </button>
                              )}
                            </div>
                            <button
                              type="button"
                              aria-label="Delete sticky"
                              onClick={() => {
                                const next = boardStickies.filter((item) => item.id !== st.id);
                                saveZeroBoardStickies(next);
                                setBoardStickies(next);
                              }}
                              className="p-1 rounded-lg hover:bg-black/10 cursor-pointer shrink-0 opacity-70 hover:opacity-100"
                              style={{ '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        haptics.tick(550);
                        const prefix = docNotes && !docNotes.endsWith('\n') ? '\n' : '';
                        onNotesChange(`${docNotes}${prefix}[p.${currentPage}] `);
                      }}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                        border: '1px solid var(--accent-border)',
                      }}
                    >
                      + Cite [p.{currentPage}]
                    </button>
                  </div>
                  <textarea
                    value={docNotes}
                    onChange={(e) => onNotesChange(e.target.value)}
                    placeholder={`Notes for ${docName}...`}
                    className="w-full min-h-[110px] p-2.5 rounded-xl text-xs font-mono bg-zinc-900 border border-zinc-700 text-zinc-100 focus:outline-none resize-y"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Subtle Reading Progress Hairline (when HUD is hidden) */}
      {!hudVisible && numPages > 1 && (
        <div
          className="absolute bottom-0 left-0 right-0 z-10 h-[2px] pointer-events-none"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
        >
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${Math.min(100, Math.max(0, (currentPage / numPages) * 100))}%`,
              backgroundColor: 'var(--accent-primary)',
            }}
          />
        </div>
      )}

      {/* Minimal Overlay HUD — Bottom Scrubber & Zoom Bar */}
      {hudVisible && (
        <div
          className="absolute bottom-0 left-0 right-0 z-20 px-3 pt-4 pb-3 pointer-events-none animate-fadeIn"
          style={{
            paddingBottom: isFullscreen ? 'calc(0.75rem + var(--zero-safe-bottom, 0px))' : '0.75rem',
            background: 'linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.38) 68%, transparent 100%)',
          }}
        >
          <div
            className="max-w-xl mx-auto px-3.5 py-2.5 rounded-2xl border space-y-2 pointer-events-auto shadow-xl"
            style={{
              backgroundColor: 'rgba(18, 18, 22, 0.8)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderColor: 'rgba(255, 255, 255, 0.12)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Scrubber Slider */}
            <div className="flex items-center gap-3">
              <span
                className="text-[11px] font-mono font-bold tabular-nums shrink-0 min-w-[72px]"
                style={{ color: '#ffffff' }}
              >
                {displayedPage} <span className="text-zinc-500">/ {numPages}</span>
              </span>
              <input
                type="range"
                min={1}
                max={Math.max(1, numPages)}
                value={displayedPage}
                aria-label="Jump to PDF page"
                onChange={(e) => setScrubberPage(Number(e.target.value))}
                onPointerUp={() => {
                  if (scrubberPage !== null) {
                    jumpToPage(scrubberPage, false);
                    setScrubberPage(null);
                  }
                }}
                onPointerCancel={() => {
                  if (scrubberPage !== null) {
                    jumpToPage(scrubberPage, false);
                    setScrubberPage(null);
                  }
                }}
                onTouchEnd={() => {
                  if (scrubberPage !== null) {
                    jumpToPage(scrubberPage, false);
                    setScrubberPage(null);
                  }
                }}
                onKeyUp={() => {
                  if (scrubberPage !== null) {
                    jumpToPage(scrubberPage, false);
                    setScrubberPage(null);
                  }
                }}
                className="flex-1 h-2 cursor-pointer"
                style={{
                  accentColor: 'var(--accent-primary)',
                  ['--range-progress' as string]: `${
                    numPages > 1 ? ((displayedPage - 1) / (numPages - 1)) * 100 : 100
                  }%`,
                }}
              />
              <span className="text-[10px] font-mono tabular-nums text-zinc-400 shrink-0 min-w-[34px] text-right">
                {numPages > 0 ? Math.round((displayedPage / numPages) * 100) : 0}%
              </span>
            </div>

            {/* Compact Zoom & Quick Controls */}
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono" style={{ color: '#a1a1aa' }}>
              <span className="truncate">
                {highlightMode
                  ? 'Select any text to pin as a ZeroBoard sticky'
                  : 'Tap center to hide HUD • Pinch or double-tap to zoom'}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    setZoom((z) => clampZeroDocsReaderZoom(z - 0.25));
                  }}
                  aria-label="Zoom out"
                  data-force-white="true"
                  className="w-7 h-7 rounded-xl border flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    borderColor: 'rgba(255,255,255,0.12)',
                    color: '#ffffff',
                  }}
                >
                  <ZoomOut size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    setZoom(1);
                  }}
                  title="Reset to fit width"
                  data-force-white="true"
                  className="px-2 h-7 rounded-xl border flex items-center gap-1 cursor-pointer hover:bg-white/10 transition-colors tabular-nums"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    borderColor: 'rgba(255,255,255,0.12)',
                    color: '#e4e4e7',
                  }}
                >
                  <RotateCcw size={10} />
                  <span>{Math.round(zoom * 100)}%</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    setZoom((z) => clampZeroDocsReaderZoom(z + 0.25));
                  }}
                  aria-label="Zoom in"
                  data-force-white="true"
                  className="w-7 h-7 rounded-xl border flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    borderColor: 'rgba(255,255,255,0.12)',
                    color: '#ffffff',
                  }}
                >
                  <ZoomIn size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Floating Highlight -> ZeroBoard Sticky Pill */}
      {pendingSelection && (
        <div
          className="absolute left-3 right-3 z-40 max-w-md mx-auto rounded-2xl px-3.5 py-2.5 border shadow-2xl flex items-center justify-between gap-3 animate-fadeIn"
          style={{
            bottom: hudVisible
              ? isFullscreen
                ? 'calc(5.6rem + var(--zero-safe-bottom, 0px))'
                : '5.6rem'
              : isFullscreen
              ? 'calc(1rem + var(--zero-safe-bottom, 0px))'
              : '1rem',
            backgroundColor: 'rgba(12, 12, 16, 0.96)',
            borderColor: 'var(--border-strong)',
            color: '#f8fafc',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Pin Sticky (p.{pendingSelection.page})
            </p>
            <p className="text-xs text-zinc-100 truncate mt-0.5">
              &ldquo;{pendingSelection.text}&rdquo;
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {STICKY_COLOR_ORDER.map((colorKey) => {
              const theme = STICKY_COLOR_THEMES[colorKey];
              return (
                <button
                  key={colorKey}
                  type="button"
                  data-no-rim="true"
                  title={`Highlight & pin ${theme.label} sticky`}
                  aria-label={`Highlight ${theme.label}`}
                  onClick={() => handleSaveHighlightAsSticky(colorKey)}
                  className="w-6 h-6 rounded-full border border-white/25 cursor-pointer transition-transform active:scale-90"
                  style={{ backgroundColor: theme.dot }}
                />
              );
            })}
            <button
              type="button"
              aria-label="Cancel highlight"
              onClick={() => {
                setPendingSelection(null);
                window.getSelection()?.removeAllRanges();
              }}
              className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Brief Confirmation Toast */}
      {pinnedToast && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-semibold border shadow-lg pointer-events-none animate-fadeIn"
          style={{
            top: isFullscreen ? 'calc(4rem + var(--zero-safe-top, 0px))' : '4rem',
            backgroundColor: 'rgba(12, 12, 16, 0.94)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-primary)',
          }}
        >
          {pinnedToast}
        </div>
      )}

      <style>{`
        .zero-pdf-text-layer {
          overflow: clip;
          opacity: 1;
          line-height: 1;
          letter-spacing: normal;
          word-spacing: normal;
          -webkit-text-size-adjust: none;
          text-size-adjust: none;
          transform-origin: 0 0;
          --min-font-size: 1;
          --text-scale-factor: calc(var(--total-scale-factor, 1) * var(--min-font-size));
          --min-font-size-inv: calc(1 / var(--min-font-size));
        }
        .zero-pdf-text-layer span,
        .zero-pdf-text-layer br {
          color: transparent;
          position: absolute;
          white-space: pre;
          cursor: text;
          transform-origin: 0% 0%;
          -webkit-user-select: text;
          user-select: text;
        }
        .zero-pdf-text-layer > :not(.markedContent),
        .zero-pdf-text-layer .markedContent span:not(.markedContent) {
          z-index: 1;
          --font-height: 0;
          font-size: calc(var(--text-scale-factor) * var(--font-height));
          --scale-x: 1;
          --rotate: 0deg;
          transform: rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv));
        }
        .zero-pdf-text-layer .markedContent {
          display: contents;
        }
        .zero-pdf-text-layer ::selection {
          background: rgba(250, 204, 21, 0.42);
          color: transparent;
        }
      `}</style>
    </div>
  );
};
