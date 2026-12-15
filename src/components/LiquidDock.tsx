import React from 'react';
import { Timer, Heart, Settings, BarChart3, LayoutGrid } from '../icons';
import { haptics } from '../utils/haptics';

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
  const activeIdx = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed left-0 right-0 z-40 flex justify-center pointer-events-none"
      style={{ bottom: 'calc(16px + var(--zero-safe-bottom))' }}
    >
      <div
        className="zn-bottom-dock relative overflow-hidden pointer-events-auto p-1.5 rounded-full inline-flex"
        style={{
          background: 'var(--zn-surface-glass, rgba(24, 24, 29, 0.70))',
          backdropFilter: 'blur(22px) saturate(140%)',
          WebkitBackdropFilter: 'blur(22px) saturate(140%)',
          border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
          boxShadow:
            'var(--zn-specular-top, inset 0 1px 0 rgba(255, 255, 255, 0.13)), 0 14px 36px -6px rgba(0, 0, 0, 0.65)',
        }}
      >
        {/* Subtle top specular highlight & soft aurora edge */}
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]">
          <div
            className="absolute top-0 left-6 right-6 h-[1px] pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 25%, rgba(255,255,255,0.45) 50%, rgba(255,255,255,0.22) 75%, transparent 100%)',
            }}
          />
        </div>

        <div className="flex items-center gap-1.5 relative">
          {/* Active Destination Aurora Bloom + Frosted Glass Circle */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 w-12 h-12 pointer-events-none"
            style={{
              transform: `translate3d(${activeIdx * 54}px, 0, 0)`,
              transition: 'transform 0.28s cubic-bezier(0.34, 1.4, 0.64, 1)',
            }}
          >
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 50% 55%, rgba(224, 58, 140, 0.26) 0%, rgba(123, 66, 246, 0.16) 45%, transparent 74%)',
              }}
            />
            <div
              className="relative w-full h-full rounded-full"
              style={{
                background:
                  'linear-gradient(160deg, rgba(255, 255, 255, 0.20) 0%, rgba(255, 255, 255, 0.07) 52%, rgba(255, 255, 255, 0.12) 100%)',
                border: '1px solid var(--zn-border-strong, rgba(255, 255, 255, 0.17))',
                boxShadow:
                  'var(--zn-specular-top, inset 0 1px 0 rgba(255, 255, 255, 0.13)), 0 4px 16px -2px rgba(0, 0, 0, 0.45)',
              }}
            />
          </div>

          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const iconColor = active
              ? 'var(--zn-text-primary, #F7F7FA)'
              : 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))';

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
                className={`relative z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none liquid-spring w-12 h-12 rounded-full ${
                  active ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
                style={{ border: '1px solid transparent' }}
              >
                <div
                  className="relative flex items-center justify-center"
                  style={{
                    color: iconColor,
                    transform: active
                      ? 'translate3d(0, -0.5px, 0) scale(1.08)'
                      : 'translate3d(0, 0, 0) scale(1)',
                    transition:
                      'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.18s ease',
                  }}
                >
                  <span className="relative z-10 flex items-center justify-center">
                    {tab.id === 'dial' && <Timer size={18} strokeWidth={active ? 2.25 : 1.85} />}
                    {tab.id === 'dashboard' && <BarChart3 size={18} strokeWidth={active ? 2.25 : 1.85} />}
                    {tab.id === 'zerotube' && <LayoutGrid size={18} strokeWidth={active ? 2.25 : 1.85} />}
                    {tab.id === 'schedules' && <Settings size={18} strokeWidth={active ? 2.25 : 1.85} />}
                    {tab.id === 'support' && (
                      <Heart
                        size={18}
                        strokeWidth={active ? 2.25 : 1.85}
                        fill={active ? 'currentColor' : 'none'}
                      />
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
});
