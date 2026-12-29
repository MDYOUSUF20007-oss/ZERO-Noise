import React, { useMemo, useState } from 'react';
import type { ParachuteMetrics } from '../types';
import { getBetaThemeId, getBetaThemePalette, subscribeBetaThemeId } from './betaPrefs';
import { haptics } from '../utils/haptics';
import { BarChart3, Heart, Ticket, User, X } from '../icons';

export interface BetaEscapeCardModalProps {
  isOpen: boolean;
  ticketCount: number;
  parachuteMetrics: ParachuteMetrics;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenSupport: () => void;
  onOpenInsights: () => void;
}

export const BetaEscapeCardModal: React.FC<BetaEscapeCardModalProps> = ({
  isOpen,
  ticketCount,
  parachuteMetrics,
  onClose,
  onOpenProfile,
  onOpenSupport,
  onOpenInsights,
}) => {
  const [themeId, setThemeId] = useState(getBetaThemeId);
  React.useEffect(() => subscribeBetaThemeId(setThemeId), []);
  const palette = useMemo(() => getBetaThemePalette(themeId), [themeId]);

  if (!isOpen) return null;

  const pct = Math.min(100, Math.max(0, Math.round(parachuteMetrics.progressPercentage)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/70 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Escape Credits"
    >
      <div
        className="w-full max-w-sm rounded-[28px] overflow-hidden text-white shadow-2xl"
        style={{
          boxShadow: `0 24px 64px rgba(0,0,0,0.68), 0 0 36px ${palette.glowColor}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top gradient ticket face */}
        <div
          className="relative px-6 pt-5 pb-6 rounded-t-[28px]"
          style={{
            background: palette.heroGradient,
            borderTop: `1px solid rgba(${palette.accentRgb}, 0.34)`,
            borderLeft: `1px solid rgba(${palette.accentRgb}, 0.34)`,
            borderRight: `1px solid rgba(${palette.accentRgb}, 0.34)`,
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
              <Ticket size={14} />
              <span>Escape Credits</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-white/[0.15] hover:bg-white/[0.25] flex items-center justify-center text-white cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>

          <div className="text-center py-2">
            <div className="font-mono text-6xl font-bold leading-none text-white tabular-nums">
              {ticketCount}
            </div>
            <p className="text-xs text-white/75 mt-2 font-medium">
              {ticketCount === 1 ? 'Credit Available' : 'Credits Available'}
            </p>
          </div>
        </div>

        {/* Perforated divider with seamless transparent radial-gradient notches */}
        <div
          className="relative h-5 flex items-center"
          style={{
            background: `radial-gradient(circle 10px at 0% 50%, transparent 9.5px, ${palette.cardBg} 10px) left center / 51% 100% no-repeat, radial-gradient(circle 10px at 100% 50%, transparent 9.5px, ${palette.cardBg} 10px) right center / 51% 100% no-repeat`,
          }}
        >
          <span
            aria-hidden="true"
            className="w-2.5 h-5 shrink-0 rounded-r-full pointer-events-none"
            style={{
              borderTop: `1px solid rgba(${palette.accentRgb}, 0.34)`,
              borderRight: `1px solid rgba(${palette.accentRgb}, 0.34)`,
              borderBottom: `1px solid rgba(${palette.accentRgb}, 0.34)`,
            }}
          />
          <div className="flex-1 border-t border-dashed border-white/20 mx-2" />
          <span
            aria-hidden="true"
            className="w-2.5 h-5 shrink-0 rounded-l-full pointer-events-none"
            style={{
              borderTop: `1px solid rgba(${palette.accentRgb}, 0.34)`,
              borderLeft: `1px solid rgba(${palette.accentRgb}, 0.34)`,
              borderBottom: `1px solid rgba(${palette.accentRgb}, 0.34)`,
            }}
          />
        </div>

        {/* Progress + Actions */}
        <div
          className="px-6 pt-1 pb-6 space-y-4 rounded-b-[28px]"
          style={{
            background: palette.cardBg,
            borderBottom: `1px solid rgba(${palette.accentRgb}, 0.34)`,
            borderLeft: `1px solid rgba(${palette.accentRgb}, 0.34)`,
            borderRight: `1px solid rgba(${palette.accentRgb}, 0.34)`,
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-white/65">
              <span>Next Credit Progress</span>
              <span className="font-mono tabular-nums">{pct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, rgba(${palette.accentRgb}, 0.7), #ffffff)`,
                }}
              />
            </div>
            <p className="text-[11px] text-white/50">
              {parachuteMetrics.hoursUntilNextParachute.toFixed(1)}h left until you earn +1 credit
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                onOpenInsights();
              }}
              className="py-2.5 px-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-semibold text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <BarChart3 size={15} />
              <span>Insights</span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                onOpenProfile();
              }}
              className="py-2.5 px-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-semibold text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <User size={15} />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                onOpenSupport();
              }}
              className="py-2.5 px-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-semibold text-white flex flex-col items-center gap-1 cursor-pointer"
            >
              <Heart size={15} />
              <span>Support</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
