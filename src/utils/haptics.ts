/**
 * Tactile Sound & Web Haptics Engine for Zero
 * Uses JDSherbert's Ultimate UI SFX Pack via Web Audio API for crisp UI feedback,
 * paired with a continuous escalating charge hum for hold-to-lock.
 * Optimized for low CPU/battery load during continuous dial spinning:
 * - Throttles tick audio (>=45ms) & haptic vibrate (>=95ms) to avoid Binder/WebAudio flooding
 * - Automatically suspends shared AudioContext after idle delay so the audio thread sleeps
 */

import { playSfx, sfx, type SfxId } from './sfx';

function pickCursorSfx(frequency: number): { id: SfxId; playbackRate: number } {
  const clamped = Math.max(350, Math.min(1100, frequency));
  const rate = Math.max(0.88, Math.min(1.18, 0.88 + ((clamped - 350) / 750) * 0.3));

  if (clamped < 520) return { id: 'cursor1', playbackRate: rate };
  if (clamped < 640) return { id: 'cursor2', playbackRate: rate };
  if (clamped < 760) return { id: 'cursor3', playbackRate: rate };
  if (clamped < 880) return { id: 'cursor4', playbackRate: rate };
  return { id: 'cursor5', playbackRate: rate };
}

class HapticsEngine {
  private holdOsc: OscillatorNode | null = null;
  private holdFilter: BiquadFilterNode | null = null;
  private holdGain: GainNode | null = null;
  private lastTickAudioMs = 0;
  private lastTickVibrateMs = 0;

  constructor() {
    sfx.setKeepAliveCheck(() => this.holdOsc !== null);
  }

  // Dial Scrub / UI Click (throttled to prevent CPU/Binder saturation)
  tick(frequency = 900) {
    try {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();

      if (navigator.vibrate && now - this.lastTickVibrateMs >= 95) {
        this.lastTickVibrateMs = now;
        navigator.vibrate(5);
      }

      if (now - this.lastTickAudioMs < 45) return;
      this.lastTickAudioMs = now;

      const { id, playbackRate } = pickCursorSfx(frequency);
      playSfx(id, { volume: 0.45, playbackRate });
    } catch {
      // Audio autoplay blocked or unsupported
    }
  }

  // Heavy Detent / Confirm Select (e.g. Presets or 1-hour intervals)
  thud() {
    try {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (navigator.vibrate && now - this.lastTickVibrateMs >= 75) {
        this.lastTickVibrateMs = now;
        navigator.vibrate(16);
      }

      playSfx('select1', { volume: 0.55 });
    } catch {
      // Ignored
    }
  }

  // Rejection / Anti-Tamper Error
  reject() {
    try {
      if (navigator.vibrate) navigator.vibrate([40, 50, 60]);
      playSfx('error1', { volume: 0.65 });
    } catch {
      // Ignored
    }
  }

  // Escalating hold-to-lock hum (starts at 110Hz, rises to 600Hz over 3s)
  startHoldCharge() {
    try {
      if (navigator.vibrate) navigator.vibrate([15, 60, 20, 60, 30, 60, 40]);
      const ctx = sfx.getContext();
      if (!ctx) return;

      this.stopHoldCharge();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 3.0);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 3.0);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 3.0);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      this.holdOsc = osc;
      this.holdFilter = filter;
      this.holdGain = gain;
    } catch {
      // Ignored
    }
  }

  stopHoldCharge() {
    try {
      if (this.holdOsc) {
        this.holdOsc.stop();
        this.holdOsc.disconnect();
        this.holdOsc = null;
      }
      if (this.holdFilter) {
        this.holdFilter.disconnect();
        this.holdFilter = null;
      }
      if (this.holdGain) {
        this.holdGain.disconnect();
        this.holdGain = null;
      }
      sfx.scheduleIdleSuspend();
    } catch {
      // Ignored
    }
  }

  // Ignition Lock Engaged
  lockEngaged() {
    try {
      this.stopHoldCharge();
      if (navigator.vibrate) navigator.vibrate([60, 40, 100]);
      playSfx('select2', { volume: 0.7 });
    } catch {
      // Ignored
    }
  }

  // Parachute Deployed / Escape Sound
  parachuteDeploy() {
    try {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      playSfx('cancel2', { volume: 0.65 });
    } catch {
      // Ignored
    }
  }

  // Milestone / Celebration sound
  milestoneChime() {
    try {
      if (navigator.vibrate) navigator.vibrate([40, 40, 60, 40, 100]);
      playSfx('popupOpen1', { volume: 0.7 });
    } catch {
      // Ignored
    }
  }

  popupOpen() {
    playSfx('popupOpen1', { volume: 0.55 });
  }

  popupClose() {
    playSfx('popupClose1', { volume: 0.55 });
  }

  swipe(variant: 1 | 2 = 1) {
    playSfx(variant === 1 ? 'swipe1' : 'swipe2', { volume: 0.6 });
  }

  cancel(variant: 1 | 2 = 1) {
    playSfx(variant === 1 ? 'cancel1' : 'cancel2', { volume: 0.6 });
  }
}

export const haptics = new HapticsEngine();
