import React, { useEffect, useState } from 'react';
import { ArrowUpRight, X } from '../icons';
import { haptics } from '../utils/haptics';
import type { AppBrandVisual } from '../utils/appBrandColors';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { ModalAmbientDrift, ButtonEdgeDrift } from './ModalAmbientDrift';

interface AppFrictionModalProps {
  appName: string;
  packageName: string;
  visual: AppBrandVisual;
  onConfirm: () => void;
  onCancel: () => void;
}

export const AppFrictionModal: React.FC<AppFrictionModalProps> = ({
  appName,
  packageName,
  visual,
  onConfirm,
  onCancel,
}) => {
  const { isBrutalist } = useInterfaceStyle();
  const [secondsLeft, setSecondsLeft] = useState<number>(3);
  const isVideoApp =
    appName.toLowerCase().includes('youtube') ||
    appName.toLowerCase().includes('morph') ||
    packageName.toLowerCase().includes('morphe') ||
    packageName.toLowerCase().includes('youtube') ||
    packageName === 'org.zero.tube';

  const [intentInput, setIntentInput] = useState('');
  const intentPassed =
    !isVideoApp ||
    intentInput.trim().toLowerCase() === 'i am productive.' ||
    intentInput.trim().toLowerCase() === 'i am productive';

  useEffect(() => {
    haptics.tick(600);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-[150] flex items-center justify-center p-4 animate-fadeIn select-none font-sans ${
        isBrutalist ? 'bg-black/70' : 'bg-black/85 backdrop-blur-xl'
      }`}
    >
      <div
        className={`relative overflow-hidden w-full max-w-sm p-5 sm:p-6 text-center space-y-4 ${
          isBrutalist
            ? 'modal-glass rounded-[12px]'
            : 'rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-white/15 shadow-2xl'
        }`}
      >
        {!isBrutalist && <ModalAmbientDrift />}
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            haptics.thud();
            onCancel();
          }}
          className={`relative z-10 ml-auto -mb-2 w-7 h-7 flex items-center justify-center cursor-pointer transition-colors ${
            isBrutalist ? 'liquid-pill-inactive rounded-[8px]' : 'rounded-lg text-white/60 hover:text-white/90 hover:bg-white/10'
          }`}
        >
          <X size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
        </button>

        {/* App Icon Badge */}
        <div className="relative z-10 flex flex-col items-center">
          <div
            className={`w-14 h-14 flex items-center justify-center text-xl font-bold mb-2 ${
              isBrutalist
                ? 'rounded-[10px]'
                : 'rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 shadow-lg'
            }`}
            style={{
              backgroundColor: isBrutalist ? visual.bgColor : undefined,
              color: isBrutalist ? visual.textColor : 'var(--accent-primary)',
              border: isBrutalist ? '2px solid var(--nb-border-color)' : undefined,
              boxShadow: isBrutalist ? '3px 3px 0 0 var(--nb-shadow-color)' : undefined,
            }}
          >
            <span className={!isBrutalist ? 'opacity-80' : undefined}>{visual.initial}</span>
          </div>
          <h3 className="text-base font-bold text-white tracking-wide">
            {appName}
          </h3>
          <span
            className={`text-[10px] uppercase tracking-widest mt-0.5 ${
              isBrutalist ? 'font-bold text-[var(--nb-ink-secondary)]' : 'font-medium'
            }`}
            style={!isBrutalist ? { color: 'var(--accent-primary)' } : undefined}
          >
            Allowed Bag App
          </span>
        </div>

        {/* Mindful Friction Prompt */}
        <div className="relative z-10 p-3.5 liquid-inset rounded-xl text-xs text-zinc-200 leading-relaxed text-left">
          <p className="font-medium text-white mb-1">
            {isVideoApp ? 'Productive Intent Verification' : 'Take a breath.'}
          </p>
          <p className="text-zinc-400 text-[11px] leading-relaxed">
            {isVideoApp ? (
              <>
                To prevent accidental distraction on video platforms, confirm your study intention by typing{' '}
                <strong
                  className={`font-mono select-all ${
                    isBrutalist ? 'font-extrabold text-[var(--nb-ink)]' : ''
                  }`}
                  style={!isBrutalist ? { color: 'var(--accent-primary)' } : undefined}
                >
                  &quot;I am productive.&quot;
                </strong>{' '}
                below:
              </>
            ) : (
              `Is opening ${appName} intentional, or an unconscious reflex habit?`
            )}
          </p>
          {isVideoApp && (
            <input
              type="text"
              autoFocus
              value={intentInput}
              onChange={(e) => setIntentInput(e.target.value)}
              placeholder='Type: "I am productive."'
              className={
                isBrutalist
                  ? 'w-full mt-2.5 px-3 py-2 rounded-[8px] obsidian-input text-xs focus:outline-none'
                  : `w-full mt-2.5 px-3 py-2 rounded-xl bg-black/50 text-xs text-white placeholder-zinc-500 border focus:outline-none ${
                      intentPassed && intentInput.trim().length > 0
                        ? 'border-cyan-400/60 ring-1 ring-cyan-400/30'
                        : 'border-white/10'
                    }`
              }
            />
          )}
        </div>

        {/* Action Controls */}
        <div className="relative z-10 space-y-2 pt-1">
          <button
            type="button"
            disabled={!intentPassed || secondsLeft > 0}
            onClick={() => {
              if (!intentPassed || secondsLeft > 0) return;
              haptics.tick(900);
              onConfirm();
            }}
            className={`relative overflow-hidden w-full py-3 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
              isBrutalist ? 'rounded-[10px]' : 'rounded-xl backdrop-blur-md shadow-lg'
            } ${
              intentPassed && secondsLeft === 0
                ? isBrutalist
                  ? 'liquid-pill-active cursor-pointer'
                  : 'text-white border cursor-pointer hover:brightness-110 active:scale-95'
                : isBrutalist
                ? 'bg-[var(--nb-surface-alt)] text-[var(--nb-ink-muted)] border-2 border-[var(--nb-border-color)] cursor-not-allowed opacity-60'
                : 'bg-white/[0.06] text-white/40 border border-white/10 cursor-not-allowed'
            }`}
            style={
              !isBrutalist && intentPassed && secondsLeft === 0
                ? {
                    backgroundColor: 'rgba(var(--accent-rgb, 52, 211, 153), 0.22)',
                    borderColor: 'rgba(255, 255, 255, 0.14)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                  }
                : undefined
            }
          >
            {!isBrutalist && intentPassed && secondsLeft === 0 && <ButtonEdgeDrift />}
            <span className="relative z-10">Proceed to {appName}</span>
            {secondsLeft > 0 ? (
              <span className="relative z-10 font-mono tabular-nums opacity-75">({secondsLeft}s)</span>
            ) : (
              <ArrowUpRight size={14} strokeWidth={isBrutalist ? 2.4 : 2} className="relative z-10" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              haptics.thud();
              onCancel();
            }}
            className={`w-full py-2.5 liquid-pill text-zinc-300 font-medium text-xs hover:text-white cursor-pointer ${
              isBrutalist ? 'rounded-[10px]' : 'rounded-xl'
            }`}
          >
            Stay in The Void
          </button>
        </div>
      </div>
    </div>
  );
};
