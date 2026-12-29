import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ShieldCheck, Sparkles, X, CreditCard, Check } from '../icons';
import type { ParachuteMetrics, ZeroProfile } from '../types';
import { haptics } from '../utils/haptics';
import { playSfx, preloadSfx } from '../utils/sfx';
import { JitterGlassButton, JitterProgressRing } from './JitterElements';

export type EscapeCardFinishId = 'obsidian' | 'emerald' | 'crimson' | 'azure' | 'amber';

interface CardFinishOption {
  id: EscapeCardFinishId;
  label: string;
  swatch: string;
  gradient: string;
  border: string;
  text: string;
  muted: string;
  chipBg: string;
  noiseColor: string;
}

const CARD_FINISHES: CardFinishOption[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    swatch: '#18181B',
    gradient:
      'radial-gradient(90% 80% at 12% 15%, rgba(59, 130, 246, 0.34) 0%, transparent 60%), radial-gradient(80% 70% at 88% 85%, rgba(139, 92, 246, 0.28) 0%, transparent 55%), radial-gradient(60% 60% at 50% 40%, rgba(14, 165, 233, 0.14) 0%, transparent 65%), linear-gradient(140deg, #0D111F 0%, #06080F 55%, #13182B 100%)',
    border: 'rgba(255, 255, 255, 0.16)',
    text: '#FAFAFA',
    muted: 'rgba(250, 250, 250, 0.6)',
    chipBg: 'linear-gradient(135deg, #F4F4F5 0%, #D4D4D8 45%, #A1A1AA 100%)',
    noiseColor: '#3B82F6',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: '#10B981',
    gradient:
      'radial-gradient(90% 80% at 15% 15%, rgba(52, 211, 153, 0.42) 0%, transparent 58%), radial-gradient(85% 75% at 88% 85%, rgba(20, 184, 166, 0.36) 0%, transparent 55%), radial-gradient(60% 60% at 55% 30%, rgba(163, 230, 53, 0.16) 0%, transparent 60%), linear-gradient(140deg, #043B2E 0%, #022019 55%, #065F46 100%)',
    border: 'rgba(52, 211, 153, 0.36)',
    text: '#ECFDF5',
    muted: 'rgba(236, 253, 245, 0.7)',
    chipBg: 'linear-gradient(135deg, #E4E4E7 0%, #A7F3D0 50%, #34D399 100%)',
    noiseColor: '#34D399',
  },
  {
    id: 'crimson',
    label: 'Crimson',
    swatch: '#F43F5E',
    gradient:
      'radial-gradient(90% 80% at 15% 15%, rgba(251, 113, 133, 0.42) 0%, transparent 58%), radial-gradient(85% 75% at 88% 85%, rgba(249, 115, 22, 0.32) 0%, transparent 55%), radial-gradient(60% 60% at 50% 45%, rgba(217, 70, 239, 0.18) 0%, transparent 60%), linear-gradient(140deg, #6B0D2B 0%, #360413 55%, #9F1239 100%)',
    border: 'rgba(251, 113, 133, 0.36)',
    text: '#FFF1F2',
    muted: 'rgba(255, 241, 242, 0.7)',
    chipBg: 'linear-gradient(135deg, #F4F4F5 0%, #FECDD3 50%, #FB7185 100%)',
    noiseColor: '#FB7185',
  },
  {
    id: 'azure',
    label: 'Azure',
    swatch: '#0EA5E9',
    gradient:
      'radial-gradient(90% 80% at 15% 15%, rgba(56, 189, 248, 0.45) 0%, transparent 58%), radial-gradient(85% 75% at 88% 85%, rgba(99, 102, 241, 0.38) 0%, transparent 55%), radial-gradient(60% 60% at 50% 35%, rgba(34, 211, 238, 0.2) 0%, transparent 60%), linear-gradient(140deg, #083D63 0%, #052238 55%, #0369A1 100%)',
    border: 'rgba(56, 189, 248, 0.36)',
    text: '#F0F9FF',
    muted: 'rgba(240, 249, 255, 0.7)',
    chipBg: 'linear-gradient(135deg, #F4F4F5 0%, #BAE6FD 50%, #38BDF8 100%)',
    noiseColor: '#38BDF8',
  },
  {
    id: 'amber',
    label: 'Gold',
    swatch: '#F59E0B',
    gradient:
      'radial-gradient(90% 80% at 15% 15%, rgba(251, 191, 36, 0.44) 0%, transparent 58%), radial-gradient(85% 75% at 88% 85%, rgba(249, 115, 22, 0.36) 0%, transparent 55%), radial-gradient(60% 60% at 50% 40%, rgba(253, 224, 71, 0.16) 0%, transparent 60%), linear-gradient(140deg, #6B310B 0%, #361503 55%, #9A4809 100%)',
    border: 'rgba(251, 191, 36, 0.4)',
    text: '#FFFBEB',
    muted: 'rgba(255, 251, 235, 0.7)',
    chipBg: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #F59E0B 100%)',
    noiseColor: '#FBBF24',
  },
];

