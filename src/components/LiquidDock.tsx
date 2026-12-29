import React, { useEffect, useRef, useState } from 'react';
import { Timer, Heart, Settings, BarChart3, GraduationCap } from '../icons';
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
  { id: 'zerotube', label: 'ZERO Lyceum' },
  { id: 'schedules', label: 'Settings & OS' },
  { id: 'support', label: 'Support' },
];

const DOCK_AUTO_HIDE_MS = 3200;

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
  const navRef = useRef<HTMLElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const clearHideTimer = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const scheduleHide = () => {
      clearHideTimer();
      hideTimerRef.current = window.setTimeout(() => {
        if (navRef.current && navRef.current.contains(document.activeElement)) {
          return;
        }
        setIsHidden(true);
      }, DOCK_AUTO_HIDE_MS);
    };

    const revealDock = () => {
      setIsHidden(false);
      scheduleHide();
    };

    const onFocusIn = () => {
      setIsHidden(false);
      clearHideTimer();
    };

    const onFocusOut = () => {
      scheduleHide();
    };

    revealDock();

    const navEl = navRef.current;
    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener('touchstart', revealDock, opts);
    window.addEventListener('touchmove', revealDock, opts);
    window.addEventListener('pointerdown', revealDock, opts);
    window.addEventListener('pointermove', revealDock, opts);
    window.addEventListener('scroll', revealDock, { capture: true, passive: true });
    window.addEventListener('keydown', revealDock, opts);
    navEl?.addEventListener('focusin', onFocusIn);
    navEl?.addEventListener('focusout', onFocusOut);

    return () => {
      clearHideTimer();
      window.removeEventListener('touchstart', revealDock);
      window.removeEventListener('touchmove', revealDock);
      window.removeEventListener('pointerdown', revealDock);
      window.removeEventListener('pointermove', revealDock);
      window.removeEventListener('scroll', revealDock, { capture: true });
      window.removeEventListener('keydown', revealDock);
      navEl?.removeEventListener('focusin', onFocusIn);
      navEl?.removeEventListener('focusout', onFocusOut);
    };
  }, [activeTab]);

  return (
    <nav
      ref={navRef}
      aria-label="Primary Navigation"
      className={
        isFlatDock
          ? `fixed left-3 right-3 z-40 max-w-md mx-auto ${isHidden ? 'pointer-events-none' : 'pointer-events-auto'}`
          : 'fixed left-0 right-0 z-40 flex justify-center pointer-events-none'
      }
      style={{
        bottom: 'calc(16px + var(--zero-safe-bottom))',
        transform: isHidden ? 'translate3d(0, 140%, 0)' : 'translate3d(0, 0, 0)',
        opacity: isHidden ? 0 : 1,
        transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease',
      }}
    >
      <div
        className={`liquid-dock relative overflow-hidden ${
          isHidden ? 'pointer-events-none' : 'pointer-events-auto'
        } ${
          isBrutalist
            ? 'p-1.5 rounded-[14px]'
            : isMaterial
            ? 'p-1.5 rounded-full'
            : 'p-1.5 rounded-full inline-flex'
        }`}
        style={
          !isFlatDock
            ? {
                background: 'rgba(12, 12, 16, 0.72)',
                backdropFilter: 'blur(24px) saturate(180%)',
                WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                border: '1.5px solid rgba(255, 255, 255, 0.42)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(255, 255, 255, 0.16), 0 12px 32px -4px rgba(0, 0, 0, 0.65)',
              }
            : undefined
        }
      >
        {!isFlatDock && (
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden rounded-[inherit]">
            {/* Layer 1: Dual organic interior caustic pools (pre-feathered gradients, 0 blur cost) */}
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

            {/* Layer 2: Edge-only orbiting sheen masked strictly to the outer 1.5px rim */}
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
                  background:
                    'conic-gradient(from 0deg at 50% 50%, rgba(var(--accent-rgb, 244, 63, 94), 0.72) 0deg, rgba(255, 255, 255, 0.28) 32deg, transparent 85deg, rgba(186, 210, 255, 0.56) 180deg, rgba(255, 255, 255, 0.20) 212deg, transparent 265deg, rgba(var(--accent-rgb, 244, 63, 94), 0.72) 360deg)',
                  opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.85)',
                }}
              />
            </div>

            {/* Layer 3: Subtle edge-only micro-grain texture */}
            <div
              className="absolute inset-0 rounded-[inherit] pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255, 255, 255, 0.14) 0.75px, transparent 0.75px)',
                backgroundSize: '8px 8px',
                maskImage:
                  'radial-gradient(ellipse 88% 72% at 50% 50%, transparent 56%, rgba(0, 0, 0, 0.85) 100%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 88% 72% at 50% 50%, transparent 56%, rgba(0, 0, 0, 0.85) 100%)',
                opacity: 0.32,
              }}
            />
          </div>
        )}
        <div
          className={
            isFlatDock
              ? `grid grid-cols-5 relative ${isBrutalist ? 'gap-1' : ''}`
              : 'flex items-center gap-1.5 relative'
          }
        >
          {/* Active Destination Ambient Bloom + Floating Frosted Glass Circle in Fluent Glass */}
          {!isFlatDock && (
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 w-12 h-12 pointer-events-none"
              style={{
                transform: `translate3d(${activeIdx * 54}px, 0, 0)`,
                transition: 'transform 0.34s cubic-bezier(0.22, 1.45, 0.36, 1)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 55%, rgba(var(--accent-rgb, 244, 63, 94), 0.34) 0%, rgba(186, 210, 255, 0.12) 45%, transparent 74%)',
                  opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.7)',
                }}
              />
              <div
                className="relative w-full h-full rounded-full overflow-hidden"
                style={{
                  background:
                    'linear-gradient(160deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 52%, rgba(255, 255, 255, 0.13) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.30)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(255, 255, 255, 0.10), 0 4px 16px -2px rgba(0, 0, 0, 0.45)',
                }}
              >
                <span className="jitter-sheen-layer" aria-hidden="true" />
              </div>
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
                ? 'var(--md-sys-color-secondary)'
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
                className={`relative z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none liquid-spring transition-transform duration-150 ${
                  isBrutalist
                    ? 'min-h-[48px] flex-col py-1.5 px-0.5 rounded-[9px] active:translate-y-[1px]'
                    : isMaterial
                    ? 'min-h-[48px] flex-col py-1.5 px-0.5 rounded-2xl active:scale-[0.94]'
                    : `w-12 h-12 rounded-full hover:-translate-y-[1px] active:scale-[0.92] ${active ? 'text-white' : 'text-white/75 hover:text-white'}`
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
                    : !isMaterial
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
                          transform: active ? 'translate3d(0, -1px, 0) scale(1.08)' : 'translate3d(0, 0, 0) scale(1)',
                          transition: 'transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1), color 150ms cubic-bezier(0.2, 0, 0, 1)',
                        }
                      : {
                          color: iconColor,
                          transform: active ? 'translate3d(0, -1px, 0) scale(1.1)' : 'translate3d(0, 0, 0) scale(1)',
                          transition: 'transform 0.3s cubic-bezier(0.22, 1.45, 0.36, 1), color 0.18s ease',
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
                        transform: active ? 'scaleX(1) scaleY(1)' : 'scaleX(0.48) scaleY(0.85)',
                        transition: 'transform 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), opacity 150ms cubic-bezier(0.2, 0, 0, 1)',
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
                    <GraduationCap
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
                    className={`mt-1 tracking-tight whitespace-nowrap truncate max-w-full px-0.5 font-sans transition-opacity duration-150 ${
                      isBrutalist
                        ? active
                          ? 'font-extrabold opacity-100'
                          : 'font-bold opacity-90'
                        : active
                        ? 'font-bold opacity-100'
                        : 'font-medium opacity-85'
                    }`}
                    style={{
                      ...(labelColor ? { color: labelColor } : {}),
                      fontSize: '8.5px',
                      lineHeight: '1.1',
                      letterSpacing: '-0.03em',
                    }}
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
