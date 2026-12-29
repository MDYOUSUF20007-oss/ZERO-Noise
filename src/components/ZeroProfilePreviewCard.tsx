import React from 'react';
import {
  ZeroEmblemIcon,
  type AccentKey,
  type EmblemKey,
} from './ProfileAvatar';
import { ObsidianCard } from './ObsidianCard';
import { ZeroSupporterGoldenBadge } from './AchievementBadgeChip';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

// 3. Upgraded Top Preview Badge Component (Frosted Two-Tier Obsidian)
export interface ZeroProfilePreviewCardProps {
  callsign: string; // e.g., "MDYOUSUF"
  handle: string; // e.g., "@mdyousuf"
  emblem: EmblemKey; // e.g., "Phoenix"
  accent?: AccentKey; // Deprecated legacy field; Theme Studio drives active colors
  mission: string; // e.g., "#Deep Work"
  dailyGoalHours: number; // Dynamically bound to slider! e.g., 4 -> shows "4h/day"
  pledge: string; // e.g., "Put your phone facedown. Reclaim your hours."
  rankTitle?: string; // Optional override, defaults to "INITIATE"
  isZeroSupporter?: boolean;
}

export const ZeroProfilePreviewCard: React.FC<ZeroProfilePreviewCardProps> = ({
  callsign,
  handle,
  emblem,
  mission,
  dailyGoalHours,
  pledge,
  rankTitle = 'INITIATE',
  isZeroSupporter = false,
}) => {
  const { isBespoke, isFluentGlass, isMaterial, isBrutalist } = useInterfaceStyle();
  const cleanedHandle = handle.trim().replace(/^@+/, '');
  const formattedHandle = cleanedHandle ? `@${cleanedHandle}` : '@anonymous';
  const formattedMission = mission.trim().startsWith('#')
    ? mission.trim()
    : `#${mission.trim() || 'Deep Work'}`;

  if (isBrutalist) {
    return (
      <div
        className="my-3 rounded-[12px] overflow-hidden text-left w-full min-w-0"
        style={{
          backgroundColor: 'var(--nb-surface)',
          border: '2px solid var(--nb-border-color)',
          boxShadow: '4px 4px 0 0 var(--nb-shadow-color)',
        }}
      >
        <div className="p-3.5 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Left: Brutalist Chosen Emblem Container */}
              <div
                className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-[10px] flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nb-pop)',
                  border: '2px solid var(--nb-border-color)',
                  boxShadow: '2px 2px 0 0 var(--nb-shadow-color)',
                }}
              >
                <ZeroEmblemIcon emblem={emblem} color="var(--nb-pop-ink)" size={26} isBrutalist />
              </div>

              {/* Center: Callsign + Rank Pill + Handle & Mission */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span
                    className="font-sans font-black text-base tracking-wide uppercase break-words"
                    style={{ color: 'var(--nb-ink)' }}
                  >
                    {callsign.trim() || 'ANONYMOUS'}
                  </span>
                  <span
                    className="shrink-0 px-2 py-0.5 rounded-[8px] font-mono text-[10px] font-extrabold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--nb-pop)',
                      color: 'var(--nb-pop-ink)',
                      border: '1.5px solid var(--nb-border-color)',
                    }}
                  >
                    {rankTitle}
                  </span>
                  {isZeroSupporter && <ZeroSupporterGoldenBadge compact />}
                </div>

                <p
                  className="mt-1 text-xs font-mono break-words"
                  style={{ color: 'var(--nb-ink-muted)' }}
                >
                  <span className="font-medium">{formattedHandle}</span>
                  <span className="mx-1.5 opacity-60">•</span>
                  <span className="font-bold" style={{ color: 'var(--nb-text-accent)' }}>
                    {formattedMission}
                  </span>
                </p>
              </div>
            </div>

            {/* Right: Dynamic Target Box */}
            <div
              className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-center sm:justify-center sm:flex-shrink-0 px-3 py-2 rounded-[10px] text-center"
              style={{
                backgroundColor: 'var(--nb-surface-alt)',
                border: '2px solid var(--nb-border-color)',
              }}
            >
              <div
                className="text-sm font-black font-mono tabular-nums leading-none"
                style={{ color: 'var(--nb-text-accent)' }}
              >
                {dailyGoalHours}h/day
              </div>
              <div
                className="sm:mt-1 text-[10px] font-mono font-extrabold tracking-widest uppercase"
                style={{ color: 'var(--nb-ink-muted)' }}
              >
                TARGET
              </div>
            </div>
          </div>
        </div>

        <div
          className="px-3.5 sm:px-4 py-2.5 border-t-2 border-[var(--nb-border-color)]"
          style={{ backgroundColor: 'var(--nb-surface-alt)' }}
        >
          <p
            className="text-xs font-sans italic font-medium leading-relaxed break-words"
            style={{ color: 'var(--nb-ink)' }}
          >
            &ldquo;{pledge.trim() || 'Put your phone facedown. Reclaim your hours.'}&rdquo;
          </p>
        </div>
      </div>
    );
  }

  if (isMaterial) {
    return (
      <div className="my-3 rounded-[20px] bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] overflow-hidden text-left w-full min-w-0">
        <div className="p-3.5 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {/* Left: Soft Tonal Emblem Container */}
              <div
                className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] flex items-center justify-center"
              >
                <ZeroEmblemIcon emblem={emblem} color="var(--md-sys-color-primary)" size={26} />
              </div>

              {/* Center: Callsign + Rank Pill + Handle & Mission */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-sans text-[var(--md-sys-color-on-surface)] font-black text-base tracking-wide uppercase break-words">
                    {callsign.trim() || 'ANONYMOUS'}
                  </span>
                  <span
                    className="shrink-0 px-2.5 py-0.5 rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] font-sans text-[10px] font-bold uppercase tracking-wide"
                  >
                    {rankTitle}
                  </span>
                  {isZeroSupporter && <ZeroSupporterGoldenBadge compact />}
                </div>

                <p className="mt-1 text-xs font-sans text-[var(--md-sys-color-on-surface-variant)] break-words">
                  <span className="font-medium">{formattedHandle}</span>
                  <span className="mx-1.5 opacity-50">•</span>
                  <span className="font-bold text-[var(--md-sys-color-on-surface)]">{formattedMission}</span>
                </p>
              </div>
            </div>

            {/* Right: Dynamic Target Box */}
            <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-center sm:justify-center sm:flex-shrink-0 px-3.5 py-2 rounded-xl bg-[var(--md-sys-color-surface-container)] border border-[var(--md-sys-color-outline-variant)] text-center">
              <div
                className="text-sm font-black font-sans tabular-nums leading-none text-[var(--md-sys-color-primary)]"
              >
                {dailyGoalHours}h/day
              </div>
              <div className="sm:mt-1 text-[10px] font-sans font-bold tracking-wider uppercase text-[var(--md-sys-color-on-surface-variant)]">
                TARGET
              </div>
            </div>
          </div>
        </div>

        <div className="px-3.5 sm:px-4 py-2.5 bg-[var(--md-sys-color-surface-container)] border-t border-[var(--md-sys-color-outline-variant)]">
          <p className="text-xs font-sans italic text-[var(--md-sys-color-on-surface-variant)] leading-relaxed break-words">
            &ldquo;{pledge.trim() || 'Put your phone facedown. Reclaim your hours.'}&rdquo;
          </p>
        </div>
      </div>
    );
  }

  if (isFluentGlass) {
    return (
      <ObsidianCard
        ambientGlow
        className="my-3 font-sans min-w-0"
        headerClassName="p-3.5 sm:p-5"
        footerClassName="px-3.5 sm:px-5 py-3"
        headerContent={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl liquid-inset flex items-center justify-center">
                <ZeroEmblemIcon emblem={emblem} color="#F4F4F5" size={24} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-sans text-white font-semibold text-base tracking-wide uppercase break-words">
                    {callsign.trim() || 'ANONYMOUS'}
                  </span>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full liquid-pill-active font-sans text-[10px] font-semibold uppercase tracking-wide">
                    {rankTitle}
                  </span>
                  {isZeroSupporter && <ZeroSupporterGoldenBadge compact />}
                </div>

                <p className="mt-1 text-xs font-sans text-zinc-400 break-words">
                  <span>{formattedHandle}</span>
                  <span className="mx-1.5 text-zinc-600">•</span>
                  <span className="text-cyan-300 font-medium">{formattedMission}</span>
                </p>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-center sm:justify-center sm:flex-shrink-0 px-3 py-2 rounded-xl liquid-inset text-center">
              <div className="text-sm font-bold font-sans tabular-nums text-cyan-200 leading-none">
                {dailyGoalHours}h/day
              </div>
              <div className="sm:mt-1 text-[10px] font-sans tracking-widest uppercase text-zinc-400">
                TARGET
              </div>
            </div>
          </div>
        }
        footerContent={
          <p className="text-xs font-sans italic text-zinc-300 leading-relaxed break-words">
            &ldquo;{pledge.trim() || 'Put your phone facedown. Reclaim your hours.'}&rdquo;
          </p>
        }
      />
    );
  }

  if (isBespoke) {
    return (
      <ObsidianCard
        className="my-3 min-w-0"
        headerClassName="p-3.5 sm:p-5"
        footerClassName="px-3.5 sm:px-5 py-3"
        headerContent={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-md bg-neutral-950 border border-neutral-800 flex items-center justify-center">
                <ZeroEmblemIcon emblem={emblem} color="#3B82F6" size={24} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-sans text-white font-semibold text-base tracking-wide uppercase break-words">
                    {callsign.trim() || 'ANONYMOUS'}
                  </span>
                  <span className="shrink-0 px-2 py-0.5 rounded-sm bg-neutral-950 border border-neutral-800 text-blue-400 font-mono text-[10px] font-semibold uppercase tracking-widest">
                    {rankTitle}
                  </span>
                  {isZeroSupporter && <ZeroSupporterGoldenBadge compact />}
                </div>

                <p className="mt-1 text-xs font-mono text-neutral-400 break-words">
                  <span>{formattedHandle}</span>
                  <span className="mx-1.5 text-neutral-600">•</span>
                  <span className="text-blue-400">{formattedMission}</span>
                </p>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-center sm:justify-center sm:flex-shrink-0 px-3 py-2 rounded-md bg-neutral-950 border border-neutral-800 text-center">
              <div className="text-sm font-bold font-mono tabular-nums text-blue-400 leading-none">
                {dailyGoalHours}h/day
              </div>
              <div className="sm:mt-1 text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                TARGET
              </div>
            </div>
          </div>
        }
        footerContent={
          <p className="text-xs font-sans text-neutral-300 leading-relaxed break-words">
            &ldquo;{pledge.trim() || 'Put your phone facedown. Reclaim your hours.'}&rdquo;
          </p>
        }
      />
    );
  }

  return (
    <ObsidianCard
      ambientGlow
      className="my-3 min-w-0"
      headerClassName="px-3.5 pt-3.5 pb-3 sm:px-4 sm:pt-4 sm:pb-3.5"
      footerClassName="px-3.5 sm:px-4 py-2.5"
      headerContent={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Left: Glowing Double-Border Emblem Box */}
            <div
              className="relative flex-shrink-0 w-12 h-12 sm:w-[60px] sm:h-[60px] rounded-2xl flex items-center justify-center transition-all duration-300"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, rgba(var(--accent-rgb, 255, 255, 255), 0.2), rgba(10, 10, 12, 0.96))',
                border: '1.5px solid rgba(var(--accent-rgb, 255, 255, 255), 0.65)',
                boxShadow:
                  '0 0 18px -2px rgba(var(--accent-rgb, 255, 255, 255), 0.35), inset 0 0 0 2px rgba(var(--accent-rgb, 255, 255, 255), 0.18), inset 0 0 10px rgba(var(--accent-rgb, 255, 255, 255), 0.15)',
              }}
            >
              <ZeroEmblemIcon emblem={emblem} color="var(--accent-hex, #FFFFFF)" size={26} />
            </div>

            {/* Center: Callsign + Rank Pill + Handle & Mission */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="text-white font-extrabold text-base tracking-wider uppercase break-words">
                  {callsign.trim() || 'ANONYMOUS'}
                </span>
                <span
                  className="shrink-0 px-2 py-0.5 rounded-md text-[10px] font-black tracking-widest uppercase shadow-sm obsidian-pill-active"
                  style={{
                    boxShadow: '0 0 12px rgba(var(--accent-rgb, 255, 255, 255), 0.35)',
                  }}
                >
                  {rankTitle}
                </span>
                {isZeroSupporter && <ZeroSupporterGoldenBadge compact />}
              </div>

              <p className="mt-1 text-xs font-mono text-zinc-400 break-words">
                <span>{formattedHandle}</span>
                <span className="mx-1.5 text-zinc-600">•</span>
                <span style={{ color: 'rgba(var(--accent-rgb, 255, 255, 255), 0.92)' }}>
                  {formattedMission}
                </span>
              </p>
            </div>
          </div>

          {/* Right: Dynamic Target Box (Reflects whatever hours the user sets) */}
          <div
            className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-center sm:justify-center sm:flex-shrink-0 px-3 py-2 rounded-xl text-center transition-all duration-300"
            style={{
              background: 'rgba(9, 9, 11, 0.78)',
              border: '1px solid rgba(var(--accent-rgb, 255, 255, 255), 0.35)',
              boxShadow: 'inset 0 0 12px rgba(var(--accent-rgb, 255, 255, 255), 0.08)',
            }}
          >
            <div
              className="text-sm font-extrabold font-mono leading-none tracking-tight"
              style={{ color: 'var(--accent-hex, #FFFFFF)' }}
            >
              {dailyGoalHours}h/day
            </div>
            <div className="sm:mt-1 text-[10px] font-mono tracking-[0.18em] uppercase text-zinc-400">
              TARGET
            </div>
          </div>
        </div>
      }
      footerContent={
        <p className="text-xs font-mono italic text-zinc-300 leading-relaxed break-words">
          &ldquo;{pledge.trim() || 'Put your phone facedown. Reclaim your hours.'}&rdquo;
        </p>
      }
    />
  );
};
