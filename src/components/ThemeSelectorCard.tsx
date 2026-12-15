import React from 'react';
import { Lock, Sparkles } from '../icons';
import type { ThemeStudioProps } from './ThemeStudio';

export type ThemeSelectorCardProps = ThemeStudioProps;

/**
 * Read-only Aurora Glass theme status card.
 * Multi-color accents and secondary theme engines are disabled for zero distraction.
 */
export const ThemeSelectorCard: React.FC<ThemeSelectorCardProps> = () => {
  return (
    <div
      className="zn-card rounded-[22px] p-4 sm:p-5 space-y-4 font-sans relative overflow-hidden"
      style={{
        background: 'var(--zn-surface-glass, rgba(24, 24, 29, 0.70))',
        backdropFilter: 'blur(22px) saturate(140%)',
        WebkitBackdropFilter: 'blur(22px) saturate(140%)',
        border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
        boxShadow:
          'var(--zn-specular-top, inset 0 1px 0 rgba(255, 255, 255, 0.13)), 0 18px 42px -14px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{
              background: 'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.28)',
            }}
          >
            <Sparkles size={15} strokeWidth={1.85} className="text-white" />
          </div>
          <div className="min-w-0">
            <h2
              className="text-xs font-semibold uppercase tracking-wider truncate"
              style={{ color: 'var(--zn-text-primary, #F7F7FA)' }}
            >
              Aurora Glass (Locked Active)
            </h2>
            <p
              className="text-[11px] leading-tight mt-0.5"
              style={{ color: 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))' }}
            >
              Unified deep OLED obsidian &amp; frosted glass surface
            </p>
          </div>
        </div>

        <span className="zn-chip-active inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full shrink-0">
          <Lock size={10} strokeWidth={2.2} />
          <span>Locked</span>
        </span>
      </div>

      {/* Read-only Aurora Glass Preview */}
      <div
        aria-label="Aurora Glass Locked Active Preview"
        className="relative w-full rounded-2xl p-4 overflow-hidden select-none"
        style={{
          backgroundColor: 'var(--zn-bg-void, #060608)',
          border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'var(--zn-aurora-ambient-wash, radial-gradient(circle at 84% 12%, rgba(224, 58, 140, 0.22) 0%, rgba(255, 138, 76, 0.14) 28%, rgba(123, 66, 246, 0.16) 54%, rgba(6, 6, 8, 0) 78%))',
          }}
        />
        <div
          className="relative z-10 rounded-[18px] p-3.5 space-y-2.5"
          style={{
            background: 'var(--zn-surface-glass, rgba(24, 24, 29, 0.70))',
            backdropFilter: 'blur(22px) saturate(140%)',
            WebkitBackdropFilter: 'blur(22px) saturate(140%)',
            border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
            boxShadow: 'var(--zn-specular-top, inset 0 1px 0 rgba(255, 255, 255, 0.13))',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--zn-text-primary, #F7F7FA)' }}
            >
              Aurora Glass (Locked Active)
            </span>
            <span className="zn-chip-active text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
              Active
            </span>
          </div>
          <p
            className="text-[11px] leading-relaxed"
            style={{ color: 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))' }}
          >
            Multi-color accents and theme switchers are disabled for zero distraction.
          </p>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full"
                style={{
                  background: 'var(--zn-bg-void, #060608)',
                  border: '1px solid var(--zn-border-strong, rgba(255, 255, 255, 0.17))',
                }}
              />
              <span
                className="w-3 h-3 rounded-full"
                style={{
                  background: 'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
                }}
              />
              <span
                className="w-3 h-3 rounded-full"
                style={{
                  background: 'var(--zn-pearl-fill, linear-gradient(180deg, #FFFFFF 0%, #E4E4EC 100%))',
                }}
              />
            </div>
            <span className="zn-btn-pearl text-[10px] font-semibold px-2.5 py-1 rounded-full pointer-events-none">
              Zero Distraction
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSelectorCard;
