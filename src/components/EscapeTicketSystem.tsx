import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import type { ParachuteMetrics, ZeroProfile } from '../types';
import { haptics } from '../utils/haptics';
import './EscapeTicketSystem.css';

export interface EscapeTicketDockButtonProps {
  ticketCount?: number;
  onOpen: () => void;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  isAero?: boolean;
}

const ACCENT_COLOR_MAP: Record<string, string> = {
  crimson: '#F43F5E',
  emerald: '#10B981',
  silver: '#E2E8F0',
  azure: '#0EA5E9',
  cyan: '#00F0FF',
  amber: '#F59E0B',
  purple: '#A855F7',
  indigo: '#6366F1',
  lime: '#84CC16',
};

function getTicketThemeMode(explicitIsAero?: boolean) {
  const docEl = typeof document !== 'undefined' ? document.documentElement : null;
  const docTheme = docEl?.getAttribute('data-theme');
  const docStyle = docEl?.getAttribute('data-interface-style');
  const matMode = docEl?.getAttribute('data-material-mode');
  const isMaterial =
    Boolean(explicitIsAero) ||
    docTheme === 'material' ||
    docTheme === 'aero' ||
    docTheme === 'dusk' ||
    docStyle === 'aero' ||
    docStyle === 'dusk';
  const isMaterialDark =
    isMaterial &&
    ((docTheme === 'material' && matMode === 'dark') ||
      docTheme === 'dusk' ||
      docStyle === 'dusk');
  const isMaterialLight = isMaterial && !isMaterialDark;
  return { isMaterial, isMaterialLight, isMaterialDark };
}

function resolveTicketAccent(explicitAccent?: string, isMaterial?: boolean): string {
  if (explicitAccent && explicitAccent.trim().length > 0) return explicitAccent.trim();
  if (typeof document !== 'undefined') {
    const activeAccentAttr = document.documentElement.getAttribute('data-accent');
    if (activeAccentAttr && ACCENT_COLOR_MAP[activeAccentAttr]) {
      return ACCENT_COLOR_MAP[activeAccentAttr];
    }
    const cssVarHex = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-hex')
      .trim();
    if (cssVarHex && cssVarHex.startsWith('#')) return cssVarHex;
    const cssVar = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent-primary')
      .trim();
    if (cssVar && cssVar.startsWith('#')) return cssVar;
  }
  return isMaterial ? '#E69F86' : '#F43F5E';
}

function isLightHex(hex: string): boolean {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return false;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.72;
}

/**
 * Clean, sculptural dock chip for the active focus Void screen.
 * Mirrors the geometry of its sibling controls without floating overlap or noisy vectors.
 */
export const EscapeTicketDockButton: React.FC<EscapeTicketDockButtonProps> = React.memo(
  ({
    ticketCount = 0,
    onOpen,
    accentColor: explicitAccent,
    className = '',
    style,
    isAero = false,
  }) => {
    const { isMaterial, isMaterialLight, isMaterialDark } = getTicketThemeMode(isAero);
    if (!ticketCount || ticketCount <= 0) return null;

    const primaryAccent = resolveTicketAccent(explicitAccent, isMaterial);
    const chipTextColor = isLightHex(primaryAccent) ? '#0F172A' : '#FFFFFF';

    return (
      <button
        type="button"
        onClick={() => {
          haptics.tick(600);
          onOpen();
        }}
        aria-label={`Open Emergency Pass (${ticketCount} available)`}
        className={`zn-dock-ticket-btn ${
          isMaterial ? 'zn-dock-ticket-btn--material' : ''
        } ${className}`}
        style={{
          ...style,
          borderColor: isMaterial
            ? 'var(--md-sys-color-outline-variant)'
            : `${primaryAccent}44`,
          backgroundColor: isMaterial
            ? 'var(--md-sys-color-surface-container-high)'
            : isMaterialDark
            ? '#2C314C'
            : undefined,
        }}
      >
        <span
          className="zn-dock-ticket-icon"
          style={{
            backgroundColor: isMaterialLight
              ? 'rgba(230, 159, 134, 0.20)'
              : `${primaryAccent}22`,
            color: primaryAccent,
          }}
        >
          <Ticket size={14} strokeWidth={2.2} />
        </span>

        <span
          className="text-xs font-sans font-semibold tracking-tight whitespace-nowrap"
          style={{
            color: isMaterial
              ? 'var(--md-sys-color-on-surface)'
              : isMaterialLight
              ? '#353B5B'
              : '#F8FAFC',
          }}
        >
          Escape Pass
        </span>

        <span
          className="zn-dock-ticket-count"
          style={{
            backgroundColor: primaryAccent,
            color: chipTextColor,
          }}
        >
          ×{ticketCount}
        </span>
      </button>
    );
  }
);

