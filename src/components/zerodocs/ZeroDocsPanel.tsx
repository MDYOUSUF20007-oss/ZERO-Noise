import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  BookOpen,
  FileText,
  FolderOpen,
  Loader2,
  Trash2,
  Wrench,
  X,
} from '../../icons';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';
import { haptics } from '../../utils/haptics';
import {
  buildZeroDocsId,
  clampZeroDocsPage,
  clampZeroDocsReaderZoom,
  formatZeroDocsFileSize,
  type ZeroDocsReaderPrefs,
  type ZeroDocsRecentItem,
} from '../../utils/zeroDocsPolicy';
import { getZeroSuiteThemeTokens } from '../../utils/zeroSuitePolicy';
import {
  cachePdfBytesOffline,
  getRecentZeroDocs,
  getZeroDocsBookmarks,
  getZeroDocsFileProgress,
  getZeroDocsNotes,
  getZeroDocsReaderPrefs,
  loadCachedPdfBytes,
  removeRecentZeroDoc,
  saveRecentZeroDoc,
  saveZeroDocsNotes,
  saveZeroDocsReaderPrefs,
  toggleAndSaveZeroDocsBookmark,
  updateRecentZeroDocProgress,
} from '../../utils/zeroDocsStorage';
import { ZeroDocsReader, type PdfOutlineEntry } from './ZeroDocsReader';
const ZeroDocsToolkit = React.lazy(() =>
  import('./ZeroDocsToolkit').then((m) => ({ default: m.ZeroDocsToolkit }))
);

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface ActivePdfState {
  docId: string;
  name: string;
  fileSize: number;
  numPages: number;
  initialPage: number;
  initialZoom: number;
  pdfDoc: PDFDocumentProxy;
}

export interface ZeroDocsPanelProps {
  preferredDocId?: string;
  preferredPage?: number;
  onActiveDocChange?: (doc: { docId: string; name: string; page: number } | null) => void;
}

