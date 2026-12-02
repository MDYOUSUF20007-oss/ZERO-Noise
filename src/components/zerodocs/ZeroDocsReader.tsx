import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist';
import {
  AlignVerticalJustifyCenter,
  Bookmark,
  ChevronLeft,
  List,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Search,
  StickyNote,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { haptics } from '../../utils/haptics';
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

interface VirtualizedPageSlotProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  baseWidth: number;
  zoom: number;
  aspectRatio: number;
  shouldRender: boolean;
  nightInvert: boolean;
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
    onAspectRatioResolved,
    registerElement,
  }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const renderTaskRef = useRef<RenderTask | null>(null);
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
        } catch (err) {
          const name = err instanceof Error ? err.name : '';
          if (name !== 'RenderingCancelledException' && !cancelled) {
            setIsRendered(false);
          }
        }
      };

      void renderPage();

      return () => {
        cancelled = true;
        releaseCanvasMemory();
      };
    }, [pdfDoc, pageNumber, cssWidth, shouldRender, onAspectRatioResolved]);

    return (
      <div
        ref={(el) => registerElement(pageNumber, el)}
        data-page-number={pageNumber}
        className="relative mx-auto shrink-0 flex items-center justify-center overflow-hidden"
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

  const [activeDrawer, setActiveDrawer] = useState<'none' | 'outline' | 'search' | 'bookmarks' | 'notes'>('none');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingPdf, setIsSearchingPdf] = useState(false);
  const [searchHits, setSearchHits] = useState<PdfSearchHit[]>([]);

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

  // Restore last-read page on initial mount
  useEffect(() => {
    if (hasRestoredScrollRef.current) return;
    hasRestoredScrollRef.current = true;
    const target = clampZeroDocsPage(initialPage, numPages);
    if (target > 1) {
      const timer = window.setTimeout(() => {
        jumpToPage(target, false);
      }, 60);
      return () => window.clearTimeout(timer);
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
      style={{
        backgroundColor: '#000000',
        borderColor: isFullscreen ? undefined : 'var(--border-strong)',
        paddingTop: isFullscreen ? 'var(--zero-safe-top, 0px)' : undefined,
        paddingBottom: isFullscreen ? 'var(--zero-safe-bottom, 0px)' : undefined,
      }}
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
              onAspectRatioResolved={handleAspectRatioResolved}
              registerElement={registerPageElement}
            />
          ))}
        </div>
      </div>

      {/* Minimal Overlay HUD — Top Bar */}
      {hudVisible && (
        <div
          className="absolute top-0 left-0 right-0 z-20 px-3 py-2.5 flex items-center justify-between gap-2 animate-fadeIn"
          style={{
            paddingTop: isFullscreen ? 'calc(0.65rem + var(--zero-safe-top, 0px))' : '0.65rem',
            background: 'linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.68) 70%, transparent 100%)',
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
              className="min-w-[38px] min-h-[38px] px-2.5 rounded-full border flex items-center justify-center gap-1 cursor-pointer shrink-0"
              style={{
                backgroundColor: 'rgba(24,24,27,0.92)',
                borderColor: 'rgba(255,255,255,0.16)',
                color: '#ffffff',
              }}
            >
              <ChevronLeft size={15} />
              <span className="text-[11px] font-semibold hidden sm:inline">Library</span>
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: '#ffffff' }}>
                {docName}
              </p>
              <p className="text-[10px] font-mono" style={{ color: '#a1a1aa' }}>
                {currentPage} / {numPages} • {Math.round(zoom * 100)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                haptics.tick(500);
                onToggleGapless();
              }}
              title={gapless ? 'Gapless webtoon flow ON' : 'Standard page gaps'}
              aria-label="Toggle seamless gapless page flow"
              className="min-h-[36px] px-2.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer border"
              style={
                gapless
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'rgba(24,24,27,0.9)',
                      color: '#e4e4e7',
                      borderColor: 'rgba(255,255,255,0.15)',
                    }
              }
            >
              <AlignVerticalJustifyCenter size={12} />
              <span className="hidden sm:inline">{gapless ? 'Gapless' : 'Paged'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tick(500);
                onToggleNightInvert();
              }}
              title="Toggle inverted night reading"
              aria-label="Toggle night inverted pages"
              className="min-h-[36px] px-2.5 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer border"
              style={
                nightInvert
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'rgba(24,24,27,0.9)',
                      color: '#e4e4e7',
                      borderColor: 'rgba(255,255,255,0.15)',
                    }
              }
            >
              {nightInvert ? <Moon size={12} /> : <Sun size={12} />}
              <span className="hidden sm:inline">Night</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tick(500);
                setActiveDrawer((d) => (d === 'search' ? 'none' : 'search'));
              }}
              aria-label="Search inside PDF"
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border"
              style={
                activeDrawer === 'search'
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'rgba(24,24,27,0.9)',
                      color: '#e4e4e7',
                      borderColor: 'rgba(255,255,255,0.15)',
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
                className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border"
                style={
                  activeDrawer === 'outline'
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--text-on-accent)',
                        borderColor: 'var(--accent-primary)',
                      }
                    : {
                        backgroundColor: 'rgba(24,24,27,0.9)',
                        color: '#e4e4e7',
                        borderColor: 'rgba(255,255,255,0.15)',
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
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border"
              style={
                activeDrawer === 'bookmarks' || isCurrentBookmarked
                  ? {
                      backgroundColor:
                        activeDrawer === 'bookmarks' ? 'var(--accent-primary)' : 'rgba(24,24,27,0.9)',
                      color:
                        activeDrawer === 'bookmarks' ? 'var(--text-on-accent)' : 'var(--accent-primary)',
                      borderColor: 'var(--accent-border)',
                    }
                  : {
                      backgroundColor: 'rgba(24,24,27,0.9)',
                      color: '#e4e4e7',
                      borderColor: 'rgba(255,255,255,0.15)',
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
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border"
              style={
                activeDrawer === 'notes'
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--text-on-accent)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : {
                      backgroundColor: 'rgba(24,24,27,0.9)',
                      color: '#e4e4e7',
                      borderColor: 'rgba(255,255,255,0.15)',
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
              className="w-9 h-9 rounded-full bg-zinc-900/90 border border-white/15 text-zinc-200 flex items-center justify-center cursor-pointer"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.thud();
                onClose();
              }}
              aria-label="Close document"
              className="w-9 h-9 rounded-full bg-zinc-900/90 border border-white/15 text-white flex items-center justify-center cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Optional Context Drawer (Search / Outline / Bookmarks / Notes) */}
      {hudVisible && activeDrawer !== 'none' && (
        <div
          className="absolute left-3 right-3 z-30 rounded-2xl p-3 space-y-2 shadow-2xl border animate-fadeIn max-w-xl mx-auto"
          style={{
            top: isFullscreen ? 'calc(3.8rem + var(--zero-safe-top, 0px))' : '3.8rem',
            backgroundColor: 'rgba(10, 10, 14, 0.96)',
            borderColor: 'var(--border-strong)',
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
                : 'Study Notes (Auto-Saved)'}
            </span>
            <button
              type="button"
              onClick={() => setActiveDrawer('none')}
              className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close drawer"
            >
              <X size={13} />
            </button>
          </div>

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

      {/* Minimal Overlay HUD — Bottom Scrubber & Zoom Bar */}
      {hudVisible && (
        <div
          className="absolute bottom-0 left-0 right-0 z-20 px-3.5 py-3 animate-fadeIn"
          style={{
            paddingBottom: isFullscreen ? 'calc(0.75rem + var(--zero-safe-bottom, 0px))' : '0.75rem',
            background: 'linear-gradient(0deg, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.72) 72%, transparent 100%)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-w-xl mx-auto space-y-2">
            {/* Scrubber Slider */}
            <div className="flex items-center gap-3">
              <span
                className="text-[11px] font-mono font-bold tabular-nums shrink-0 min-w-[68px]"
                style={{ color: '#ffffff' }}
              >
                {displayedPage} / {numPages}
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
            </div>

            {/* Compact Zoom & Quick Controls */}
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono" style={{ color: '#a1a1aa' }}>
              <span>Tap center to hide HUD • Double-tap or pinch to zoom</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    setZoom((z) => clampZeroDocsReaderZoom(z - 0.25));
                  }}
                  aria-label="Zoom out"
                  data-force-white="true"
                  className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(24,24,27,0.92)',
                    borderColor: 'rgba(255,255,255,0.16)',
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
                  className="px-2 h-7 rounded-full border flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(24,24,27,0.92)',
                    borderColor: 'rgba(255,255,255,0.16)',
                    color: '#e4e4e7',
                  }}
                >
                  <RotateCcw size={10} />
                  <span>Fit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    setZoom((z) => clampZeroDocsReaderZoom(z + 0.25));
                  }}
                  aria-label="Zoom in"
                  data-force-white="true"
                  className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(24,24,27,0.92)',
                    borderColor: 'rgba(255,255,255,0.16)',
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
    </div>
  );
};
