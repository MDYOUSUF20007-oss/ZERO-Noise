import React, { useMemo, useState } from 'react';
import type { ParachuteMetrics, SessionRecord, ZeroProfile } from '../types';
import { getBetaThemePalette, type BetaThemePalette } from './betaPrefs';
import { getZeroRankFromHours } from '../utils/parachuteRewardsPolicy';
import { haptics } from '../utils/haptics';
import { Flame, Share2, Ticket, Trophy } from '../icons';

export interface BetaInsightsViewProps {
  parachuteMetrics: ParachuteMetrics;
  sessions: SessionRecord[];
  profile: ZeroProfile | null;
  todayReclaimedHours: number;
  palette?: BetaThemePalette;
  onOpenTicketModal: () => void;
  onOpenShareStats?: () => void;
}

type RangeFilter = 'week' | 'month' | 'all';

function formatShortDuration(secs: number): string {
  const mins = Math.max(1, Math.round(secs / 60));
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins}m`;
}

function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const BetaInsightsView: React.FC<BetaInsightsViewProps> = ({
  parachuteMetrics,
  sessions,
  profile,
  todayReclaimedHours,
  palette,
  onOpenTicketModal,
  onOpenShareStats,
}) => {
  const activePalette = palette ?? getBetaThemePalette();
  const [range, setRange] = useState<RangeFilter>('week');

  const completed = useMemo(
    () => sessions.filter((s) => s.status === 'completed' && s.durationSeconds > 0),
    [sessions]
  );

  // Simple daily streak calculation
  const streakDays = useMemo(() => {
    const dates = new Set(completed.map((s) => s.dateStr));
    if (dates.size === 0) return 0;
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const key = formatLocalDateKey(cursor);
      if (dates.has(key)) {
        streak++;
      } else if (i > 0) {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }, [completed]);

  // Simple 28-day mini heatmap
  const heatmapDays = useMemo(() => {
    const totals = new Map<string, number>();
    for (const s of completed) {
      totals.set(s.dateStr, (totals.get(s.dateStr) ?? 0) + s.durationSeconds);
    }
    const days: Array<{ key: string; label: string; secs: number }> = [];
    const now = new Date();
    const count = range === 'week' ? 7 : range === 'month' ? 28 : 42;
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = formatLocalDateKey(d);
      days.push({
        key,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        secs: totals.get(key) ?? 0,
      });
    }
    return days;
  }, [completed, range]);

  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const selectedDay = heatmapDays.find((d) => d.key === selectedDayKey) ?? null;

  const recentSessions = useMemo(
    () => [...sessions].sort((a, b) => (b.endTime || b.startTime) - (a.endTime || a.startTime)).slice(0, 6),
    [sessions]
  );

  const rank = getZeroRankFromHours(parachuteMetrics.totalReclaimedHours);
  const totalHoursDisplay = parachuteMetrics.totalReclaimedHours.toFixed(1);
  const cyclePct = Math.min(100, Math.max(0, Math.round(parachuteMetrics.progressPercentage)));

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col text-white font-sans"
      style={{ background: activePalette.cardBg }}
    >
      {/* Atmospheric Hero */}
      <div
        className="relative px-6 pt-8 pb-14 shrink-0"
        style={{
          background: activePalette.heroGradient,
          paddingTop: 'calc(28px + var(--zero-safe-top, 0px))',
        }}
      >
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">
                Insights
              </p>
              <h1 className="text-lg font-bold tracking-tight text-white">
                {profile?.displayName?.trim() || 'ZERO'}
              </h1>
            </div>
            {onOpenShareStats && (
              <button
                type="button"
                onClick={() => {
                  haptics.tick(860);
                  onOpenShareStats();
                }}
                aria-label="Share stats"
                className="w-10 h-10 rounded-full bg-white/[0.14] hover:bg-white/[0.22] border border-white/[0.2] flex items-center justify-center text-white transition-all active:scale-95 cursor-pointer"
              >
                <Share2 size={17} />
              </button>
            )}
          </div>

          <div className="text-center py-2">
            <div className="font-mono tabular-nums font-bold text-white leading-none text-6xl tracking-tight">
              {totalHoursDisplay}
              <span className="text-2xl font-medium text-white/75 ml-1">h</span>
            </div>
            <p className="text-xs font-medium text-white/75 mt-2">
              Total Reclaimed Focus
            </p>
            <div className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1.5 rounded-full bg-white/[0.14] border border-white/[0.18] text-[11px] font-medium text-white/95">
              <Flame size={12} />
              <span>
                {todayReclaimedHours > 0
                  ? `${todayReclaimedHours.toFixed(1)}h focused today`
                  : 'Start a session to build momentum'}
              </span>
            </div>
          </div>
        </div>

        {/* Curved horizon wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 430 44"
          preserveAspectRatio="none"
          className="absolute bottom-[-1px] left-0 right-0 w-full h-11 pointer-events-none"
        >
          <path
            d="M0,24 C95,44 165,4 235,14 C315,24 365,6 430,18 L430,44 L0,44 Z"
            fill={activePalette.cardBg}
          />
        </svg>
      </div>

      {/* Main Content */}
      <div
        className="flex-1 max-w-md w-full mx-auto px-5 pt-2 space-y-4"
        style={{ paddingBottom: 'calc(132px + var(--zero-safe-bottom, 0px))' }}
      >
        {/* 3-Column Metrics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white/[0.05] border border-white/[0.09] p-3 text-center">
            <div className="font-mono text-2xl font-bold text-white tabular-nums">{streakDays}</div>
            <div className="text-[10px] uppercase tracking-[0.08em] text-white/50 mt-1">Streak</div>
          </div>
          <div className="rounded-2xl bg-white/[0.05] border border-white/[0.09] p-3 text-center">
            <div className="font-mono text-2xl font-bold text-white tabular-nums">{completed.length}</div>
            <div className="text-[10px] uppercase tracking-[0.08em] text-white/50 mt-1">
              {completed.length === 1 ? 'Session' : 'Sessions'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              haptics.tick(820);
              onOpenTicketModal();
            }}
            className="rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.09] p-3 text-center transition-colors cursor-pointer"
          >
            <div className="font-mono text-2xl font-bold text-white tabular-nums">
              {parachuteMetrics.currentBalance}
            </div>
            <div className="text-[10px] uppercase tracking-[0.08em] text-white/50 mt-1">
              {parachuteMetrics.currentBalance === 1 ? 'Credit' : 'Credits'}
            </div>
          </button>
        </div>

        {/* Discipline Heatmap */}
        <div className="rounded-3xl bg-white/[0.04] border border-white/[0.09] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-white/75">
              Consistency
            </h2>
            <div className="flex items-center gap-1 bg-white/[0.06] rounded-full p-0.5">
              {(['week', 'month', 'all'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    haptics.tick(800);
                    setRange(r);
                    setSelectedDayKey(null);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-semibold capitalize transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    range === r ? 'bg-white text-[#0c1022]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {heatmapDays.map((day) => {
              const intensity =
                day.secs === 0 ? 0.08 : day.secs < 1800 ? 0.32 : day.secs < 3600 ? 0.58 : 0.92;
              const isSelected = day.key === selectedDayKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  aria-label={`${day.label}: ${day.secs > 0 ? formatShortDuration(day.secs) : 'No sessions'}`}
                  onClick={() => {
                    haptics.tick(820);
                    setSelectedDayKey(isSelected ? null : day.key);
                  }}
                  className={`aspect-square rounded-lg transition-transform active:scale-90 cursor-pointer ${
                    isSelected ? 'ring-2 ring-white' : ''
                  }`}
                  style={{
                    backgroundColor:
                      day.secs === 0
                        ? 'rgba(255,255,255,0.06)'
                        : `rgba(${activePalette.accentRgb}, ${intensity})`,
                  }}
                />
              );
            })}
          </div>

          <div className="text-[11px] text-white/55 h-4">
            {selectedDay
              ? `${selectedDay.label} · ${selectedDay.secs > 0 ? formatShortDuration(selectedDay.secs) : 'No sessions'}`
              : 'Tap any day to see focus time'}
          </div>
        </div>

        {/* Next Escape Credit & Rank */}
        <div className="rounded-3xl bg-white/[0.04] border border-white/[0.09] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy size={15} style={{ color: `rgb(${activePalette.accentRgb})` }} />
              <span className="text-xs font-semibold text-white">{rank.title}</span>
            </div>
            <span className="text-[11px] text-white/60 font-mono tabular-nums">
              {cyclePct}% to next credit
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${cyclePct}%`,
                background: `linear-gradient(90deg, rgba(${activePalette.accentRgb}, 0.7), #ffffff)`,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-white/50">
            <span>{parachuteMetrics.currentProgressHours.toFixed(1)}h / 35h cycle</span>
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                onOpenTicketModal();
              }}
              className="inline-flex items-center gap-1 text-white/80 hover:text-white font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
            >
              <Ticket size={12} />
              <span>Escape Card</span>
            </button>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="space-y-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50 px-1">
            Recent Sessions
          </h2>
          {recentSessions.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-5 text-center text-xs text-white/50">
              No sessions recorded yet.
            </div>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-white/[0.04] border border-white/[0.08] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">
                      #{String(s.tag || 'deepwork').toLowerCase().replace(/\s+/g, '')}
                    </div>
                    <div className="text-[10px] text-white/45 mt-0.5">{s.dateStr}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-semibold text-white/90">
                      {formatShortDuration(s.durationSeconds)}
                    </span>
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        s.status === 'completed'
                          ? 'bg-emerald-400/15 text-emerald-200 border border-emerald-300/25'
                          : 'bg-rose-400/15 text-rose-200 border border-rose-300/25'
                      }`}
                    >
                      {s.status === 'completed' ? 'Done' : 'Escaped'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
