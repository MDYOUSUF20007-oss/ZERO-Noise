import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type {
  OccasionBag,
  ParachuteMetrics,
  SessionRecord,
  SessionTag,
  ZeroProfile,
} from '../types';
import {
  BETA_MAX_MANUAL_MINUTES,
  BETA_MAX_SCROLL_MINUTES,
  BETA_MIN_SCROLL_MINUTES,
  formatBetaDurationParts,
  getBetaQuickMinutes,
  getEncouragingComparison,
  getLastCompletedSession,
  setBetaQuickMinutes,
  getBetaThemePalette,
  type BetaThemePalette,
  type LastSessionSummary,
} from './betaPrefs';
import {
  DEFAULT_SESSION_TAGS,
  mergeHashtagList,
  normalizeCustomHashtag,
} from '../utils/bagLayout';
import { haptics } from '../utils/haptics';
import {
  Check,
  Edit3,
  Flame,
  Plus,
  ShieldAlert,
  TrendingUp,
  X,
} from '../icons';

const STEP_MINUTES = 5;
const HOLD_DURATION_MS = 3000;
const MAX_BURN_BOATS_MINUTES = BETA_MAX_SCROLL_MINUTES; // 240 min = 4h

/**
 * Crisp 5×7 circular-dot matrix glyph patterns for LED numerals matching the mockup.
 * Supported characters: 0-9, :, m, h, .
 */
const DOT_GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ':': ['00', '00', '01', '00', '01', '00', '00'],
  '.': ['00', '00', '00', '00', '00', '00', '01'],
  m: ['00000', '00000', '11010', '10101', '10101', '10001', '10001'],
  h: ['10000', '10000', '11110', '10001', '10001', '10001', '10001'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
};

interface DotMatrixTextProps {
  text: string;
  dotSize?: number;
  gap?: number;
  charGap?: number;
  color?: string;
  glow?: boolean;
  className?: string;
}

const DotMatrixText: React.FC<DotMatrixTextProps> = ({
  text,
  dotSize = 7,
  gap = 2.6,
  charGap = 11,
  color = '#FFFFFF',
  glow = false,
  className = '',
}) => {
  const { dots, width, height } = useMemo(() => {
    const pitch = dotSize + gap;
    const rows = 7;
    const pts: Array<{ cx: number; cy: number }> = [];
    let cursorX = 0;

    const chars = text.split('');
    chars.forEach((ch, idx) => {
      const pattern = DOT_GLYPHS[ch] ?? DOT_GLYPHS[ch.toLowerCase()] ?? DOT_GLYPHS[' '];
      const cols = pattern[0]?.length ?? 2;
      for (let r = 0; r < rows; r++) {
        const rowStr = pattern[r] ?? '';
        for (let c = 0; c < cols; c++) {
          if (rowStr[c] === '1') {
            pts.push({
              cx: cursorX + c * pitch + dotSize / 2,
              cy: r * pitch + dotSize / 2,
            });
          }
        }
      }
      cursorX += cols * pitch;
      if (idx < chars.length - 1) {
        cursorX += charGap;
      }
    });

    const totalH = rows * pitch - gap;
    return {
      dots: pts,
      width: Math.max(dotSize, cursorX),
      height: Math.max(dotSize, totalH),
    };
  }, [text, dotSize, gap, charGap]);

  const r = dotSize / 2;
  const pad = glow ? dotSize * 0.9 : 1;

  return (
    <svg
      width={width + pad * 2}
      height={height + pad * 2}
      viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
      className={className}
      aria-hidden="true"
    >
      {glow &&
        dots.map((d, i) => (
          <circle
            key={`g-${i}`}
            cx={d.cx}
            cy={d.cy}
            r={r * 1.65}
            fill={color}
            opacity={0.14}
          />
        ))}
      {dots.map((d, i) => (
        <circle key={`d-${i}`} cx={d.cx} cy={d.cy} r={r} fill={color} />
      ))}
    </svg>
  );
};

function clampScrollMinutes(mins: number): number {
  const snapped = Math.round(mins / STEP_MINUTES) * STEP_MINUTES;
  return Math.max(BETA_MIN_SCROLL_MINUTES, Math.min(BETA_MAX_SCROLL_MINUTES, snapped));
}

function clampManualMinutes(mins: number): number {
  if (!Number.isFinite(mins)) return BETA_MIN_SCROLL_MINUTES;
  return Math.max(BETA_MIN_SCROLL_MINUTES, Math.min(BETA_MAX_MANUAL_MINUTES, Math.round(mins)));
}

