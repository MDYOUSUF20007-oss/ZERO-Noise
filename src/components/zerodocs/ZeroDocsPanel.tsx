import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  List,
  Loader2,
  Moon,
  Search,
  StickyNote,
  Sun,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { haptics } from '../../utils/haptics';
import {
  buildZeroDocsId,
  clampZeroDocsPage,
  clampZeroDocsScale,
  formatZeroDocsFileSize,
  type ZeroDocsPaperMode,
  type ZeroDocsRecentItem,
} from '../../utils/zeroDocsPolicy';
import {
  cachePdfBytesOffline,
  getRecentZeroDocs,
  getZeroDocsBookmarks,
  getZeroDocsNotes,
  getZeroDocsPaperMode,
  loadCachedPdfBytes,
  removeRecentZeroDoc,
  saveRecentZeroDoc,
  saveZeroDocsNotes,
  saveZeroDocsPaperMode,
  toggleAndSaveZeroDocsBookmark,
  updateRecentZeroDocProgress,
} from '../../utils/zeroDocsStorage';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfOutlineItem {
  title: string;
  pageNumber: number | null;
}

interface PdfSearchHit {
  page: number;
  snippet: string;
}

interface ActivePdfState {
  docId: string;
  name: string;
  fileSize: number;
  numPages: number;
}

const PAPER_FILTER_MAP: Record<ZeroDocsPaperMode, string> = {
  original: 'none',
  warm: 'sepia(0.28) brightness(0.96) contrast(0.98)',
  dark: 'invert(0.91) hue-rotate(180deg) contrast(0.94)',
};

const PAPER_LABEL_MAP: Record<ZeroDocsPaperMode, string> = {
  original: 'Paper',
  warm: 'Warm',
  dark: 'Night',
};

export interface ZeroDocsPanelProps {
  preferredDocId?: string;
  onActiveDocChange?: (doc: { docId: string; name: string; page: number } | null) => void;
}

