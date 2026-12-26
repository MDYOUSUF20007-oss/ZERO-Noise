import React, { useEffect, useState } from 'react';
import { Dumbbell, X, ArrowRight, Volume2, VolumeX } from '../icons';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { ObsidianCard } from './ObsidianCard';
import { ButtonEdgeDrift } from './ModalAmbientDrift';
import { JitterNotificationPill } from './JitterElements';
import { haptics } from '../utils/haptics';

export interface ActionReminderAlertModalProps {
  text: string;
  voiceEnabled: boolean;
  onDismiss: () => void;
}

/**
 * Zero-guilt in-app alert card that pops up when a micro-habit reminder triggers.
 * No checkboxes, no streaks, no tracking guilt. Just the next move.
 */
export const ActionReminderAlertModal: React.FC<ActionReminderAlertModalProps> = ({
  text,
  voiceEnabled,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const { isMaterial, isBespoke, isFluentGlass, isBrutalist } = useInterfaceStyle();
  const isModernFont = isBespoke || isFluentGlass || isMaterial || isBrutalist;

  useEffect(() => {
    const raf = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleDismiss = () => {
    haptics.tick(600);
    setIsVisible(false);
    setTimeout(onDismiss, 200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Movement Reminder"
      className={`fixed inset-0 z-[10050] flex items-center justify-center p-4 transition-opacity duration-200 ${
        isBrutalist
          ? 'bg-black/70'
          : isMaterial
          ? 'bg-black/50 backdrop-blur-sm'
          : isFluentGlass
          ? 'bg-black/55 backdrop-blur-md'
          : 'bg-black/75 backdrop-blur-lg'
      } ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      onClick={handleDismiss}
    >
      <div
        className={`w-full max-w-sm space-y-3 transition-all duration-200 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <JitterNotificationPill
          visible={isVisible}
          title="Movement Nudge"
          subtitle={voiceEnabled ? 'Voice cue active' : 'Silent prompt'}
          timestamp="now"
          icon={<Dumbbell size={14} strokeWidth={isBrutalist ? 2.4 : 2.1} />}
          onDismiss={handleDismiss}
        />
        <ObsidianCard
          ambientGlow={!isBrutalist}
          ambientDrift={!isBrutalist}
          className={`${isBrutalist ? 'rounded-[12px]' : 'shadow-2xl'} ${
            isModernFont ? 'font-sans' : 'font-mono'
          }`}
          headerClassName="p-6 flex flex-col items-center text-center space-y-5"
          headerContent={
            <>
              {/* Top Header Badge & Sound/Close Controls */}
              <div className="flex items-center justify-between w-full">
                <div
                  className={
                    isBrutalist
                      ? 'liquid-pill-active px-3 py-1 flex items-center gap-1.5 text-[10px] font-mono tracking-wider font-bold'
                      : 'px-3 py-1 rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 flex items-center gap-1.5 text-[10px] font-mono tracking-wider font-semibold'
                  }
                  style={!isBrutalist ? { color: 'var(--accent-primary)' } : undefined}
                >
                  <Dumbbell size={12} strokeWidth={isBrutalist ? 2.4 : 2.2} className={!isBrutalist ? 'opacity-80' : undefined} />
                  <span className={!isBrutalist ? 'text-white/90' : undefined}>Movement Nudge</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className="p-1.5 rounded-full text-xs flex items-center justify-center"
                    style={{
                      color: isBrutalist
                        ? voiceEnabled
                          ? 'var(--nb-ink)'
                          : 'var(--nb-ink-muted)'
                        : voiceEnabled
                        ? 'var(--accent-primary)'
                        : 'var(--text-muted)',
                    }}
                    title={voiceEnabled ? 'Voice Enabled' : 'Silent Reminder'}
                  >
                    {voiceEnabled ? (
                      <Volume2 size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
                    ) : (
                      <VolumeX size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={handleDismiss}
                    className={`w-8 h-8 flex items-center justify-center cursor-pointer transition-colors ${
                      isBrutalist
                        ? 'liquid-pill-inactive liquid-spring rounded-[8px]'
                        : 'rounded-lg text-white/60 hover:text-white/90 hover:bg-white/10'
                    }`}
                    aria-label="Close"
                  >
                    <X size={14} strokeWidth={isBrutalist ? 2.4 : 2} />
                  </button>
                </div>
              </div>

              {/* Action Typography */}
              <div className="py-2 space-y-2.5">
                <p
                  className="text-2xl sm:text-3xl font-extrabold font-sans tracking-tight leading-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {text}
                </p>
                <p className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                  Zero guilt. Act on it or dismiss &mdash; it&apos;s your move.
                </p>
              </div>

              {/* Primary Action Button */}
              <button
                type="button"
                onClick={handleDismiss}
                className={`relative overflow-hidden w-full py-3.5 px-4 font-sans text-sm flex items-center justify-center gap-2 liquid-spring cursor-pointer ${
                  isBrutalist
                    ? 'rounded-[10px] font-extrabold'
                    : 'rounded-2xl font-bold backdrop-blur-md text-white border hover:brightness-110 active:scale-95 shadow-lg'
                }`}
                style={
                  isBrutalist
                    ? {
                        backgroundColor: 'var(--nb-pop)',
                        color: 'var(--nb-pop-ink)',
                        border: '2px solid var(--nb-border-color)',
                        boxShadow: '3px 3px 0 0 var(--nb-shadow-color)',
                      }
                    : {
                        backgroundColor: 'rgba(var(--accent-rgb, 52, 211, 153), 0.22)',
                        borderColor: 'rgba(255, 255, 255, 0.14)',
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 24px -4px rgba(0, 0, 0, 0.45)',
                      }
                }
              >
                {!isBrutalist && <ButtonEdgeDrift />}
                <span className="relative z-10">Make Next Move</span>
                <ArrowRight size={15} strokeWidth={isBrutalist ? 2.4 : 2} className="relative z-10" />
              </button>
            </>
          }
        />
      </div>
    </div>
  );
};