const FINISH_STORAGE_KEY = 'zn_escape_card_finish';

function getStoredFinish(): EscapeCardFinishId {
  try {
    const val = localStorage.getItem(FINISH_STORAGE_KEY) as EscapeCardFinishId | null;
    if (val && CARD_FINISHES.some((f) => f.id === val)) return val;
  } catch {
    // ignore
  }
  return 'obsidian';
}

export interface EscapeCardDockButtonProps {
  ticketCount?: number;
  onOpen: () => void;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  isAero?: boolean;
}

export const EscapeCardDockButton: React.FC<EscapeCardDockButtonProps> = React.memo(
  ({ ticketCount = 0, onOpen, className = '', style }) => {
    if (!ticketCount || ticketCount <= 0) return null;

    return (
      <button
        type="button"
        onClick={() => {
          haptics.tick(600);
          onOpen();
        }}
        aria-label={`Open Escape Card (${ticketCount} credits available)`}
        className={`group relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border border-white/15 bg-zinc-900/90 hover:bg-zinc-800/95 text-white shadow-lg transition-all active:scale-95 ${className}`}
        style={style}
      >
        <div className="w-7 h-5 rounded-md bg-gradient-to-br from-emerald-400/90 to-teal-600/90 border border-white/20 flex items-center justify-center shrink-0 shadow-sm">
          <CreditCard size={12} className="text-white" />
        </div>
        <div className="flex flex-col items-start leading-none text-left">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Escape Card
          </span>
          <span className="text-xs font-bold tabular-nums text-white mt-0.5">
            {ticketCount} {ticketCount === 1 ? 'Credit' : 'Credits'}
          </span>
        </div>
      </button>
    );
  }
);

EscapeCardDockButton.displayName = 'EscapeCardDockButton';

export interface EscapeCardModalProps {
  isOpen: boolean;
  ticketCount: number;
  onClose: () => void;
  onUseTicket?: () => void;
  onEscapeConfirmed?: () => void;
  metrics?: ParachuteMetrics;
  parachuteMetrics?: ParachuteMetrics;
  profile?: Partial<ZeroProfile> | null;
  accentColor?: string;
  isAero?: boolean;
  isZeroSupporter?: boolean;
  hasClaimedFirstTimeParachute?: boolean;
  hasClaimedFirstDonationParachute?: boolean;
  onOpenProfile?: () => void;
  onOpenSupport?: () => void;
  onOpenInsights?: () => void;
}