export const ZeroDocsPanel: React.FC<ZeroDocsPanelProps> = ({
  preferredDocId,
  onActiveDocChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const viewerContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const searchAbortRef = useRef<boolean>(false);

  const [recentDocs, setRecentDocs] = useState<ZeroDocsRecentItem[]>(() => getRecentZeroDocs());
  const [activeDoc, setActiveDoc] = useState<ActivePdfState | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageJumpInput, setPageJumpInput] = useState<string>('1');
  const [userZoom, setUserZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const [paperMode, setPaperMode] = useState<ZeroDocsPaperMode>(() => getZeroDocsPaperMode());

  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(false);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [docError, setDocError] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Side / Bottom study drawers
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'bookmarks' | 'search' | 'outline' | 'notes'>('none');
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [docNotes, setDocNotes] = useState<string>('');
  const [outlineItems, setOutlineItems] = useState<PdfOutlineItem[]>([]);

  // In-PDF search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchingPdf, setIsSearchingPdf] = useState<boolean>(false);
  const [searchHits, setSearchHits] = useState<PdfSearchHit[]>([]);

  // Measure available width for crisp responsive PDF fit-to-width
  useEffect(() => {
    const el = viewerContainerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        if (w > 120) {
          setContainerWidth(w);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeDoc]);

  const disposeCurrentDocument = useCallback(async () => {
    searchAbortRef.current = true;
    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // Ignore cancellation rejection
      }
      renderTaskRef.current = null;
    }
    const doc = pdfDocRef.current;
    if (doc) {
      pdfDocRef.current = null;
      try {
        await doc.cleanup();
      } catch {
        // Ignore document cleanup errors
      }
      try {
        await doc.loadingTask.destroy();
      } catch {
        // Ignore transport teardown errors
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      void disposeCurrentDocument();
    };
  }, [disposeCurrentDocument]);

  const extractPdfOutline = useCallback(async (doc: PDFDocumentProxy): Promise<PdfOutlineItem[]> => {
    try {
      const outline = await doc.getOutline();
      if (!outline || outline.length === 0) return [];
      const parsed: PdfOutlineItem[] = [];
      for (const entry of outline.slice(0, 60)) {
        let pageNumber: number | null = null;
        try {
          if (Array.isArray(entry.dest) && entry.dest[0]) {
            const idx = await doc.getPageIndex(entry.dest[0]);
            pageNumber = idx + 1;
          } else if (typeof entry.dest === 'string') {
            const resolved = await doc.getDestination(entry.dest);
            if (Array.isArray(resolved) && resolved[0]) {
              const idx = await doc.getPageIndex(resolved[0]);
              pageNumber = idx + 1;
            }
          }
        } catch {
          pageNumber = null;
        }
        parsed.push({
          title: entry.title?.trim() || 'Untitled Section',
          pageNumber,
        });
      }
      return parsed;
    } catch {
      return [];
    }
  }, []);

  const openPdfBuffer = useCallback(
    async (
      rawBuffer: ArrayBuffer,
      meta: { name: string; fileSize: number; initialPage?: number; initialScale?: number; skipCacheWrite?: boolean }
    ) => {
      setIsLoadingDoc(true);
      setDocError('');
      setSearchHits([]);
      setSearchQuery('');
      await disposeCurrentDocument();

      try {
        // Copy buffer before passing to PDF.js worker because PDF.js transfers ownership
        const workerCopy = rawBuffer.slice(0);
        const loadingTask = pdfjsLib.getDocument({ data: workerCopy });
        const doc = await loadingTask.promise;
        pdfDocRef.current = doc;

        const docId = buildZeroDocsId(meta.name, meta.fileSize);
        const startPage = clampZeroDocsPage(meta.initialPage ?? 1, doc.numPages);
        const startScale = clampZeroDocsScale(meta.initialScale ?? 1);

        setActiveDoc({
          docId,
          name: meta.name,
          fileSize: meta.fileSize,
          numPages: doc.numPages,
        });
        setCurrentPage(startPage);
        setPageJumpInput(String(startPage));
        setUserZoom(startScale);
        setBookmarks(getZeroDocsBookmarks(docId));
        setDocNotes(getZeroDocsNotes(docId));

        if (!meta.skipCacheWrite) {
          await cachePdfBytesOffline(docId, rawBuffer);
        }

        const updatedRecents = saveRecentZeroDoc({
          docId,
          name: meta.name,
          fileSize: meta.fileSize,
          pageCount: doc.numPages,
          lastPage: startPage,
          scale: startScale,
          openedAt: Date.now(),
        });
        setRecentDocs(updatedRecents);

        void extractPdfOutline(doc).then((items) => {
          if (pdfDocRef.current === doc) {
            setOutlineItems(items);
          }
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to open PDF file.';
        setDocError(msg.includes('Password') ? 'Password-protected PDFs are not supported yet.' : msg);
        setActiveDoc(null);
      } finally {
        setIsLoadingDoc(false);
      }
    },
    [disposeCurrentDocument, extractPdfOutline]
  );

  const handleOpenFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        haptics.thud();
        setDocError('Please select a valid .pdf study document.');
        return;
      }
      haptics.tick(650);
      try {
        const bytes = await file.arrayBuffer();
        const existing = recentDocs.find((r) => r.docId === buildZeroDocsId(file.name, file.size));
        await openPdfBuffer(bytes, {
          name: file.name,
          fileSize: file.size,
          initialPage: existing?.lastPage ?? 1,
          initialScale: existing?.scale ?? 1,
        });
      } catch {
        setDocError('Could not read file from storage.');
      }
    },
    [openPdfBuffer, recentDocs]
  );

  const handleOpenRecentDoc = useCallback(
    async (item: ZeroDocsRecentItem) => {
      haptics.tick(600);
      setIsLoadingDoc(true);
      setDocError('');
      const cached = await loadCachedPdfBytes(item.docId);
      if (!cached) {
        setIsLoadingDoc(false);
        setDocError(
          `"${item.name}" is no longer cached offline — tap Open PDF to re-select it from storage.`
        );
        return;
      }
      await openPdfBuffer(cached, {
        name: item.name,
        fileSize: item.fileSize,
        initialPage: item.lastPage,
        initialScale: item.scale,
        skipCacheWrite: true,
      });
    },
    [openPdfBuffer]
  );

  // Sync active document back to ZERO Studio suite host
  useEffect(() => {
    if (!onActiveDocChange) return;
    if (!activeDoc) {
      onActiveDocChange(null);
      return;
    }
    onActiveDocChange({
      docId: activeDoc.docId,
      name: activeDoc.name,
      page: currentPage,
    });
  }, [activeDoc, currentPage, onActiveDocChange]);

  // Auto-open paired workspace PDF when requested by ZERO Studio
  useEffect(() => {
    if (!preferredDocId) return;
    if (activeDoc?.docId === preferredDocId) return;
    const match = getRecentZeroDocs().find((r) => r.docId === preferredDocId);
    if (!match) return;
    const timer = window.setTimeout(() => {
      void handleOpenRecentDoc(match);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [preferredDocId, activeDoc?.docId, handleOpenRecentDoc]);

  // Render active PDF page on canvas with DPR crispness & task cancellation
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!activeDoc || !doc || !canvas) return;

    let cancelled = false;
    const renderPage = async () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // Ignore
        }
        renderTaskRef.current = null;
      }

      setIsRenderingPage(true);
      try {
        const page = await doc.getPage(currentPage);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = Math.max(240, containerWidth - 20);
        const fitScale = targetWidth / baseViewport.width;
        const cssScale = clampZeroDocsScale(fitScale * userZoom);
        const viewport = page.getViewport({ scale: cssScale });

        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });
        renderTaskRef.current = task;
        await task.promise;
        renderTaskRef.current = null;

        setRecentDocs(updateRecentZeroDocProgress(activeDoc.docId, currentPage, userZoom));
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (name !== 'RenderingCancelledException' && !cancelled) {
          setDocError('Failed to render this page.');
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPage(false);
        }
      }
    };

    void renderPage();
    return () => {
      cancelled = true;
    };
  }, [activeDoc, currentPage, userZoom, containerWidth]);

  const goToPage = useCallback(
    (nextPage: number) => {
      if (!activeDoc) return;
      const clamped = clampZeroDocsPage(nextPage, activeDoc.numPages);
      haptics.tick(480);
      setCurrentPage(clamped);
      setPageJumpInput(String(clamped));
      if (viewerContainerRef.current) {
        viewerContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeDoc]
  );

  const handleToggleBookmark = useCallback(() => {
    if (!activeDoc) return;
    haptics.tick(650);
    const next = toggleAndSaveZeroDocsBookmark(activeDoc.docId, currentPage, activeDoc.numPages);
    setBookmarks(next);
  }, [activeDoc, currentPage]);

  const handleCyclePaperMode = useCallback(() => {
    haptics.tick(520);
    const order: ZeroDocsPaperMode[] = ['original', 'warm', 'dark'];
    const next = order[(order.indexOf(paperMode) + 1) % order.length];
    setPaperMode(next);
    saveZeroDocsPaperMode(next);
  }, [paperMode]);

  const handleNotesChange = useCallback(
    (text: string) => {
      setDocNotes(text);
      if (activeDoc) {
        saveZeroDocsNotes(activeDoc.docId, text);
      }
    },
    [activeDoc]
  );

  const handleInsertPagePin = useCallback(() => {
    if (!activeDoc) return;
    haptics.tick(600);
    const prefix = docNotes && !docNotes.endsWith('\n') ? '\n' : '';
    const next = `${docNotes}${prefix}[p.${currentPage}] `;
    handleNotesChange(next);
  }, [activeDoc, currentPage, docNotes, handleNotesChange]);

  const handleSearchPdf = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const doc = pdfDocRef.current;
      const needle = searchQuery.trim().toLowerCase();
      if (!doc || !needle) {
        setSearchHits([]);
        return;
      }

      haptics.tick(550);
      searchAbortRef.current = false;
      setIsSearchingPdf(true);
      const hits: PdfSearchHit[] = [];

      try {
        for (let p = 1; p <= doc.numPages; p++) {
          if (searchAbortRef.current) break;
          const page = await doc.getPage(p);
          const content = await page.getTextContent();
          const fullText = content.items
            .map((it) => ('str' in it && typeof it.str === 'string' ? it.str : ''))
            .filter(Boolean)
            .join(' ');
          const idx = fullText.toLowerCase().indexOf(needle);
          if (idx !== -1) {
            const start = Math.max(0, idx - 28);
            const end = Math.min(fullText.length, idx + needle.length + 52);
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
        // Ignore page scan hiccups
      } finally {
        setIsSearchingPdf(false);
      }
    },
    [searchQuery]
  );

  const isBookmarked = useMemo(
    () => bookmarks.includes(currentPage),
    [bookmarks, currentPage]
  );

  return (
    <div className="flex flex-col gap-3 min-h-[65vh]">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          void handleOpenFile(picked);
          e.target.value = '';
        }}
      />

      {/* Document Error Alert */}
      {docError && (
        <div
          className="p-3 rounded-2xl text-xs flex items-center justify-between gap-2 animate-fadeIn"
          style={{
            backgroundColor: 'var(--surface-tonal)',
            border: '1px solid var(--status-warning)',
            color: 'var(--status-warning)',
          }}
        >
          <span>{docError}</span>
          <button
            type="button"
            onClick={() => setDocError('')}
            aria-label="Dismiss PDF error"
            className="p-1 cursor-pointer shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Landing / File Picker View when no PDF is active */}
      {!activeDoc ? (
        <div className="space-y-4 animate-fadeIn">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              void handleOpenFile(e.dataTransfer.files?.[0]);
            }}
            className="liquid-glass py-8 px-5 text-center space-y-3.5 transition-colors"
            style={{
              borderStyle: 'dashed',
              borderColor: isDragOver ? 'var(--accent-primary)' : 'var(--accent-border)',
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--accent-border)',
                color: 'var(--accent-primary)',
              }}
            >
              {isLoadingDoc ? <Loader2 size={22} className="animate-spin" /> : <BookOpen size={22} />}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1.5">
                <h3 className="text-base font-display font-bold" style={{ color: 'var(--text-primary)' }}>
                  ZeroDocs // Study Reader
                </h3>
                <span
                  className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--accent-border)',
                  }}
                >
                  OFFLINE PDF
                </span>
              </div>
              <p className="text-xs max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Read textbooks, lecture slides, and research papers inside Zero without browser tabs or notifications.
              </p>
            </div>

            <button
              type="button"
              disabled={isLoadingDoc}
              onClick={() => {
                haptics.tick(650);
                fileInputRef.current?.click();
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer liquid-spring disabled:opacity-60"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--text-on-accent)',
                boxShadow: '0 6px 18px -4px var(--liquid-accent-soft-glow)',
              }}
            >
              <FolderOpen size={15} />
              <span>{isLoadingDoc ? 'Opening PDF...' : 'Open Study PDF'}</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono border border-white/10" style={{ color: 'var(--text-muted)' }}>
                Night Eye-Care Mode
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono border border-white/10" style={{ color: 'var(--text-muted)' }}>
                In-PDF Text Search
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono border border-white/10" style={{ color: 'var(--text-muted)' }}>
                Offline Auto-Resume
              </span>
            </div>
          </div>

          {/* Recent Study PDFs (Offline Cached in IndexedDB) */}
          {recentDocs.length > 0 && (
            <div className="space-y-2">
              <div
                className="text-[10px] font-mono tracking-wider px-0.5 flex items-center justify-between"
                style={{ color: 'var(--text-muted)' }}
              >
                <span>RECENT STUDY PDFS ({recentDocs.length})</span>
                <span>Cached Locally</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {recentDocs.map((item) => {
                  const pct = item.pageCount > 0 ? Math.round((item.lastPage / item.pageCount) * 100) : 0;
                  return (
                    <div
                      key={item.docId}
                      className="liquid-row p-3 flex items-center justify-between gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => void handleOpenRecentDoc(item)}
                        className="min-w-0 flex-1 text-left flex items-center gap-2.5 cursor-pointer"
                      >
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'var(--accent-soft)',
                            border: '1px solid var(--accent-border)',
                            color: 'var(--accent-primary)',
                          }}
                        >
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                            {item.name}
                          </p>
                          <p className="text-[10px] font-mono truncate mt-0.5" style={{ color: 'var(--accent-primary)' }}>
                            Page {item.lastPage}/{item.pageCount} ({pct}%) • {formatZeroDocsFileSize(item.fileSize)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name} from ZeroDocs`}
                        onClick={() => {
                          haptics.thud();
                          setRecentDocs(removeRecentZeroDoc(item.docId));
                        }}
                        className="p-2 rounded-lg cursor-pointer opacity-70 hover:opacity-100 shrink-0"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Active PDF Reader Workspace */
        <div className="flex flex-col gap-2.5 animate-fadeIn">
          {/* Document Top Action Bar */}
          <div className="liquid-inset p-2.5 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={async () => {
                  haptics.tick(450);
                  await disposeCurrentDocument();
                  setActiveDoc(null);
                  setActiveDrawer('none');
                }}
                aria-label="Back to ZeroDocs library"
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive liquid-spring shrink-0"
              >
                <ChevronLeft size={13} />
                <span>Library</span>
              </button>
              <div className="min-w-0">
                <h3 className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {activeDoc.name}
                </h3>
                <p className="text-[10px] font-mono truncate" style={{ color: 'var(--text-secondary)' }}>
                  Page {currentPage} of {activeDoc.numPages} • {Math.round(userZoom * 100)}%
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleCyclePaperMode}
                title="Switch reading paper tone"
                className="px-2.5 py-1.5 rounded-xl text-[10px] font-mono font-semibold inline-flex items-center gap-1 cursor-pointer liquid-pill-inactive liquid-spring"
              >
                {paperMode === 'dark' ? <Moon size={11} /> : <Sun size={11} />}
                <span>{PAPER_LABEL_MAP[paperMode]}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setActiveDrawer((d) => (d === 'search' ? 'none' : 'search'));
                }}
                aria-label="Search inside PDF"
                className={`p-2 rounded-xl cursor-pointer liquid-spring ${
                  activeDrawer === 'search' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
              >
                <Search size={13} />
              </button>

              {outlineItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(500);
                    setActiveDrawer((d) => (d === 'outline' ? 'none' : 'outline'));
                  }}
                  aria-label="PDF Chapters"
                  className={`p-2 rounded-xl cursor-pointer liquid-spring ${
                    activeDrawer === 'outline' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                  }`}
                >
                  <List size={13} />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setActiveDrawer((d) => (d === 'bookmarks' ? 'none' : 'bookmarks'));
                }}
                aria-label="Bookmarks list"
                className={`p-2 rounded-xl cursor-pointer liquid-spring relative ${
                  activeDrawer === 'bookmarks' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
              >
                <Bookmark size={13} fill={bookmarks.length > 0 ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={() => {
                  haptics.tick(500);
                  setActiveDrawer((d) => (d === 'notes' ? 'none' : 'notes'));
                }}
                aria-label="PDF Study Notes"
                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer liquid-spring ${
                  activeDrawer === 'notes' ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
              >
                <StickyNote size={12} />
                <span>Notes</span>
              </button>
            </div>
          </div>

          {/* Collapsible Context Drawers (Search / Outline / Bookmarks / Per-PDF Notes) */}
          {activeDrawer === 'search' && (
            <div className="liquid-inset p-3 space-y-2 animate-fadeIn">
              <form onSubmit={handleSearchPdf} className="flex gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find keyword or theorem inside PDF..."
                  className="flex-1 min-w-0 obsidian-input px-3 py-2 rounded-xl text-xs focus:outline-none"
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
                <div className="max-h-40 overflow-y-auto space-y-1.5">
                  {searchHits.map((hit, idx) => (
                    <button
                      key={`${hit.page}-${idx}`}
                      type="button"
                      onClick={() => goToPage(hit.page)}
                      className="w-full p-2 rounded-xl liquid-row text-left flex items-start gap-2 cursor-pointer"
                    >
                      <span
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md shrink-0"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-primary)' }}
                      >
                        p.{hit.page}
                      </span>
                      <span className="text-[11px] line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                        {hit.snippet}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeDrawer === 'outline' && outlineItems.length > 0 && (
            <div className="liquid-inset p-3 max-h-48 overflow-y-auto space-y-1 animate-fadeIn">
              <div className="text-[10px] font-mono tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
                TABLE OF CONTENTS
              </div>
              {outlineItems.map((item, idx) => (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  disabled={!item.pageNumber}
                  onClick={() => {
                    if (item.pageNumber) {
                      goToPage(item.pageNumber);
                      setActiveDrawer('none');
                    }
                  }}
                  className="w-full p-2 rounded-xl liquid-row text-left flex items-center justify-between gap-2 text-xs cursor-pointer disabled:opacity-50"
                >
                  <span className="truncate" style={{ color: 'var(--text-primary)' }}>{item.title}</span>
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
            <div className="liquid-inset p-3 space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  BOOKMARKED PAGES ({bookmarks.length})
                </span>
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className="text-[11px] font-semibold cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {isBookmarked ? `Remove p.${currentPage}` : `+ Bookmark p.${currentPage}`}
                </button>
              </div>
              {bookmarks.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  No bookmarks yet. Tap the bookmark icon below to save important pages.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {bookmarks.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => goToPage(p)}
                      className={`px-3 py-1 rounded-full text-xs font-mono cursor-pointer ${
                        p === currentPage ? 'liquid-pill-active' : 'liquid-pill-inactive'
                      }`}
                    >
                      Page {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeDrawer === 'notes' && (
            <div className="liquid-inset p-3 space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  PDF NOTES • AUTO-SAVED
                </span>
                <button
                  type="button"
                  onClick={handleInsertPagePin}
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
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder={`Summarize theorems, formulas, or questions for ${activeDoc.name}...`}
                className="w-full min-h-[120px] p-3 rounded-xl text-xs font-mono leading-relaxed focus:outline-none resize-y"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          {/* PDF Page Canvas Stage */}
          <div
            ref={viewerContainerRef}
            className="relative rounded-2xl overflow-auto max-h-[58vh] flex justify-center items-start p-2.5"
            style={{
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {isRenderingPage && (
              <div
                className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-1.5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Loader2 size={11} className="animate-spin" />
                <span>Rendering</span>
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="rounded-lg shadow-lg max-w-none"
              style={{
                filter: PAPER_FILTER_MAP[paperMode],
                transition: 'filter 180ms ease',
              }}
            />
          </div>

          {/* Bottom Reader Controls Bar (44px+ touch targets) */}
          <div className="liquid-inset p-2 flex items-center justify-between gap-2 flex-wrap">
            {/* Page Stepper */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => goToPage(currentPage - 1)}
                aria-label="Previous PDF page"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center cursor-pointer disabled:opacity-40 liquid-pill-inactive liquid-spring"
              >
                <ChevronLeft size={16} />
              </button>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseInt(pageJumpInput, 10);
                  if (!Number.isNaN(parsed)) {
                    goToPage(parsed);
                  }
                }}
                className="flex items-center gap-1 px-1"
              >
                <input
                  type="number"
                  min={1}
                  max={activeDoc.numPages}
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                  onBlur={() => {
                    const parsed = parseInt(pageJumpInput, 10);
                    if (!Number.isNaN(parsed) && parsed !== currentPage) {
                      goToPage(parsed);
                    } else {
                      setPageJumpInput(String(currentPage));
                    }
                  }}
                  aria-label="Current page number"
                  className="w-12 text-center py-1.5 rounded-lg text-xs font-mono font-bold focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                  / {activeDoc.numPages}
                </span>
              </form>

              <button
                type="button"
                disabled={currentPage >= activeDoc.numPages}
                onClick={() => goToPage(currentPage + 1)}
                aria-label="Next PDF page"
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center cursor-pointer disabled:opacity-40 liquid-pill-inactive liquid-spring"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Zoom & Bookmark Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  haptics.tick(450);
                  setUserZoom((z) => clampZeroDocsScale(z - 0.15));
                }}
                aria-label="Zoom out PDF"
                className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center cursor-pointer liquid-pill-inactive liquid-spring"
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.tick(450);
                  setUserZoom(1);
                }}
                title="Reset zoom to fit width"
                className="px-2 min-h-[38px] rounded-xl text-[10px] font-mono font-semibold flex items-center gap-1 cursor-pointer liquid-pill-inactive"
              >
                <RotateCcw size={11} />
                <span>Fit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.tick(450);
                  setUserZoom((z) => clampZeroDocsScale(z + 0.15));
                }}
                aria-label="Zoom in PDF"
                className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center cursor-pointer liquid-pill-inactive liquid-spring"
              >
                <ZoomIn size={14} />
              </button>

              <button
                type="button"
                onClick={handleToggleBookmark}
                aria-label={isBookmarked ? 'Remove page bookmark' : 'Bookmark this page'}
                className={`min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center cursor-pointer liquid-spring ${
                  isBookmarked ? 'liquid-pill-active' : 'liquid-pill-inactive'
                }`}
              >
                <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
