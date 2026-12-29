import React from 'react';
import { BarChart3, GraduationCap, User } from '../icons';
import { haptics } from '../utils/haptics';
import type { BetaThemePalette } from './betaPrefs';

export type BetaNavTab = 'focus' | 'insights' | 'lyceum' | 'profile';

export interface BetaDockProps {
  activeTab: BetaNavTab;
  onSelectTab: (tab: BetaNavTab) => void;
  palette?: BetaThemePalette;
}

const HomeGlyph: React.FC<{ active: boolean }> = ({ active }) => (
  <svg
    viewBox="0 0 256 256"
    width={20}
    height={20}
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    {active ? (
      <path
        d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a16,16,0,0,0,16,16H96a8,8,0,0,0,8-8V168a8,8,0,0,1,8-8h32a8,8,0,0,1,8,8v56a8,8,0,0,0,8,8h48a16,16,0,0,0,16-16V120A15.87,15.87,0,0,0,219.31,108.68Z"
        fill="currentColor"
      />
    ) : (
      <path
        d="M152,216V160a8,8,0,0,0-8-8H112a8,8,0,0,0-8,8v56H48V120l80-80,80,80v96Z"
        stroke="currentColor"
        strokeWidth={18}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

const DOCK_ITEMS: Array<{ id: BetaNavTab; label: string }> = [
  { id: 'focus', label: 'Focus' },
  { id: 'insights', label: 'Insights' },
  { id: 'lyceum', label: 'Zero Lyceum' },
  { id: 'profile', label: 'Profile' },
];

export const BetaDock: React.FC<BetaDockProps> = ({ activeTab, onSelectTab, palette }) => {
  const accentRgb = palette?.accentRgb ?? '129, 140, 248';
  const glowColor = palette?.glowColor ?? 'rgba(108, 118, 240, 0.28)';

  return (
    <div
      className="fixed left-0 right-0 z-40 flex justify-center pointer-events-none px-4"
      style={{ bottom: 'calc(14px + var(--zero-safe-bottom))' }}
    >
      <nav
        aria-label="Beta navigation"
        className="pointer-events-auto relative overflow-hidden flex items-center gap-1.5 rounded-full px-2 py-1.5"
        style={{
          background: 'rgba(15, 18, 34, 0.72)',
          border: `1.5px solid rgba(${accentRgb}, 0.36)`,
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          boxShadow: `inset 0 1.5px 0 rgba(255, 255, 255, 0.42), inset 0 -1px 0 rgba(${accentRgb}, 0.22), 0 14px 36px -4px rgba(4, 5, 14, 0.72), 0 0 28px ${glowColor}`,
        }}
      >
        {/* Liquid Dock ambient glow & orbiting rim sheen */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]">
          <div
            className="dock-ambient-drift-a absolute -top-6 left-1/2 -ml-28 w-56 h-24 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse 68% 62% at 50% 50%, rgba(${accentRgb}, 0.44) 0%, rgba(${accentRgb}, 0.16) 44%, transparent 76%)`,
            }}
          />
          <div
            className="dock-ambient-drift-b absolute -bottom-6 left-1/2 -ml-28 w-56 h-24 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse 66% 60% at 50% 50%, rgba(255, 255, 255, 0.22) 0%, rgba(${accentRgb}, 0.14) 44%, transparent 76%)`,
            }}
          />
          <div
            className="absolute inset-0 rounded-[inherit] p-[1.5px] pointer-events-none"
            style={{
              mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'exclude',
              WebkitMaskComposite: 'xor',
            }}
          >
            <div
              className="dock-rim-orbit absolute left-1/2 top-1/2 w-[240%] aspect-square pointer-events-none"
              style={{
                background: `conic-gradient(from 0deg at 50% 50%, rgba(${accentRgb}, 0.88) 0deg, rgba(255, 255, 255, 0.38) 32deg, transparent 85deg, rgba(${accentRgb}, 0.65) 180deg, rgba(255, 255, 255, 0.24) 212deg, transparent 265deg, rgba(${accentRgb}, 0.88) 360deg)`,
              }}
            />
          </div>
        </div>

        {DOCK_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id !== activeTab) {
                  haptics.tick(item.id === 'focus' ? 920 : 800);
                  onSelectTab(item.id);
                }
              }}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 flex items-center justify-center h-11 min-w-[52px] sm:w-14 rounded-full transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                isActive
                  ? 'bg-white text-[#101222] shadow-[0_4px_14px_rgba(255,255,255,0.22)]'
                  : 'text-white/70 hover:text-white/95 hover:bg-white/[0.06]'
              }`}
            >
              {item.id === 'focus' && <HomeGlyph active={isActive} />}
              {item.id === 'insights' && (
                <BarChart3
                  size={20}
                  fill={isActive ? 'currentColor' : 'none'}
                  className="shrink-0"
                />
              )}
              {item.id === 'lyceum' && (
                <GraduationCap
                  size={20}
                  className="shrink-0"
                />
              )}
              {item.id === 'profile' && (
                <User
                  size={20}
                  fill={isActive ? 'currentColor' : 'none'}
                  className="shrink-0"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
