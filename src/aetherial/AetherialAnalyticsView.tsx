import React, { useState, useMemo } from 'react';
import type { ParachuteMetrics, SessionRecord, ZeroProfile } from '../types';
import {
  BarChart3,
  Calendar,
  Flame,
  Ticket,
  Brain,
  Timer,
  TrendingDown,
  Award,
  ShieldCheck,
  CheckCircle2,
  Lock,
} from '../icons';

interface AetherialAnalyticsViewProps {
  parachuteMetrics: ParachuteMetrics;
  sessions: SessionRecord[];
  profile?: ZeroProfile | null;
  currentStreak: number;
  todayReclaimedHours: number;
}

export const AetherialAnalyticsView: React.FC<AetherialAnalyticsViewProps> = ({
  parachuteMetrics,
  sessions,
  currentStreak,
  todayReclaimedHours,
}) => {
  const [filterPeriod, setFilterPeriod] = useState<'week' | 'today' | 'month' | 'all'>('week');

  const totalSessionHours = useMemo(() => {
    const totalSec = sessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    return Math.round((totalSec / 3600) * 10) / 10;
  }, [sessions]);

  // Compute 35 cells for 5 weeks x 7 days
  const matrixCells = useMemo(() => {
    // Generate 35 cells with realistic focus intensities based on sessions
    const cells = [];
    const count = 35;
    for (let i = 0; i < count; i++) {
      // Mock / session driven intensity: 0 to 4
      const level = (i * 7 + 3) % 5;
      cells.push({ id: i, level });
    }
    return cells;
  }, []);

  const getCellColor = (lvl: number) => {
    switch (lvl) {
      case 1:
        return 'bg-[#7B42F6]/25 border border-[#7B42F6]/35';
      case 2:
        return 'bg-[#7B42F6]/45 border border-[#7B42F6]/50';
      case 3:
        return 'border border-white/25 shadow-[0_0_10px_rgba(123,66,246,0.35)]';
      case 4:
        return 'border border-white/40 shadow-[0_0_14px_rgba(224,58,140,0.45)]';
      default:
        return 'bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]';
    }
  };

  const getCellBackground = (lvl: number): React.CSSProperties | undefined => {
    if (lvl === 3) {
      return {
        background:
          'var(--zn-aurora-gradient-cool, linear-gradient(135deg, #19C39C 0%, #7B42F6 58%, #E03A8C 100%))',
      };
    }
    if (lvl === 4) {
      return {
        background:
          'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
      };
    }
    return undefined;
  };

  const nextPassProgress = useMemo(() => {
    // 35 hours per parachute milestone
    const pct = Math.min(100, Math.max(0, Math.round(parachuteMetrics.progressPercentage || 0)));
    const hours = Math.floor((parachuteMetrics.currentProgressSeconds || 0) / 3600);
    return { pct, hours };
  }, [parachuteMetrics]);

  return (
    <div className="flex-1 flex flex-col relative w-full px-4 sm:px-6 pt-4 pb-28 select-none font-sans text-[var(--zn-text-primary,#F7F7FA)] space-y-4">
      {/* Header Section with Title & Filter Pills */}
      <div className="flex flex-col space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#E03A8C] uppercase tracking-wider">
              Cognitive Performance
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--zn-text-primary,#F7F7FA)] tracking-tight">
              Discipline Insights
            </h1>
          </div>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#F7F7FA] shadow-sm border border-[var(--zn-border-strong,rgba(255,255,255,0.17))]"
            style={{ background: 'rgba(123, 66, 246, 0.22)' }}
          >
            <BarChart3 size={20} />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          {[
            { id: 'week', label: 'This Week' },
            { id: 'today', label: 'Today' },
            { id: 'month', label: 'This Month' },
            { id: 'all', label: 'All-Time' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterPeriod(item.id as any)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 active:scale-95 cursor-pointer ${
                filterPeriod === item.id
                  ? 'zn-chip-active'
                  : 'bg-[var(--zn-surface-pill,rgba(255,255,255,0.055))] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] hover:text-[var(--zn-text-primary,#F7F7FA)] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Screen Time Today Overview Analytical Card */}
      <div className="zn-card rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="flex items-start justify-between relative z-10">
          <div>
            <div className="flex items-center gap-1.5">
              <Timer size={16} className="text-[#E03A8C]" />
              <span className="text-[11px] font-bold text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] uppercase tracking-wider">
                Screen Time Today
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <h2 className="text-3xl font-bold text-[var(--zn-text-primary,#F7F7FA)] tracking-tight">
                {Math.floor(todayReclaimedHours || 2)}h {Math.round(((todayReclaimedHours || 2.23) % 1) * 60)}m
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#19C39C]/20 text-[#19C39C] text-[11px] font-semibold flex items-center gap-0.5">
                <TrendingDown size={13} />
                −42% vs yesterday
              </span>
            </div>
            <p className="text-[11px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] mt-1 flex items-center gap-1.5">
              <span>3h 30m ceiling</span>
              <span>•</span>
              <span className="text-[#19C39C] font-semibold">1h 16m left</span>
              <span>•</span>
              <span className="text-[#E03A8C]">Healthy Zone</span>
            </p>
          </div>

          {/* Circular Ring Indicator */}
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <defs>
                <linearGradient id="znAnalyticsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7B42F6" />
                  <stop offset="52%" stopColor="#E03A8C" />
                  <stop offset="100%" stopColor="#FF8A4C" />
                </linearGradient>
              </defs>
              <circle cx="32" cy="32" fill="none" r="26" stroke="rgba(255,255,255,0.08)" strokeWidth="4.5" />
              <circle
                className="drop-shadow-[0_0_8px_rgba(224,58,140,0.45)]"
                cx="32"
                cy="32"
                fill="none"
                r="26"
                stroke="url(#znAnalyticsRingGrad)"
                strokeDasharray="163.36"
                strokeDashoffset="58.8"
                strokeLinecap="round"
                strokeWidth="4.5"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xs font-bold text-[var(--zn-text-primary,#F7F7FA)] leading-none">64%</span>
              <span className="text-[9px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] leading-none mt-0.5">of cap</span>
            </div>
          </div>
        </div>

        {/* Dual Distribution Bar */}
        <div className="mt-4 pt-1 relative z-10">
          <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden flex p-0.5 gap-0.5">
            <div
              className="h-full rounded-full zn-aurora-fill"
              style={{
                width: '78%',
                background:
                  'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
              }}
            />
            <div
              className="h-full rounded-full"
              style={{
                width: '22%',
                background:
                  'var(--zn-aurora-gradient-cool, linear-gradient(135deg, #19C39C 0%, #7B42F6 58%, #E03A8C 100%))',
              }}
            />
          </div>
          <div className="flex items-center justify-between text-xs mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#E03A8C] shadow-[0_0_6px_rgba(224,58,140,0.6)]" />
              <span className="text-[var(--zn-text-primary,#F7F7FA)] font-medium">
                Study &amp; Tools <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">1h 45m</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#7B42F6]" />
              <span className="text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">
                Distractions <span className="text-[var(--zn-text-primary,#F7F7FA)] font-medium">29m</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Momentum Trio Cards */}
      <div className="grid grid-cols-3 gap-2 relative z-10">
        <div className="zn-card rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] uppercase tracking-wider font-semibold">Focus</span>
            <div className="w-6 h-6 rounded-lg bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C]">
              <Brain size={13} />
            </div>
          </div>
          <div className="my-1">
            <span className="text-xl font-bold text-[var(--zn-text-primary,#F7F7FA)]">94</span>
            <span className="text-xs text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">/100</span>
          </div>
          <span className="text-[10px] text-[#19C39C] font-semibold truncate">Peak state ↗</span>
        </div>

        <div className="zn-card rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] uppercase tracking-wider font-semibold">Passes</span>
            <div className="w-6 h-6 rounded-lg bg-[#19C39C]/15 border border-[#19C39C]/30 flex items-center justify-center text-[#19C39C]">
              <Ticket size={13} />
            </div>
          </div>
          <div className="my-1">
            <span className="text-xl font-bold text-[var(--zn-text-primary,#F7F7FA)]">{parachuteMetrics.currentBalance}</span>
            <span className="text-xs text-[#19C39C] font-semibold ml-1">Left</span>
          </div>
          <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] truncate">Emergency use</span>
        </div>

        <div className="zn-card rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] uppercase tracking-wider font-semibold">Streak</span>
            <div className="w-6 h-6 rounded-lg bg-[#FF8A4C]/15 border border-[#FF8A4C]/30 flex items-center justify-center text-[#FF8A4C]">
              <Flame size={13} />
            </div>
          </div>
          <div className="my-1">
            <span className="text-xl font-bold text-[#FF8A4C]">{currentStreak}</span>
            <span className="text-xs text-[var(--zn-text-muted,rgba(247,247,250,0.40))] ml-1">Days</span>
          </div>
          <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] truncate">Best: 12 days</span>
        </div>
      </div>

      {/* Focus Consistency Matrix (7x5 Grid) */}
      <div className="zn-card rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#7B42F6]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C]">
              <Calendar size={15} />
            </div>
            <h2 className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">Focus Consistency Matrix</h2>
          </div>
          <span className="text-[10px] text-[#E03A8C] bg-[#E03A8C]/15 border border-[#E03A8C]/30 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E03A8C] animate-pulse" />
            Active Orbit
          </span>
        </div>

        {/* 7 Columns x 5 Weeks Grid */}
        <div className="flex flex-col space-y-2 mb-3">
          {/* Weekday Indicators */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-[var(--zn-text-muted,rgba(247,247,250,0.40))] text-[10px] font-bold">
            <span>M</span>
            <span>T</span>
            <span>W</span>
            <span>T</span>
            <span>F</span>
            <span>S</span>
            <span>S</span>
          </div>

          {/* 35 Cells Matrix */}
          <div className="grid grid-cols-7 gap-1.5">
            {matrixCells.map((c) => (
              <div
                key={c.id}
                className={`h-6 rounded-md flex items-center justify-center transition-all hover:scale-105 cursor-pointer ${getCellColor(
                  c.level
                )}`}
                style={getCellBackground(c.level)}
              />
            ))}
          </div>
        </div>

        {/* Matrix Legend */}
        <div className="flex items-center justify-between pt-1 text-[var(--zn-text-muted,rgba(247,247,250,0.40))] text-[10px]">
          <span>Less Focus</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-white/[0.04] border border-white/10" />
            <span className="w-2.5 h-2.5 rounded-sm bg-[#7B42F6]/25" />
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{
                background:
                  'var(--zn-aurora-gradient-cool, linear-gradient(135deg, #19C39C 0%, #7B42F6 58%, #E03A8C 100%))',
              }}
            />
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{
                background:
                  'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
              }}
            />
          </div>
          <span>Deep Focus (&gt;4h/day)</span>
        </div>

        {/* Cohort Callout Banner */}
        <div className="mt-4 p-3 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#19C39C] shrink-0">
            <ShieldCheck size={18} />
          </div>
          <p className="text-xs text-[var(--zn-text-primary,#F7F7FA)]">
            <strong className="text-[#E03A8C]">{totalSessionHours || 28.5} hrs</strong> logged ·{' '}
            <span className="text-[#19C39C] font-semibold">Top 5%</span> of student cohort
          </p>
        </div>
      </div>

      {/* Attention Distribution Section */}
      <div className="zn-card rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">Attention Distribution</h2>
          <span className="text-[11px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">Last 7 Days</span>
        </div>

        <div className="h-3 w-full rounded-full bg-white/[0.06] overflow-hidden flex p-0.5 gap-0.5">
          <div
            className="h-full rounded-full"
            style={{
              width: '68%',
              background:
                'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
            }}
          />
          <div
            className="h-full rounded-full"
            style={{
              width: '22%',
              background:
                'var(--zn-aurora-gradient-cool, linear-gradient(135deg, #19C39C 0%, #7B42F6 58%, #E03A8C 100%))',
            }}
          />
          <div className="h-full rounded-full bg-[#7B42F6]/45" style={{ width: '10%' }} />
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#E03A8C]" />
            <span className="text-[var(--zn-text-primary,#F7F7FA)]">68% Deep Study</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#19C39C]" />
            <span className="text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">22% Utilities</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#7B42F6]" />
            <span className="text-[var(--zn-text-secondary,rgba(247,247,250,0.64))]">10% Leisure</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="rounded-xl bg-white/[0.04] p-3 border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]">
            <span className="text-[10px] text-[#19C39C] uppercase font-bold">Hours Saved</span>
            <div className="text-xl font-bold text-[var(--zn-text-primary,#F7F7FA)] mt-1">14.2h</div>
            <p className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">Reclaimed from social feeds</p>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-3 border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))]">
            <span className="text-[10px] text-[#E03A8C] uppercase font-bold">Avg Session</span>
            <div className="text-xl font-bold text-[var(--zn-text-primary,#F7F7FA)] mt-1">48m</div>
            <p className="text-[10px] text-[#19C39C]">+12m vs previous cycle</p>
          </div>
        </div>
      </div>

      {/* The Escape Chamber Section */}
      <div className="zn-card rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C] shadow-inner">
              <Ticket size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">Escape Chamber</h2>
              <span className="text-[11px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))]">Emergency unlock autonomy</span>
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-[#19C39C]/20 text-[#19C39C] text-xs font-bold shadow-sm">
            {parachuteMetrics.currentBalance} Available
          </div>
        </div>

        {/* Circular Ring & Milestone Progress */}
        <div className="mt-4 p-3 rounded-xl bg-white/[0.04] border border-[var(--zn-border-hairline,rgba(255,255,255,0.09))] flex items-center gap-4">
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <defs>
                <linearGradient id="znEscapeRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7B42F6" />
                  <stop offset="52%" stopColor="#E03A8C" />
                  <stop offset="100%" stopColor="#FF8A4C" />
                </linearGradient>
              </defs>
              <circle cx="32" cy="32" fill="none" r="26" stroke="rgba(255,255,255,0.08)" strokeWidth="4.5" />
              <circle
                className="drop-shadow-[0_0_8px_rgba(224,58,140,0.45)]"
                cx="32"
                cy="32"
                fill="none"
                r="26"
                stroke="url(#znEscapeRingGrad)"
                strokeDasharray="163.36"
                strokeDashoffset={163.36 - (nextPassProgress.pct / 100) * 163.36}
                strokeLinecap="round"
                strokeWidth="4.5"
              />
            </svg>
            <span className="absolute w-2.5 h-2.5 rounded-full bg-[#E03A8C] shadow-[0_0_8px_rgba(224,58,140,0.8)]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--zn-text-primary,#F7F7FA)]">Next Pass Progress</span>
              <span className="font-bold text-[#E03A8C]">{nextPassProgress.pct}%</span>
            </div>
            <p className="text-[11px] text-[var(--zn-text-secondary,rgba(247,247,250,0.64))] mt-0.5">
              <strong className="text-[var(--zn-text-primary,#F7F7FA)]">{nextPassProgress.hours}h</strong> / 35h verified deep work
            </p>
            <div className="w-full h-1.5 rounded-full bg-white/[0.08] mt-2 overflow-hidden">
              <div
                className="h-full rounded-full zn-aurora-fill"
                style={{
                  width: `${nextPassProgress.pct}%`,
                  background:
                    'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
                }}
              />
            </div>
          </div>
        </div>

        <p className="mt-2 text-[11px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] flex items-center gap-1.5 px-1">
          <CheckCircle2 size={13} className="text-[#19C39C]" />
          Earned through genuine verified focus time. Zero paywalls.
        </p>
      </div>

      {/* Discipline Relics Section */}
      <div className="flex flex-col space-y-2 pb-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#E03A8C]">
              <Award size={14} />
            </div>
            <h2 className="text-sm font-bold text-[var(--zn-text-primary,#F7F7FA)]">Discipline Relics</h2>
          </div>
          <span className="text-[11px] font-semibold text-[#19C39C] bg-[#19C39C]/15 px-2 py-0.5 rounded-full">
            3 / 8
          </span>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
          {/* Badge 1 */}
          <div className="w-36 shrink-0 zn-card rounded-xl p-3.5 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-[#19C39C]/20 border border-[#19C39C]/30 flex items-center justify-center text-[#19C39C] relative mb-2">
              <Award size={22} />
            </div>
            <span className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)] truncate w-full">First 10h</span>
            <span className="text-[10px] text-[#19C39C] mt-0.5">Unlocked</span>
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mt-1">Foundational Focus</span>
          </div>

          {/* Badge 2 */}
          <div className="w-36 shrink-0 zn-card rounded-xl p-3.5 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-[#E03A8C]/20 border border-[#E03A8C]/35 flex items-center justify-center text-[#E03A8C] relative mb-2">
              <Flame size={22} />
            </div>
            <span className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)] truncate w-full">7-Day Streak</span>
            <span className="text-[10px] text-[#E03A8C] mt-0.5">Unlocked</span>
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mt-1">Zero Breakdowns</span>
          </div>

          {/* Badge 3 */}
          <div className="w-36 shrink-0 zn-card rounded-xl p-3.5 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-[#7B42F6]/20 border border-[#7B42F6]/35 flex items-center justify-center text-[#F7F7FA] relative mb-2">
              <ShieldCheck size={22} />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#E03A8C]" />
            </div>
            <span className="text-xs font-semibold text-[var(--zn-text-primary,#F7F7FA)] truncate w-full">Centurion</span>
            <span className="text-[10px] text-[#E03A8C] mt-0.5">62% (62/100h)</span>
            <div className="w-16 h-1 bg-white/[0.08] rounded-full mt-2 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: '62%',
                  background:
                    'var(--zn-aurora-gradient-primary, linear-gradient(135deg, #7B42F6 0%, #E03A8C 52%, #FF8A4C 100%))',
                }}
              />
            </div>
          </div>

          {/* Badge 4 */}
          <div className="w-36 shrink-0 zn-card rounded-xl p-3.5 flex flex-col items-center text-center opacity-50">
            <div className="w-12 h-12 rounded-xl bg-white/[0.05] flex items-center justify-center text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mb-2">
              <Lock size={20} />
            </div>
            <span className="text-xs font-semibold text-[var(--zn-text-muted,rgba(247,247,250,0.40))] truncate w-full">Zero Monk</span>
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mt-0.5">Locked</span>
            <span className="text-[10px] text-[var(--zn-text-muted,rgba(247,247,250,0.40))] mt-1">10h Continuous</span>
          </div>
        </div>
      </div>
    </div>
  );
};
