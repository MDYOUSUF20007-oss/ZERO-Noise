/**
 * JDSherbert Ultimate UI SFX Pack Audio Engine
 * Loads, decodes, and plays bundled MP3 UI sound effects via Web Audio API
 * for zero-latency overlapping playback, low CPU/battery usage, and automatic idle suspend.
 */

import cancel1Url from '../assets/sfx/cancel-1.mp3';
import cancel2Url from '../assets/sfx/cancel-2.mp3';
import cursor1Url from '../assets/sfx/cursor-1.mp3';
import cursor2Url from '../assets/sfx/cursor-2.mp3';
import cursor3Url from '../assets/sfx/cursor-3.mp3';
import cursor4Url from '../assets/sfx/cursor-4.mp3';
import cursor5Url from '../assets/sfx/cursor-5.mp3';
import error1Url from '../assets/sfx/error-1.mp3';
import popupClose1Url from '../assets/sfx/popup-close-1.mp3';
import popupOpen1Url from '../assets/sfx/popup-open-1.mp3';
import select1Url from '../assets/sfx/select-1.mp3';
import select2Url from '../assets/sfx/select-2.mp3';
import swipe1Url from '../assets/sfx/swipe-1.mp3';
import swipe2Url from '../assets/sfx/swipe-2.mp3';

export type SfxId =
  | 'cancel1'
  | 'cancel2'
  | 'cursor1'
  | 'cursor2'
  | 'cursor3'
  | 'cursor4'
  | 'cursor5'
  | 'error1'
  | 'popupClose1'
  | 'popupOpen1'
  | 'select1'
  | 'select2'
  | 'swipe1'
  | 'swipe2';

const SFX_URLS: Record<SfxId, string> = {
  cancel1: cancel1Url,
  cancel2: cancel2Url,
  cursor1: cursor1Url,
  cursor2: cursor2Url,
  cursor3: cursor3Url,
  cursor4: cursor4Url,
  cursor5: cursor5Url,
  error1: error1Url,
  popupClose1: popupClose1Url,
  popupOpen1: popupOpen1Url,
  select1: select1Url,
  select2: select2Url,
  swipe1: swipe1Url,
  swipe2: swipe2Url,
};

export interface PlaySfxOptions {
  volume?: number;
  playbackRate?: number;
}

class SfxEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxId, AudioBuffer>();
  private loading = new Map<SfxId, Promise<AudioBuffer | null>>();
  private idleSuspendTimer: ReturnType<typeof setTimeout> | null = null;
  private keepAliveCheck: (() => boolean) | null = null;
  private preloaded = false;

  /**
   * Register a predicate that prevents idle AudioContext suspension while a continuous sound is active.
   */
  public setKeepAliveCheck(check: () => boolean): void {
    this.keepAliveCheck = check;
  }

  public scheduleIdleSuspend(): void {
    if (this.idleSuspendTimer) {
      clearTimeout(this.idleSuspendTimer);
    }
    this.idleSuspendTimer = setTimeout(() => {
      this.idleSuspendTimer = null;
      if (this.keepAliveCheck?.()) return;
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
        const res = await fetch(SFX_URLS[id]);
        if (!res.ok) return null;
        const arrayBuf = await res.arrayBuffer();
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

  /**
   * Warm up the AudioContext and decode all SFX buffers into memory.
   */
  public preload(): void {
    const ctx = this.getContext();
    if (!ctx || this.preloaded) return;
    this.preloaded = true;
    for (const id of Object.keys(SFX_URLS) as SfxId[]) {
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
        // Drop stale queued sounds (e.g., if decoding took >350ms during rapid scrubbing)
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
