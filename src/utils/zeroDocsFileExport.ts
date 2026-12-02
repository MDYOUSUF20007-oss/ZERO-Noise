import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    parts.push(String.fromCharCode(...chunk));
  }
  return btoa(parts.join(''));
}

export function sanitizePdfFileName(raw: string, fallback = 'ZeroDocs_Export.pdf'): string {
  const withoutControl = Array.from((raw || '').trim())
    .map((ch) => (ch.charCodeAt(0) < 32 ? '_' : ch))
    .join('');
  const trimmed = withoutControl.replace(/[<>:"/\\|?*]+/g, '_');
  const base = trimmed || fallback;
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

export function triggerWebPdfDownload(bytes: Uint8Array, fileName: string): void {
  const safeName = sanitizePdfFileName(fileName);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function saveZeroDocsPdfToDevice(
  bytes: Uint8Array,
  fileName: string
): Promise<{ ok: boolean; locationLabel: string; uri?: string; message: string }> {
  const safeName = sanitizePdfFileName(fileName);

  if (!Capacitor.isNativePlatform()) {
    triggerWebPdfDownload(bytes, safeName);
    return {
      ok: true,
      locationLabel: 'Downloads',
      message: `Saved ${safeName} to browser downloads.`,
    };
  }

  const base64Data = uint8ArrayToBase64(bytes);
  const relativePath = `ZeroDocs/${safeName}`;

  // Try public Documents/ZeroDocs first (requesting permission if required on older Android)
  try {
    const perms = await Filesystem.checkPermissions();
    if (perms.publicStorage !== 'granted') {
      await Filesystem.requestPermissions().catch(() => undefined);
    }
    const res = await Filesystem.writeFile({
      path: relativePath,
      data: base64Data,
      directory: Directory.Documents,
      recursive: true,
    });
    return {
      ok: true,
      locationLabel: 'Documents/ZeroDocs',
      uri: res.uri,
      message: `Saved to Documents/ZeroDocs/${safeName}`,
    };
  } catch {
    // Fallback to app-scoped External or Data directory on strict scoped storage
    try {
      const res = await Filesystem.writeFile({
        path: relativePath,
        data: base64Data,
        directory: Directory.Data,
        recursive: true,
      });
      return {
        ok: true,
        locationLabel: 'App Storage (ZeroDocs)',
        uri: res.uri,
        message: `Saved ${safeName} to local ZeroDocs storage. Tap Share to export anywhere.`,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to write PDF to device storage.';
      return {
        ok: false,
        locationLabel: 'Storage',
        message: msg,
      };
    }
  }
}

export async function shareZeroDocsPdf(
  bytes: Uint8Array,
  fileName: string
): Promise<{ ok: boolean; message: string }> {
  const safeName = sanitizePdfFileName(fileName);

  if (!Capacitor.isNativePlatform()) {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const file = new File([copy.buffer], safeName, { type: 'application/pdf' });
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const nav = navigator as Navigator & { canShare?: (d?: ShareData) => boolean };
        if (!nav.canShare || nav.canShare({ files: [file] })) {
          await navigator.share({
            title: safeName,
            files: [file],
          });
          return { ok: true, message: `Shared ${safeName}.` };
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return { ok: false, message: 'Share cancelled.' };
        }
      }
    }
    triggerWebPdfDownload(bytes, safeName);
    return { ok: true, message: `Downloaded ${safeName}.` };
  }

  try {
    const base64Data = uint8ArrayToBase64(bytes);
    const cachePath = `ZeroDocs/${safeName}`;
    await Filesystem.writeFile({
      path: cachePath,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });
    const { uri } = await Filesystem.getUri({
      path: cachePath,
      directory: Directory.Cache,
    });
    await Share.share({
      title: safeName,
      files: [uri],
      dialogTitle: 'Export ZeroDocs PDF',
    });
    return { ok: true, message: `Ready to share ${safeName}.` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Could not open system share sheet.';
    return { ok: false, message: msg };
  }
}
