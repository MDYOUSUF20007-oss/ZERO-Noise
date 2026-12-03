/**
 * Zero UI & Ticket Tear SFX Audio Engine (JDSherbert + Pixabay UI SFX)
 * Decodes bundled inline MP3 sound effects directly into Web Audio API AudioBuffers
 * (zero network/fetch calls, 100% offline, zero-latency overlapping playback, automatic idle suspend).
 */

import cursor4DataUrl from '../assets/sfx/cursor-4.mp3?inline';
import swipe1DataUrl from '../assets/sfx/swipe-1.mp3?inline';
import uiClickSoftDataUrl from '../assets/sfx/ui-click-soft.mp3?inline';
import uiGlassPingDataUrl from '../assets/sfx/ui-glass-ping.mp3?inline';
import uiPopupOpenDataUrl from '../assets/sfx/ui-popup-open.mp3?inline';
import uiPopupCloseDataUrl from '../assets/sfx/ui-popup-close.mp3?inline';
import uiSwipeNavDataUrl from '../assets/sfx/ui-swipe-nav.mp3?inline';
import uiErrorPopDataUrl from '../assets/sfx/ui-error-pop.mp3?inline';

export type SfxId =
  | 'cursor4'
  | 'swipe1'
  | 'uiClickSoft'
  | 'uiGlassPing'
  | 'uiPopupOpen'
  | 'uiPopupClose'
  | 'uiSwipeNav'
  | 'uiErrorPop';

const SFX_DATA_URLS: Record<SfxId, string> = {
  cursor4: cursor4DataUrl,
  swipe1: swipe1DataUrl,
  uiClickSoft: uiClickSoftDataUrl,
  uiGlassPing: uiGlassPingDataUrl,
  uiPopupOpen: uiPopupOpenDataUrl,
  uiPopupClose: uiPopupCloseDataUrl,
  uiSwipeNav: uiSwipeNavDataUrl,
  uiErrorPop: uiErrorPopDataUrl,
};

function dataUrlToArrayBuffer(dataUrl: string): ArrayBuffer | null {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const base64 = dataUrl.slice(commaIdx + 1);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export interface PlaySfxOptions {
  volume?: number;
  playbackRate?: number;
}

class SfxEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxId, AudioBuffer>();
  private loading = new Map<SfxId, Promise<AudioBuffer | null>>();
  private idleSuspendTimer: ReturnType<typeof setTimeout> | null = null;
  private preloaded = false;

  public scheduleIdleSuspend(): void {
    if (this.idleSuspendTimer) {
      clearTimeout(this.idleSuspendTimer);
    }
    this.idleSuspendTimer = setTimeout(() => {
      this.idleSuspendTimer = null;
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }, 1800);
  }

  public getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx) {
      this.scheduleIdleSuspend();
    }
    return this.ctx;
  }

  private async loadBuffer(id: SfxId, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(id);
    if (cached) return cached;

    const existing = this.loading.get(id);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const arrayBuf = dataUrlToArrayBuffer(SFX_DATA_URLS[id]);
        if (!arrayBuf) return null;
        const decoded = await ctx.decodeAudioData(arrayBuf);
        this.buffers.set(id, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loading.delete(id);
      }
    })();

    this.loading.set(id, promise);
    return promise;
  }

  public preload(): void {
    const ctx = this.getContext();
    if (!ctx || this.preloaded) return;
    this.preloaded = true;
    for (const id of Object.keys(SFX_DATA_URLS) as SfxId[]) {
      void this.loadBuffer(id, ctx);
    }
  }

  private playBuffer(
    ctx: AudioContext,
    buffer: AudioBuffer,
    options?: PlaySfxOptions
  ): void {
    try {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      if (options?.playbackRate !== undefined) {
        source.playbackRate.setValueAtTime(options.playbackRate, ctx.currentTime);
      }

      const gain = ctx.createGain();
      const volume = Math.max(0, Math.min(1, options?.volume ?? 0.65));
      gain.gain.setValueAtTime(volume, ctx.currentTime);

      source.connect(gain);
      gain.connect(ctx.destination);

      source.onended = () => {
        try {
          source.disconnect();
        } catch {
          // Ignored
        }
        try {
          gain.disconnect();
        } catch {
          // Ignored
        }
      };

      this.scheduleIdleSuspend();
      source.start();
    } catch {
      // Ignored
    }
  }

  public play(id: SfxId, options?: PlaySfxOptions): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      if (!this.preloaded) {
        this.preload();
      }

      const cached = this.buffers.get(id);
      if (cached) {
        this.playBuffer(ctx, cached, options);
        return;
      }

      const requestedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      void this.loadBuffer(id, ctx).then((buffer) => {
        if (!buffer) return;
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        if (now - requestedAt > 350) return;
        this.playBuffer(ctx, buffer, options);
      });
    } catch {
      // Audio autoplay blocked or unsupported
    }
  }
}

export const sfx = new SfxEngine();

export const playSfx = (id: SfxId, options?: PlaySfxOptions): void => {
  sfx.play(id, options);
};

export const preloadSfx = (): void => {
  sfx.preload();
};