function formatShortChipMinutes(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function formatQuickDotText(mins: number): string {
  if (mins <= 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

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

function rgbStr(c: [number, number, number]): string {
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function rgbaStr(c: [number, number, number], a: number): string {
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
}

export interface BetaFocusViewProps {
  onIgnite: (durationSeconds: number, tag: SessionTag, burnTheBoats?: boolean) => boolean;
  parachuteMetrics: ParachuteMetrics;
  activeBag: OccasionBag;
  profile: ZeroProfile | null;
  sessions: SessionRecord[];
  customHashtags?: string[];
  onAddCustomHashtag?: (tag: string) => string | null;
  onOpenProfileModal: () => void;
  onOpenBagDrawer: () => void;
  onOpenTicketModal: () => void;
  onOpenMenu: () => void;
  palette?: BetaThemePalette;
  durationMinutes?: number;
  onDurationMinutesChange?: (minutes: number) => void;
  selectedTag?: SessionTag;
  onSelectedTagChange?: (tag: SessionTag) => void;
  burnBoatsArmed?: boolean;
  onBurnBoatsArmedChange?: (armed: boolean) => void;
}

const SIDE_TICK_COUNT = 37;
const ARC_TICK_COUNT = 37;

export const BetaFocusView: React.FC<BetaFocusViewProps> = ({
  onIgnite,
  parachuteMetrics,
  activeBag,
  profile,
  sessions,
  customHashtags = [],
  onAddCustomHashtag,
  onOpenProfileModal,
  onOpenBagDrawer,
  onOpenTicketModal,
  onOpenMenu,
  palette,
  durationMinutes: controlledDurationMinutes,
  onDurationMinutesChange,
  selectedTag: controlledSelectedTag,
  onSelectedTagChange,
  burnBoatsArmed: controlledBurnBoatsArmed,
  onBurnBoatsArmedChange,
}) => {
  const activePalette = palette ?? getBetaThemePalette();

  // Derive theme colors dynamically from activePalette.cardBg & activePalette.accentRgb
  const theme = useMemo(() => {
    const base = parseHexRgb(activePalette.cardBg);
    const accent = parseRgbTriplet(activePalette.accentRgb);
    const white: [number, number, number] = [255, 255, 255];
    const black: [number, number, number] = [0, 0, 0];

    return {
      base,
      accent,
      waveTop: rgbaStr(mixRgb(base, accent, 0.16), 0.96),
      waveMid: rgbaStr(mixRgb(base, accent, 0.08), 0.99),
      waveBottom: rgbStr(mixRgb(base, accent, 0.03)),
      waveRimOuter: rgbaStr(mixRgb(white, accent, 0.65), 0.1),
      waveRimMid: rgbaStr(mixRgb(white, accent, 0.5), 0.34),
      waveRimPeak: rgbaStr(mixRgb(white, accent, 0.25), 0.44),
      cardBodyTop: rgbStr(mixRgb(base, accent, 0.03)),
      cardBodyMid: rgbStr(base),
      cardBodyBottom: rgbStr(mixRgb(base, black, 0.45)),
      auraInner: rgbaStr(mixRgb(white, accent, 0.32), 0.28),
      auraMid: rgbaStr(accent, 0.09),
      ringStroke: rgbStr(mixRgb(white, accent, 0.72)),
      labelColor: rgbaStr(mixRgb(white, accent, 0.48), 0.78),
      accentText: rgbStr(mixRgb(white, accent, 0.36)),
      accentTextMuted: rgbaStr(mixRgb(white, accent, 0.36), 0.85),
      accentBtnBg: rgbStr(mixRgb(white, accent, 0.55)),
      buttonTintEnd: rgbStr(mixRgb(white, accent, 0.14)),
      buttonGlow: rgbaStr(accent, 0.32),
      holdSweep: rgbaStr(accent, 0.28),
      inkDark: rgbStr(mixRgb(base, accent, 0.1)),
      modalBg: rgbaStr(mixRgb(base, accent, 0.09), 0.96),
      modalBorder: rgbaStr(white, 0.14),
      inputFocusBorder: rgbaStr(accent, 0.75),
    };
  }, [activePalette.cardBg, activePalette.accentRgb]);

  const [internalDurationMinutes, setInternalDurationMinutes] = useState<number>(45);
  const [internalSelectedTag, setInternalSelectedTag] = useState<SessionTag>('Deep Work');
  const [internalBurnBoatsArmed, setInternalBurnBoatsArmed] = useState<boolean>(false);

  const durationMinutes = controlledDurationMinutes ?? internalDurationMinutes;
  const selectedTag = controlledSelectedTag ?? internalSelectedTag;
  const burnBoatsArmed = controlledBurnBoatsArmed ?? internalBurnBoatsArmed;

  const setDurationMinutes = useCallback(
    (next: number) => {
      setInternalDurationMinutes(next);
      onDurationMinutesChange?.(next);
    },
    [onDurationMinutesChange]
  );

  const setSelectedTag = useCallback(
    (next: SessionTag) => {
      setInternalSelectedTag(next);
      onSelectedTagChange?.(next);
    },
    [onSelectedTagChange]
  );

  const setBurnBoatsArmed = useCallback(
    (next: boolean) => {
      setInternalBurnBoatsArmed(next);
      onBurnBoatsArmedChange?.(next);
    },
    [onBurnBoatsArmedChange]
  );

  const [quickMinutes, setQuickMinutes] = useState<number>(() => getBetaQuickMinutes());

  // Modals
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualHours, setManualHours] = useState('0');
  const [manualMins, setManualMins] = useState('45');
  const [manualPlainMins, setManualPlainMins] = useState('45');
  const [manualError, setManualError] = useState('');

  const [showTagModal, setShowTagModal] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [tagError, setTagError] = useState('');

  const [showBurnModal, setShowBurnModal] = useState(false);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [editingQuick, setEditingQuick] = useState(false);
  const [quickEditInput, setQuickEditInput] = useState('45');

  // Hold-to-lock state
  const [holdProgress, setHoldProgress] = useState(0); // 0..1
  const [isHolding, setIsHolding] = useState(false);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);
  const holdCompletedRef = useRef<boolean>(false);

  // Drag ruler refs
  const lastDragMinsRef = useRef<number>(45);
  const activeRulerRef = useRef<'left' | 'right' | 'arc' | null>(null);
  const arcContainerRef = useRef<HTMLDivElement>(null);

  const durationSeconds = durationMinutes * 60;
  const isOverScrollLimit = durationMinutes > BETA_MAX_SCROLL_MINUTES;
  const clampedScrollMinutes = Math.min(BETA_MAX_SCROLL_MINUTES, Math.max(BETA_MIN_SCROLL_MINUTES, durationMinutes));
  const normalizedProgress =
    (clampedScrollMinutes - BETA_MIN_SCROLL_MINUTES) /
    (BETA_MAX_SCROLL_MINUTES - BETA_MIN_SCROLL_MINUTES);

  // Read last completed session via betaPrefs helper
  const lastSession: LastSessionSummary | null = useMemo(
    () => getLastCompletedSession(sessions),
    [sessions]
  );

  const comparison = useMemo(
    () => getEncouragingComparison(durationSeconds, lastSession),
    [durationSeconds, lastSession]
  );

  // Display formatting via betaPrefs helper (takes totalMinutes: <= 60m shows minutes, > 60m shows H:MM)
  const displayParts = useMemo(
    () => formatBetaDurationParts(durationMinutes),
    [durationMinutes]
  );

  const allTags = useMemo(
    () => mergeHashtagList(customHashtags, DEFAULT_SESSION_TAGS),
    [customHashtags]
  );

  const displayName = profile?.displayName?.trim() || 'ZERO';
  const normalizedTagSlug = `#${String(selectedTag).toLowerCase().replace(/\s+/g, '')}`;
  const bagAppsLabel = useMemo(() => {
    const names = (activeBag?.apps ?? [])
      .map((a) => a.appName?.trim())
      .filter((n): n is string => Boolean(n));
    if (names.length === 0) return 'No apps selected';
    return names.join(' · ');
  }, [activeBag]);

  const commitScrollMinutes = useCallback((nextRaw: number) => {
    const next = clampScrollMinutes(nextRaw);
    if (next !== lastDragMinsRef.current) {
      const prev = lastDragMinsRef.current;
      lastDragMinsRef.current = next;
      setDurationMinutes(next);
      if (next % 60 === 0 && prev % 60 !== 0) {
        haptics.thud();
      } else {
        const pct =
          (next - BETA_MIN_SCROLL_MINUTES) /
          (BETA_MAX_SCROLL_MINUTES - BETA_MIN_SCROLL_MINUTES);
        haptics.tick(720 + pct * 360);
      }
    }
  }, [setDurationMinutes]);

  const handleSliderKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? STEP_MINUTES * 3 : STEP_MINUTES;
      let next: number | null = null;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        next = durationMinutes + step;
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        next = durationMinutes - step;
      } else if (e.key === 'PageUp') {
        next = durationMinutes + STEP_MINUTES * 3;
      } else if (e.key === 'PageDown') {
        next = durationMinutes - STEP_MINUTES * 3;
      } else if (e.key === 'Home') {
        next = BETA_MIN_SCROLL_MINUTES;
      } else if (e.key === 'End') {
        next = BETA_MAX_SCROLL_MINUTES;
      }
      if (next !== null) {
        e.preventDefault();
        commitScrollMinutes(next);
      }
    },
    [commitScrollMinutes, durationMinutes]
  );

  // Escape key dismissal for open modals
  useEffect(() => {
    if (!showManualModal && !showTagModal && !showBurnModal && !showQuickModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showQuickModal) setShowQuickModal(false);
      else if (showBurnModal) setShowBurnModal(false);
      else if (showTagModal) setShowTagModal(false);
      else if (showManualModal) setShowManualModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showManualModal, showTagModal, showBurnModal, showQuickModal]);

  // Keep lastDragMinsRef synced when duration changes externally (modal / chip)
  useEffect(() => {
    lastDragMinsRef.current = durationMinutes;
  }, [durationMinutes]);

  // Vertical ruler drag (left & right synced)
  const handleVerticalRulerPointerDown = (
    side: 'left' | 'right',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activeRulerRef.current = side;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = 1 - Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    commitScrollMinutes(
      BETA_MIN_SCROLL_MINUTES + ratio * (BETA_MAX_SCROLL_MINUTES - BETA_MIN_SCROLL_MINUTES)
    );
  };

  const handleVerticalRulerPointerMove = (
    side: 'left' | 'right',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (activeRulerRef.current !== side) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = 1 - Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    commitScrollMinutes(
      BETA_MIN_SCROLL_MINUTES + ratio * (BETA_MAX_SCROLL_MINUTES - BETA_MIN_SCROLL_MINUTES)
    );
  };

  const handleRulerPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activeRulerRef.current = null;
  };

  // Curved center arc ruler drag
  const handleArcPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = (arcContainerRef.current ?? e.currentTarget).getBoundingClientRect();
    const padX = rect.width * 0.12;
    const usableW = Math.max(1, rect.width - padX * 2);
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left - padX) / usableW));
    commitScrollMinutes(
      BETA_MIN_SCROLL_MINUTES + ratio * (BETA_MAX_SCROLL_MINUTES - BETA_MIN_SCROLL_MINUTES)
    );
  };

  const handleArcPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    activeRulerRef.current = 'arc';
    handleArcPointer(e);
  };

  const handleArcPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeRulerRef.current !== 'arc') return;
    handleArcPointer(e);
  };

  // Hold-to-lock (3000ms RAF)
  const cancelHold = useCallback(() => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    if (!holdCompletedRef.current) {
      haptics.stopHoldCharge();
    }
    setIsHolding(false);
    setHoldProgress(0);
    holdCompletedRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      if (holdRafRef.current !== null) {
        cancelAnimationFrame(holdRafRef.current);
      }
      haptics.stopHoldCharge();
    };
  }, []);

  const handleHoldStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isHolding) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    holdCompletedRef.current = false;
    holdStartRef.current = performance.now();
    setIsHolding(true);
    setHoldProgress(0);
    haptics.startHoldCharge();

    const step = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);

      if (pct >= 1) {
        holdCompletedRef.current = true;
        holdRafRef.current = null;
        haptics.lockEngaged();
        setIsHolding(false);
        setHoldProgress(0);

        const effectiveSeconds = burnBoatsArmed
          ? Math.min(durationSeconds, MAX_BURN_BOATS_MINUTES * 60)
          : durationSeconds;
        const started = onIgnite(effectiveSeconds, selectedTag, burnBoatsArmed);
        if (started) {
          setBurnBoatsArmed(false);
        }
        return;
      }

      holdRafRef.current = requestAnimationFrame(step);
    };

    holdRafRef.current = requestAnimationFrame(step);
  };

  const handleHoldEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!holdCompletedRef.current) {
      cancelHold();
    }
  };

  // Manual Duration Modal helpers
  const openManualModal = () => {
    haptics.tick(860);
    const h = Math.floor(durationMinutes / 60);
    const m = durationMinutes % 60;
    setManualHours(String(h));
    setManualMins(String(m));
    setManualPlainMins(String(durationMinutes));
    setManualError('');
    setShowManualModal(true);
  };

  const handleApplyManualDuration = () => {
    const parsedH = parseInt(manualHours || '0', 10);
    const parsedM = parseInt(manualMins || '0', 10);
    const total = (Number.isFinite(parsedH) ? parsedH : 0) * 60 + (Number.isFinite(parsedM) ? parsedM : 0);
    if (!Number.isFinite(total) || total < BETA_MIN_SCROLL_MINUTES) {
      setManualError(`Minimum duration is ${BETA_MIN_SCROLL_MINUTES} minutes.`);
      return;
    }
    if (total > BETA_MAX_MANUAL_MINUTES) {
      setManualError(`Maximum duration is ${BETA_MAX_MANUAL_MINUTES / 60} hours (${BETA_MAX_MANUAL_MINUTES}m).`);
      return;
    }
    const clamped = clampManualMinutes(total);
    if (burnBoatsArmed && clamped > MAX_BURN_BOATS_MINUTES) {
      setBurnBoatsArmed(false);
    }
    setDurationMinutes(clamped);
    haptics.thud();
    setShowManualModal(false);
  };

  const handlePlainMinutesChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    setManualPlainMins(digits);
    setManualError('');
    const num = parseInt(digits || '0', 10);
    if (Number.isFinite(num)) {
      setManualHours(String(Math.floor(num / 60)));
      setManualMins(String(num % 60));
    }
  };

  const handleHMChange = (nextHStr: string, nextMStr: string) => {
    const hClean = nextHStr.replace(/[^0-9]/g, '');
    const mClean = nextMStr.replace(/[^0-9]/g, '');
    setManualHours(hClean);
    setManualMins(mClean);
    setManualError('');
    const total = (parseInt(hClean || '0', 10) || 0) * 60 + (parseInt(mClean || '0', 10) || 0);
    setManualPlainMins(String(total));
  };

  // Tag Picker Modal helpers
  const handleAddTag = () => {
    const clean = normalizeCustomHashtag(newTagInput);
    if (!clean) {
      setTagError('Enter a short tag name (letters or numbers).');
      return;
    }
    const saved = onAddCustomHashtag ? onAddCustomHashtag(clean) : clean;
    const chosen = saved || clean;
    setSelectedTag(chosen);
    setNewTagInput('');
    setTagError('');
    haptics.thud();
    setShowTagModal(false);
  };

  // Burn Boats Modal helpers
  const handleConfirmBurnBoats = () => {
    if (burnBoatsArmed) {
      setBurnBoatsArmed(false);
      haptics.tick(640);
      setShowBurnModal(false);
      return;
    }
    if (durationMinutes > MAX_BURN_BOATS_MINUTES) {
      setDurationMinutes(MAX_BURN_BOATS_MINUTES);
    }
    setBurnBoatsArmed(true);
    haptics.thud();
    setShowBurnModal(false);
  };

  // Quick Toggle Modal helpers
  const openQuickModal = () => {
    haptics.tick(840);
    setQuickEditInput(String(quickMinutes));
    setEditingQuick(false);
    setShowQuickModal(true);
  };

  const handleSaveQuickMinutes = () => {
    const parsed = parseInt(quickEditInput || '0', 10);
    const clamped = clampManualMinutes(parsed || quickMinutes);
    setBetaQuickMinutes(clamped);
    setQuickMinutes(clamped);
    setQuickEditInput(String(clamped));
    setEditingQuick(false);
    haptics.thud();
  };

  const handleConfirmQuickStart = () => {
    haptics.lockEngaged();
    setShowQuickModal(false);
    onIgnite(quickMinutes * 60, selectedTag, false);
  };

  const remainingHoldSec = Math.max(0, (1 - holdProgress) * (HOLD_DURATION_MS / 1000));

  // Precompute arc tick geometry centered along the wave crest
  const arcTicks = useMemo(() => {
    const cx = 195;
    const cy = 228;
    const rOuter = 176;
    const startDeg = -132;
    const endDeg = -48;
    return Array.from({ length: ARC_TICK_COUNT }, (_, idx) => {
      const t = idx / (ARC_TICK_COUNT - 1);
      const deg = startDeg + t * (endDeg - startDeg);
      const rad = (deg * Math.PI) / 180;
      const isMajor = idx % 6 === 0;
      const rInner = isMajor ? rOuter - 12 : rOuter - 7;
      const isPassed = t <= normalizedProgress + 0.001;
      const isNearest = Math.abs(t - normalizedProgress) < 1 / (ARC_TICK_COUNT * 1.4);
      return {
        x1: cx + Math.cos(rad) * rInner,
        y1: cy + Math.sin(rad) * rInner,
        x2: cx + Math.cos(rad) * rOuter,
        y2: cy + Math.sin(rad) * rOuter,
        isMajor,
        isPassed,
        isNearest,
        t,
      };
    });
  }, [normalizedProgress]);

  const activeArcAngle = (-132 + normalizedProgress * 84) * (Math.PI / 180);
  const activeArcDotX = 195 + Math.cos(activeArcAngle) * 182;
  const activeArcDotY = 228 + Math.sin(activeArcAngle) * 182;

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col justify-between relative overflow-hidden select-none text-white font-sans"
      style={{
        background: activePalette.heroGradient,
      }}
    >
      {/* Subtle atmospheric aura column behind the hero numeral */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[260px] h-[340px] opacity-30"
        style={{
          background: `radial-gradient(ellipse 58% 68% at 50% 42%, ${theme.auraInner} 0%, ${theme.auraMid} 54%, transparent 80%)`,
        }}
      />

      {/* Top Bar */}
      <header
        className="relative z-20 px-6 flex items-center justify-between"
        style={{ paddingTop: 'calc(var(--zero-safe-top, 0px) + 14px)' }}
      >
        <button
          type="button"
          onClick={() => {
            haptics.tick(780);
            onOpenProfileModal();
          }}
          className="text-[19px] font-bold tracking-[0.06em] uppercase text-white/95 hover:text-white active:opacity-75 transition-opacity truncate max-w-[70%] text-left"
          aria-label="Open profile"
        >
          {displayName}
        </button>

        <button
          type="button"
          onClick={() => {
            haptics.tick(880);
            onOpenMenu();
          }}
          className="w-11 h-11 rounded-full bg-white/[0.11] hover:bg-white/[0.18] active:scale-95 border border-white/[0.16] backdrop-blur-md flex items-center justify-center transition-all cursor-pointer shrink-0"
          aria-label="Open menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="6" cy="12" r="1.9" />
            <circle cx="12" cy="12" r="1.9" />
            <circle cx="18" cy="12" r="1.9" />
          </svg>
        </button>
      </header>

      {/* Hero Section with Left & Right Vertical Synced Tick Rulers */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-10 pt-2 pb-1 min-h-[250px]">
        {/* Left Vertical Tick Ruler */}
        <div
          role="slider"
          aria-label="Adjust focus duration"
          aria-valuemin={BETA_MIN_SCROLL_MINUTES}
          aria-valuemax={BETA_MAX_SCROLL_MINUTES}
          aria-valuenow={clampedScrollMinutes}
          tabIndex={0}
          onKeyDown={handleSliderKeyDown}
          onPointerDown={(e) => handleVerticalRulerPointerDown('left', e)}
          onPointerMove={(e) => handleVerticalRulerPointerMove('left', e)}
          onPointerUp={handleRulerPointerUp}
          onPointerCancel={handleRulerPointerUp}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-[220px] flex flex-col items-start justify-between py-2 pl-2 cursor-ns-resize touch-none"
        >
          {Array.from({ length: SIDE_TICK_COUNT }, (_, idx) => {
            const reversedRatio = 1 - idx / (SIDE_TICK_COUNT - 1);
            const isMajor = idx % 6 === 0;
            const isActive = Math.abs(reversedRatio - normalizedProgress) < 1 / (SIDE_TICK_COUNT * 1.15);
            const isFilled = reversedRatio <= normalizedProgress + 0.001;
            return (
              <span
                key={`l-${idx}`}
                className="block rounded-full transition-all duration-75"
                style={{
                  width: isActive ? 22 : isMajor ? 14 : 8,
                  height: isActive ? 2.5 : isMajor ? 1.5 : 1,
                  backgroundColor: isActive
                    ? '#FFFFFF'
                    : isFilled
                    ? 'rgba(255,255,255,0.52)'
                    : 'rgba(255,255,255,0.20)',
                  boxShadow: isActive ? '0 0 10px rgba(255,255,255,0.85)' : undefined,
                }}
              />
            );
          })}
        </div>

        {/* Right Vertical Tick Ruler */}
        <div
          role="slider"
          aria-label="Adjust focus duration"
          aria-valuemin={BETA_MIN_SCROLL_MINUTES}
          aria-valuemax={BETA_MAX_SCROLL_MINUTES}
          aria-valuenow={clampedScrollMinutes}
          tabIndex={0}
          onKeyDown={handleSliderKeyDown}
          onPointerDown={(e) => handleVerticalRulerPointerDown('right', e)}
          onPointerMove={(e) => handleVerticalRulerPointerMove('right', e)}
          onPointerUp={handleRulerPointerUp}
          onPointerCancel={handleRulerPointerUp}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-12 h-[220px] flex flex-col items-end justify-between py-2 pr-2 cursor-ns-resize touch-none"
        >
          {Array.from({ length: SIDE_TICK_COUNT }, (_, idx) => {
            const reversedRatio = 1 - idx / (SIDE_TICK_COUNT - 1);
            const isMajor = idx % 6 === 0;
            const isActive = Math.abs(reversedRatio - normalizedProgress) < 1 / (SIDE_TICK_COUNT * 1.15);
            const isFilled = reversedRatio <= normalizedProgress + 0.001;
            return (
              <span
                key={`r-${idx}`}
                className="block rounded-full transition-all duration-75"
                style={{
                  width: isActive ? 22 : isMajor ? 14 : 8,
                  height: isActive ? 2.5 : isMajor ? 1.5 : 1,
                  backgroundColor: isActive
                    ? '#FFFFFF'
                    : isFilled
                    ? 'rgba(255,255,255,0.52)'
                    : 'rgba(255,255,255,0.20)',
                  boxShadow: isActive ? '0 0 10px rgba(255,255,255,0.85)' : undefined,
                }}
              />
            );
          })}
        </div>

        {/* Hero Dot-Matrix Numeral (tap to enter manual duration including >4h) */}
        <button
          type="button"
          onClick={openManualModal}
          className="group flex flex-col items-center justify-center focus:outline-none active:scale-[0.98] transition-transform cursor-pointer"
          aria-label={`Focus duration ${
            durationMinutes <= 60
              ? `${durationMinutes} ${displayParts.label.toLowerCase()}`
              : displayParts.label
          }. Tap to edit manually.`}
        >
          <div className="flex items-center justify-center">
            <DotMatrixText
              text={displayParts.primary}
              dotSize={displayParts.primary.length >= 4 ? 6.5 : 8.5}
              gap={displayParts.primary.length >= 4 ? 2.2 : 2.8}
              charGap={displayParts.primary.length >= 4 ? 8 : 12}
              color="#FFFFFF"
              glow
            />
          </div>
          <span className="mt-2.5 text-[15px] font-medium tracking-[0.01em] text-white/90">
            {displayParts.label}
          </span>
          {isOverScrollLimit && (
            <span
              className="mt-1 text-[10px] font-semibold tracking-[0.12em] uppercase"
              style={{ color: theme.accentTextMuted }}
            >
              Manual · Tap to adjust
            </span>
          )}
        </button>

        {/* Encouraging Comparison Pill */}
        <div className="mt-3.5 px-3.5 py-1.5 rounded-full bg-white/[0.11] border border-white/[0.16] backdrop-blur-md flex items-center gap-1.5 max-w-[280px]">
          {comparison.direction !== 'up' && (
            <TrendingUp size={13} className="text-white/90 shrink-0" />
          )}
          <span className="text-[12px] font-medium text-white/90 truncate">
            {comparison.label}
          </span>
        </div>

        {/* Subtle one-tap Last session chip */}
        {lastSession && (
          <button
            type="button"
            onClick={() => {
              const mins = clampManualMinutes(lastSession.durationMinutes);
              setDurationMinutes(mins);
              haptics.thud();
            }}
            className="mt-2 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.09] text-[11px] font-medium text-white/65 hover:text-white/90 transition-colors cursor-pointer"
          >
            Last session: {formatShortChipMinutes(lastSession.durationMinutes)}
          </button>
        )}
      </section>

      {/* Organic Curved Wave + Arc Ruler + Dark Navy-Obsidian Bottom Card */}
      <section className="relative z-10 w-full flex flex-col">
        {/* Curved Center Arc Ruler + Wave Transition SVG */}
        <div
          ref={arcContainerRef}
          role="slider"
          aria-label="Scroll arc ruler to adjust focus duration"
          aria-valuemin={BETA_MIN_SCROLL_MINUTES}
          aria-valuemax={BETA_MAX_SCROLL_MINUTES}
          aria-valuenow={clampedScrollMinutes}
          tabIndex={0}
          onKeyDown={handleSliderKeyDown}
          onPointerDown={handleArcPointerDown}
          onPointerMove={handleArcPointerMove}
          onPointerUp={handleRulerPointerUp}
          onPointerCancel={handleRulerPointerUp}
          className="relative w-full h-[96px] -mb-[1px] cursor-ew-resize touch-none"
        >
          <svg
            viewBox="0 0 390 110"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="betaWaveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={theme.waveTop} />
                <stop offset="55%" stopColor={theme.waveMid} />
                <stop offset="100%" stopColor={theme.waveBottom} />
              </linearGradient>
              <linearGradient id="betaWaveRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={theme.waveRimOuter} />
                <stop offset="28%" stopColor={theme.waveRimMid} />
                <stop offset="50%" stopColor={theme.waveRimPeak} />
                <stop offset="72%" stopColor={theme.waveRimMid} />
                <stop offset="100%" stopColor={theme.waveRimOuter} />
              </linearGradient>
            </defs>

            {/* Curved wave contour matching reference mockup */}
            <path
              d="M 0,68 C 52,66 74,92 126,90 C 174,88 188,60 236,52 C 282,44 308,64 344,44 C 364,32 378,24 390,22 L 390,112 L 0,112 Z"
              fill="url(#betaWaveFill)"
            />
            <path
              d="M 0,68 C 52,66 74,92 126,90 C 174,88 188,60 236,52 C 282,44 308,64 344,44 C 364,32 378,24 390,22"
              fill="none"
              stroke="url(#betaWaveRim)"
              strokeWidth="1.2"
            />
          </svg>

          {/* Curved center arc tick marks (proportional SVG so ticks stay crisp) */}
          <svg
            viewBox="0 0 390 110"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {arcTicks.map((tk, i) => (
              <line
                key={`arc-${i}`}
                x1={tk.x1}
                y1={tk.y1}
                x2={tk.x2}
                y2={tk.y2}
                stroke={
                  tk.isNearest
                    ? '#FFFFFF'
                    : tk.isPassed
                    ? 'rgba(255,255,255,0.62)'
                    : 'rgba(255,255,255,0.22)'
                }
                strokeWidth={tk.isNearest ? 2.2 : tk.isMajor ? 1.4 : 0.9}
                strokeLinecap="round"
              />
            ))}
            {/* Active glowing dot tracking the arc */}
            <circle cx={activeArcDotX} cy={activeArcDotY} r={6} fill="#FFFFFF" opacity={0.22} />
            <circle cx={activeArcDotX} cy={activeArcDotY} r={2.8} fill="#FFFFFF" />
          </svg>
        </div>

        {/* Dark Card Body */}
        <div
          className="relative w-full overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${theme.cardBodyTop} 0%, ${theme.cardBodyMid} 56%, ${theme.cardBodyBottom} 100%)`,
            paddingBottom: 'calc(var(--zero-safe-bottom, 0px) + 88px)',
          }}
        >
          {/* Subtle radial concentric rings texture behind 3-column metrics */}
          <svg
            aria-hidden="true"
            viewBox="0 0 390 220"
            className="pointer-events-none absolute inset-x-0 top-6 w-full h-[220px] opacity-[0.12]"
          >
            {[58, 92, 126, 160, 194, 228].map((radius) => (
              <circle
                key={radius}
                cx="195"
                cy="108"
                r={radius}
                fill="none"
                stroke={theme.ringStroke}
                strokeWidth="0.7"
                strokeDasharray="2 5"
              />
            ))}
          </svg>

          {/* Info Row: FOCUS TAG & IN BAGS */}
          <div className="relative z-10 px-6 pt-1 pb-5 flex items-end justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                setTagError('');
                setShowTagModal(true);
              }}
              className="text-left min-w-0 group cursor-pointer active:opacity-75 transition-opacity"
            >
              <div
                className="text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: theme.labelColor }}
              >
                FOCUS TAG
              </div>
              <div className="mt-1 text-[17px] font-semibold text-white truncate">
                {normalizedTagSlug}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                onOpenBagDrawer();
              }}
              className="text-right min-w-0 max-w-[54%] group cursor-pointer active:opacity-75 transition-opacity"
            >
              <div
                className="text-[10px] font-semibold tracking-[0.14em] uppercase"
                style={{ color: theme.labelColor }}
              >
                IN BAGS
              </div>
              <div className="mt-1 text-[13px] font-medium text-white/75 group-hover:text-white truncate">
                {bagAppsLabel}
              </div>
            </button>
          </div>

          {/* Three-Column Action / Metrics Row */}
          <div className="relative z-10 px-4 py-3 grid grid-cols-3 items-center gap-2">
            {/* Column 1: Monk Mode */}
            <button
              type="button"
              onClick={() => {
                haptics.tick(760);
                setShowBurnModal(true);
              }}
              className="flex flex-col items-center justify-center py-2 px-1 rounded-2xl hover:bg-white/[0.04] active:scale-95 transition-all cursor-pointer"
            >
              <div className="h-[34px] flex items-center justify-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                    burnBoatsArmed
                      ? 'bg-amber-400/20 border-amber-300/60 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.38)]'
                      : 'bg-white/[0.06] border-white/[0.12] text-white/85'
                  }`}
                >
                  <Flame size={18} />
                </div>
              </div>
              <span
                className={`mt-2 text-[11px] font-medium tracking-[0.01em] ${
                  burnBoatsArmed ? 'text-amber-200' : ''
                }`}
                style={burnBoatsArmed ? undefined : { color: theme.labelColor }}
              >
                {burnBoatsArmed ? 'Monk Armed' : 'Monk Mode'}
              </span>
            </button>

            {/* Column 2: Quick Toggle Preset */}
            <button
              type="button"
              onClick={openQuickModal}
              className="flex flex-col items-center justify-center py-2 px-1 rounded-2xl hover:bg-white/[0.04] active:scale-95 transition-all cursor-pointer"
            >
              <div className="h-[34px] flex items-center justify-center">
                <DotMatrixText
                  text={formatQuickDotText(quickMinutes)}
                  dotSize={3.4}
                  gap={1.1}
                  charGap={4.5}
                  color="#FFFFFF"
                />
              </div>
              <span
                className="mt-2 text-[11px] font-medium"
                style={{ color: theme.labelColor }}
              >
                Quick Focus
              </span>
            </button>

            {/* Column 3: Credits Left */}
            <button
              type="button"
              onClick={() => {
                haptics.tick(820);
                onOpenTicketModal();
              }}
              className="flex flex-col items-center justify-center py-2 px-1 rounded-2xl hover:bg-white/[0.04] active:scale-95 transition-all cursor-pointer"
            >
              <div className="h-[34px] flex items-center justify-center">
                <DotMatrixText
                  text={String(Math.max(0, parachuteMetrics.currentBalance))}
                  dotSize={3.4}
                  gap={1.1}
                  charGap={4.5}
                  color="#FFFFFF"
                />
              </div>
              <span
                className="mt-2 text-[11px] font-medium"
                style={{ color: theme.labelColor }}
              >
                Credits Left
              </span>
            </button>
          </div>

          {/* Classic UI 3-Second Hold-to-Lock Button */}
          <div className="relative z-10 px-6 pt-5 pb-2">
            <button
              type="button"
              aria-label={
                burnBoatsArmed
                  ? 'Hold 3 seconds to lock in Monk Mode'
                  : 'Hold 3 seconds to lock'
              }
              onPointerDown={handleHoldStart as unknown as React.PointerEventHandler<HTMLButtonElement>}
              onPointerUp={handleHoldEnd as unknown as React.PointerEventHandler<HTMLButtonElement>}
              onPointerCancel={handleHoldEnd as unknown as React.PointerEventHandler<HTMLButtonElement>}
              onPointerLeave={handleHoldEnd as unknown as React.PointerEventHandler<HTMLButtonElement>}
              className="relative w-full h-14 rounded-full overflow-hidden select-none touch-none cursor-pointer transition-transform duration-100 active:scale-[0.985] flex items-center justify-center"
              style={{
                background: burnBoatsArmed
                  ? 'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)'
                  : `linear-gradient(135deg, #ffffff 0%, ${theme.buttonTintEnd} 100%)`,
                boxShadow: burnBoatsArmed
                  ? '0 10px 28px rgba(245, 158, 11, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.7)'
                  : `0 10px 28px ${theme.buttonGlow}, inset 0 1px 0 rgba(255, 255, 255, 0.9)`,
              }}
            >
              {/* Hold progress fill sweep */}
              <div
                aria-hidden="true"
                className="absolute inset-0 origin-left pointer-events-none"
                style={{
                  transform: `scaleX(${holdProgress})`,
                  willChange: isHolding ? 'transform' : 'auto',
                  opacity: isHolding ? 0.96 : 0,
                  background: burnBoatsArmed
                    ? 'linear-gradient(90deg, rgba(217, 119, 6, 0.38) 0%, rgba(255, 251, 235, 0.65) 100%)'
                    : `linear-gradient(90deg, ${theme.holdSweep} 0%, rgba(255, 255, 255, 0.62) 100%)`,
                  transition: 'opacity 0.12s ease',
                }}
              >
                {isHolding && (
                  <div
                    aria-hidden="true"
                    className="zn-hold-sheen absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  />
                )}
              </div>

              <div
                className="relative z-10 flex items-center justify-center gap-2 font-semibold text-sm"
                style={{ color: burnBoatsArmed ? '#181205' : theme.inkDark }}
              >
                {isHolding ? (
                  <>
                    <Flame size={18} strokeWidth={1.9} />
                    <span>
                      Arming...{' '}
                      <span className="font-mono tabular-nums">
                        {remainingHoldSec.toFixed(1)}s
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    {burnBoatsArmed ? (
                      <Flame size={18} strokeWidth={1.9} />
                    ) : (
                      <ShieldAlert size={18} strokeWidth={1.9} />
                    )}
                    <span>
                      {burnBoatsArmed ? 'Hold 3s · Monk Mode' : 'Hold 3s to Lock'}
                    </span>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Manual Duration Input Modal (allows > 4h up to 24h) */}
      {showManualModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-manual-duration-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/65 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowManualModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-5"
            style={{
              background: theme.modalBg,
              border: `1px solid ${theme.modalBorder}`,
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 id="beta-manual-duration-title" className="text-base font-bold text-white">
                  Custom Duration
                </h3>
                <p className="text-xs mt-0.5" style={{ color: theme.labelColor }}>
                  Dial scrolls up to 4h · type up to 24h here
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span
                  className="text-[10px] font-semibold tracking-[0.12em] uppercase"
                  style={{ color: theme.labelColor }}
                >
                  Hours
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={24}
                  value={manualHours}
                  onChange={(e) => handleHMChange(e.target.value, manualMins)}
                  className="mt-1.5 w-full rounded-2xl bg-white/[0.07] border border-white/[0.14] px-4 py-3 text-xl font-bold text-white tabular-nums focus:outline-none"
                  style={{ outlineColor: theme.inputFocusBorder }}
                />
              </label>
              <label className="block">
                <span
                  className="text-[10px] font-semibold tracking-[0.12em] uppercase"
                  style={{ color: theme.labelColor }}
                >
                  Minutes
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  value={manualMins}
                  onChange={(e) => handleHMChange(manualHours, e.target.value)}
                  className="mt-1.5 w-full rounded-2xl bg-white/[0.07] border border-white/[0.14] px-4 py-3 text-xl font-bold text-white tabular-nums focus:outline-none"
                  style={{ outlineColor: theme.inputFocusBorder }}
                />
              </label>
            </div>

            <label className="block">
              <span
                className="text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{ color: theme.labelColor }}
              >
                Or Total Minutes (5 – {BETA_MAX_MANUAL_MINUTES})
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={BETA_MIN_SCROLL_MINUTES}
                max={BETA_MAX_MANUAL_MINUTES}
                value={manualPlainMins}
                onChange={(e) => handlePlainMinutesChange(e.target.value)}
                className="mt-1.5 w-full rounded-2xl bg-white/[0.07] border border-white/[0.14] px-4 py-2.5 text-sm font-semibold text-white tabular-nums focus:outline-none"
                style={{ outlineColor: theme.inputFocusBorder }}
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              {[30, 60, 120, 240, 360, 480].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setManualHours(String(Math.floor(preset / 60)));
                    setManualMins(String(preset % 60));
                    setManualPlainMins(String(preset));
                    setManualError('');
                  }}
                  className="py-1.5 px-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.10] text-xs font-medium text-white/90 text-center cursor-pointer"
                >
                  {formatShortChipMinutes(preset)}
                </button>
              ))}
            </div>

            {manualError && (
              <p className="text-xs text-rose-300">{manualError}</p>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="flex-1 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/80 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyManualDuration}
                className="flex-1 py-3 rounded-2xl bg-white hover:bg-white/90 text-xs font-bold cursor-pointer"
                style={{ color: theme.inkDark }}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Focus Tag Picker Modal */}
      {showTagModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-tag-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/65 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowTagModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4"
            style={{
              background: theme.modalBg,
              border: `1px solid ${theme.modalBorder}`,
            }}
          >
            <div className="flex items-center justify-between">
              <h3 id="beta-tag-modal-title" className="text-base font-bold text-white">
                Select Focus Tag
              </h3>
              <button
                type="button"
                onClick={() => setShowTagModal(false)}
                className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto py-1">
              {allTags.map((tag) => {
                const isSelected = String(selectedTag).toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSelectedTag(tag);
                      haptics.tick(900);
                      setShowTagModal(false);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-white border-white'
                        : 'bg-white/[0.07] text-white/85 border-white/[0.12] hover:bg-white/[0.14]'
                    }`}
                    style={isSelected ? { color: theme.inkDark } : undefined}
                  >
                    <span>#{tag.toLowerCase().replace(/\s+/g, '')}</span>
                    {isSelected && <Check size={12} />}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-white/[0.08] space-y-2">
              <span
                className="text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{ color: theme.labelColor }}
              >
                Add Custom Tag
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => {
                    setNewTagInput(e.target.value);
                    setTagError('');
                  }}
                  placeholder="e.g. Writing"
                  maxLength={24}
                  className="flex-1 rounded-2xl bg-white/[0.07] border border-white/[0.14] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
                  style={{ outlineColor: theme.inputFocusBorder }}
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-3.5 py-2.5 rounded-2xl hover:brightness-110 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                  style={{
                    backgroundColor: theme.accentBtnBg,
                    color: theme.inkDark,
                  }}
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
              {tagError && <p className="text-xs text-rose-300">{tagError}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Monk Mode Confirmation Modal */}
      {showBurnModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-monk-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/65 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowBurnModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4"
            style={{
              background: theme.modalBg,
              border: `1px solid ${theme.modalBorder}`,
            }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-400/18 border border-amber-300/40 text-amber-200 flex items-center justify-center shrink-0">
                <Flame size={20} />
              </div>
              <div>
                <h3 id="beta-monk-modal-title" className="text-base font-bold text-white">
                  {burnBoatsArmed ? 'Disarm Monk Mode?' : 'Monk Mode'}
                </h3>
                <p className="text-xs text-amber-200/80">Max 4 hours · Zero early exits</p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-white/75">
              {burnBoatsArmed
                ? 'Turning this off restores normal Escape Credit emergency exits before you lock.'
                : 'When armed, Escape Credits are blocked for the entire session — there is no early exit until the timer finishes.'}
            </p>

            {!burnBoatsArmed && durationMinutes > MAX_BURN_BOATS_MINUTES && (
              <div className="rounded-2xl bg-amber-500/12 border border-amber-400/30 px-3.5 py-2.5 text-[11px] text-amber-100">
                Your current duration ({formatShortChipMinutes(durationMinutes)}) exceeds the 4h limit. Confirming will clamp it to 4h.
              </div>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowBurnModal(false)}
                className="flex-1 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/80 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBurnBoats}
                className={`flex-1 py-3 rounded-2xl text-xs font-bold cursor-pointer ${
                  burnBoatsArmed
                    ? 'bg-white hover:bg-white/90'
                    : 'bg-amber-400 text-[#181205] hover:bg-amber-300'
                }`}
                style={burnBoatsArmed ? { color: theme.inkDark } : undefined}
              >
                {burnBoatsArmed ? 'Turn Off' : 'Arm Monk Mode'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Toggle Confirmation + Edit Saved Time Modal */}
      {showQuickModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="beta-quick-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/65 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowQuickModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4"
            style={{
              background: theme.modalBg,
              border: `1px solid ${theme.modalBorder}`,
            }}
          >
            <div className="flex items-center justify-between">
              <h3 id="beta-quick-modal-title" className="text-base font-bold text-white">
                Quick Focus
              </h3>
              <button
                type="button"
                onClick={() => setShowQuickModal(false)}
                className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-white/70 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            {!editingQuick ? (
              <>
                <p className="text-sm text-white/85">
                  Start a{' '}
                  <span className="font-bold text-white">
                    {formatShortChipMinutes(quickMinutes)}
                  </span>{' '}
                  quick focus session tagged{' '}
                  <span className="font-semibold" style={{ color: theme.accentText }}>
                    {normalizedTagSlug}
                  </span>
                  ?
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setQuickEditInput(String(quickMinutes));
                    setEditingQuick(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium hover:text-white cursor-pointer transition-colors"
                  style={{ color: theme.accentTextMuted }}
                >
                  <Edit3 size={13} />
                  Edit saved time
                </button>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickModal(false)}
                    className="flex-1 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/80 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmQuickStart}
                    className="flex-1 py-3 rounded-2xl bg-white hover:bg-white/90 text-xs font-bold cursor-pointer"
                    style={{ color: theme.inkDark }}
                  >
                    Confirm
                  </button>
                </div>
              </>
            ) : (
              <>
                <label className="block">
                  <span
                    className="text-[10px] font-semibold tracking-[0.12em] uppercase"
                    style={{ color: theme.labelColor }}
                  >
                    Saved Quick Minutes ({BETA_MIN_SCROLL_MINUTES} – {BETA_MAX_MANUAL_MINUTES})
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={BETA_MIN_SCROLL_MINUTES}
                    max={BETA_MAX_MANUAL_MINUTES}
                    value={quickEditInput}
                    onChange={(e) => setQuickEditInput(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl bg-white/[0.07] border border-white/[0.14] px-4 py-3 text-lg font-bold text-white tabular-nums focus:outline-none"
                    style={{ outlineColor: theme.inputFocusBorder }}
                  />
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {[15, 25, 45, 60, 90, 120].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuickEditInput(String(preset))}
                      className="py-1.5 px-2 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.10] text-xs font-medium text-white/90 text-center cursor-pointer"
                    >
                      {formatShortChipMinutes(preset)}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingQuick(false)}
                    className="flex-1 py-3 rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-white/80 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveQuickMinutes}
                    className="flex-1 py-3 rounded-2xl bg-white hover:bg-white/90 text-xs font-bold cursor-pointer"
                    style={{ color: theme.inkDark }}
                  >
                    Save Preset
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
