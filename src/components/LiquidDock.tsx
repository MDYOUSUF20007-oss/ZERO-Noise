import React from 'react';
import { Timer, Heart, Settings, BarChart3, LayoutGrid } from '../icons';
import { haptics } from '../utils/haptics';
import { useInterfaceStyle } from '../context/interfaceStyleStore';

export type ZeroNavTab = 'dial' | 'dashboard' | 'zerotube' | 'schedules' | 'support';

interface LiquidDockProps {
  activeTab: ZeroNavTab;
  ticketCount?: number;
  onSelectTab: (tab: ZeroNavTab) => void;
}

const TABS: Array<{ id: ZeroNavTab; label: string }> = [
  { id: 'dial', label: 'Focus' },
  { id: 'dashboard', label: 'Insights' },
  { id: 'zerotube', label: 'Zero Studio' },
  { id: 'schedules', label: 'Settings & OS' },
  { id: 'support', label: 'Support' },
];

export const LiquidDock: React.FC<LiquidDockProps> = React.memo(function LiquidDock({
  activeTab,
  ticketCount: _ticketCount,
  onSelectTab,
}) {
  const { isMaterial, isBrutalist } = useInterfaceStyle();
  const isFlatDock = isMaterial || isBrutalist;
  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav
      aria-label="Primary Navigation"
      data-frosted-chrome="true"
      className={
        isFlatDock
          ? 'fixed left-3 right-3 z-40 max-w-md mx-auto pointer-events-auto'
          : 'fixed left-0 right-0 z-40 flex justify-center pointer-events-none'
      }
      style={{ bottom: 'calc(16px + var(--zero-safe-bottom))' }}
    >
      <div
        className={`liquid-dock relative overflow-hidden pointer-events-auto ${
          isBrutalist
            ? 'p-1.5 rounded-[14px]'
            : isMaterial
            ? 'p-1.5 rounded-3xl'
            : 'p-1.5 rounded-full inline-flex'
        }`}
        style={
          !isFlatDock
            ? {
                background: 'rgba(12, 12, 16, 0.72)',
                backdropFilter: 'blur(24px) saturate(180%)',
                WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 0 rgba(255, 255, 255, 0.06), 0 12px 32px -4px rgba(0, 0, 0, 0.65)',
              }
            : undefined
        }
      >
        <div
          className={
            isFlatDock
              ? `grid grid-cols-5 relative ${isBrutalist ? 'gap-1' : ''}`
              : 'flex items-center gap-1.5 relative'
          }
        >
          {/* Active Destination Indicator: Floating Frosted Glass Circle in Fluent Glass only */}
          {!isFlatDock && (
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 w-12 h-12 pointer-events-none"
              style={{
                transform: `translate3d(${activeIdx * 54}px, 0, 0)`,
                transition: 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
              }}
            >
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    'linear-gradient(160deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 52%, rgba(255, 255, 255, 0.13) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.30)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.10), 0 4px 16px -2px rgba(0, 0, 0, 0.45)',
                }}
              />
            </div>
          )}

          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const iconColor = isBrutalist
              ? active
                ? 'var(--nb-pop-ink, #111111)'
                : 'var(--nb-ink-secondary, #27272A)'
              : isMaterial
              ? active
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-surface-variant)'
              : active
              ? '#FFFFFF'
              : 'rgba(255, 255, 255, 0.72)';
            const labelColor = isBrutalist
              ? active
                ? 'var(--nb-pop-ink, #111111)'
                : 'var(--nb-ink-secondary, #27272A)'
              : isMaterial
              ? active
                ? 'var(--md-sys-color-on-surface)'
                : 'var(--md-sys-color-on-surface-variant)'
              : undefined;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  haptics.tick(900);
                  onSelectTab(tab.id);
                }}
                aria-label={tab.label}
                title={tab.label}
                aria-current={active ? 'page' : undefined}
                className={`relative z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none liquid-spring ${
                  isBrutalist
                    ? 'min-h-[48px] flex-col py-1.5 px-1 rounded-[9px]'
                    : isMaterial
                    ? 'min-h-[48px] flex-col py-1.5 px-1 rounded-2xl'
                    : `w-12 h-12 rounded-full ${active ? 'text-white' : 'text-white/75 hover:text-white'}`
                }`}
                style={
                  isBrutalist && active
                    ? {
                        backgroundColor: 'var(--nb-pop, #FFE500)',
                        border: '2px solid var(--nb-border-color, #111111)',
                        boxShadow: '2px 2px 0 0 var(--nb-shadow-color, #111111)',
                      }
                    : isBrutalist
                    ? {
                        border: '2px solid transparent',
                      }
                    : !isMaterial && !active
                    ? {
                        background:
                          'linear-gradient(160deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                      }
                    : !isMaterial && active
                    ? {
                        border: '1px solid transparent',
                      }
                    : undefined
                }
              >
                <div
                  className={
                    isMaterial
                      ? 'relative flex items-center justify-center w-14 h-7 rounded-full overflow-hidden'
                      : 'relative flex items-center justify-center'
                  }
                  style={
                    isBrutalist
                      ? {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -0.5px, 0)' : 'translate3d(0, 0, 0)',
                          transition: 'transform 0.14s cubic-bezier(0.16, 1, 0.3, 1), color 0.14s ease',
                        }
                      : isMaterial
                      ? {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -1px, 0) scale(1.06)' : 'translate3d(0, 0, 0) scale(1)',
                          transition: 'transform 0.26s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.18s ease',
                        }
                      : {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -0.5px, 0) scale(1.08)' : 'translate3d(0, 0, 0) scale(1)',
                          transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.18s ease',
                        }
                  }
                >
                  {isMaterial && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary-container)',
                        opacity: active ? 1 : 0,
                        transform: active ? 'scaleX(1)' : 'scaleX(0.55)',
                        transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease',
                      }}
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center">
                  {tab.id === 'dial' && (
                    <Timer
                      size={18}
                      strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85}
                    />
                  )}
                  {tab.id === 'dashboard' && (
                    <BarChart3
                      size={18}
                      strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85}
                    />
                  )}
                  {tab.id === 'zerotube' && (
                    <LayoutGrid
                      size={18}
                      strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85}
                    />
                  )}
                  {tab.id === 'schedules' && (
                    <Settings
                      size={18}
                      strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85}
                    />
                  )}
                  {tab.id === 'support' && (
                    <Heart
                      size={18}
                      strokeWidth={isBrutalist ? 2.35 : active ? 2.25 : 1.85}
                      fill={active ? 'currentColor' : 'none'}
                    />
                  )}
                  </span>
                </div>
                {isFlatDock && (
                  <span
                    className={`text-[10px] mt-1 tracking-tight whitespace-nowrap font-sans transition-opacity duration-150 ${
                      isBrutalist
                        ? active
                          ? 'font-extrabold opacity-100'
                          : 'font-bold opacity-90'
                        : active
                        ? 'font-bold opacity-100'
                        : 'font-medium opacity-85'
                    }`}
                    style={labelColor ? { color: labelColor } : undefined}
                  >
                    {tab.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
});
