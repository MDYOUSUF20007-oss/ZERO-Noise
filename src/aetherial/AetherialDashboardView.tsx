import React, { useState, useMemo } from 'react';
import type { ZeroProfile, OccasionBag, ParachuteMetrics, SessionRecord } from '../types';
import { voidAudio } from '../utils/voidAudio';
import { haptics } from '../utils/haptics';
import {
  Sparkles,
  Timer,
  TrendingDown,
  Play,
  Briefcase,
  Flame,
  Ticket,
  Brain,
  Volume2,
  VolumeX,
} from '../icons';

interface AetherialDashboardViewProps {
  profile?: ZeroProfile | null;
  activeBag: OccasionBag;
  bags: OccasionBag[];
  parachuteMetrics: ParachuteMetrics;
  sessions: SessionRecord[];
  currentStreak: number;
  todayReclaimedHours: number;
  onSelectActiveBag: (id: string) => void;
  onIgniteSession: (durationSeconds: number, tag: string) => boolean;
  onOpenBagDrawer?: () => void;
}

export const AetherialDashboardView: React.FC<AetherialDashboardViewProps> = ({
  profile,
  activeBag,
  bags,
  parachuteMetrics,
  sessions: _sessions,
  currentStreak,
  todayReclaimedHours,
  onSelectActiveBag,
  onIgniteSession,
  onOpenBagDrawer,
}) => {
  const [selectedDuration, setSelectedDuration] = useState<number>(50);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);

  const userName = profile?.displayName || 'Explorer';
  const motto = profile?.motto || 'Your attention is your superpower';

  const [greeting] = useState<string>(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  });

  const handleStartSession = () => {
    haptics.lockEngaged();
    onIgniteSession(selectedDuration * 60, activeBag.name);
  };

  const handleToggleSound = () => {
    haptics.tick(700);
    if (isAudioMuted) {
      voidAudio.play('gamma40');
      setIsAudioMuted(false);
    } else {
      voidAudio.stop();
      setIsAudioMuted(true);
    }
  };

  const focusScore = useMemo(() => {
    const base = 85;
    const bonus = Math.min(15, currentStreak * 2);
    return Math.min(99, base + bonus);
  }, [currentStreak]);

  const presetDurations = [
    { label: '25m Pomodoro', mins: 25 },
    { label: '50m Deep Block', mins: 50 },
    { label: '90m Exam Prep', mins: 90 },
  ];

  return (
    <div className="flex-1 flex flex-col relative w-full px-4 sm:px-6 pt-4 pb-28 select-none font-sans text-[var(--zn-text-primary,#F7F7FA)] space-y-4">
      {/* Greeting & Daily State of Mind */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--zn-text-primary,#F7F7FA)]">
              {greeting}, {userName}
            </h1>
            <span className="w-2 h-2 rounded-full bg-[#19C39C]" />
          </div>
          <p className="text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] mt-0.5">
            Let&apos;s protect your cognitive bandwidth today.
          </p>
        </div>
        <div className="w-10 h-10 rounded-full bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C] shadow-sm">
          <Sparkles size={20} />
        </div>
      </div>

      {/* Motivational Insight Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full zn-card max-w-fit">
        <Sparkles size={14} className="text-[#E03A8C]" />
        <span className="text-[11px] font-semibold text-[var(--zn-text-primary,#F7F7FA)] tracking-tight">{motto}</span>
        <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))] text-[11px]">· Day {Math.max(1, currentStreak)}</span>
      </div>

      {/* Screen Time Dial & Cognitive Load Hero Card */}
      <div className="relative w-full rounded-2xl zn-card p-5 shadow-xl overflow-hidden">
        <div className="relative z-10 flex flex-col">
          {/* Card Top Meta */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Timer size={18} className="text-[#E03A8C]" />
              <span className="text-xs font-semibold text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] uppercase tracking-wider">
                Screen Time Today
              </span>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#19C39C]/20 text-[#19C39C] flex items-center gap-1">
              <TrendingDown size={13} />
              −42% vs yesterday
            </span>
          </div>

          {/* Main Dial & Quantitative Readout */}
          <div className="flex items-center justify-between mt-4 gap-4">
            <div className="flex flex-col justify-center">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold font-display text-[var(--zn-text-primary,#F7F7FA)] tracking-tight tabular-nums">
                  {Math.floor(todayReclaimedHours || 2)}
                  <span className="text-xl font-bold text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">h </span>
                  {Math.round(((todayReclaimedHours || 2.23) % 1) * 60)}
                  <span className="text-xl font-bold text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">m</span>
                </span>
              </div>
              <p className="text-xs text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] mt-1">
                Goal: <strong className="text-[var(--zn-text-primary,#F7F7FA)]">3h 30m</strong> ceiling
              </p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#19C39C]" />
                  <span className="text-[11px] text-[var(--zn-text-primary,#F7F7FA)] font-medium">1h 16m left</span>
                </div>
                <span className="text-[11px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">Healthy zone</span>
              </div>
            </div>

            {/* Circular Progress Ring (64%) */}
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  className="text-white/[0.08]"
                  cx="50"
                  cy="50"
                  fill="transparent"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="7"
                />
                <circle
                  cx="50"
                  cy="50"
                  fill="transparent"
                  r="40"
                  stroke="url(#dashboardRingGrad)"
                  strokeDasharray="251.2"
                  strokeDashoffset="90"
                  strokeLinecap="round"
                  strokeWidth="7.5"
                />
                <defs>
                  <linearGradient id="dashboardRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7B42F6" />
                    <stop offset="52%" stopColor="#E03A8C" />
                    <stop offset="100%" stopColor="#FF8A4C" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="w-3.5 h-3.5 rounded-full bg-[#E03A8C] shadow-[0_0_12px_rgba(224,58,140,0.7)] flex items-center justify-center" />
                <span className="text-[10px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] font-bold mt-1">64%</span>
              </div>
            </div>
          </div>

          {/* Category Split Micro-bar */}
          <div className="mt-4 pt-2">
            <div className="w-full h-2 rounded-full bg-white/[0.06] flex overflow-hidden p-0.5">
              <div
                className="h-full rounded-full"
                style={{
                  width: '78%',
                  background:
                    'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
                }}
              />
              <div
                className="h-full rounded-full ml-1"
                style={{
                  width: '22%',
                  background:
                    'var(--zn-aurora-gradient-cool, linear-gradient(135deg, #19C39C 0%, #7B42F6 58%, #E03A8C 100%))',
                }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#E03A8C]" />
                <span className="text-[var(--zn-text-primary,#F7F7FA)] font-medium">Study &amp; Tools</span>
                <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">1h 45m</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7B42F6]" />
                <span className="text-[var(--zn-text-primary,#F7F7FA)] font-medium">Distractions</span>
                <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">29m</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ignite Focus Block */}
      <div className="flex flex-col space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-[var(--zn-text-primary,#F7F7FA)]">Ignite Focus</h2>
            <span className="w-1.5 h-1.5 rounded-full bg-[#E03A8C]" />
          </div>
          <span className="text-xs text-[#E03A8C] font-medium">Deep Work Sentinel</span>
        </div>

        {/* Duration Slider / Presets */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {presetDurations.map((p) => {
            const isSel = selectedDuration === p.mins;
            return (
              <button
                key={p.mins}
                type="button"
                onClick={() => {
                  haptics.tick(700);
                  setSelectedDuration(p.mins);
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap active:scale-95 transition-all cursor-pointer ${
                  isSel
                    ? 'zn-chip-active'
                    : 'bg-[var(--zn-surface-pill,rgba(255,255,255,0.055))] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] hover:text-[var(--zn-text-primary,#F7F7FA)] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Active Study Bag Selection Strip */}
        <div className="rounded-xl zn-card p-3.5 flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase size={16} className="text-[#E03A8C]" />
              <span className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)]">Target Study Bag</span>
            </div>
            <button
              type="button"
              onClick={onOpenBagDrawer}
              className="text-[11px] text-[#19C39C] font-semibold bg-[#19C39C]/15 px-2 py-0.5 rounded-full hover:bg-[#19C39C]/25 cursor-pointer"
            >
              Active Shield: {activeBag.name}
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {bags.map((b) => {
              const isCur = b.id === activeBag.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    haptics.tick(600);
                    onSelectActiveBag(b.id);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
                    isCur
                      ? 'zn-chip-active'
                      : 'bg-[var(--zn-surface-pill,rgba(255,255,255,0.055))] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] hover:text-[var(--zn-text-primary,#F7F7FA)] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]'
                  }`}
                >
                  <Briefcase size={13} />
                  <span>{b.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Big Start Focus Button */}
        <button
          type="button"
          onClick={handleStartSession}
          className="relative group w-full py-4 px-6 rounded-xl zn-btn-pearl flex items-center justify-center gap-3 active:scale-[0.98] transition-all cursor-pointer font-semibold text-base"
        >
          <Play size={20} fill="currentColor" />
          <span>Ignite {selectedDuration}m Focus Session</span>
        </button>
      </div>

      {/* Daily Momentum Mini KPI Bento Grid */}
      <div className="flex flex-col space-y-2 pt-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">Daily Momentum</span>
          <span className="text-xs text-[#E03A8C]">Real-time telemetry</span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {/* Focus Score */}
          <div className="rounded-xl zn-card p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mb-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold">Score</span>
              <Brain size={16} className="text-[#E03A8C]" />
            </div>
            <div className="flex items-baseline gap-0.5">
              <span className="text-2xl font-bold text-[#E03A8C]">{focusScore}</span>
              <span className="text-xs text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">/100</span>
            </div>
            <span className="text-[10px] text-[#19C39C] mt-1 font-semibold flex items-center gap-0.5">
              Peak state ↗
            </span>
          </div>

          {/* Escape Passes */}
          <div className="rounded-xl zn-card p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mb-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold">Passes</span>
              <Ticket size={16} className="text-[#19C39C]" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-[var(--zn-text-primary,#F7F7FA)]">
                {parachuteMetrics.currentBalance}
              </span>
              <span className="text-xs text-[#19C39C] font-semibold">left</span>
            </div>
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mt-1">Emergency use</span>
          </div>

          {/* Streak */}
          <div className="rounded-xl zn-card p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mb-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold">Streak</span>
              <Flame size={16} className="text-[#FF8A4C]" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-[#FF8A4C]">{currentStreak}</span>
              <span className="text-xs text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">Days</span>
            </div>
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mt-1">
              Best: {Math.max(currentStreak, 7)}d
            </span>
          </div>
        </div>
      </div>

      {/* Deep Study Ambient Companion Preview */}
      <div className="rounded-xl zn-card p-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C]">
            {isAudioMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)]">
              Soundscape: Lo-Fi Deep Space
            </span>
            <span className="text-[11px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">432Hz Binaural Focus • Ready</span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleToggleSound}
          className="w-9 h-9 rounded-full bg-white/[0.06] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] flex items-center justify-center text-[var(--zn-text-primary,#F7F7FA)] hover:text-[#E03A8C] active:scale-95 transition-all cursor-pointer"
        >
          {isAudioMuted ? <Play size={16} fill="currentColor" /> : <Volume2 size={16} />}
        </button>
      </div>
    </div>
  );
};
