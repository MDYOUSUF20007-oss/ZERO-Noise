import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ButtonEdgeDrift } from './ModalAmbientDrift';

interface ExtendSessionConfirmModalProps {
  /** Pending extension option, or null when closed. */
  pendingExtension: { label: string; sec: number } | null;
  onConfirm: (sec: number) => void;
  onCancel: () => void;
  accentColor?: string;
}

const COOLDOWN_SECONDS = 2;

export const ExtendSessionConfirmModal: React.FC<ExtendSessionConfirmModalProps> = ({
  pendingExtension,
  onConfirm,
  onCancel,
  accentColor = '#34d399',
}) => {
  const [secondsLeft, setSecondsLeft] = useState(COOLDOWN_SECONDS);

  useEffect(() => {
    if (!pendingExtension) return;
    setSecondsLeft(COOLDOWN_SECONDS);

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, COOLDOWN_SECONDS - elapsed);
      setSecondsLeft(remaining);
      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [pendingExtension]);

  useEffect(() => {
    if (!pendingExtension) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingExtension, onCancel]);

  if (!pendingExtension) return null;

  const isLocked = secondsLeft > 0;
  const durationText = pendingExtension.label.replace('+', '');

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onCancel}
    >
      <div
        className="relative overflow-hidden w-full max-w-sm rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-white/15 shadow-2xl p-5 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]">
          <div
            className="dock-ambient-drift-a absolute -top-6 left-1/2 -ml-24 w-48 h-24 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 68% 62% at 50% 50%, rgba(var(--accent-rgb, 244, 63, 94), 0.28) 0%, rgba(var(--accent-rgb, 244, 63, 94), 0.11) 42%, transparent 76%)',
              opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.45)',
            }}
          />
          <div
            className="dock-ambient-drift-b absolute -bottom-6 left-1/2 -ml-24 w-48 h-24 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 66% 60% at 50% 50%, rgba(186, 210, 255, 0.22) 0%, rgba(99, 102, 241, 0.09) 44%, transparent 76%)',
              opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.35)',
            }}
          />
        </div>
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/15 bg-white/[0.08] backdrop-blur-md"
              style={{ color: accentColor }}
            >
              <svg className="w-4 h-4 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Extend Void Session?</h3>
              <p className="text-xs text-zinc-400">
                Add <span className="font-mono font-semibold text-white">{durationText}</span> to your current session
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-lg text-white/60 hover:text-white/90 hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Cancel"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="relative z-10 mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isLocked}
            onClick={() => onConfirm(pendingExtension.sec)}
            className={`relative overflow-hidden px-4 py-2 rounded-xl text-xs font-semibold backdrop-blur-md transition-all ${
              isLocked
                ? 'bg-white/[0.06] text-white/40 border border-white/10 cursor-not-allowed'
                : 'text-white border cursor-pointer hover:brightness-110 active:scale-95 shadow-lg'
            }`}
            style={
              !isLocked
                ? {
                    backgroundColor: `${accentColor}38`,
                    borderColor: 'rgba(255, 255, 255, 0.14)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                  }
                : undefined
            }
          >
            {!isLocked && <ButtonEdgeDrift />}
            <span className="relative z-10">
              {isLocked ? `Confirm (${secondsLeft}s)` : 'Confirm'}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
