import React, { useState, useEffect } from 'react';
import { Trophy, Check, Bookmark } from '../icons';
import { haptics } from '../utils/haptics';
import { playSfx } from '../utils/sfx';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

interface SessionVictoryModalProps {
  durationSeconds: number;
  sessionTag: string;
  onSave: (accomplishmentNote: string, rating: 'deep_flow' | 'steady' | 'challenging') => void;
  onDismiss: () => void;
}

export const SessionVictoryModal: React.FC<SessionVictoryModalProps> = ({
  durationSeconds,
  sessionTag,
  onSave,
  onDismiss,
}) => {
  const { isBrutalist } = useInterfaceStyle();
  const [note, setNote] = useState<string>('');
  const [rating, setRating] = useState<'deep_flow' | 'steady' | 'challenging'>('deep_flow');
  const [parkedThoughts] = useState<Array<{ id: string; text: string; timestamp: number }>>(() => {
    try {
      return JSON.parse(localStorage.getItem('zero_parked_thoughts_v1') || '[]');
    } catch {
      return [];
    }
  });

  const clearParkedThoughts = () => {
    try {
      localStorage.removeItem('zero_parked_thoughts_v1');
    } catch {}
  };

  const formatReclaimed = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
    return `${Math.max(1, mins)} minute${mins === 1 ? '' : 's'}`;
  };

  useEffect(() => {
    playSfx('uiGlassPing', { volume: 0.5 });
  }, []);

  const handleFinish = () => {
    clearParkedThoughts();
    haptics.milestoneChime();
    playSfx('uiClickSoft', { volume: 0.45 });
    onSave(note.trim(), rating);
  };

  const handleDismiss = () => {
    clearParkedThoughts();
    haptics.thud();
    playSfx('uiPopupClose', { volume: 0.35 });
    onDismiss();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-[200] flex items-center justify-center p-4 animate-fadeIn select-none font-sans ${
        isBrutalist ? 'bg-black/70' : 'bg-black/90 backdrop-blur-2xl'
      }`}
    >
      <div
        className={`relative w-full max-w-sm modal-glass p-6 text-center space-y-4 ${
          isBrutalist ? 'rounded-[12px]' : 'rounded-[26px] shadow-2xl border border-white/10'
        }`}
      >
        {/* Victory Icon Emblem */}
        <div className="flex flex-col items-center">
          <div
            className={`w-16 h-16 flex items-center justify-center mb-2 ${
              isBrutalist
                ? 'rounded-[10px]'
                : 'rounded-2xl liquid-glass shadow-lg border border-amber-400/30 bg-amber-500/10'
            }`}
            style={
              isBrutalist
                ? {
                    backgroundColor: 'var(--nb-pop)',
                    border: '2px solid var(--nb-border-color)',
                    boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
                  }
                : undefined
            }
          >
            <Trophy
              size={28}
              strokeWidth={isBrutalist ? 2.4 : 2}
              className={isBrutalist ? '' : 'text-amber-400 animate-bounce'}
              style={isBrutalist ? { color: 'var(--nb-pop-ink)' } : undefined}
            />
          </div>
          <span
            className={`text-[10px] uppercase tracking-widest ${
              isBrutalist ? 'font-extrabold text-[var(--nb-ink-secondary)]' : 'font-bold text-amber-300'
            }`}
          >
            Session Victorious
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight mt-1">
            +{formatReclaimed(durationSeconds)} Reclaimed
          </h2>
          <span className="text-xs text-zinc-400 mt-0.5">
            Undivided focus in #{sessionTag}
          </span>
        </div>

        {/* Reflection Note Input */}
        <div className="text-left space-y-1.5 pt-1">
          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block">
            What did you build or accomplish?
          </label>
          <input
            type="text"
            placeholder="e.g. Read chapter 4, fixed critical bug..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={60}
            className={
              isBrutalist
                ? 'w-full px-3.5 py-2.5 rounded-[8px] obsidian-input text-xs outline-none'
                : 'w-full px-3.5 py-2.5 rounded-xl liquid-inset text-xs text-white placeholder-zinc-500 outline-none focus:ring-1 focus:ring-cyan-400'
            }
          />
        </div>

        {/* Focus Flow Rating */}
        <div className="text-left space-y-1.5">
          <label className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block">
            Session Flow State:
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'deep_flow', label: 'Deep Flow', emoji: '🌊' },
                { id: 'steady', label: 'Steady', emoji: '🎯' },
                { id: 'challenging', label: 'Tough', emoji: '⚡' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  haptics.thud();
                  setRating(opt.id);
                }}
                className={`py-2 px-1 text-center liquid-spring transition-all cursor-pointer ${
                  isBrutalist ? 'rounded-[8px]' : 'rounded-xl'
                } ${
                  rating === opt.id
                    ? isBrutalist
                      ? 'liquid-pill-active font-bold'
                      : 'liquid-pill-active font-semibold text-white border-cyan-400/40'
                    : 'liquid-pill-inactive text-zinc-400 hover:text-white'
                }`}
              >
                <div className="text-sm">{opt.emoji}</div>
                <div className="text-[10px] mt-0.5">{opt.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Unsealed Parked Thoughts */}
        {parkedThoughts.length > 0 && (
          <div
            className={`text-left space-y-1.5 p-3 liquid-inset ${
              isBrutalist ? 'rounded-[8px]' : 'rounded-xl border border-cyan-400/20 bg-cyan-500/5'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                  isBrutalist ? 'text-[var(--nb-ink)]' : 'text-cyan-300'
                }`}
              >
                <Bookmark size={11} strokeWidth={isBrutalist ? 2.4 : 2} />
                <span>Unsealed Parked Thoughts ({parkedThoughts.length})</span>
              </span>
            </div>
            <ul className="space-y-1 max-h-24 overflow-y-auto pr-1">
              {parkedThoughts.map((t) => (
                <li key={t.id} className="text-xs text-zinc-300 flex items-start gap-1.5">
                  <span className={isBrutalist ? 'text-[var(--nb-ink)] mt-0.5 font-bold' : 'text-cyan-400 mt-0.5'}>
                    •
                  </span>
                  <span className="break-words">{t.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Buttons */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={handleFinish}
            className={`w-full py-3 liquid-pill-active font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
              isBrutalist ? 'rounded-[10px]' : 'rounded-xl active:scale-95 shadow-md'
            }`}
          >
            <Check size={14} strokeWidth={isBrutalist ? 2.5 : 2} />
            <span>Save to Focus Diary</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className={`w-full py-2 liquid-pill text-zinc-400 hover:text-white text-xs cursor-pointer ${
              isBrutalist ? 'rounded-[10px]' : 'rounded-xl'
            }`}
          >
            Skip Note
          </button>
        </div>
      </div>
    </div>
  );
};
