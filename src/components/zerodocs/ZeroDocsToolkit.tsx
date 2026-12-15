import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  RotateCw,
  Scissors,
  Share2,
  Trash2,
  Wrench,
  X,
} from '../../icons';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';
import { getZeroSuiteThemeTokens } from '../../utils/zeroSuitePolicy';
import { haptics } from '../../utils/haptics';
import {
  formatZeroDocsFileSize,
  normalizePageRotation,
  parseZeroDocsPageRanges,
  reorderZeroDocsPages,
  type PageRotationDegrees,
  type ZeroDocsRecentItem,
} from '../../utils/zeroDocsPolicy';
import { loadCachedPdfBytes } from '../../utils/zeroDocsStorage';
import {
  extractPdfPages,
  imagesToPdf,
  mergePdfBuffers,
  rotateAndReorderPdf,
} from '../../utils/zeroDocsPdfTools';
import {
  sanitizePdfFileName,
  saveZeroDocsPdfToDevice,
  shareZeroDocsPdf,
} from '../../utils/zeroDocsFileExport';

export type ZeroDocsToolMode = 'merge' | 'split' | 'images' | 'organize';

interface QueuedPdfItem {
  id: string;
  name: string;
  size: number;
  bytes: ArrayBuffer;
}

interface QueuedImageItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  bytes: ArrayBuffer;
  previewUrl: string;
}

interface OrganizePageItem {
  id: string;
  sourcePageIndex: number; // 0-indexed
  originalPageNumber: number; // 1-indexed
  rotateDegrees: PageRotationDegrees;
  thumbnailUrl: string;
}

interface GeneratedPdfOutput {
  name: string;
  bytes: Uint8Array;
  pageCount: number;
}

export interface ZeroDocsToolkitProps {
  recentDocs: ZeroDocsRecentItem[];
  onOpenGeneratedPdf: (buffer: ArrayBuffer, name: string) => void;
}

