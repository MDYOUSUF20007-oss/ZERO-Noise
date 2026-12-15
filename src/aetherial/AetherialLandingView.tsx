import React, { useState, useEffect, useMemo } from 'react';
import type { OccasionBag, ZeroProfile, SessionRecord } from '../types';
import { resolveAppBrandVisual } from '../utils/appBrandColors';
import { voidAudio } from '../utils/voidAudio';
import { haptics } from '../utils/haptics';
import {
  Headphones,
  Lock,
  Pause,
  Play,
  Phone,
  Ticket,
  ChevronRight,
} from '../icons';

interface AetherialLandingViewProps {
  onIgnite: (durationSeconds: number, tag: string) => boolean;
  activeBag: OccasionBag;
  profile?: ZeroProfile | null;
  customHashtags?: string[];
  sessions?: SessionRecord[];
  onOpenBagDrawer?: () => void;
  onOpenProfileModal?: () => void;
  onOpenThemes?: () => void;
}

export const AetherialLandingView: React.FC<AetherialLandingViewProps> = ({
  onIgnite,
  activeBag,
  customHashtags = [],
  onOpenBagDrawer,
}) => {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(50);
  const [activeTag, setActiveTag] = useState<string>('#ORGANIC CHEMISTRY');
  const [tagSubtext, setTagSubtext] = useState<string>('Final Exam Prep');
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const visibleApps = useMemo(() => {
    return (activeBag?.apps || []).slice(0, 3);
  }, [activeBag]);

  const handleToggleAudio = () => {
    haptics.tick(700);
    if (isPlayingAudio) {
      voidAudio.stop();
      setIsPlayingAudio(false);
    } else {
      voidAudio.play('gamma40');
      setIsPlayingAudio(true);
    }
  };

  const handleStartFocus = () => {
    haptics.lockEngaged();
    onIgnite(selectedMinutes * 60, activeTag.replace(/^#+/, ''));
  };

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const targetTimeStr = useMemo(() => {
    const end = new Date(nowMs + selectedMinutes * 60 * 1000);
    const rawH = end.getHours();
    const suf = rawH >= 12 ? 'PM' : 'AM';
    const h12 = rawH % 12 === 0 ? 12 : rawH % 12;
    const m = end.getMinutes().toString().padStart(2, '0');
    return `${h12}:${m} ${suf}`;
  }, [nowMs, selectedMinutes]);

  const presetDurations = [25, 50, 90];

  return (
    <div className="flex-1 flex flex-col relative w-full px-4 sm:px-6 pt-4 pb-28 select-none font-sans text-[var(--zn-text-primary,#F7F7FA)]">
      {/* Current Mission Tag Pill */}
      <div className="relative flex flex-col items-center w-full">
        <button
          type="button"
          onClick={() => {
            haptics.tick(600);
            const pool = [
              { tag: '#STUDY', sub: 'Deep Comprehension' },
              { tag: '#DEEP WORK', sub: 'High-Impact Focus' },
              { tag: '#EXAM PREP', sub: 'Active Recall' },
              { tag: '#READING', sub: 'Mindful Intake' },
              ...(customHashtags.map((t) => ({ tag: `#${t.toUpperCase()}`, sub: 'Custom Priority' }))),
            ];
            const nextIdx = (pool.findIndex((p) => p.tag === activeTag) + 1) % pool.length;
            setActiveTag(pool[nextIdx].tag);
            setTagSubtext(pool[nextIdx].sub);
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full zn-card hover:bg-white/[0.08] cursor-pointer transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-[#E03A8C] shadow-[0_0_8px_rgba(224,58,140,0.8)]" />
          <span className="text-[11px] font-semibold text-[var(--zn-text-primary,#F7F7FA)] tracking-wider uppercase">
            {activeTag}
          </span>
          <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))] text-[11px]">·</span>
          <span className="text-[11px] text-[#FF8A4C] truncate max-w-[140px] font-medium">
            {tagSubtext}
          </span>
        </button>
      </div>

      {/* Giant Focus Timer Hub */}
      <div className="relative flex flex-col items-center justify-center py-4">
        <div className="relative w-[280px] h-[280px] flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 280 280">
            {/* Inactive Background Ring Track */}
            <circle
              className="text-white/[0.08]"
              cx="140"
              cy="140"
              fill="transparent"
              r="118"
              stroke="currentColor"
              strokeWidth="7"
            />
            {/* Active Progress Glow Track */}
            <circle
              className="opacity-25 blur-sm"
              cx="140"
              cy="140"
              fill="transparent"
              r="118"
              stroke="#E03A8C"
              strokeDasharray="741.4"
              strokeDashoffset="125"
              strokeLinecap="round"
              strokeWidth="12"
            />
            {/* Active Foreground Track with Aurora Gradient */}
            <circle
              className="transition-all duration-1000 ease-out"
              cx="140"
              cy="140"
              fill="transparent"
              r="118"
              stroke="url(#aetherial-timer-gradient)"
              strokeDasharray="741.4"
              strokeDashoffset="125"
              strokeLinecap="round"
              strokeWidth="7"
            />
            <defs>
              <linearGradient id="aetherial-timer-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7B42F6" />
                <stop offset="52%" stopColor="#E03A8C" />
                <stop offset="100%" stopColor="#FF8A4C" />
              </linearGradient>
            </defs>
          </svg>

          {/* Central Digital Timer Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#E03A8C] mb-2 shadow-[0_0_10px_rgba(224,58,140,0.7)]" />
            <div className="flex items-baseline justify-center tracking-tight text-[var(--zn-text-primary,#F7F7FA)]">
              <span className="text-5xl sm:text-6xl font-bold font-display tabular-nums">
                {selectedMinutes.toString().padStart(2, '0')}
              </span>
              <span className="text-5xl sm:text-6xl font-semibold font-display text-[#E03A8C] px-0.5">
                :
              </span>
              <span className="text-5xl sm:text-6xl font-bold font-display tabular-nums">
                00
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 mt-2 rounded-full bg-white/[0.06] backdrop-blur-md border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#19C39C]" />
              <span className="text-[11px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] font-medium font-sans">
                Target {targetTimeStr} · {selectedMinutes}m block
              </span>
            </div>
          </div>
        </div>

        {/* Quick Duration Pills */}
        <div className="flex items-center gap-2 mt-2">
          {presetDurations.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                haptics.tick(700);
                setSelectedMinutes(d);
              }}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedMinutes === d
                  ? 'zn-chip-active'
                  : 'bg-[var(--zn-surface-pill,rgba(255,255,255,0.055))] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] hover:text-[var(--zn-text-primary,#F7F7FA)] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]'
              }`}
            >
              {d}m
            </button>
          ))}
        </div>
      </div>

      {/* Ambient Sound Atmosphere Card */}
      <div className="flex items-center justify-between p-3.5 mb-3 rounded-2xl zn-card shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C] shadow-[0_0_12px_rgba(123,66,246,0.2)] shrink-0">
            <Headphones size={20} />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-[var(--zn-text-primary,#F7F7FA)] truncate">
                Binaural Alpha Waves
              </span>
              <span className="text-[10px] text-[#FF8A4C] bg-white/[0.06] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] px-1.5 py-0.5 rounded-full font-mono">
                40Hz
              </span>
            </div>
            <span className="text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] truncate">Deep Cognitive Synchronization</span>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {/* Waveform Visualizer */}
          <div className="flex items-end gap-0.5 h-4 px-1">
            <span
              className={`w-1 bg-[#E03A8C] rounded-full transition-all duration-300 ${
                isPlayingAudio ? 'animate-bounce h-2' : 'h-1 opacity-30'
              }`}
              style={{ animationDelay: '0.1s' }}
            />
            <span
              className={`w-1 bg-[#19C39C] rounded-full transition-all duration-300 ${
                isPlayingAudio ? 'animate-bounce h-4' : 'h-2 opacity-30'
              }`}
              style={{ animationDelay: '0.3s' }}
            />
            <span
              className={`w-1 bg-[#7B42F6] rounded-full transition-all duration-300 ${
                isPlayingAudio ? 'animate-bounce h-3' : 'h-1.5 opacity-30'
              }`}
              style={{ animationDelay: '0.2s' }}
            />
            <span
              className={`w-1 bg-[#FF8A4C] rounded-full transition-all duration-300 ${
                isPlayingAudio ? 'animate-bounce h-2' : 'h-1 opacity-30'
              }`}
              style={{ animationDelay: '0.4s' }}
            />
          </div>
          <button
            type="button"
            onClick={handleToggleAudio}
            className="w-9 h-9 rounded-full bg-white/[0.06] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] flex items-center justify-center text-[var(--zn-text-primary,#F7F7FA)] hover:text-[#E03A8C] transition-colors active:scale-95 cursor-pointer shadow-sm"
            title={isPlayingAudio ? 'Pause Sound' : 'Play Sound'}
          >
            {isPlayingAudio ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
          </button>
        </div>
      </div>

      {/* Allowed Study Bag Dock */}
      <div className="flex flex-col p-4 mb-3 rounded-2xl zn-card shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#19C39C]" />
            <span className="text-sm font-semibold text-[var(--zn-text-primary,#F7F7FA)]">
              Allowed Tools · {activeBag.name}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenBagDrawer}
            className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#19C39C]/15 text-[#19C39C] font-semibold hover:bg-[#19C39C]/25 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>{visibleApps.length} Apps Permitted</span>
            <ChevronRight size={12} />
          </button>
        </div>

        {/* 3 Permitted App Cards */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          {visibleApps.map((app) => {
            const brand = resolveAppBrandVisual(app);
            return (
              <div
                key={app.packageName}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] text-center shadow-sm"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 shadow-sm font-bold text-sm select-none"
                  style={{
                    backgroundColor: brand.bgColor,
                    color: brand.textColor,
                    border: `1px solid ${brand.borderColor}`,
                  }}
                >
                  {brand.initial}
                </div>
                <span className="text-xs font-medium text-[var(--zn-text-primary,#F7F7FA)] truncate w-full">
                  {app.appName}
                </span>
                <span className="text-[10px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] scale-90">Permitted</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Lock size={14} className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))] shrink-0" />
          <p className="text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] leading-tight">
            All notifications and external apps safely shielded.
          </p>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex flex-col space-y-2 pt-1">
        <div className="flex items-center gap-2">
          {/* Main Ignite Button */}
          <button
            type="button"
            onClick={handleStartFocus}
            className="flex-1 h-13 py-3.5 px-4 rounded-full zn-btn-pearl text-base flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
          >
            <Play size={20} fill="currentColor" />
            <span>Ignite Focus ({selectedMinutes}m)</span>
          </button>

          {/* Quick Emergency Dial */}
          <button
            type="button"
            onClick={() => (window.location.href = 'tel:')}
            className="w-13 h-13 p-3.5 rounded-full bg-white/[0.06] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] text-[#FF8A4C] hover:bg-white/[0.1] active:scale-95 transition-all flex items-center justify-center shadow-sm cursor-pointer"
            title="Emergency Dialer"
          >
            <Phone size={20} />
          </button>
        </div>

        <div className="flex items-center justify-center pt-1">
          <div className="flex items-center gap-1.5 text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">
            <Ticket size={14} className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]" />
            <span>Emergency Parachute Protection Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
