import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import { ArrowRight, ShieldCheck, Sparkles, X } from 'lucide-react';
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
  const isBrutalist = docTheme === 'brutalist';
  const isBrutalistNight = isBrutalist && docEl?.getAttribute('data-brutalist-mode') === 'night';
  const isBrutalistPaper = isBrutalist && !isBrutalistNight;
  const isMaterial =
    !isBrutalist &&
    (Boolean(explicitIsAero) ||
      docTheme === 'material' ||
      docTheme === 'aero' ||
      docTheme === 'dusk' ||
      docStyle === 'aero' ||
      docStyle === 'dusk');
  const isMaterialDark =
    isMaterial &&
    ((docTheme === 'material' && matMode === 'dark') ||
      docTheme === 'dusk' ||
      docStyle === 'dusk');
  const isMaterialLight = isMaterial && !isMaterialDark;
  return { isMaterial, isMaterialLight, isMaterialDark, isBrutalist, isBrutalistPaper, isBrutalistNight };
}

function resolveTicketAccent(explicitAccent?: string, isMaterial?: boolean, isBrutalistPaper?: boolean): string {
  if (explicitAccent && explicitAccent.trim().length > 0) return explicitAccent.trim();
  if (typeof document !== 'undefined') {
    const docStyle = getComputedStyle(document.documentElement);
    if (document.documentElement.getAttribute('data-theme') === 'brutalist') {
      const nbSec = docStyle.getPropertyValue('--nb-pop-secondary').trim();
      const nbPop = docStyle.getPropertyValue('--nb-pop').trim();
      const candidate = isBrutalistPaper
        ? nbSec && !isLightHex(nbSec)
          ? nbSec
          : '#E11D48'
        : nbPop || nbSec || '#FFE500';
      if (candidate.startsWith('#')) return candidate;
    }
    const activeAccentAttr = document.documentElement.getAttribute('data-accent');
    if (activeAccentAttr && ACCENT_COLOR_MAP[activeAccentAttr]) {
      return ACCENT_COLOR_MAP[activeAccentAttr];
    }
    const cssVarHex = docStyle.getPropertyValue('--accent-hex').trim();
    if (cssVarHex && cssVarHex.startsWith('#')) return cssVarHex;
    const cssVar = docStyle.getPropertyValue('--accent-primary').trim();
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
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.72;
}

/**
 * Compact WD-inspired machined ticket chip for the Void Lock dock.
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
    const { isMaterial, isMaterialLight, isMaterialDark, isBrutalist, isBrutalistPaper, isBrutalistNight } =
      getTicketThemeMode(isAero);
    if (!ticketCount || ticketCount <= 0) return null;

    const primaryAccent = resolveTicketAccent(explicitAccent, isMaterial, isBrutalistPaper);
    const onAccentColor = isLightHex(primaryAccent) ? '#111111' : '#FFFFFF';
    const bodyBg = isBrutalistPaper
      ? '#FFFFFF'
      : isBrutalistNight
      ? '#1C1D24'
      : isMaterialLight
      ? '#F7F3ED'
      : isMaterialDark
      ? '#252940'
      : '#0E121B';
    const stubBg = isBrutalistPaper
      ? '#F6ECDA'
      : isBrutalistNight
      ? '#252730'
      : isMaterialLight
      ? '#EDE6DC'
      : isMaterialDark
      ? '#2D324D'
      : '#141925';
    const borderStroke = isBrutalistPaper
      ? '#111111'
      : isBrutalistNight
      ? '#F7F4EA'
      : isMaterialLight
      ? 'rgba(35, 40, 63, 0.16)'
      : isMaterialDark
      ? 'rgba(243, 237, 232, 0.16)'
      : 'rgba(255, 255, 255, 0.14)';
    const labelColor = isBrutalistPaper
      ? '#111111'
      : isBrutalistNight
      ? '#F7F4EA'
      : isMaterialLight
      ? '#23283F'
      : '#F8FAFC';

    return (
      <button
        type="button"
        onClick={() => {
          haptics.tick(600);
          onOpen();
        }}
        aria-label={`Open Escape Ticket (${ticketCount} available)`}
        className={`zn-dock-ticket-btn ${
          isBrutalist ? 'zn-dock-ticket-btn--brutalist' : isMaterialLight ? 'zn-dock-ticket-btn--light' : ''
        } ${className}`}
        style={style}
      >
        <span
          className="zn-dock-ticket-shell"
          style={{
            backgroundColor: bodyBg,
            border: `${isBrutalist ? '2px' : '1px'} solid ${borderStroke}`,
          }}
        >
          <span className="zn-dock-ticket-stub" style={{ backgroundColor: stubBg }}>
            <span className="zn-dock-ticket-rib" style={{ backgroundColor: primaryAccent, opacity: 0.5 }} />
            <span className="zn-dock-ticket-rib" style={{ backgroundColor: primaryAccent, opacity: 0.95 }} />
            <span className="zn-dock-ticket-rib" style={{ backgroundColor: primaryAccent, opacity: 0.5 }} />
          </span>

          <span className="zn-dock-ticket-body">
            <span className="zn-dock-ticket-bar" style={{ backgroundColor: primaryAccent }} />
            <span
              className="text-[11px] font-mono font-extrabold tracking-[0.12em] uppercase whitespace-nowrap"
              style={{ color: labelColor }}
            >
              TICKET
            </span>
            <span
              className="zn-dock-ticket-count"
              style={{
                backgroundColor: primaryAccent,
                color: onAccentColor,
              }}
            >
              ×{ticketCount}
            </span>
          </span>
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

// Slim Vertical WD SSD Ticket Geometry (300 × 450)
const SEAM_Y = 326;
const SEAM_START_X = 24;
const SEAM_END_X = 276;
const RIP_THRESHOLD = 0.84;

function buildHorizontalTeethPath(endX: number): string {
  const clamped = Math.max(SEAM_START_X + 6, Math.min(SEAM_END_X, endX));
  const step = 8.4;
  const pts: string[] = [`M ${SEAM_START_X} ${SEAM_Y}`];
  const count = Math.floor((clamped - SEAM_START_X) / step);
  for (let i = 0; i < count; i++) {
    const x = SEAM_START_X + i * step;
    const dy = i % 2 === 0 ? 2.2 : -2.0;
    pts.push(`L ${(x + step * 0.5).toFixed(1)} ${(SEAM_Y + dy).toFixed(1)}`);
  }
  pts.push(`L ${clamped.toFixed(1)} ${SEAM_Y}`);
  return pts.join(' ');
}

const FULL_TEETH_PATH = buildHorizontalTeethPath(SEAM_END_X);

const SPEC_BARCODE_WIDTHS = [2, 1, 3, 1, 2, 1, 3, 2, 1, 2] as const;
const SPEC_BARCODE_BARS = SPEC_BARCODE_WIDTHS.map((width, idx) => {
  const prevOffset = SPEC_BARCODE_WIDTHS.slice(0, idx).reduce((acc, w) => acc + w + 3.2, 0);
  return {
    id: idx,
    x: Number(prevOffset.toFixed(1)),
    width,
    isAccent: idx % 4 === 0,
  };
});

/**
 * Slim vertical WD SSD-inspired Escape Ticket — uncluttered typographic hierarchy,
 * stepped heatsink ribs, crisp perforated tear seam, and vertical downward stub pull.
 */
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
  const { isMaterial, isMaterialLight, isMaterialDark, isBrutalist, isBrutalistPaper, isBrutalistNight } =
    getTicketThemeMode(isAero);
  const primaryAccent = resolveTicketAccent(explicitAccent, isMaterial, isBrutalistPaper);
  const onAccentColor = isLightHex(primaryAccent) ? '#111111' : '#FFFFFF';

  const isRedeemMode = Boolean(onEscapeConfirmed);
  const effectiveTicketCount = ticketCount ?? parachuteMetrics?.currentBalance ?? 0;
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round(parachuteMetrics?.progressPercentage ?? 0))
  );

  const [ripProgress, setRipProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'ripping' | 'escaped'>('idle');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRangeRef = useRef(105);
  const dragStartYRef = useRef(0);
  const ripProgressRef = useRef(0);
  const lastNotchRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const springRafRef = useRef<number | null>(null);
  const escapeTimerRef = useRef<number | null>(null);
  const phaseRef = useRef<'idle' | 'ripping' | 'escaped'>('idle');

  const uid = useId().replace(/:/g, '');
  const mainBgId = `znWdMainS_${uid}`;
  const stubBgId = `znWdStubS_${uid}`;
  const sheenId = `znWdSheenS_${uid}`;
  const mainClipId = `znWdMainClipS_${uid}`;
  const stubClipId = `znWdStubClipS_${uid}`;

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    return () => {
      if (springRafRef.current !== null) cancelAnimationFrame(springRafRef.current);
      if (escapeTimerRef.current !== null) window.clearTimeout(escapeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phaseRef.current !== 'escaped') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  const playTickSound = useCallback(
    (progress: number) => {
      const ctx = ensureAudioCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(980 + progress * 620, now);
        osc.frequency.exponentialRampToValueAtTime(290, now + 0.015);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.018);
      } catch {
        // Ignore audio errors
      }
    },
    [ensureAudioCtx]
  );

  const playZipSnapSound = useCallback(() => {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const duration = 0.17;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / ctx.sampleRate;
        const flutter = 0.55 + 0.45 * Math.sin(2 * Math.PI * 95 * t);
        data[i] = (Math.random() * 2 - 1) * flutter * Math.exp(-t / 0.1);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.6, now);
      filter.frequency.setValueAtTime(3900, now);
      filter.frequency.exponentialRampToValueAtTime(900, now + duration);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // Ignore
    }
  }, [ensureAudioCtx]);

  const commitEscape = useCallback(() => {
    if (phaseRef.current === 'escaped') return;
    phaseRef.current = 'escaped';
    setPhase('escaped');
    ripProgressRef.current = 1;
    setRipProgress(1);
    setIsDragging(false);

    playZipSnapSound();
    if (navigator.vibrate) {
      navigator.vibrate([12, 22, 28]);
    }
    haptics.parachuteDeploy();

    escapeTimerRef.current = window.setTimeout(() => {
      if (onEscapeConfirmed) {
        onEscapeConfirmed();
      } else {
        onClose();
      }
    }, 880);
  }, [playZipSnapSound, onEscapeConfirmed, onClose]);

  useEffect(() => {
    if (isDragging || phase !== 'ripping') return;
    if (ripProgressRef.current <= 0) {
      setPhase('idle');
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.max(0.25, Math.min(2.0, (now - last) / 16.667));
      last = now;
      const next = ripProgressRef.current * Math.pow(0.78, dt);
      if (next < 0.006) {
        ripProgressRef.current = 0;
        setRipProgress(0);
        setPhase('idle');
        lastNotchRef.current = 0;
        return;
      }
      ripProgressRef.current = next;
      setRipProgress(next);
      springRafRef.current = requestAnimationFrame(step);
    };
    springRafRef.current = requestAnimationFrame(step);
    return () => {
      if (springRafRef.current !== null) cancelAnimationFrame(springRafRef.current);
    };
  }, [isDragging, phase]);

  const handleStubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isRedeemMode || effectiveTicketCount <= 0 || phaseRef.current === 'escaped') return;
    ensureAudioCtx();
    e.currentTarget.setPointerCapture(e.pointerId);
    const stageH = stageRef.current?.getBoundingClientRect().height || 390;
    const range = Math.max(92, stageH * 0.25);
    dragRangeRef.current = range;
    setIsDragging(true);
    setPhase('ripping');
    dragStartYRef.current = e.clientY - ripProgressRef.current * range;
  };

  const handleStubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || phaseRef.current === 'escaped') return;
    const range = dragRangeRef.current || 100;
    const clamped = Math.max(0, Math.min(1, (e.clientY - dragStartYRef.current) / range));
    ripProgressRef.current = clamped;
    setRipProgress(clamped);

    const notch = Math.floor(clamped * 10);
    if (notch > lastNotchRef.current) {
      lastNotchRef.current = notch;
      playTickSound(clamped);
      if (navigator.vibrate) navigator.vibrate(5);
      haptics.tick(160);
    }

    if (clamped >= RIP_THRESHOLD) {
      commitEscape();
    }
  };

  const handleStubPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (ripProgressRef.current >= RIP_THRESHOLD) {
      commitEscape();
    }
  };

  // Western Digital Hardware Surface Tokens
  const bgMainTop = isBrutalistPaper
    ? '#FFFFFF'
    : isBrutalistNight
    ? '#1C1D24'
    : isMaterialLight
    ? '#FAF6F0'
    : isMaterialDark
    ? '#272B43'
    : '#0E121B';
  const bgMainBot = isBrutalistPaper
    ? '#FFFFFF'
    : isBrutalistNight
    ? '#1C1D24'
    : isMaterialLight
    ? '#EFE8DE'
    : isMaterialDark
    ? '#1D2033'
    : '#080B11';
  const bgStubTop = isBrutalistPaper
    ? '#F6ECDA'
    : isBrutalistNight
    ? '#252730'
    : isMaterialLight
    ? '#ECE4D9'
    : isMaterialDark
    ? '#2E334E'
    : '#131824';
  const bgStubBot = isBrutalistPaper
    ? '#F6ECDA'
    : isBrutalistNight
    ? '#252730'
    : isMaterialLight
    ? '#E2D8CA'
    : isMaterialDark
    ? '#22263C'
    : '#0B0E17';
  const textStrong = isBrutalistPaper
    ? '#111111'
    : isBrutalistNight
    ? '#F7F4EA'
    : isMaterialLight
    ? '#1F2437'
    : '#F8FAFC';
  const textSub = isBrutalistPaper
    ? '#27272A'
    : isBrutalistNight
    ? '#E4E1D6'
    : isMaterialLight
    ? 'rgba(31, 36, 55, 0.62)'
    : 'rgba(226, 232, 240, 0.62)';
  const textDim = isBrutalistPaper
    ? '#52525B'
    : isBrutalistNight
    ? '#ACA99E'
    : isMaterialLight
    ? 'rgba(31, 36, 55, 0.42)'
    : 'rgba(226, 232, 240, 0.42)';
  const ruleLine = isBrutalistPaper
    ? '#111111'
    : isBrutalistNight
    ? '#F7F4EA'
    : isMaterialLight
    ? 'rgba(31, 36, 55, 0.13)'
    : 'rgba(255, 255, 255, 0.11)';
  const ribStroke = isBrutalistPaper
    ? 'rgba(17, 17, 17, 0.35)'
    : isBrutalistNight
    ? 'rgba(247, 244, 234, 0.32)'
    : isMaterialLight
    ? 'rgba(31, 36, 55, 0.14)'
    : 'rgba(255, 255, 255, 0.1)';
  const cardBorder = isBrutalistPaper
    ? '#111111'
    : isBrutalistNight
    ? '#F7F4EA'
    : isMaterialLight
    ? 'rgba(31, 36, 55, 0.16)'
    : isMaterialDark
    ? 'rgba(243, 237, 232, 0.16)'
    : 'rgba(255, 255, 255, 0.14)';

  const isEscaped = phase === 'escaped';
  const isReady = ripProgress >= 0.65 && !isEscaped;
  const tearX = SEAM_START_X + ripProgress * (SEAM_END_X - SEAM_START_X);
  const liveTeethPath = buildHorizontalTeethPath(tearX);

  const stubStyle: React.CSSProperties = isEscaped
    ? {
        transform: 'translate3d(0px, 160px, -36px) rotateX(-24deg) scale(0.92)',
        transformOrigin: `150px ${SEAM_Y}px`,
        transformBox: 'view-box',
        opacity: 0,
        transition:
          'transform 0.54s cubic-bezier(0.22, 0.88, 0.36, 1), opacity 0.42s cubic-bezier(0.4, 0, 0.85, 1)',
        willChange: 'transform, opacity',
      }
    : {
        transform: `translate3d(0px, ${(ripProgress * 32).toFixed(2)}px, ${(
          ripProgress * 10
        ).toFixed(2)}px) rotateX(${(-ripProgress * 12).toFixed(2)}deg)`,
        transformOrigin: `150px ${SEAM_Y}px`,
        transformBox: 'view-box',
        transition: isDragging ? 'none' : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
      };

  const overlayClass = isBrutalistPaper
    ? 'zn-wd-overlay zn-wd-overlay--brutalist-paper'
    : isBrutalistNight
    ? 'zn-wd-overlay zn-wd-overlay--brutalist-night'
    : isMaterialLight
    ? 'zn-wd-overlay zn-wd-overlay--light'
    : isMaterialDark
    ? 'zn-wd-overlay zn-wd-overlay--dusk'
    : 'zn-wd-overlay';

  return (
    <div
      className={overlayClass}
      role="dialog"
      aria-modal="true"
      aria-label="Escape Ticket"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isEscaped) {
          onClose();
        }
      }}
    >
      {/* Minimal Single Close Button */}
      {!isEscaped && (
        <div className="zn-wd-close-row">
          <button
            type="button"
            onClick={() => {
              haptics.tick(450);
              onClose();
            }}
            aria-label="Close ticket"
            className="zn-wd-close-btn"
            style={{
              backgroundColor: bgMainTop,
              border: `${isBrutalist ? '2px' : '1px'} solid ${cardBorder}`,
              color: textStrong,
              boxShadow: isBrutalist ? '3px 3px 0 0 var(--nb-shadow-color, #111111)' : undefined,
            }}
          >
            <X size={15} strokeWidth={isBrutalist ? 2.4 : 2} />
          </button>
        </div>
      )}

      {/* Slim Vertical WD SSD Ticket (300 × 450) */}
      <div
        ref={stageRef}
        className={`zn-wd-stage ${
          isBrutalist
            ? 'zn-wd-stage--brutalist'
            : isMaterialLight
            ? 'zn-wd-stage--light'
            : ''
        } ${
          isEscaped ? 'zn-wd-stage--escaped' : ''
        }`}
      >
        <svg
          className="zn-wd-svg"
          viewBox="0 0 300 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={mainBgId} x1="0" y1="8" x2="300" y2={SEAM_Y} gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={bgMainTop} />
              <stop offset="100%" stopColor={bgMainBot} />
            </linearGradient>

            <linearGradient id={stubBgId} x1="0" y1={SEAM_Y} x2="300" y2="442" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={bgStubTop} />
              <stop offset="100%" stopColor={bgStubBot} />
            </linearGradient>

            <linearGradient id={sheenId} x1="0" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor={isMaterialLight ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.08)'} />
              <stop offset="48%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>

            {/* Upper Plate with Centered Top M.2 Standoff Notch & Seam Notches */}
            <clipPath id={mainClipId}>
              <path
                d={`M 24 8 L 136 8 A 14 14 0 0 0 164 8 L 276 8 A 14 14 0 0 1 290 22 L 290 312 A 14 14 0 0 0 ${SEAM_END_X} ${SEAM_Y} L ${SEAM_START_X} ${SEAM_Y} A 14 14 0 0 0 10 312 L 10 22 A 14 14 0 0 1 24 8 Z`}
              />
            </clipPath>

            {/* Lower Tear Stub */}
            <clipPath id={stubClipId}>
              <path
                d={`M ${SEAM_START_X} ${SEAM_Y} L ${SEAM_END_X} ${SEAM_Y} A 14 14 0 0 0 290 340 L 290 428 A 14 14 0 0 1 276 442 L 24 442 A 14 14 0 0 1 10 428 L 10 340 A 14 14 0 0 0 ${SEAM_START_X} ${SEAM_Y} Z`}
              />
            </clipPath>
          </defs>

          {/* ================= UPPER SLIM WD FACE ================= */}
          <g clipPath={`url(#${mainClipId})`}>
            <rect x="0" y="0" width="300" height={SEAM_Y} fill={`url(#${mainBgId})`} />
            {!isBrutalist && (
              <rect x="0" y="0" width="300" height={SEAM_Y} fill={`url(#${sheenId})`} pointerEvents="none" />
            )}

            {/* Clean Top Mark & 4 Stepped WD Heatsink Ribs */}
            <text
              x="28"
              y="46"
              fill={textDim}
              fontSize="10"
              fontWeight="800"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              letterSpacing="2.4"
            >
              ZERO
            </text>

            <g>
              <line x1="216" y1="39" x2="272" y2="39" stroke={primaryAccent} strokeWidth="2.8" strokeLinecap="square" />
              <line x1="228" y1="46" x2="272" y2="46" stroke={ribStroke} strokeWidth="2.2" strokeLinecap="square" />
              <line x1="228" y1="53" x2="272" y2="53" stroke={ribStroke} strokeWidth="2.2" strokeLinecap="square" />
              <line x1="240" y1="60" x2="272" y2="60" stroke={ribStroke} strokeWidth="2.2" strokeLinecap="square" />
            </g>

            {/* WD Vertical Accent Bar + Tight Crisp Typography (Zero Bloat) */}
            <rect x="28" y="114" width="5" height="90" rx="2" fill={primaryAccent} />

            <text
              x="44"
              y="142"
              fill={textStrong}
              fontSize="30"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
              letterSpacing="1.2"
            >
              {isEscaped ? 'VOID' : 'ESCAPE'}
            </text>
            <text
              x="44"
              y="175"
              fill={textStrong}
              fontSize="30"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
              letterSpacing="1.2"
            >
              {isEscaped ? 'UNLOCKED' : 'TICKET'}
            </text>
            <text
              x="44"
              y="200"
              fill={primaryAccent}
              fontSize="11.5"
              fontWeight="800"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              letterSpacing="1.8"
            >
              {isEscaped ? 'PASS REDEEMED' : `×${effectiveTicketCount} READY`}
            </text>

            {/* Clean Hairline Divider + Minimal Footer */}
            <line x1="28" y1="264" x2="272" y2="264" stroke={ruleLine} strokeWidth="1" />

            {!isRedeemMode ? (
              <g>
                <rect x="28" y="287" width="150" height="5" rx="2.5" fill={ribStroke} />
                {progressPct > 0 && (
                  <rect
                    x="28"
                    y="287"
                    width={Math.max(6, (progressPct / 100) * 150)}
                    height="5"
                    rx="2.5"
                    fill={primaryAccent}
                  />
                )}
              </g>
            ) : (
              <text
                x="28"
                y="293"
                fill={textDim}
                fontSize="9.5"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                letterSpacing="1.8"
              >
                VOID PASS
              </text>
            )}

            {/* Compact WD Corner Barcode */}
            <g transform="translate(216, 281)">
              {SPEC_BARCODE_BARS.map((bar) => (
                <rect
                  key={bar.id}
                  x={bar.x}
                  y="0"
                  width={bar.width}
                  height="16"
                  rx="0.5"
                  fill={bar.isAccent ? primaryAccent : textDim}
                  opacity={bar.isAccent ? 0.85 : 0.65}
                />
              ))}
            </g>

            {/* Perimeter Stroke */}
            <path
              d={`M 24 8 L 136 8 A 14 14 0 0 0 164 8 L 276 8 A 14 14 0 0 1 290 22 L 290 312 A 14 14 0 0 0 ${SEAM_END_X} ${SEAM_Y} L ${SEAM_START_X} ${SEAM_Y} A 14 14 0 0 0 10 312 L 10 22 A 14 14 0 0 1 24 8`}
              stroke={cardBorder}
              strokeWidth={isBrutalist ? '2.8' : '1.5'}
            />
          </g>

          {/* ================= PERFORATED SEAM ================= */}
          {!isEscaped && tearX < SEAM_END_X && (
            <line
              x1={tearX}
              y1={SEAM_Y}
              x2={SEAM_END_X}
              y2={SEAM_Y}
              stroke={ruleLine}
              strokeWidth="1.6"
              strokeDasharray="4.5 4.5"
            />
          )}

          {ripProgress > 0.01 && !isEscaped && (
            <g>
              <path
                d={liveTeethPath}
                stroke={primaryAccent}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {isBrutalist ? (
                <rect
                  x={tearX - 3.5}
                  y={SEAM_Y - 3.5}
                  width="7"
                  height="7"
                  fill={primaryAccent}
                  stroke={cardBorder}
                  strokeWidth="1.5"
                />
              ) : (
                <>
                  <circle cx={tearX} cy={SEAM_Y} r="4" fill={primaryAccent} fillOpacity="0.35" />
                  <circle cx={tearX} cy={SEAM_Y} r="1.8" fill="#FFFFFF" />
                </>
              )}
            </g>
          )}

          {isEscaped && (
            <path
              d={FULL_TEETH_PATH}
              stroke={primaryAccent}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.85"
            />
          )}

          {/* ================= SLIM VERTICAL TEAR STUB ================= */}
          <g style={stubStyle}>
            <g clipPath={`url(#${stubClipId})`}>
              <rect x="0" y={SEAM_Y} width="300" height={450 - SEAM_Y} fill={`url(#${stubBgId})`} />
              {!isBrutalist && (
                <rect x="0" y={SEAM_Y} width="300" height={450 - SEAM_Y} fill={`url(#${sheenId})`} pointerEvents="none" />
              )}

              {isRedeemMode && effectiveTicketCount > 0 ? (
                <>
                  {/* Clean Centered Vertical Track + 3-Ribbed Pull Handle */}
                  <rect
                    x="133"
                    y="343"
                    width="34"
                    height="82"
                    rx="10"
                    fill={isBrutalistPaper ? '#FFFFFF' : isBrutalistNight ? '#121318' : isMaterialLight ? '#DED5C8' : '#05070B'}
                    stroke={ruleLine}
                    strokeWidth={isBrutalist ? '2' : '1.1'}
                  />

                  {ripProgress > 0.01 && (
                    <rect
                      x="138"
                      y="348"
                      width="24"
                      height={28 + ripProgress * 44}
                      rx="6"
                      fill={primaryAccent}
                      fillOpacity="0.28"
                    />
                  )}

                  <polyline
                    points="145,409 150,415 155,409"
                    stroke={primaryAccent}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={Math.max(0.15, 0.85 - ripProgress * 1.4)}
                  />

                  <g transform={`translate(0, ${(ripProgress * 44).toFixed(2)})`}>
                    <rect x="137" y="348" width="26" height="28" rx="6" fill={primaryAccent} />
                    <line x1="144" y1="358" x2="156" y2="358" stroke={onAccentColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
                    <line x1="144" y1="362" x2="156" y2="362" stroke={onAccentColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
                    <line x1="144" y1="366" x2="156" y2="366" stroke={onAccentColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
                  </g>
                </>
              ) : (
                /* Clean Vault Stub Row */
                <g>
                  <text
                    x="28"
                    y="386"
                    fill={textSub}
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    letterSpacing="1.6"
                  >
                    NEXT {progressPct}%
                  </text>
                  <text
                    x="272"
                    y="390"
                    textAnchor="end"
                    fill={textStrong}
                    fontSize="24"
                    fontWeight="900"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    ×{effectiveTicketCount}
                  </text>
                </g>
              )}

              {/* Perimeter Stroke */}
              <path
                d={`M ${SEAM_START_X} ${SEAM_Y} L ${SEAM_END_X} ${SEAM_Y} A 14 14 0 0 0 290 340 L 290 428 A 14 14 0 0 1 276 442 L 24 442 A 14 14 0 0 1 10 428 L 10 340 A 14 14 0 0 0 ${SEAM_START_X} ${SEAM_Y}`}
                stroke={cardBorder}
                strokeWidth={isBrutalist ? '2.8' : '1.5'}
              />
            </g>
          </g>
        </svg>

        {isRedeemMode && effectiveTicketCount > 0 && !isEscaped && (
          <div
            role="slider"
            tabIndex={0}
            aria-label="Pull bottom stub down to tear escape ticket"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ripProgress * 100)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'ArrowDown') {
                commitEscape();
              }
            }}
            className="zn-wd-stub-hit"
            onPointerDown={handleStubPointerDown}
            onPointerMove={handleStubPointerMove}
            onPointerUp={handleStubPointerUp}
            onPointerCancel={handleStubPointerUp}
          />
        )}
      </div>

      {/* Minimal Hint / Vault Action Shelf */}
      <div className="zn-wd-hint-bar">
        {isRedeemMode ? (
          <span
            className="zn-wd-hint-label"
            style={{
              color: isReady || isEscaped ? primaryAccent : textSub,
            }}
          >
            {isEscaped
              ? 'RELEASING...'
              : isReady
              ? 'RELEASE TO TEAR'
              : 'PULL DOWN TO TEAR'}
          </span>
        ) : (
          <>
            {!hasClaimedFirstTimeParachute && onOpenProfile ? (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(650);
                  onOpenProfile();
                }}
                className="min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: primaryAccent,
                  color: onAccentColor,
                }}
              >
                <Sparkles size={13} />
                <span>Claim Gift (+1)</span>
              </button>
            ) : !isZeroSupporter && onOpenSupport ? (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(550);
                  onOpenSupport();
                }}
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: `${primaryAccent}1A`,
                  border: `1px solid ${primaryAccent}4A`,
                  color: primaryAccent,
                }}
              >
                <ShieldCheck size={13} />
                <span>Supporter</span>
              </button>
            ) : onOpenInsights ? (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(550);
                  onOpenInsights();
                }}
                className="min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: bgMainTop,
                  border: `1px solid ${cardBorder}`,
                  color: textStrong,
                }}
              >
                <span>Insights</span>
                <ArrowRight size={13} />
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => {
                haptics.tick(450);
                onClose();
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: bgMainTop,
                border: `1px solid ${cardBorder}`,
                color: textSub,
              }}
            >
              Done
            </button>
          </>
        )}
      </div>
    </div>
  );
};