export const ZeroDocsToolkit: React.FC<ZeroDocsToolkitProps> = ({
  recentDocs,
  onOpenGeneratedPdf,
}) => {
  const { isBrutalist, isMaterial } = useInterfaceStyle();
  const docsTokens = getZeroSuiteThemeTokens('docs', isBrutalist, isMaterial);

  const mergeInputRef = useRef<HTMLInputElement | null>(null);
  const splitInputRef = useRef<HTMLInputElement | null>(null);
  const imagesInputRef = useRef<HTMLInputElement | null>(null);
  const organizeInputRef = useRef<HTMLInputElement | null>(null);

  const [toolMode, setToolMode] = useState<ZeroDocsToolMode>('merge');
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [outputPdf, setOutputPdf] = useState<GeneratedPdfOutput | null>(null);
  const [outputNameInput, setOutputNameInput] = useState('ZeroDocs_Combined.pdf');

  // Tool 1: Merge PDFs
  const [mergeQueue, setMergeQueue] = useState<QueuedPdfItem[]>([]);

  // Tool 2: Split / Extract
  const [splitSource, setSplitSource] = useState<{ name: string; bytes: ArrayBuffer; totalPages: number } | null>(null);
  const [splitRangeInput, setSplitRangeInput] = useState('1-2');

  // Tool 3: Images to PDF
  const [imageQueue, setImageQueue] = useState<QueuedImageItem[]>([]);

  // Tool 4: Rotate & Reorder
  const [organizeSource, setOrganizeSource] = useState<{ name: string; bytes: ArrayBuffer; totalPages: number } | null>(null);
  const [organizePages, setOrganizePages] = useState<OrganizePageItem[]>([]);
  const [isRenderingThumbs, setIsRenderingThumbs] = useState(false);

  // Clean up object URLs on unmount
  const imageQueueRef = useRef<QueuedImageItem[]>([]);
  useEffect(() => {
    imageQueueRef.current = imageQueue;
  }, [imageQueue]);
  useEffect(() => {
    return () => {
      for (const img of imageQueueRef.current) {
        URL.revokeObjectURL(img.previewUrl);
      }
    };
  }, []);

  const primaryBtnClass = `min-h-[42px] px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer liquid-spring disabled:opacity-50 ${
    isBrutalist ? 'rounded-[10px] font-extrabold' : 'rounded-full font-bold'
  }`;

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

  const handleModeSwitch = (mode: ZeroDocsToolMode) => {
    haptics.tick(480);
    setToolMode(mode);
    setStatusMessage(null);
    setOutputPdf(null);
    if (mode === 'merge') setOutputNameInput('ZeroDocs_Merged.pdf');
    else if (mode === 'split') setOutputNameInput('ZeroDocs_Extracted.pdf');
    else if (mode === 'images') setOutputNameInput('ZeroDocs_Images.pdf');
    else setOutputNameInput('ZeroDocs_Edited.pdf');
  };

  const inspectPdfPageCount = async (bytes: ArrayBuffer): Promise<number> => {
    const copy = bytes.slice(0);
    const task = pdfjsLib.getDocument({ data: copy });
    const doc = await task.promise;
    const count = doc.numPages;
    await doc.cleanup().catch(() => undefined);
    await task.destroy().catch(() => undefined);
    return count;
  };

  // Generate compact JPEG thumbnails locally via pdfjs-dist without keeping canvases mounted
  const generateThumbnailsForOrganize = useCallback(async (name: string, bytes: ArrayBuffer) => {
    setIsRenderingThumbs(true);
    setStatusMessage(null);
    setOutputPdf(null);
    try {
      const copy = bytes.slice(0);
      const task = pdfjsLib.getDocument({ data: copy });
      const doc = await task.promise;
      const total = doc.numPages;
      setOrganizeSource({ name, bytes, totalPages: total });

      const maxPreviewPages = Math.min(total, 60);
      const items: OrganizePageItem[] = [];
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      for (let p = 1; p <= maxPreviewPages; p++) {
        const page = await doc.getPage(p);
        const vp1 = page.getViewport({ scale: 1 });
        const thumbScale = Math.min(0.45, 160 / Math.max(1, vp1.width));
        const vp = page.getViewport({ scale: thumbScale });
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        let thumbnailUrl = '';
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
          thumbnailUrl = canvas.toDataURL('image/jpeg', 0.72);
        }
        try {
          page.cleanup();
        } catch {
          // Ignore
        }
        items.push({
          id: `org-${p}-${Date.now()}`,
          sourcePageIndex: p - 1,
          originalPageNumber: p,
          rotateDegrees: 0,
          thumbnailUrl,
        });
      }

      for (let p = maxPreviewPages + 1; p <= total; p++) {
        items.push({
          id: `org-${p}-${Date.now()}`,
          sourcePageIndex: p - 1,
          originalPageNumber: p,
          rotateDegrees: 0,
          thumbnailUrl: '',
        });
      }

      canvas.width = 0;
      canvas.height = 0;
      await doc.cleanup().catch(() => undefined);
      await task.destroy().catch(() => undefined);

      setOrganizePages(items);
      setOutputNameInput(sanitizePdfFileName(name.replace(/\.pdf$/i, '') + '_edited.pdf'));
    } catch (err) {
      setStatusMessage({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to load PDF pages.',
      });
    } finally {
      setIsRenderingThumbs(false);
    }
  }, []);

  const handleAddMergeFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setStatusMessage(null);
    setOutputPdf(null);
    const added: QueuedPdfItem[] = [];
    for (const file of Array.from(files)) {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') continue;
      const bytes = await file.arrayBuffer();
      added.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        bytes,
      });
    }
    if (added.length === 0) {
      setStatusMessage({ kind: 'err', text: 'Please select valid .pdf files.' });
      return;
    }
    haptics.tick(600);
    setMergeQueue((prev) => [...prev, ...added]);
  };

  const handleLoadSplitFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setStatusMessage({ kind: 'err', text: 'Select a valid .pdf file.' });
      return;
    }
    setIsBusy(true);
    setStatusMessage(null);
    setOutputPdf(null);
    try {
      const bytes = await file.arrayBuffer();
      const totalPages = await inspectPdfPageCount(bytes);
      setSplitSource({ name: file.name, bytes, totalPages });
      setSplitRangeInput(totalPages > 1 ? `1-${Math.min(3, totalPages)}` : '1');
      setOutputNameInput(sanitizePdfFileName(file.name.replace(/\.pdf$/i, '') + '_split.pdf'));
      haptics.tick(600);
    } catch (err) {
      setStatusMessage({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not inspect PDF.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleLoadRecentIntoTool = async (item: ZeroDocsRecentItem, target: 'split' | 'organize' | 'merge') => {
    const cached = await loadCachedPdfBytes(item.docId);
    if (!cached) {
      setStatusMessage({
        kind: 'err',
        text: `"${item.name}" is not cached locally anymore. Pick it from storage.`,
      });
      return;
    }
    haptics.tick(580);
    if (target === 'merge') {
      setMergeQueue((prev) => [
        ...prev,
        {
          id: `${item.docId}-${Math.random().toString(36).slice(2, 7)}`,
          name: item.name,
          size: item.fileSize,
          bytes: cached,
        },
      ]);
      return;
    }
    if (target === 'split') {
      setIsBusy(true);
      try {
        const totalPages = await inspectPdfPageCount(cached);
        setSplitSource({ name: item.name, bytes: cached, totalPages });
        setSplitRangeInput(totalPages > 1 ? `1-${Math.min(3, totalPages)}` : '1');
        setOutputNameInput(sanitizePdfFileName(item.name.replace(/\.pdf$/i, '') + '_split.pdf'));
      } finally {
        setIsBusy(false);
      }
      return;
    }
    await generateThumbnailsForOrganize(item.name, cached);
  };

  const handleAddImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setStatusMessage(null);
    setOutputPdf(null);
    const added: QueuedImageItem[] = [];
    for (const file of Array.from(files)) {
      const lower = file.name.toLowerCase();
      const isImg =
        file.type === 'image/jpeg' ||
        file.type === 'image/png' ||
        lower.endsWith('.jpg') ||
        lower.endsWith('.jpeg') ||
        lower.endsWith('.png');
      if (!isImg) continue;
      const bytes = await file.arrayBuffer();
      const previewUrl = URL.createObjectURL(file);
      added.push({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        mimeType: file.type || (lower.endsWith('.png') ? 'image/png' : 'image/jpeg'),
        bytes,
        previewUrl,
      });
    }
    if (added.length === 0) {
      setStatusMessage({ kind: 'err', text: 'Select JPG or PNG image files.' });
      return;
    }
    haptics.tick(600);
    setImageQueue((prev) => [...prev, ...added]);
  };

  const splitParsed = useMemo(() => {
    if (!splitSource) return null;
    return parseZeroDocsPageRanges(splitRangeInput, splitSource.totalPages);
  }, [splitSource, splitRangeInput]);

  const runMerge = async () => {
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const res = await mergePdfBuffers(mergeQueue.map((q) => ({ name: q.name, bytes: q.bytes })));
      const fileName = sanitizePdfFileName(outputNameInput, 'ZeroDocs_Merged.pdf');
      setOutputPdf({ name: fileName, bytes: res.bytes, pageCount: res.totalPages });
      setStatusMessage({
        kind: 'ok',
        text: `Merged ${mergeQueue.length} PDFs (${res.totalPages} pages).`,
      });
      haptics.tick(720);
    } catch (err) {
      haptics.thud();
      setStatusMessage({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Merge failed.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const runSplit = async () => {
    if (!splitSource || !splitParsed || splitParsed.error) {
      setStatusMessage({
        kind: 'err',
        text: splitParsed?.error || 'Pick a PDF and valid page range.',
      });
      return;
    }
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const res = await extractPdfPages(splitSource.bytes, splitParsed.pages);
      const fileName = sanitizePdfFileName(outputNameInput, 'ZeroDocs_Extracted.pdf');
      setOutputPdf({ name: fileName, bytes: res.bytes, pageCount: res.pageCount });
      setStatusMessage({
        kind: 'ok',
        text: `Extracted ${res.pageCount} ${res.pageCount === 1 ? 'page' : 'pages'} locally.`,
      });
      haptics.tick(720);
    } catch (err) {
      haptics.thud();
      setStatusMessage({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Split failed.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const runImagesToPdf = async () => {
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const res = await imagesToPdf(
        imageQueue.map((img) => ({ name: img.name, mimeType: img.mimeType, bytes: img.bytes }))
      );
      const fileName = sanitizePdfFileName(outputNameInput, 'ZeroDocs_Images.pdf');
      setOutputPdf({ name: fileName, bytes: res.bytes, pageCount: res.pageCount });
      setStatusMessage({
        kind: 'ok',
        text: `Built ${res.pageCount}-page PDF from ${imageQueue.length} images.`,
      });
      haptics.tick(720);
    } catch (err) {
      haptics.thud();
      setStatusMessage({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Image to PDF conversion failed.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const runOrganizeSave = async () => {
    if (!organizeSource || organizePages.length === 0) return;
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const res = await rotateAndReorderPdf(
        organizeSource.bytes,
        organizePages.map((p) => ({
          sourcePageIndex: p.sourcePageIndex,
          rotateDegrees: p.rotateDegrees,
        }))
      );
      const fileName = sanitizePdfFileName(outputNameInput, 'ZeroDocs_Edited.pdf');
      setOutputPdf({ name: fileName, bytes: res.bytes, pageCount: res.pageCount });
      setStatusMessage({
        kind: 'ok',
        text: `Updated PDF ready (${res.pageCount} pages).`,
      });
      haptics.tick(720);
    } catch (err) {
      haptics.thud();
      setStatusMessage({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to save reordered PDF.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveOutputToDevice = async () => {
    if (!outputPdf) return;
    haptics.tick(620);
    const res = await saveZeroDocsPdfToDevice(outputPdf.bytes, outputPdf.name);
    setStatusMessage({ kind: res.ok ? 'ok' : 'err', text: res.message });
  };

  const handleShareOutput = async () => {
    if (!outputPdf) return;
    haptics.tick(620);
    const res = await shareZeroDocsPdf(outputPdf.bytes, outputPdf.name);
    setStatusMessage({ kind: res.ok ? 'ok' : 'err', text: res.message });
  };

  const handleOpenOutputInReader = () => {
    if (!outputPdf) return;
    haptics.tick(650);
    const copy = new Uint8Array(outputPdf.bytes.byteLength);
    copy.set(outputPdf.bytes);
    onOpenGeneratedPdf(copy.buffer, outputPdf.name);
  };

  return (
    <div
      className="space-y-3.5 animate-fadeIn"
      style={
        !isBrutalist && !isMaterial
          ? ({ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties)
          : undefined
      }
    >
      {/* Hidden native/web file pickers */}
      <input
        ref={mergeInputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleAddMergeFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={splitInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          void handleLoadSplitFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={imagesInputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleAddImages(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={organizeInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) {
            void picked.arrayBuffer().then((buf) => generateThumbnailsForOrganize(picked.name, buf));
          }
          e.target.value = '';
        }}
      />

      {/* Offline Toolkit Header & Sub-Tool Selector */}
      <div className="liquid-glass rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-xl liquid-squircle flex items-center justify-center shrink-0"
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
              <Wrench size={15} />
            </div>
            <div>
              <h3 className="text-sm font-display font-bold" style={{ color: 'var(--text-primary)' }}>
                ZeroDocs PDF Toolkit
              </h3>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                100% offline client-side processing • No uploads, no OCR
              </p>
            </div>
          </div>
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
            style={{
              backgroundColor: docsTokens.badgeBg,
              color: docsTokens.badgeInk,
              border: `1px solid ${docsTokens.border}`,
            }}
          >
            LOCAL ENGINE
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { id: 'merge' as const, label: 'Merge PDFs', icon: Layers },
            { id: 'split' as const, label: 'Split / Extract', icon: Scissors },
            { id: 'images' as const, label: 'Images to PDF', icon: ImageIcon },
            { id: 'organize' as const, label: 'Rotate & Order', icon: RotateCw },
          ].map((tool) => {
            const Icon = tool.icon;
            const active = toolMode === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleModeSwitch(tool.id)}
                style={
                  active && !isBrutalist
                    ? ({
                        background: docsTokens.badgeBg,
                        border: `1px solid ${docsTokens.border}`,
                        color: docsTokens.badgeInk,
                        '--btn-rim-color': '#0EA5E9',
                      } as React.CSSProperties)
                    : ({ '--btn-rim-color': '#0EA5E9' } as React.CSSProperties)
                }
                className={`min-h-[38px] px-2.5 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer liquid-spring rounded-[14px] ${
                  active ? (isBrutalist ? 'liquid-pill-active' : '') : 'liquid-pill-inactive'
                }`}
              >
                <Icon size={13} />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Banner */}
      {statusMessage && (
        <div
          className="p-3 rounded-2xl text-xs flex items-center justify-between gap-2 animate-fadeIn"
          style={{
            backgroundColor: 'var(--surface-tonal)',
            border: `1px solid ${statusMessage.kind === 'ok' ? 'var(--status-success)' : 'var(--status-danger)'}`,
            color: statusMessage.kind === 'ok' ? 'var(--status-success)' : 'var(--status-danger)',
          }}
        >
          <span className="flex items-center gap-1.5">
            {statusMessage.kind === 'ok' && <CheckCircle2 size={14} className="shrink-0" />}
            <span>{statusMessage.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss status"
            className="p-1 rounded-lg cursor-pointer shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* TOOL 1: MERGE PDFs */}
      {toolMode === 'merge' && (
        <div className="liquid-glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                Merge Multiple PDFs
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Pick 2 or more PDFs, reorder them, and combine into a single file.
              </p>
            </div>
            <button
              type="button"
              onClick={() => mergeInputRef.current?.click()}
              className="px-3 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive"
            >
              <FilePlus2 size={13} />
              <span>Add PDFs</span>
            </button>
          </div>

          {recentDocs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                Quick add cached:
              </span>
              {recentDocs.slice(0, 3).map((doc) => (
                <button
                  key={doc.docId}
                  type="button"
                  onClick={() => void handleLoadRecentIntoTool(doc, 'merge')}
                  className="px-2 py-0.5 text-[10px] font-mono cursor-pointer liquid-pill-inactive truncate max-w-[160px]"
                >
                  + {doc.name}
                </button>
              ))}
            </div>
          )}

          {mergeQueue.length > 0 ? (
            <div className="space-y-1.5">
              {mergeQueue.map((item, idx) => (
                <div key={item.id} className="liquid-row p-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0"
                      style={
                        isBrutalist
                          ? { backgroundColor: docsTokens.badgeBg, color: docsTokens.badgeInk }
                          : { backgroundColor: docsTokens.softBg, color: docsTokens.badgeInk }
                      }
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.name}
                      </p>
                      <p className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                        {formatZeroDocsFileSize(item.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => setMergeQueue((q) => reorderZeroDocsPages(q, idx, idx - 1))}
                      aria-label="Move PDF up"
                      className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-40"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === mergeQueue.length - 1}
                      onClick={() => setMergeQueue((q) => reorderZeroDocsPages(q, idx, idx + 1))}
                      aria-label="Move PDF down"
                      className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-40"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeQueue((q) => q.filter((x) => x.id !== item.id))}
                      aria-label="Remove PDF"
                      className="p-1.5 liquid-pill-inactive cursor-pointer"
                      style={{ color: 'var(--status-danger)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="liquid-inset p-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No PDFs queued yet. Tap &ldquo;Add PDFs&rdquo; to select files.
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap pt-1">
            <input
              type="text"
              value={outputNameInput}
              onChange={(e) => setOutputNameInput(e.target.value)}
              placeholder="Merged filename.pdf"
              aria-label="Merged output filename"
              className="flex-1 min-w-[160px] obsidian-input px-3 py-2 rounded-xl text-xs focus:outline-none"
            />
            <button
              type="button"
              disabled={isBusy || mergeQueue.length < 2}
              onClick={() => void runMerge()}
              className={primaryBtnClass}
              style={primaryBtnStyle}
            >
              {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Layers size={14} />}
              <span>{isBusy ? 'Merging...' : `Merge ${mergeQueue.length} PDFs`}</span>
            </button>
          </div>
        </div>
      )}

      {/* TOOL 2: SPLIT / EXTRACT PAGES */}
      {toolMode === 'split' && (
        <div className="liquid-glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                Split / Extract Pages
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Extract specific pages or ranges (e.g. 1-3, 5, 8-10) into a new PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => splitInputRef.current?.click()}
              className="px-3 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive"
            >
              <FileText size={13} />
              <span>{splitSource ? 'Change PDF' : 'Pick PDF'}</span>
            </button>
          </div>

          {recentDocs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                Cached:
              </span>
              {recentDocs.slice(0, 3).map((doc) => (
                <button
                  key={doc.docId}
                  type="button"
                  onClick={() => void handleLoadRecentIntoTool(doc, 'split')}
                  className="px-2 py-0.5 text-[10px] font-mono cursor-pointer liquid-pill-inactive truncate max-w-[160px]"
                >
                  {doc.name}
                </button>
              ))}
            </div>
          )}

          {splitSource ? (
            <div className="liquid-inset p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {splitSource.name}
                </span>
                <span className="font-mono text-[11px] shrink-0" style={{ color: docsTokens.text }}>
                  {splitSource.totalPages} pages
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase" style={{ color: 'var(--text-muted)' }}>
                  Page Ranges (1-{splitSource.totalPages})
                </label>
                <input
                  type="text"
                  value={splitRangeInput}
                  onChange={(e) => setSplitRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8-10"
                  className="w-full obsidian-input px-3 py-2 rounded-xl text-xs font-mono focus:outline-none"
                />
                {splitParsed?.error ? (
                  <p className="text-[11px]" style={{ color: 'var(--status-danger)' }}>
                    {splitParsed.error}
                  </p>
                ) : splitParsed ? (
                  <p className="text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>
                    Extracting {splitParsed.pages.length} {splitParsed.pages.length === 1 ? 'page' : 'pages'}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-2 flex-wrap pt-1">
                <input
                  type="text"
                  value={outputNameInput}
                  onChange={(e) => setOutputNameInput(e.target.value)}
                  placeholder="Extracted filename.pdf"
                  aria-label="Extracted output filename"
                  className="flex-1 min-w-[160px] obsidian-input px-3 py-2 rounded-xl text-xs focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isBusy || !splitParsed || Boolean(splitParsed.error)}
                  onClick={() => void runSplit()}
                  className={primaryBtnClass}
                  style={primaryBtnStyle}
                >
                  {isBusy ? <Loader2 size={14} className="animate-spin" /> : <Scissors size={14} />}
                  <span>{isBusy ? 'Extracting...' : 'Extract Pages'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="liquid-inset p-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Pick a PDF file to extract pages from.
            </div>
          )}
        </div>
      )}

      {/* TOOL 3: IMAGES TO PDF */}
      {toolMode === 'images' && (
        <div className="liquid-glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                Images to PDF
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Combine JPG and PNG photos or scans into a single PDF offline.
              </p>
            </div>
            <button
              type="button"
              onClick={() => imagesInputRef.current?.click()}
              className="px-3 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive"
            >
              <ImageIcon size={13} />
              <span>Add Images</span>
            </button>
          </div>

          {imageQueue.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {imageQueue.map((img, idx) => (
                <div key={img.id} className="liquid-row p-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={img.previewUrl}
                      alt={img.name}
                      className="w-10 h-12 rounded-lg object-cover shrink-0 border"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                        {idx + 1}. {img.name}
                      </p>
                      <p className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                        {formatZeroDocsFileSize(img.size)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => setImageQueue((q) => reorderZeroDocsPages(q, idx, idx - 1))}
                      aria-label="Move image up"
                      className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-40"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === imageQueue.length - 1}
                      onClick={() => setImageQueue((q) => reorderZeroDocsPages(q, idx, idx + 1))}
                      aria-label="Move image down"
                      className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-40"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(img.previewUrl);
                        setImageQueue((q) => q.filter((x) => x.id !== img.id));
                      }}
                      aria-label="Remove image"
                      className="p-1.5 liquid-pill-inactive cursor-pointer"
                      style={{ color: 'var(--status-danger)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="liquid-inset p-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No images selected. Pick JPG or PNG files to convert.
            </div>
          )}

          <div className="flex items-center gap-2 flex-wrap pt-1">
            <input
              type="text"
              value={outputNameInput}
              onChange={(e) => setOutputNameInput(e.target.value)}
              placeholder="Images filename.pdf"
              aria-label="Images PDF filename"
              className="flex-1 min-w-[160px] obsidian-input px-3 py-2 rounded-xl text-xs focus:outline-none"
            />
            <button
              type="button"
              disabled={isBusy || imageQueue.length === 0}
              onClick={() => void runImagesToPdf()}
              className={primaryBtnClass}
              style={primaryBtnStyle}
            >
              {isBusy ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
              <span>{isBusy ? 'Converting...' : `Convert ${imageQueue.length} Images`}</span>
            </button>
          </div>
        </div>
      )}

      {/* TOOL 4: ROTATE & REORDER PAGES */}
      {toolMode === 'organize' && (
        <div className="liquid-glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                Rotate &amp; Reorder Pages
              </h4>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Rotate individual pages by 90°, reorder sequence, or remove unwanted pages.
              </p>
            </div>
            <button
              type="button"
              onClick={() => organizeInputRef.current?.click()}
              className="px-3 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive"
            >
              <FileText size={13} />
              <span>{organizeSource ? 'Change PDF' : 'Pick PDF'}</span>
            </button>
          </div>

          {recentDocs.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                Cached:
              </span>
              {recentDocs.slice(0, 3).map((doc) => (
                <button
                  key={doc.docId}
                  type="button"
                  onClick={() => void handleLoadRecentIntoTool(doc, 'organize')}
                  className="px-2 py-0.5 text-[10px] font-mono cursor-pointer liquid-pill-inactive truncate max-w-[160px]"
                >
                  {doc.name}
                </button>
              ))}
            </div>
          )}

          {isRenderingThumbs ? (
            <div className="liquid-inset p-6 flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 size={16} className="animate-spin" style={{ color: docsTokens.text }} />
              <span>Generating page thumbnails...</span>
            </div>
          ) : organizeSource && organizePages.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-[340px] overflow-y-auto pr-1">
                {organizePages.map((pg, idx) => (
                  <div key={pg.id} className="liquid-inset p-2 flex flex-col items-center gap-1.5">
                    <div className="w-full flex items-center justify-between text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                      <span>#{idx + 1} (p.{pg.originalPageNumber})</span>
                      {pg.rotateDegrees !== 0 && (
                        <span style={{ color: docsTokens.text }}>{pg.rotateDegrees}°</span>
                      )}
                    </div>
                    <div className="w-full h-28 rounded-lg bg-black/40 flex items-center justify-center overflow-hidden">
                      {pg.thumbnailUrl ? (
                        <img
                          src={pg.thumbnailUrl}
                          alt={`Page ${pg.originalPageNumber}`}
                          className="max-w-full max-h-full object-contain transition-transform duration-150"
                          style={{ transform: `rotate(${pg.rotateDegrees}deg)` }}
                        />
                      ) : (
                        <span className="text-[11px] font-mono" style={{ color: '#e4e4e7' }}>
                          Page {pg.originalPageNumber}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-center gap-1 w-full">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => setOrganizePages((p) => reorderZeroDocsPages(p, idx, idx - 1))}
                        aria-label="Move page earlier"
                        className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-35"
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOrganizePages((prev) =>
                            prev.map((item) =>
                              item.id === pg.id
                                ? {
                                    ...item,
                                    rotateDegrees: normalizePageRotation(item.rotateDegrees + 90),
                                  }
                                : item
                            )
                          )
                        }
                        aria-label="Rotate page 90 degrees"
                        className="p-1.5 liquid-pill-inactive cursor-pointer"
                      >
                        <RotateCw size={11} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === organizePages.length - 1}
                        onClick={() => setOrganizePages((p) => reorderZeroDocsPages(p, idx, idx + 1))}
                        aria-label="Move page later"
                        className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-35"
                      >
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        disabled={organizePages.length <= 1}
                        onClick={() => setOrganizePages((prev) => prev.filter((item) => item.id !== pg.id))}
                        aria-label="Delete page"
                        className="p-1.5 liquid-pill-inactive cursor-pointer disabled:opacity-35"
                        style={{ color: 'var(--status-danger)', '--btn-rim-color': '#F43F5E' } as React.CSSProperties}
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap pt-1">
                <input
                  type="text"
                  value={outputNameInput}
                  onChange={(e) => setOutputNameInput(e.target.value)}
                  placeholder="Edited filename.pdf"
                  aria-label="Edited PDF filename"
                  className="flex-1 min-w-[160px] obsidian-input px-3 py-2 rounded-xl text-xs focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void runOrganizeSave()}
                  className={primaryBtnClass}
                  style={primaryBtnStyle}
                >
                  {isBusy ? <Loader2 size={14} className="animate-spin" /> : <RotateCw size={14} />}
                  <span>{isBusy ? 'Building...' : `Build PDF (${organizePages.length}p)`}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="liquid-inset p-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              Pick a PDF file to rotate or reorder its pages.
            </div>
          )}
        </div>
      )}

      {/* Generated PDF Export Actions (Save to Device / Share / Open in Reader) */}
      {outputPdf && (
        <div
          className="liquid-glass rounded-2xl p-4 space-y-3 animate-fadeIn"
          style={{ borderColor: docsTokens.border }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider font-bold" style={{ color: docsTokens.text }}>
                READY FOR DEVICE STORAGE
              </p>
              <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {outputPdf.name}
              </h4>
              <p className="text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>
                {outputPdf.pageCount} {outputPdf.pageCount === 1 ? 'page' : 'pages'} •{' '}
                {formatZeroDocsFileSize(outputPdf.bytes.byteLength)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => void handleSaveOutputToDevice()}
              className={primaryBtnClass}
              style={primaryBtnStyle}
            >
              <Download size={14} />
              <span>Save to Device</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShareOutput()}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive liquid-spring"
            >
              <Share2 size={14} />
              <span>Share PDF</span>
            </button>

            <button
              type="button"
              onClick={handleOpenOutputInReader}
              className="min-h-[42px] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer liquid-pill-inactive liquid-spring"
            >
              <BookOpen size={14} />
              <span>Open in ZeroDocs</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