export const ZeroDocsPanel: React.FC<ZeroDocsPanelProps> = ({
  preferredDocId,
  preferredPage,
  onActiveDocChange,
}) => {
  const { isBrutalist, isMaterial } = useInterfaceStyle();
  const docsTokens = getZeroSuiteThemeTokens('docs', isBrutalist, isMaterial);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfDocRef = useRef<PDFDocumentProxy | null>(null);

  const [panelView, setPanelView] = useState<'library' | 'toolkit'>('library');
  const [recentDocs, setRecentDocs] = useState<ZeroDocsRecentItem[]>(() => getRecentZeroDocs());
  const [activeDoc, setActiveDoc] = useState<ActivePdfState | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [readerPrefs, setReaderPrefs] = useState<ZeroDocsReaderPrefs>(() => getZeroDocsReaderPrefs());

  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(false);
  const [docError, setDocError] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [docNotes, setDocNotes] = useState<string>('');
  const [outlineItems, setOutlineItems] = useState<PdfOutlineEntry[]>([]);

  const disposeCurrentDocument = useCallback(async () => {
    const doc = pdfDocRef.current;
    if (doc) {
      pdfDocRef.current = null;
      try {
        await doc.cleanup();
      } catch {
        // Ignore cleanup errors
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

  const extractPdfOutline = useCallback(async (doc: PDFDocumentProxy): Promise<PdfOutlineEntry[]> => {
    try {
      const outline = await doc.getOutline();
      if (!outline || outline.length === 0) return [];
      const parsed: PdfOutlineEntry[] = [];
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
      meta: {
        name: string;
        fileSize: number;
        initialPage?: number;
        initialZoom?: number;
        skipCacheWrite?: boolean;
      }
    ) => {
      setIsLoadingDoc(true);
      setDocError('');
      await disposeCurrentDocument();

      try {
        // Copy buffer before transferring ownership to local pdf.worker
        const workerCopy = rawBuffer.slice(0);
        const loadingTask = pdfjsLib.getDocument({ data: workerCopy });
        const doc = await loadingTask.promise;
        pdfDocRef.current = doc;

        const docId = buildZeroDocsId(meta.name, meta.fileSize);
        const savedProgress = getZeroDocsFileProgress(docId);
        const startPage = clampZeroDocsPage(
          meta.initialPage ?? savedProgress?.lastPage ?? 1,
          doc.numPages
        );
        const startZoom = clampZeroDocsReaderZoom(
          meta.initialZoom ?? savedProgress?.scale ?? 1
        );

        setActiveDoc({
          docId,
          name: meta.name,
          fileSize: meta.fileSize,
          numPages: doc.numPages,
          initialPage: startPage,
          initialZoom: startZoom,
          pdfDoc: doc,
        });
        setCurrentPage(startPage);
        setBookmarks(getZeroDocsBookmarks(docId));
        setDocNotes(getZeroDocsNotes(docId));
        setOutlineItems([]);

        if (!meta.skipCacheWrite) {
          await cachePdfBytesOffline(docId, rawBuffer);
        }

        const updatedRecents = saveRecentZeroDoc({
          docId,
          name: meta.name,
          fileSize: meta.fileSize,
          pageCount: doc.numPages,
          lastPage: startPage,
          scale: startZoom,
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
        setDocError('Please select a valid .pdf document.');
        return;
      }
      haptics.tick(650);
      try {
        const bytes = await file.arrayBuffer();
        const docId = buildZeroDocsId(file.name, file.size);
        const saved = getZeroDocsFileProgress(docId);
        await openPdfBuffer(bytes, {
          name: file.name,
          fileSize: file.size,
          initialPage: saved?.lastPage ?? 1,
          initialZoom: saved?.scale ?? 1,
        });
      } catch {
        setDocError('Could not read file from storage.');
      }
    },
    [openPdfBuffer]
  );

  const handleOpenRecentDoc = useCallback(
    async (item: ZeroDocsRecentItem, overridePage?: number) => {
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
        initialPage: overridePage ?? item.lastPage,
        initialZoom: item.scale,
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

  // Auto-open paired workspace PDF when requested by ZERO Studio or ZeroBoard sticky
  useEffect(() => {
    if (!preferredDocId) return;
    if (activeDoc?.docId === preferredDocId) {
      if (preferredPage && preferredPage !== activeDoc.initialPage) {
        setActiveDoc((prev) => (prev ? { ...prev, initialPage: preferredPage } : prev));
      }
      return;
    }
    const match = getRecentZeroDocs().find((r) => r.docId === preferredDocId);
    if (!match) return;
    const timer = window.setTimeout(() => {
      void handleOpenRecentDoc(match, preferredPage);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [preferredDocId, preferredPage, activeDoc?.docId, activeDoc?.initialPage, handleOpenRecentDoc]);

  const handleToggleGapless = useCallback(() => {
    setReaderPrefs((prev) => {
      const next = { ...prev, gapless: !prev.gapless };
      saveZeroDocsReaderPrefs(next);
      return next;
    });
  }, []);

  const handleToggleNightInvert = useCallback(() => {
    setReaderPrefs((prev) => {
      const next = { ...prev, nightInvert: !prev.nightInvert };
      saveZeroDocsReaderPrefs(next);
      return next;
    });
  }, []);

  const handleToggleBookmark = useCallback(
    (page: number) => {
      if (!activeDoc) return;
      const next = toggleAndSaveZeroDocsBookmark(activeDoc.docId, page, activeDoc.numPages);
      setBookmarks(next);
    },
    [activeDoc]
  );

  const handleNotesChange = useCallback(
    (text: string) => {
      setDocNotes(text);
      if (activeDoc) {
        saveZeroDocsNotes(activeDoc.docId, text);
      }
    },
    [activeDoc]
  );

  const handleProgressChange = useCallback(
    (page: number, zoom: number) => {
      setCurrentPage(page);
      if (activeDoc) {
        setRecentDocs(updateRecentZeroDocProgress(activeDoc.docId, page, zoom));
      }
    },
    [activeDoc]
  );

  const handleCloseReader = useCallback(async () => {
    await disposeCurrentDocument();
    setActiveDoc(null);
  }, [disposeCurrentDocument]);

  const handleOpenGeneratedPdf = useCallback(
    (buffer: ArrayBuffer, name: string) => {
      setPanelView('library');
      void openPdfBuffer(buffer, {
        name,
        fileSize: buffer.byteLength,
        initialPage: 1,
        initialZoom: 1,
      });
    },
    [openPdfBuffer]
  );

  const primaryBtnStyle: React.CSSProperties = isBrutalist
    ? {
        backgroundColor: 'var(--nb-pop)',
        color: 'var(--nb-pop-ink)',
        border: '2px solid var(--nb-border-color)',
        boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
      }
    : ({
        backgroundColor: isMaterial ? docsTokens.solidBg : 'rgba(14, 165, 233, 0.22)',
        color: isMaterial ? docsTokens.onSolid : '#E0F2FE',
        border: isMaterial ? undefined : '1px solid rgba(14, 165, 233, 0.36)',
        boxShadow: isMaterial
          ? undefined
          : 'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 24px -4px rgba(0, 0, 0, 0.45)',
        '--btn-rim-color': '#0EA5E9',
      } as React.CSSProperties);

  return (
    <div
      className="flex flex-col gap-3 min-h-[65vh]"
      style={
        !isBrutalist && !isMaterial
          ? ({ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties)
          : undefined
      }
    >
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

      {/* Active ComicScreen-Style Reader */}
      {activeDoc ? (
        <ZeroDocsReader
          pdfDoc={activeDoc.pdfDoc}
          docId={activeDoc.docId}
          docName={activeDoc.name}
          numPages={activeDoc.numPages}
          initialPage={activeDoc.initialPage}
          initialZoom={activeDoc.initialZoom}
          gapless={readerPrefs.gapless}
          nightInvert={readerPrefs.nightInvert}
          bookmarks={bookmarks}
          outlineItems={outlineItems}
          docNotes={docNotes}
          onToggleGapless={handleToggleGapless}
          onToggleNightInvert={handleToggleNightInvert}
          onToggleBookmark={handleToggleBookmark}
          onNotesChange={handleNotesChange}
          onProgressChange={handleProgressChange}
          onClose={() => void handleCloseReader()}
        />
      ) : (
        <>
          {/* Mode Switcher: Reader Library vs Offline PDF Toolkit */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                haptics.tick(450);
                setPanelView('library');
              }}
              style={
                panelView === 'library' && !isBrutalist
                  ? ({
                      background: docsTokens.badgeBg,
                      border: `1px solid ${docsTokens.border}`,
                      color: docsTokens.badgeInk,
                      '--btn-rim-color': '#0EA5E9',
                    } as React.CSSProperties)
                  : ({ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties)
              }
              className={`min-h-[40px] px-3 py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer liquid-spring ${
                isBrutalist ? 'rounded-[14px]' : 'rounded-full'
              } ${
                panelView === 'library' ? (isBrutalist ? 'liquid-pill-active' : '') : 'liquid-pill-inactive'
              }`}
            >
              <BookOpen size={14} />
              <span>Reader &amp; Library</span>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tick(450);
                setPanelView('toolkit');
              }}
              style={
                panelView === 'toolkit' && !isBrutalist
                  ? ({
                      background: docsTokens.badgeBg,
                      border: `1px solid ${docsTokens.border}`,
                      color: docsTokens.badgeInk,
                      '--btn-rim-color': '#0EA5E9',
                    } as React.CSSProperties)
                  : ({ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties)
              }
              className={`min-h-[40px] px-3 py-2 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer liquid-spring ${
                isBrutalist ? 'rounded-[14px]' : 'rounded-full'
              } ${
                panelView === 'toolkit' ? (isBrutalist ? 'liquid-pill-active' : '') : 'liquid-pill-inactive'
              }`}
            >
              <Wrench size={14} />
              <span>PDF Toolkit</span>
            </button>
          </div>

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
                className="p-1 rounded-lg cursor-pointer shrink-0"
                style={{ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties}
              >
                <X size={13} />
              </button>
            </div>
          )}

          {panelView === 'toolkit' ? (
            <Suspense
              fallback={
                <div className="p-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  Loading PDF Toolkit...
                </div>
              }
            >
              <ZeroDocsToolkit
                recentDocs={recentDocs}
                onOpenGeneratedPdf={handleOpenGeneratedPdf}
              />
            </Suspense>
          ) : (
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
                className={`liquid-glass py-8 px-5 text-center space-y-3.5 transition-colors relative overflow-hidden ${
                  isBrutalist ? 'rounded-2xl' : 'rounded-[28px]'
                }`}
                style={{
                  borderStyle: isBrutalist ? 'solid' : 'dashed',
                  borderColor: isDragOver
                    ? docsTokens.text
                    : isBrutalist
                    ? 'var(--nb-border-color)'
                    : docsTokens.border,
                }}
              >
                <div
                  className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center liquid-squircle"
                  style={
                    !isBrutalist
                      ? {
                          color: docsTokens.badgeInk,
                          borderColor: docsTokens.border,
                          background: docsTokens.badgeBg,
                        }
                      : undefined
                  }
                >
                  {isLoadingDoc ? <Loader2 size={22} className="animate-spin" /> : <BookOpen size={22} />}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    <h3 className="text-base font-display font-bold" style={{ color: 'var(--text-primary)' }}>
                      ZeroDocs
                    </h3>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                      style={{
                        backgroundColor: docsTokens.badgeBg,
                        color: docsTokens.badgeInk,
                        border: `1px solid ${docsTokens.border}`,
                      }}
                    >
                      100% OFFLINE
                    </span>
                  </div>
                  <p className="text-xs max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Continuous vertical scroll reader with AMOLED night canvas, instant local resume, and built-in PDF tools.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <button
                    type="button"
                    disabled={isLoadingDoc}
                    onClick={() => {
                      haptics.tick(650);
                      fileInputRef.current?.click();
                    }}
                    className={`min-h-[44px] px-5 py-2.5 text-xs inline-flex items-center gap-2 cursor-pointer liquid-spring disabled:opacity-60 ${
                      isBrutalist ? 'rounded-[10px] font-extrabold' : 'rounded-full font-bold'
                    }`}
                    style={
                      isBrutalist
                        ? primaryBtnStyle
                        : ({
                            backgroundColor: docsTokens.solidBg,
                            color: docsTokens.onSolid,
                            boxShadow: isMaterial ? undefined : `0 6px 20px -4px ${docsTokens.softBg}`,
                            '--btn-rim-color': '#0EA5E9',
                          } as React.CSSProperties)
                    }
                  >
                    <FolderOpen size={15} />
                    <span>{isLoadingDoc ? 'Opening PDF...' : 'Open PDF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      haptics.tick(500);
                      setPanelView('toolkit');
                    }}
                    style={{ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties}
                    className="min-h-[44px] px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive liquid-spring"
                  >
                    <Wrench size={14} />
                    <span>PDF Tools</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                  <span
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono"
                    style={{
                      backgroundColor: 'var(--surface-tonal)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Continuous Vertical Scroll
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono"
                    style={{
                      backgroundColor: 'var(--surface-tonal)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    #000000 AMOLED Reader
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono"
                    style={{
                      backgroundColor: 'var(--surface-tonal)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Offline Auto-Resume
                  </span>
                </div>
              </div>

              {/* Recent PDFs (Offline Cached in IndexedDB) */}
              {recentDocs.length === 0 ? (
                <div
                  className="liquid-row p-5 text-center space-y-1.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <FileText size={20} className="mx-auto opacity-60" />
                  <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    No recent PDFs yet
                  </p>
                  <p className="text-[11px] leading-relaxed max-w-xs mx-auto">
                    Open any local PDF above to read offline in The Void and resume right where you left off.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    className="text-[10px] font-mono tracking-wider px-0.5 flex items-center justify-between"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span>RECENT DOCUMENTS ({recentDocs.length})</span>
                    <span>Resumes Last Page</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {recentDocs.map((item) => {
                      const pct =
                        item.pageCount > 0 ? Math.round((item.lastPage / item.pageCount) * 100) : 0;
                      return (
                        <div
                          key={item.docId}
                          className="liquid-row p-3 flex items-center justify-between gap-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => void handleOpenRecentDoc(item)}
                            data-no-rim="true"
                            className="min-w-0 flex-1 text-left flex items-center gap-2.5 cursor-pointer rounded-xl"
                          >
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 liquid-squircle"
                              style={
                                !isBrutalist
                                  ? {
                                      color: docsTokens.badgeInk,
                                      borderColor: docsTokens.border,
                                      background: docsTokens.badgeBg,
                                    }
                                  : undefined
                              }
                            >
                              <FileText size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-xs font-semibold truncate"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                {item.name}
                              </p>
                              <p
                                className="text-[10px] font-mono truncate mt-0.5"
                                style={{ color: docsTokens.text }}
                              >
                                Page {item.lastPage}/{item.pageCount} ({pct}%) •{' '}
                                {formatZeroDocsFileSize(item.fileSize)}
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
                            style={
                              {
                                color: 'var(--text-muted)',
                                '--btn-rim-color': '#F43F5E',
                              } as React.CSSProperties
                            }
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
          )}
        </>
      )}
    </div>
  );
};