EscapeTicketDockButton.displayName = 'EscapeTicketDockButton';

export interface EscapeTicketModalProps {
  isOpen: boolean;
  ticketCount?: number;
  onClose: () => void;
  onEscapeConfirmed?: () => void;
  accentColor?: string;
  isAero?: boolean;
  parachuteMetrics?: Partial<ParachuteMetrics>;
  profile?: Partial<ZeroProfile> | null;
  isZeroSupporter?: boolean;
  hasClaimedFirstTimeParachute?: boolean;
  hasClaimedFirstDonationParachute?: boolean;
  onOpenProfile?: () => void;
  onOpenSupport?: () => void;
  onOpenInsights?: () => void;
}

const SLIDE_UNLOCK_THRESHOLD = 0.84;

export const EscapeTicketModal: React.FC<EscapeTicketModalProps> = (props) => {
  if (!props.isOpen) return null;
  return <EscapeTicketModalInner {...props} />;
};

const EscapeTicketModalInner: React.FC<EscapeTicketModalProps> = ({
  isOpen,
  ticketCount,
  onClose,
  onEscapeConfirmed,
  accentColor: explicitAccent,
  isAero = false,
  parachuteMetrics,
  isZeroSupporter = false,
  hasClaimedFirstTimeParachute = false,
  onOpenProfile,
  onOpenSupport,
  onOpenInsights,
}) => {
  const { isMaterial, isMaterialLight, isMaterialDark } = getTicketThemeMode(isAero);
  const primaryAccent = resolveTicketAccent(explicitAccent, isMaterial);
  const onAccentColor = isLightHex(primaryAccent) ? '#0F172A' : '#FFFFFF';

  const isRedeemMode = Boolean(onEscapeConfirmed);
  const effectiveTicketCount = ticketCount ?? parachuteMetrics?.currentBalance ?? 0;
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(parachuteMetrics?.progressPercentage ?? 0))
  );
  const lifetimeEarned = parachuteMetrics?.lifetimeEarnedParachutes ?? effectiveTicketCount;
  const nextHoursRemaining =
    typeof parachuteMetrics?.hoursUntilNextParachute === 'number'
      ? Math.max(0, parachuteMetrics.hoursUntilNextParachute).toFixed(1)
      : '35.0';

  const [tearProgress, setTearProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'sliding' | 'detached'>('idle');
  const [trackTravelPx, setTrackTravelPx] = useState(252);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackTravelRef = useRef(252);
  const pointerStartXRef = useRef(0);
  const progressRef = useRef(0);
  const lastNotchRef = useRef(0);
  const rafSpringRef = useRef<number | null>(null);
  const detachTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const phaseRef = useRef<'idle' | 'sliding' | 'detached'>('idle');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      if (rafSpringRef.current !== null) cancelAnimationFrame(rafSpringRef.current);
      if (detachTimerRef.current !== null) window.clearTimeout(detachTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phaseRef.current !== 'detached') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const ensureAudioCtx = useCallback((): AudioContext | null => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playPerforationTick = useCallback(
    (progress: number) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920 + progress * 540, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.015);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.018);
      } catch {
        // Ignore restricted audio
      }
    },
    [ensureAudioCtx]
  );

  const playDetachSnap = useCallback(() => {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // Ignore
    }
  }, [ensureAudioCtx]);

  const commitDetach = useCallback(() => {
    if (phaseRef.current === 'detached') return;
    phaseRef.current = 'detached';
    setPhase('detached');
    progressRef.current = 1;
    setTearProgress(1);
    setIsDragging(false);
    playDetachSnap();
    haptics.parachuteDeploy();

    detachTimerRef.current = window.setTimeout(() => {
      if (onEscapeConfirmed) {
        onEscapeConfirmed();
      } else {
        onClose();
      }
    }, 640);
  }, [playDetachSnap, onEscapeConfirmed, onClose]);

  // Smooth spring-back only while resetting from an incomplete slide
  useEffect(() => {
    if (isDragging || phase !== 'sliding') return;
    if (progressRef.current <= 0) {
      setPhase('idle');
      return;
    }

    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.max(0.25, Math.min(2, (now - last) / 16.667));
      last = now;
      const next = progressRef.current * Math.pow(0.76, dt);
      if (next < 0.01) {
        progressRef.current = 0;
        setTearProgress(0);
        setPhase('idle');
        lastNotchRef.current = 0;
        return;
      }
      progressRef.current = next;
      setTearProgress(next);
      rafSpringRef.current = requestAnimationFrame(step);
    };

    rafSpringRef.current = requestAnimationFrame(step);
    return () => {
      if (rafSpringRef.current !== null) cancelAnimationFrame(rafSpringRef.current);
    };
  }, [isDragging, phase]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(120, Math.round(el.getBoundingClientRect().width - 52));
      trackTravelRef.current = next;
      setTrackTravelPx(next);
    };
    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [isOpen, isRedeemMode, effectiveTicketCount]);

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isRedeemMode || effectiveTicketCount <= 0 || phaseRef.current === 'detached') return;
    ensureAudioCtx();
    e.currentTarget.setPointerCapture(e.pointerId);
    const measured = Math.max(120, Math.round(e.currentTarget.getBoundingClientRect().width - 52));
    trackTravelRef.current = measured;
    setTrackTravelPx(measured);
    setIsDragging(true);
    setPhase('sliding');
    pointerStartXRef.current = e.clientX - progressRef.current * measured;
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || phaseRef.current === 'detached') return;
    const travel = trackTravelRef.current || 240;
    const clamped = Math.max(0, Math.min(1, (e.clientX - pointerStartXRef.current) / travel));
    progressRef.current = clamped;
    setTearProgress(clamped);

    const notch = Math.floor(clamped * 10);
    if (notch > lastNotchRef.current) {
      lastNotchRef.current = notch;
      playPerforationTick(clamped);
      haptics.tick(180);
    }

    if (clamped >= SLIDE_UNLOCK_THRESHOLD) {
      commitDetach();
    }
  };

  const handleTrackPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (progressRef.current >= SLIDE_UNLOCK_THRESHOLD) {
      commitDetach();
    }
  };

  // Surface tokens aligned with ZERO Material Day / Night Dusk / Liquid Glass
  const cardSurface = isMaterialLight
    ? '#FAF7F4'
    : isMaterialDark
    ? '#282C44'
    : '#0C101B';
  const stubSurface = isMaterialLight
    ? '#F1EBE4'
    : isMaterialDark
    ? '#21253A'
    : '#080B13';
  const cardBorder = isMaterialLight
    ? 'rgba(53, 59, 91, 0.14)'
    : isMaterialDark
    ? 'rgba(243, 237, 232, 0.14)'
    : 'rgba(255, 255, 255, 0.12)';
  const textPrimary = isMaterialLight ? '#23283F' : '#F8FAFC';
  const textSecondary = isMaterialLight
    ? 'rgba(35, 40, 63, 0.68)'
    : 'rgba(226, 232, 240, 0.68)';
  const textMuted = isMaterialLight
    ? 'rgba(35, 40, 63, 0.46)'
    : 'rgba(226, 232, 240, 0.44)';
  const trackBg = isMaterialLight
    ? 'rgba(35, 40, 63, 0.08)'
    : 'rgba(255, 255, 255, 0.06)';
  const overlayBgClass = isMaterialLight
    ? 'zn-pass-overlay zn-pass-overlay--light'
    : isMaterialDark
    ? 'zn-pass-overlay zn-pass-overlay--material-dark'
    : 'zn-pass-overlay';

  const isDetached = phase === 'detached';
  const thumbTravelPx = tearProgress * trackTravelPx;

  return (
    <div
      className={overlayBgClass}
      role="dialog"
      aria-modal="true"
      aria-label="Emergency Escape Pass"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDetached) {
          onClose();
        }
      }}
    >
      <div className="zn-pass-shell">
        {/* Minimal Top Header */}
        <div className="zn-pass-topbar">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor: primaryAccent,
                boxShadow: `0 0 8px ${primaryAccent}`,
              }}
            />
            <span
              className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase"
              style={{ color: textSecondary }}
            >
              {isRedeemMode ? 'Void Release Pass' : 'Escape Pass Vault'}
            </span>
          </div>

          {!isDetached && (
            <button
              type="button"
              onClick={() => {
                haptics.tick(450);
                onClose();
              }}
              aria-label="Close pass"
              className="zn-pass-close-btn"
              style={{
                backgroundColor: cardSurface,
                border: `1px solid ${cardBorder}`,
                color: textPrimary,
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Sculptural Two-Part Ticket Pass Card */}
        <div className="zn-pass-card-stage">
          {/* UPPER PASS */}
          <div
            className={`zn-pass-upper ${isDetached ? 'zn-pass-upper--detached' : ''}`}
            style={{
              backgroundColor: cardSurface,
              border: `1px solid ${isDetached ? primaryAccent : cardBorder}`,
              boxShadow: isMaterialLight
                ? '0 24px 48px -20px rgba(35, 40, 63, 0.16)'
                : '0 28px 60px -18px rgba(0, 0, 0, 0.72)',
            }}
          >
            {/* Subtle top hairline accent sheen */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-6 right-6 h-[1px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${primaryAccent}66, transparent)`,
              }}
            />

            {/* Header Row inside Pass */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: `${primaryAccent}1E`,
                    border: `1px solid ${primaryAccent}44`,
                    color: primaryAccent,
                  }}
                >
                  <Ticket size={15} strokeWidth={2.2} />
                </div>
                <div>
                  <p
                    className="text-[10px] font-mono font-bold tracking-[0.12em] uppercase"
                    style={{ color: textMuted }}
                  >
                    ZERO // PASS
                  </p>
                  <p className="text-xs font-semibold" style={{ color: textPrimary }}>
                    Emergency Break
                  </p>
                </div>
              </div>

              <span
                className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tabular-nums"
                style={{
                  backgroundColor:
                    effectiveTicketCount > 0 ? `${primaryAccent}1F` : trackBg,
                  border: `1px solid ${
                    effectiveTicketCount > 0 ? `${primaryAccent}4A` : cardBorder
                  }`,
                  color: effectiveTicketCount > 0 ? primaryAccent : textMuted,
                }}
              >
                ×{effectiveTicketCount} READY
              </span>
            </div>

            {/* Clean Centerpiece */}
            {isRedeemMode ? (
              <div className="py-6 space-y-2 text-center">
                {isDetached ? (
                  <>
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center mx-auto"
                      style={{
                        backgroundColor: primaryAccent,
                        color: onAccentColor,
                      }}
                    >
                      <Check size={22} strokeWidth={2.8} />
                    </div>
                    <h2
                      className="text-xl font-display font-bold tracking-tight pt-1"
                      style={{ color: textPrimary }}
                    >
                      Void Released
                    </h2>
                    <p className="text-xs" style={{ color: textSecondary }}>
                      1 Emergency Pass redeemed cleanly.
                    </p>
                  </>
                ) : (
                  <>
                    <h2
                      className="text-2xl font-display font-bold tracking-tight"
                      style={{ color: textPrimary }}
                    >
                      Unlock Focus Early
                    </h2>
                    <p
                      className="text-xs leading-relaxed max-w-[260px] mx-auto"
                      style={{ color: textSecondary }}
                    >
                      Uses 1 Emergency Pass and ends this blockade without losing earned streak history.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="pt-6 pb-2 space-y-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span
                        className="text-4xl font-display font-extrabold tabular-nums leading-none"
                        style={{ color: textPrimary }}
                      >
                        {effectiveTicketCount}
                      </span>
                      <span className="text-xs font-semibold" style={{ color: textSecondary }}>
                        {effectiveTicketCount === 1 ? 'Pass Available' : 'Passes Available'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className="text-[10px] font-mono block"
                      style={{ color: textMuted }}
                    >
                      LIFETIME EARNED
                    </span>
                    <span
                      className="text-xs font-mono font-bold tabular-nums"
                      style={{ color: primaryAccent }}
                    >
                      {lifetimeEarned} {lifetimeEarned === 1 ? 'Pass' : 'Passes'}
                    </span>
                  </div>
                </div>

                {/* Clean Single Progress Bar toward next 35h milestone */}
                <div className="space-y-1.5">
                  <div
                    className="w-full h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: trackBg }}
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${progressPct}%`,
                        backgroundColor: primaryAccent,
                      }}
                    />
                  </div>
                  <div
                    className="flex items-center justify-between text-[10px] font-mono"
                    style={{ color: textMuted }}
                  >
                    <span>Next pass: {nextHoursRemaining}h focus left</span>
                    <span>{progressPct}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* PERFORATED TEAR SEAM WITH ARCHITECTURAL PUNCH NOTCHES */}
          <div className="zn-pass-seam-wrap" style={{ color: textPrimary }}>
            <span
              className="zn-pass-notch zn-pass-notch--left"
              style={{
                backgroundColor: isMaterialLight
                  ? '#EFE9E1'
                  : isMaterialDark
                  ? '#1A1D2B'
                  : '#05070D',
                borderRight: `1px solid ${cardBorder}`,
              }}
            />
            <div className="zn-pass-seam-track">
              <div className="zn-pass-seam-dashed" />
              {tearProgress > 0.01 && (
                <div
                  className="zn-pass-seam-fill"
                  style={{
                    backgroundColor: primaryAccent,
                    transform: `scaleX(${tearProgress.toFixed(3)})`,
                  }}
                />
              )}
            </div>
            <span
              className="zn-pass-notch zn-pass-notch--right"
              style={{
                backgroundColor: isMaterialLight
                  ? '#EFE9E1'
                  : isMaterialDark
                  ? '#1A1D2B'
                  : '#05070D',
                borderLeft: `1px solid ${cardBorder}`,
              }}
            />
          </div>

          {/* LOWER DETACHABLE STUB */}
          <div
            className={`zn-pass-stub ${isDetached ? 'zn-pass-stub--detached' : ''}`}
            style={{
              backgroundColor: stubSurface,
              border: `1px solid ${cardBorder}`,
              transform:
                !isDetached && tearProgress > 0.01
                  ? `translate3d(0, ${(tearProgress * 10).toFixed(1)}px, 0) rotateX(${(
                      -tearProgress * 10
                    ).toFixed(1)}deg)`
                  : undefined,
            }}
          >
            {isRedeemMode ? (
              effectiveTicketCount > 0 ? (
                <div
                  ref={trackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Slide right to redeem emergency pass"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(tearProgress * 100)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'ArrowRight') {
                      commitDetach();
                    }
                  }}
                  onPointerDown={handleTrackPointerDown}
                  onPointerMove={handleTrackPointerMove}
                  onPointerUp={handleTrackPointerUp}
                  onPointerCancel={handleTrackPointerUp}
                  className="zn-pass-slide-track"
                  style={{
                    backgroundColor: trackBg,
                    border: `1px solid ${cardBorder}`,
                  }}
                >
                  <div
                    className="zn-pass-slide-fill"
                    style={{
                      backgroundColor: `${primaryAccent}24`,
                      transform: `scaleX(${Math.max(0.08, tearProgress).toFixed(3)})`,
                    }}
                  />

                  <div
                    className="zn-pass-slide-thumb"
                    style={{
                      backgroundColor: primaryAccent,
                      color: onAccentColor,
                      transform: `translate3d(${thumbTravelPx.toFixed(1)}px, 0, 0)`,
                      transition: isDragging
                        ? 'none'
                        : 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <ChevronRight size={18} strokeWidth={2.5} />
                  </div>

                  <span
                    className="flex-1 text-center pr-6 text-xs font-semibold tracking-wide pointer-events-none transition-opacity"
                    style={{
                      color: textSecondary,
                      opacity: Math.max(0.15, 1 - tearProgress * 1.4),
                    }}
                  >
                    {tearProgress >= 0.65 ? 'Release to Unlock' : 'Slide to Tear Pass'}
                  </span>
                </div>
              ) : (
                <p className="text-center text-xs py-2" style={{ color: textMuted }}>
                  No Emergency Passes left in vault.
                </p>
              )
            ) : (
              /* Vault Mode Stub Actions (clean, zero clutter) */
              <div className="flex items-center justify-between gap-2">
                {!hasClaimedFirstTimeParachute && onOpenProfile ? (
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tick(650);
                      onOpenProfile();
                    }}
                    className="flex-1 min-h-[42px] px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: primaryAccent,
                      color: onAccentColor,
                    }}
                  >
                    <Sparkles size={13} />
                    <span>Claim Profile Gift (+1)</span>
                  </button>
                ) : !isZeroSupporter && onOpenSupport ? (
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tick(550);
                      onOpenSupport();
                    }}
                    className="flex-1 min-h-[42px] px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: `${primaryAccent}1A`,
                      border: `1px solid ${primaryAccent}44`,
                      color: primaryAccent,
                    }}
                  >
                    <ShieldCheck size={13} />
                    <span>Supporter Vault</span>
                  </button>
                ) : onOpenInsights ? (
                  <button
                    type="button"
                    onClick={() => {
                      haptics.tick(550);
                      onOpenInsights();
                    }}
                    className="flex-1 min-h-[42px] px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: trackBg,
                      border: `1px solid ${cardBorder}`,
                      color: textPrimary,
                    }}
                  >
                    <span>View Breakdown</span>
                    <ArrowRight size={13} />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    haptics.tick(450);
                    onClose();
                  }}
                  className="min-h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: trackBg,
                    border: `1px solid ${cardBorder}`,
                    color: textSecondary,
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
