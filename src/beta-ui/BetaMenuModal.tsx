import React, { useEffect } from 'react';
import {
  Calendar,
  ChevronRight,
  GraduationCap,
  Heart,
  Palette,
  RotateCcw,
  Settings,
  Sparkles,
  X,
} from '../icons';
import { haptics } from '../utils/haptics';
import {
  BETA_THEMES,
  getBetaThemePalette,
  type BetaThemeId,
  type BetaThemePalette,
} from './betaPrefs';

export interface BetaMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenThemes: () => void;
  onOpenSchedules: () => void;
  onOpenZeroLyceum: () => void;
  onOpenSupport: () => void;
  onSwitchToClassicUi: () => void;
  themeId?: BetaThemeId;
  palette?: BetaThemePalette;
  onSelectTheme?: (id: BetaThemeId) => void;
}

export const BetaMenuModal: React.FC<BetaMenuModalProps> = ({
  isOpen,
  onClose,
  onOpenSettings,
  onOpenThemes,
  onOpenSchedules,
  onOpenZeroLyceum,
  onOpenSupport,
  onSwitchToClassicUi,
  themeId = 'indigo',
  palette,
  onSelectTheme,
}) => {
  const activePalette = palette ?? getBetaThemePalette(themeId);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    {
      id: 'settings',
      label: 'Settings',
      subtitle: 'Backup, rules & preferences',
      icon: Settings,
      onClick: onOpenSettings,
    },
    {
      id: 'themes',
      label: 'Themes',
      subtitle: 'Colors, styles & appearance',
      icon: Palette,
      onClick: onOpenThemes,
    },
    {
      id: 'schedules',
      label: 'Schedules',
      subtitle: 'Recurring deep focus routines',
      icon: Calendar,
      onClick: onOpenSchedules,
    },
    {
      id: 'lyceum',
      label: 'Zero Lyceum',
      subtitle: 'Distraction-free study suite',
      icon: GraduationCap,
      onClick: onOpenZeroLyceum,
    },
    {
      id: 'support',
      label: 'Support Zero',
      subtitle: 'Perks, credits & updates',
      icon: Heart,
      onClick: onOpenSupport,
    },
  ];

  const handleAction = (cb: () => void, freq = 860) => {
    haptics.tick(freq);
    onClose();
    cb();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Beta menu"
      style={{
        paddingBottom: 'calc(12px + var(--zero-safe-bottom))',
      }}
    >
      {/* Frosted backdrop */}
      <button
        type="button"
        aria-label="Close menu"
        onClick={() => {
          haptics.tick(620);
          onClose();
        }}
        className="fixed inset-0 cursor-default"
        style={{
          background: 'rgba(6, 7, 16, 0.68)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      />

      {/* Theme-aware frosted sheet */}
      <div
        className="relative z-10 w-full max-w-sm rounded-[28px] overflow-hidden text-white"
        style={{
          background: `linear-gradient(180deg, rgba(${activePalette.accentRgb}, 0.16) 0%, rgba(12, 13, 20, 0.94) 36%, ${activePalette.cardBg} 100%)`,
          border: `1px solid rgba(${activePalette.accentRgb}, 0.24)`,
          backdropFilter: 'blur(26px)',
          WebkitBackdropFilter: 'blur(26px)',
          boxShadow:
            '0 24px 64px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                color: `rgba(${activePalette.accentRgb}, 0.95)`,
                background: `rgba(${activePalette.accentRgb}, 0.18)`,
                border: `1px solid rgba(${activePalette.accentRgb}, 0.30)`,
              }}
            >
              <Sparkles size={15} />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-white">
                Zero Menu
              </h2>
              <p className="text-[11px] text-white/55">
                Minimal UI · Beta
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              haptics.tick(620);
              onClose();
            }}
            aria-label="Close"
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/70 hover:text-white transition-colors active:scale-95"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Color Theme Swatches */}
        {onSelectTheme && (
          <div className="px-4 pb-3">
            <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45 mb-2 px-1">
              Theme Color
            </div>
            <div className="flex items-center gap-2.5 px-1">
              {BETA_THEMES.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.name}
                    aria-label={`${t.name} theme`}
                    aria-pressed={active}
                    onClick={() => {
                      haptics.tick(900);
                      onSelectTheme(t.id);
                    }}
                    className={`w-8 h-8 rounded-full transition-all cursor-pointer ${
                      active
                        ? 'scale-110 ring-2 ring-white ring-offset-2'
                        : 'opacity-75 hover:opacity-100 hover:scale-105'
                    }`}
                    style={{
                      background: t.swatch,
                      ...(active ? { '--tw-ring-offset-color': activePalette.cardBg } as React.CSSProperties : undefined),
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Action list */}
        <div className="px-3 pb-3 space-y-1">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleAction(action.onClick)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors hover:bg-white/[0.08] active:bg-white/[0.12] active:scale-[0.99]"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white/90"
                  style={{
                    background: 'rgba(255, 255, 255, 0.07)',
                    border: '1px solid rgba(255, 255, 255, 0.09)',
                  }}
                >
                  <Icon size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-white">
                    {action.label}
                  </div>
                  <div className="text-[11px] text-white/50 truncate">
                    {action.subtitle}
                  </div>
                </div>
                <ChevronRight size={15} className="text-white/35 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Divider + Exit Beta */}
        <div
          className="px-3 pt-2 pb-3"
          style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}
        >
          <button
            type="button"
            onClick={() => handleAction(onSwitchToClassicUi, 680)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[13px] font-semibold text-[#101222] bg-white hover:bg-white/90 transition-all active:scale-[0.98]"
            style={{
              boxShadow: '0 6px 20px rgba(255, 255, 255, 0.14)',
            }}
          >
            <RotateCcw size={15} />
            <span>Switch back to Classic UI</span>
          </button>
        </div>
      </div>
    </div>
  );
};
