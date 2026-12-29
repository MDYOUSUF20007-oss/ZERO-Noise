import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { ActiveLockSession, OccasionBag, ParachuteMetrics, ZeroProfile } from '../types';
import {
  getBetaThemeId,
  getBetaThemePalette,
  subscribeBetaThemeId,
  type BetaThemePalette,
} from './betaPrefs';
import { haptics } from '../utils/haptics';
import { Flame, Phone, Plus, Shield, Ticket, BookOpen, X } from '../icons';
import { VOID_QUOTES } from '../utils/voidQuotes';
import type { ZeroTubeStudyTab } from '../components/ZeroTubeModal';

const ZeroTubeModal = lazy(() =>
  import('../components/ZeroTubeModal').then((m) => ({ default: m.ZeroTubeModal }))
);

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return [9, 11, 26];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function parseRgbTriplet(rgb: string): [number, number, number] {
  const parts = rgb.split(',').map((p) => Number(p.trim()));
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return [129, 140, 248];
  return [parts[0], parts[1], parts[2]];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const ratio = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * ratio),
    Math.round(a[1] + (b[1] - a[1]) * ratio),
    Math.round(a[2] + (b[2] - a[2]) * ratio),
  ];
}

export interface BetaVoidViewProps {
  activeLock: ActiveLockSession;
  parachuteMetrics: ParachuteMetrics;
  activeBag: OccasionBag;
  profile: ZeroProfile | null;
  onDeployParachute: (note?: string) => void;
  onExtendLock: (extraSeconds: number) => void;
  palette?: BetaThemePalette;
}

