import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { haptics } from '../utils/haptics';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

interface IntentionRitualModalProps {
  tag: string;
  durationFormatted: string;
  onComplete: () => void;
  onSkip: () => void;
}

export const IntentionRitualModal: React.FC<IntentionRitualModalProps> = ({
  tag,
  durationFormatted,
  onComplete,
  onSkip,
}) => {
  const { isBrutalist } = useInterfaceStyle();
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');
  const [countdown, setCountdown] = useState<number>(5);

  useEffect(() => {
    haptics.tick(900);

    const inhaleTimer = setTimeout(() => {
      setPhase('exhale');
      haptics.tick(700);
    }, 2500);

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          haptics.lockEngaged();
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(inhaleTimer);
      clearInterval(interval);
    };
  }, [onComplete]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 animate-fadeIn select-none ${
        isBrutalist ? 'bg-[var(--nb-canvas)] text-[var(--nb-ink)]' : 'bg-black/95 backdrop-blur-2xl'
      }`}
    >
      {/* Ambient background glow */}
      {!isBrutalist && (
        <div
          aria-hidden="true"
          className="absolute w-80 h-80 rounded-full pointer-events-none blur-3xl opacity-40 transition-transform duration-1000"
          style={{
            background: 'radial-gradient(circle, var(--accent-primary, #38bdf8) 0%, transparent 70%)',
            transform: phase === 'inhale' ? 'scale(1.2)' : 'scale(0.85)',
          }}
        />
      )}

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Breathing Halo Ring */}
        <div className="relative w-44 h-44 flex items-center justify-center my-6">
          {/* Outer Pulsing Ring */}
          <div
            className="absolute inset-0 rounded-full transition-all duration-[2400ms] ease-in-out"
            style={
              isBrutalist
                ? {
                    border: '3px dashed var(--nb-border-color)',
                    transform: phase === 'inhale' ? 'scale(1.12)' : 'scale(0.88)',
                    opacity: phase === 'inhale' ? 1 : 0.45,
                  }
                : {
                    border: '2px solid var(--accent-primary, #38bdf8)',
                    transform: phase === 'inhale' ? 'scale(1.15)' : 'scale(0.85)',
                    opacity: phase === 'inhale' ? 0.9 : 0.35,
                    boxShadow:
                      phase === 'inhale'
                        ? '0 0 45px var(--accent-primary, rgba(56,189,248,0.5))'
                        : '0 0 15px transparent',
                  }
            }
          />

          {/* Core Breathing Orb */}
          <div
            className={`w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all duration-[2400ms] ease-in-out ${
              isBrutalist ? '' : 'liquid-glass'
            }`}
            style={
              isBrutalist
                ? {
                    backgroundColor: 'var(--nb-pop)',
                    color: 'var(--nb-pop-ink)',
                    border: '2.5px solid var(--nb-border-color)',
                    boxShadow: '4px 4px 0 0 var(--nb-shadow-color)',
                    transform: phase === 'inhale' ? 'scale(1.06)' : 'scale(0.94)',
                  }
                : {
                    transform: phase === 'inhale' ? 'scale(1.08)' : 'scale(0.92)',
                    boxShadow: 'inset 0 0 25px rgba(255,255,255,0.15)',
                  }
            }
          >
            <Sparkles
              size={20}
              strokeWidth={isBrutalist ? 2.4 : 2}
              className={isBrutalist ? 'mb-1' : 'theme-text-accent mb-1 animate-pulse'}
              style={isBrutalist ? { color: 'var(--nb-pop-ink)' } : undefined}
            />
            <span
              className={`text-2xl font-bold font-sans tracking-tight tabular-nums ${
                isBrutalist ? '' : 'text-white'
              }`}
              style={isBrutalist ? { color: 'var(--nb-pop-ink)' } : undefined}
            >
              {countdown}s
            </span>
          </div>
        </div>

        {/* Phase Guidance Text */}
        <h2
          className={`text-xl font-bold font-sans tracking-tight mb-1 transition-all duration-500 ${
            isBrutalist ? 'text-[var(--nb-ink)]' : 'text-white'
          }`}
        >
          {phase === 'inhale' ? 'Inhale deeply...' : 'Release & Anchor.'}
        </h2>
        <p
          className={`text-xs font-sans max-w-xs leading-relaxed mb-4 ${
            isBrutalist ? 'text-[var(--nb-ink-secondary)]' : 'text-zinc-300'
          }`}
        >
          {phase === 'inhale'
            ? 'Clear your mental slate. Step away from the noise.'
            : `Set your undivided intent for #${tag.toUpperCase()} (${durationFormatted}).`}
        </p>

        {/* Skip button for quick entry */}
        <button
          type="button"
          onClick={() => {
            haptics.thud();
            onSkip();
          }}
          className={`mt-6 flex items-center gap-1.5 px-4 py-2 liquid-pill text-xs font-sans transition-all cursor-pointer ${
            isBrutalist
              ? 'rounded-[10px]'
              : 'rounded-full text-zinc-400 hover:text-white active:scale-95'
          }`}
        >
          <span>Enter Void Immediately</span>
          <ArrowRight size={13} strokeWidth={isBrutalist ? 2.4 : 2} />
        </button>
      </div>
    </div>
  );
};