export const EscapeCardModal: React.FC<EscapeCardModalProps> = ({
  isOpen,
  ticketCount,
  onClose,
  onUseTicket,
  onEscapeConfirmed,
  metrics,
  parachuteMetrics,
  profile,
  isZeroSupporter = false,
  hasClaimedFirstTimeParachute = false,
  onOpenProfile,
  onOpenSupport,
  onOpenInsights,
}) => {
  const [finishId, setFinishId] = useState<EscapeCardFinishId>(() => getStoredFinish());
  const [sliderProgress, setSliderProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isActivated, setIsActivated] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const finish = CARD_FINISHES.find((f) => f.id === finishId) || CARD_FINISHES[0];
  const isEmergencyMode = Boolean(onUseTicket || onEscapeConfirmed);

  useEffect(() => {
    if (isOpen) {
      setSliderProgress(0);
      setIsDragging(false);
      setIsActivated(false);
      preloadSfx();
    }
  }, [isOpen]);

  const handleSelectFinish = (id: EscapeCardFinishId) => {
    haptics.tick(400);
    setFinishId(id);
    try {
      localStorage.setItem(FINISH_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

  const updateSliderFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current || isActivated) return;
      const rect = trackRef.current.getBoundingClientRect();
      const thumbWidth = 52;
      const maxTravel = Math.max(1, rect.width - thumbWidth - 8);
      const raw = clientX - rect.left - thumbWidth / 2 - 4;
      const pct = Math.max(0, Math.min(1, raw / maxTravel));
      setSliderProgress(pct);

      if (pct >= 0.92 && !isActivated) {
        setIsActivated(true);
        setIsDragging(false);
        setSliderProgress(1);
        haptics.milestoneChime();
        playSfx('cursor4');
        setTimeout(() => {
          onUseTicket?.();
        }, 260);
      }
    },
    [isActivated, onUseTicket]
  );

  useEffect(() => {
    if (!isDragging) return;
    const handlePointerMove = (e: PointerEvent) => updateSliderFromClientX(e.clientX);
    const handlePointerUp = () => {
      setIsDragging(false);
      if (!isActivated) {
        setSliderProgress(0);
      }
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, isActivated, updateSliderFromClientX]);

  if (!isOpen) return null;

  const activeMetrics = metrics ?? parachuteMetrics;
  const holderName = (profile?.displayName || 'FOCUS MEMBER').toUpperCase();
  const progressPct = activeMetrics
    ? Math.min(100, Math.round(activeMetrics.progressPercentage || 0))
    : 0;
  const hoursRemaining = activeMetrics
    ? Math.max(0, Math.ceil(activeMetrics.hoursUntilNextParachute || 0))
    : 35;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Escape Card"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-zinc-950 border border-white/10 shadow-2xl overflow-hidden p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                Zero-Noise Pass
              </span>
            </div>
            <h2 className="text-xl font-bold text-white mt-0.5">Escape Card</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Escape Card"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Arto-inspired Virtual Escape Card (draggable into reader in emergency mode) */}
        <div
          onPointerDown={(e) => {
            if (!isEmergencyMode || ticketCount <= 0 || isActivated) return;
            e.preventDefault();
            (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
            e.currentTarget.dataset.startY = String(e.clientY);
            delete e.currentTarget.dataset.holdStart;
            setIsDragging(true);
            haptics.tick(500);
          }}
          onPointerMove={(e) => {
            if (!isDragging || isActivated || !isEmergencyMode || ticketCount <= 0) return;
            const el = e.currentTarget;
            const startY = Number(el.dataset.startY ?? e.clientY);
            const deltaY = Math.max(0, e.clientY - startY);
            const p = Math.min(1, deltaY / 65);
            setSliderProgress(p);

            if (p >= 0.75) {
              if (!el.dataset.holdStart) {
                el.dataset.holdStart = String(performance.now());
                haptics.tick(650);
                const tickHold = (now: number) => {
                  if (!el.dataset.holdStart) return;
                  const elapsed = now - Number(el.dataset.holdStart);
                  const hp = Math.min(1, elapsed / 3000);
                  if (trackRef.current) {
                    trackRef.current.style.setProperty('--hold-pct', `${Math.round(hp * 100)}%`);
                    const secs = Math.max(1, Math.ceil((3000 - elapsed) / 1000));
                    const labelEl = trackRef.current.querySelector('[data-reader-label]');
                    if (labelEl && hp < 1) {
                      labelEl.textContent = `Hold in reader... ${secs}s`;
                    }
                  }
                  if (hp >= 1) {
                    delete el.dataset.holdStart;
                    setIsDragging(false);
                    setIsActivated(true);
                    setSliderProgress(1);
                    haptics.tick(800);
                    playSfx('swipe1', { volume: 0.85 });
                    (onUseTicket ?? onEscapeConfirmed)?.();
                    return;
                  }
                  el.dataset.holdRaf = String(requestAnimationFrame(tickHold));
                };
                el.dataset.holdRaf = String(requestAnimationFrame(tickHold));
              }
            } else {
              if (el.dataset.holdRaf) cancelAnimationFrame(Number(el.dataset.holdRaf));
              delete el.dataset.holdStart;
              if (trackRef.current) {
                trackRef.current.style.setProperty('--hold-pct', '0%');
                const labelEl = trackRef.current.querySelector('[data-reader-label]');
                if (labelEl) labelEl.textContent = 'Put the card in the reader to escape';
              }
            }
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.dataset.holdRaf) {
              cancelAnimationFrame(Number(e.currentTarget.dataset.holdRaf));
            }
            delete e.currentTarget.dataset.holdStart;
            if (trackRef.current) {
              trackRef.current.style.setProperty('--hold-pct', '0%');
            }
            if (!isActivated) {
              setIsDragging(false);
              setSliderProgress(0);
            }
          }}
          onPointerCancel={(e) => {
            if (e.currentTarget.dataset.holdRaf) {
              cancelAnimationFrame(Number(e.currentTarget.dataset.holdRaf));
            }
            delete e.currentTarget.dataset.holdStart;
            if (trackRef.current) {
              trackRef.current.style.setProperty('--hold-pct', '0%');
            }
            if (!isActivated) {
              setIsDragging(false);
              setSliderProgress(0);
            }
          }}
          className={`relative z-30 w-full aspect-[1.586/1] rounded-2xl p-5 flex flex-col justify-between overflow-hidden shadow-xl select-none ${
            isEmergencyMode && ticketCount > 0
              ? 'touch-none cursor-grab active:cursor-grabbing'
              : ''
          } ${isDragging ? '' : 'transition-transform duration-300'}`}
          style={{
            background: finish.gradient,
            border: `1px solid ${finish.border}`,
            color: finish.text,
            transform:
              isEmergencyMode && ticketCount > 0
                ? `translateY(${Math.round(sliderProgress * 88)}px) scale(${1 - sliderProgress * 0.04})`
                : undefined,
          }}
        >
          {/* Subtle micro-dot pattern overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
            }}
          />

          {/* Subtle glass sheen */}
          <div
            className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full opacity-20 blur-2xl"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
          />

          {/* Giant vertical NOISE typography on the right edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-[-6px] inset-y-0 flex items-center justify-center overflow-hidden"
          >
            <span
              className="font-black uppercase tracking-tighter leading-none"
              style={{
                writingMode: 'vertical-rl',
                transform: 'rotate(180deg)',
                fontSize: '4.4rem',
                color: finish.noiseColor,
                opacity: 0.92,
              }}
            >
              NOISE
            </span>
          </div>

          {/* Top Row */}
          <div className="relative z-10 flex items-center justify-between pr-12">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-[0.18em] uppercase opacity-90">
                ESCAPE CARD
              </span>
            </div>
            <span
              className="text-[10px] font-semibold uppercase tracking-widest px-2.5 py-0.5 rounded-full border"
              style={{
                borderColor: finish.border,
                backgroundColor: 'rgba(255,255,255,0.08)',
              }}
            >
              {ticketCount > 0 ? 'ACTIVE' : 'EMPTY'}
            </span>
          </div>

          {/* Middle: Realistic EMV Chip + Contactless NFC + Credits */}
          <div className="relative z-10 flex items-center justify-between my-auto pr-12">
            <div className="flex items-center gap-3">
              {/* EMV Chip */}
              <div
                className="w-11 h-8 rounded-md border border-white/40 shadow-inner relative overflow-hidden flex items-center justify-center"
                style={{ background: finish.chipBg }}
              >
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-[1px] p-[3px] opacity-35">
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                  <div className="border border-black/50 rounded-[1px]" />
                </div>
              </div>
              {/* Contactless NFC Waves */}
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="opacity-80"
                aria-hidden="true"
              >
                <path d="M8.5 14.5A4 4 0 0 0 8.5 9.5" />
                <path d="M12 17a7.5 7.5 0 0 0 0-10" />
                <path d="M15.5 19.5a11 11 0 0 0 0-15" />
              </svg>
            </div>

            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest" style={{ color: finish.muted }}>
                Credits
              </div>
              <div className="text-3xl font-extrabold tabular-nums tracking-tight leading-none mt-0.5">
                {ticketCount} <span className="text-xs font-semibold opacity-75">CR</span>
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="relative z-10 flex items-end justify-between pr-12">
            <div>
              <div className="text-[10px] uppercase tracking-widest" style={{ color: finish.muted }}>
                Cardholder
              </div>
              <div className="text-xs font-semibold tracking-wider mt-0.5 truncate max-w-[160px]">
                {holderName}
              </div>
            </div>
            <div className="text-right font-mono text-xs tracking-widest opacity-80">
              •••• 3500
            </div>
          </div>
        </div>

        {/* Card Finish Picker & Milestone Progress (Home Preview only) */}
        {!isEmergencyMode && (
          <>
            <div className="flex items-center justify-between px-1">
          <span className="text-xs font-medium text-zinc-400">Card Finish</span>
          <div className="flex items-center gap-2">
            {CARD_FINISHES.map((opt) => {
              const selected = opt.id === finishId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectFinish(opt.id)}
                  title={opt.label}
                  aria-label={`Select ${opt.label} card finish`}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                    selected ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-zinc-950' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: opt.swatch }}
                >
                  {selected && <Check size={12} className="text-white drop-shadow" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Milestone Progress */}
        {activeMetrics && (
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-3">
            <JitterProgressRing
              value={progressPct}
              max={100}
              size={40}
              strokeWidth={3.5}
              dotted
              showValue
              color="var(--accent-primary)"
              trackColor="rgba(255,255,255,0.12)"
              label="Next credit milestone progress"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="text-zinc-300 font-medium whitespace-nowrap">Next credit</span>
                <span className="text-white font-semibold tabular-nums whitespace-nowrap">
                  {hoursRemaining}h left
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent-primary)' }}
                />
              </div>
            </div>
          </div>
        )}
          </>
        )}

        {/* Emergency Physical Card Reader Dock OR Home Preview Footer */}
        {isEmergencyMode ? (
          ticketCount > 0 ? (
            <div className="space-y-2 -mt-4 relative z-10">
              {/* Left & Right Reader Guide Rails */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-0 w-3 h-5 rounded-t-lg bg-gradient-to-b from-zinc-700 to-zinc-800 border-t border-x border-white/15"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 right-0 w-3 h-5 rounded-t-lg bg-gradient-to-b from-zinc-700 to-zinc-800 border-t border-x border-white/15"
              />
              <div
                ref={trackRef}
                className={`relative h-20 rounded-2xl bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 border shadow-[0_-10px_28px_rgba(0,0,0,0.75)] flex flex-col items-center justify-center gap-1.5 overflow-hidden transition-all duration-200 ${
                  isActivated || sliderProgress >= 0.75
                    ? 'border-cyan-400/35 shadow-[0_-8px_24px_rgba(34,211,238,0.18)]'
                    : 'border-white/15'
                }`}
                style={{ '--hold-pct': '0%' } as React.CSSProperties}
              >
                {/* 3s Hold Progress Fill */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-cyan-400/15 pointer-events-none transition-all duration-75"
                  style={{ width: 'var(--hold-pct, 0%)' }}
                />
                {/* Recessed Reader Slot Lip */}
                <div className="w-4/5 h-1.5 rounded-full bg-black/80 border-b border-white/10" />
                <div className="relative z-10 flex items-center gap-2.5 px-4">
                  {/* Cyan/Emerald Reader LED */}
                  <span
                    className={`w-4 h-1.5 rounded-full transition-all duration-200 ${
                      isActivated || sliderProgress >= 0.75
                        ? 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]'
                        : 'bg-zinc-600'
                    }`}
                  />
                  <span data-reader-label className="text-xs font-medium text-zinc-200">
                    {isActivated ? 'Card Read — Escaping...' : 'Put the card in the reader to escape'}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-center text-zinc-500">
                Slide the card into the reader and hold for 3s (uses 1 Credit).
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-3.5 text-center text-xs text-rose-200">
              No Credits available on your Escape Card. Complete 35 hours of focus to earn +1 Credit.
            </div>
          )
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <ShieldCheck size={15} className="shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span>35h focus = +1 Credit</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {!hasClaimedFirstTimeParachute && onOpenProfile && (
                <JitterGlassButton
                  size="sm"
                  variant="accent"
                  onClick={() => {
                    haptics.tick(650);
                    onOpenProfile();
                  }}
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  Claim Gift (+1)
                </JitterGlassButton>
              )}
              {!isZeroSupporter && onOpenSupport && (
                <JitterGlassButton
                  size="sm"
                  variant="default"
                  onClick={() => {
                    haptics.tick(550);
                    onOpenSupport();
                  }}
                >
                  Supporter
                </JitterGlassButton>
              )}
              {onOpenInsights && (
                <JitterGlassButton
                  size="sm"
                  variant="default"
                  onClick={() => {
                    haptics.tick(550);
                    onOpenInsights();
                  }}
                >
                  Insights
                </JitterGlassButton>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--text-on-accent)',
                  boxShadow: '0 4px 14px -2px var(--liquid-accent-soft-glow)',
                }}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