function formatCountdown(secs: number): string {
  const safe = Math.max(0, Math.floor(secs));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BetaVoidView: React.FC<BetaVoidViewProps> = ({
  activeLock,
  parachuteMetrics,
  activeBag,
  profile,
  onDeployParachute,
  onExtendLock,
  palette: paletteProp,
}) => {
  const [themeId, setThemeId] = useState(getBetaThemeId);
  const [showEscapeModal, setShowEscapeModal] = useState(false);
  const [zeroSuiteTab, setZeroSuiteTab] = useState<ZeroTubeStudyTab | null>(null);
  const [escapeNote, setEscapeNote] = useState('');
  const [quoteIdx] = useState(() =>
    Math.floor((activeLock.startTime || Date.now()) / 60000) % VOID_QUOTES.length
  );
  const quote = VOID_QUOTES[quoteIdx] ?? VOID_QUOTES[0];

  useEffect(() => subscribeBetaThemeId(setThemeId), []);
  const palette = useMemo(
    () => paletteProp ?? getBetaThemePalette(themeId),
    [paletteProp, themeId]
  );

  const modalBg = useMemo(() => {
    const base = parseHexRgb(palette.cardBg);
    const accent = parseRgbTriplet(palette.accentRgb);
    const mixed = mixRgb(base, accent, 0.09);
    return `rgba(${mixed[0]}, ${mixed[1]}, ${mixed[2]}, 0.96)`;
  }, [palette.cardBg, palette.accentRgb]);

  useEffect(() => {
    if (!showEscapeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowEscapeModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showEscapeModal]);

  const progress =
    activeLock.durationSeconds > 0
      ? Math.min(1, Math.max(0, activeLock.elapsedSeconds / activeLock.durationSeconds))
      : 0;
  const displayName = profile?.displayName?.trim() || 'ZERO';
  const tagLabel = `#${String(activeLock.tag || 'deepwork').toLowerCase().replace(/\s+/g, '')}`;
  const isMonkMode = Boolean(activeLock.burnTheBoats);
  const canEscape = !isMonkMode && parachuteMetrics.currentBalance > 0;

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col text-white font-sans relative overflow-hidden"
      style={{ background: palette.cardBg }}
    >
      {/* Atmospheric top hero */}
      <div
        className="relative flex flex-col items-center justify-between pt-8 pb-16 px-6 shrink-0"
        style={{
          background: palette.heroGradient,
          paddingTop: 'calc(28px + var(--zero-safe-top, 0px))',
        }}
      >
        {/* Top bar */}
        <div className="w-full max-w-md flex items-center justify-between">
          <span className="text-sm font-bold tracking-[0.06em] uppercase text-white/95">
            {displayName}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.14] border border-white/[0.2] text-[11px] font-semibold text-white">
            {isMonkMode ? <Flame size={12} /> : <Shield size={12} />}
            <span>{isMonkMode ? 'Monk Mode' : 'In The Void'}</span>
          </span>
        </div>

        {/* Countdown center */}
        <div className="my-10 flex flex-col items-center text-center">
          <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-white/70 mb-2">
            {tagLabel}
          </div>
          <div
            className="font-mono tabular-nums font-bold tracking-tight text-white leading-none"
            style={{
              fontSize: 'clamp(3.6rem, 15vw, 5.2rem)',
              textShadow: `0 0 36px rgba(${palette.accentRgb}, 0.55)`,
            }}
          >
            {formatCountdown(activeLock.remainingSeconds)}
          </div>
          <div className="mt-4 w-56 h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="mt-2.5 text-xs text-white/75 font-medium">
            {Math.round(progress * 100)}% complete · Stay locked in
          </div>
          {quote && (
            <p className="mt-5 max-w-xs text-[11px] leading-relaxed text-white/70 italic">
              “{quote.quote}”
              <span className="block not-italic text-[10px] text-white/50 mt-1">
                — {quote.author}
              </span>
            </p>
          )}
        </div>

        {/* Curved horizon wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 430 48"
          preserveAspectRatio="none"
          className="absolute bottom-[-1px] left-0 right-0 w-full h-12 pointer-events-none"
        >
          <path
            d="M0,26 C95,48 165,4 235,14 C315,24 365,6 430,20 L430,48 L0,48 Z"
            fill={palette.cardBg}
          />
        </svg>
      </div>

      {/* Bottom dark panel */}
      <div
        className="flex-1 flex flex-col justify-between max-w-md w-full mx-auto px-6 pt-4 pb-8"
        style={{ paddingBottom: 'calc(28px + var(--zero-safe-bottom, 0px))' }}
      >
        <div className="space-y-4">
          {/* Allowed / Bag Apps */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="uppercase tracking-[0.12em] text-white/45 font-semibold text-[10px]">
                Allowed Apps ({activeBag.apps.length})
              </span>
              <div className="flex items-center gap-1.5">
                {([
                  { label: 'ZT', title: 'ZeroTube', tab: 'catalog' as ZeroTubeStudyTab },
                  { label: 'ZD', title: 'ZeroDocs', tab: 'docs' as ZeroTubeStudyTab },
                  { label: 'ZP', title: 'ZeroPad', tab: 'board' as ZeroTubeStudyTab },
                ]).map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    title={item.title}
                    aria-label={item.title}
                    onClick={() => {
                      haptics.tick(880);
                      setZeroSuiteTab(item.tab);
                    }}
                    className="px-2.5 py-1 rounded-full bg-white/[0.1] hover:bg-white/[0.2] border border-white/[0.16] text-[10px] font-bold tracking-wider text-white transition-all active:scale-95 cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            {activeBag.apps.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {activeBag.apps.map((app) => (
                  <button
                    key={app.packageName}
                    type="button"
                    onClick={() => {
                      haptics.tick(800);
                      try {
                        window.ZeroNative?.launchBagApp?.(app.packageName);
                      } catch {
                        // Web preview fallback
                      }
                    }}
                    className="px-3 py-2 rounded-2xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.1] text-xs font-medium text-white/90 transition-all active:scale-95 cursor-pointer"
                  >
                    {app.appName}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-white/45">No apps in this bag.</div>
            )}
          </div>

          {/* Essential Quick Access: Call, Study, Pay */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                try {
                  window.ZeroNative?.launchBagApp?.('com.android.dialer');
                } catch {}
              }}
              className="py-2.5 px-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-semibold text-white/90 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Phone size={13} />
              <span>Call</span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tick(860);
                setZeroSuiteTab('docs');
              }}
              className="py-2.5 px-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-semibold text-white/90 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <BookOpen size={13} />
              <span>Study</span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                try {
                  window.ZeroNative?.launchBagApp?.('com.google.android.apps.nbu.paisa.user');
                } catch {}
              }}
              className="py-2.5 px-2 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[11px] font-semibold text-white/90 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
              <span>Pay</span>
            </button>
          </div>

          {/* Extend quick pills */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                haptics.tick(860);
                onExtendLock(15 * 60);
              }}
              className="py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Plus size={14} />
              <span>+15 min</span>
            </button>
            <button
              type="button"
              onClick={() => {
                haptics.tick(900);
                onExtendLock(30 * 60);
              }}
              className="py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Plus size={14} />
              <span>+30 min</span>
            </button>
          </div>
        </div>

        {/* Bottom escape / Monk Mode status */}
        <div className="pt-8">
          {isMonkMode ? (
            <div className="w-full py-3.5 px-4 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-100 text-xs font-semibold flex items-center justify-center gap-2">
              <Flame size={15} />
              <span>Monk Mode Active · No Early Exit</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={!canEscape}
              onClick={() => {
                haptics.tick(680);
                setShowEscapeModal(true);
              }}
              className={`w-full py-3.5 px-4 rounded-full border text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 ${
                canEscape
                  ? 'bg-white/[0.08] hover:bg-white/[0.14] border-white/[0.16] text-white cursor-pointer'
                  : 'bg-white/[0.03] border-white/[0.08] text-white/35 cursor-not-allowed'
              }`}
            >
              <Ticket size={15} />
              <span>
                {canEscape
                  ? `Use Escape Credit (${parachuteMetrics.currentBalance} left)`
                  : '0 Escape Credits Left'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Confirm Escape Credit Modal */}
      {showEscapeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-void-escape-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/70 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowEscapeModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-white/[0.14] p-6 shadow-2xl space-y-4"
            style={{ background: modalBg }}
          >
            <div className="flex items-center justify-between">
              <h3 id="beta-void-escape-title" className="text-base font-bold text-white">
                Deploy Escape Credit?
              </h3>
              <button
                type="button"
                onClick={() => setShowEscapeModal(false)}
                className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              This spends 1 Escape Credit to end your session early.
            </p>
            <input
              type="text"
              value={escapeNote}
              onChange={(e) => setEscapeNote(e.target.value)}
              placeholder="Optional reason…"
              className="w-full rounded-2xl bg-white/[0.07] border border-white/[0.14] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white/40"
            />
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowEscapeModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-white/[0.08] text-xs font-semibold text-white/85 cursor-pointer"
              >
                Stay Locked
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeployParachute(escapeNote.trim() || undefined);
                  setShowEscapeModal(false);
                }}
                className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-xs font-bold text-white cursor-pointer"
              >
                Exit Now
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ZT / ZD / ZP inside The Void */}
      {zeroSuiteTab && (
        <Suspense fallback={null}>
          <ZeroTubeModal
            isOpen={Boolean(zeroSuiteTab)}
            initialTab={zeroSuiteTab}
            onClose={() => setZeroSuiteTab(null)}
          />
        </Suspense>
      )}
    </div>
  );
};
