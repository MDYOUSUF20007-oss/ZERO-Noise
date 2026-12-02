import { PDFDocument, degrees } from 'pdf-lib';
import { normalizePageRotation, type PageRotationDegrees } from './zeroDocsPolicy';

export interface ZeroDocsInputPdf {
  name: string;
  bytes: ArrayBuffer;
}

export interface ZeroDocsInputImage {
  name: string;
  mimeType: string;
  bytes: ArrayBuffer;
}

export interface ZeroDocsReorderRotateItem {
  sourcePageIndex: number; // 0-indexed page in source PDF
  rotateDegrees: PageRotationDegrees;
}

export async function mergePdfBuffers(
  inputs: readonly ZeroDocsInputPdf[]
): Promise<{ bytes: Uint8Array; totalPages: number }> {
  if (inputs.length < 2) {
    throw new Error('Select at least 2 PDF files to merge.');
  }

  const merged = await PDFDocument.create();
  for (const item of inputs) {
    const src = await PDFDocument.load(item.bytes);
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
  }

  merged.setProducer('ZeroDocs Offline PDF Engine');
  merged.setCreator('ZeroDocs');
  const bytes = await merged.save();
  return { bytes, totalPages: merged.getPageCount() };
}

export async function extractPdfPages(
  sourceBytes: ArrayBuffer,
  pagesOneBased: readonly number[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (pagesOneBased.length === 0) {
    throw new Error('Choose at least one page to extract.');
  }

  const src = await PDFDocument.load(sourceBytes);
  const total = src.getPageCount();
  const zeroBased = pagesOneBased.map((p) => {
    if (p < 1 || p > total) {
      throw new Error(`Page ${p} is out of bounds (1-${total}).`);
    }
    return p - 1;
  });

  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, zeroBased);
  for (const page of copied) {
    out.addPage(page);
  }

  out.setProducer('ZeroDocs Offline PDF Engine');
  out.setCreator('ZeroDocs');
  const bytes = await out.save();
  return { bytes, pageCount: out.getPageCount() };
}

async function rasterizeImageToPngBytes(bytes: ArrayBuffer, mimeType: string): Promise<Uint8Array> {
  const blob = new Blob([bytes], { type: mimeType || 'image/png' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file.'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, img.naturalWidth || img.width);
    canvas.height = Math.max(1, img.naturalHeight || img.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');
    ctx.drawImage(img, 0, 0);
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('PNG conversion failed.'))),
        'image/png'
      );
    });
    const pngBuf = await pngBlob.arrayBuffer();
    return new Uint8Array(pngBuf);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function imagesToPdf(
  images: readonly ZeroDocsInputImage[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (images.length === 0) {
    throw new Error('Select at least one JPG or PNG image.');
  }

  const out = await PDFDocument.create();

  for (const item of images) {
    const lowerName = item.name.toLowerCase();
    const isJpeg = item.mimeType === 'image/jpeg' || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg');
    const isPng = item.mimeType === 'image/png' || lowerName.endsWith('.png');

    let embedded;
    try {
      if (isJpeg) {
        embedded = await out.embedJpg(item.bytes);
      } else if (isPng) {
        embedded = await out.embedPng(item.bytes);
      } else {
        const pngBytes = await rasterizeImageToPngBytes(item.bytes, item.mimeType);
        embedded = await out.embedPng(pngBytes);
      }
    } catch {
      // Fallback for non-standard JPEG/PNG encodings via local canvas rasterization
      const pngBytes = await rasterizeImageToPngBytes(item.bytes, item.mimeType);
      embedded = await out.embedPng(pngBytes);
    }

    const width = Math.max(1, embedded.width);
    const height = Math.max(1, embedded.height);
    const page = out.addPage([width, height]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  out.setProducer('ZeroDocs Offline PDF Engine');
  out.setCreator('ZeroDocs');
  const bytes = await out.save();
  return { bytes, pageCount: out.getPageCount() };
}

export async function rotateAndReorderPdf(
  sourceBytes: ArrayBuffer,
  plan: readonly ZeroDocsReorderRotateItem[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (plan.length === 0) {
    throw new Error('Keep at least one page in the document.');
  }

  const src = await PDFDocument.load(sourceBytes);
  const total = src.getPageCount();
  const out = await PDFDocument.create();

  const indices = plan.map((item) => {
    if (item.sourcePageIndex < 0 || item.sourcePageIndex >= total) {
      throw new Error(`Invalid source page index ${item.sourcePageIndex + 1}.`);
    }
    return item.sourcePageIndex;
  });

  const copied = await out.copyPages(src, indices);
  copied.forEach((page, i) => {
    const delta = normalizePageRotation(plan[i].rotateDegrees);
    if (delta !== 0) {
      const currentAngle = page.getRotation().angle || 0;
      page.setRotation(degrees((currentAngle + delta) % 360));
    }
    out.addPage(page);
  });

  out.setProducer('ZeroDocs Offline PDF Engine');
  out.setCreator('ZeroDocs');
  const bytes = await out.save();
  return { bytes, pageCount: out.getPageCount() };
}
