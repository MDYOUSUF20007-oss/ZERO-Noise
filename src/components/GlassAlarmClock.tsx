import React, { useId } from 'react';
import { hexToRgba } from '../utils/themes';

interface GlassAlarmClockProps {
  remainingSeconds: number;
  activeAccent: string;
  isLightMode?: boolean;
  isBrutalist?: boolean;
  isBrutalistNight?: boolean;
  isMaterial?: boolean;
  isMaterialDark?: boolean;
}

// Standard 7-segment bitmask: [a, b, c, d, e, f, g]
//   aaa
//  f   b
//   ggg
//  e   c
//   ddd
const SEGMENT_MAP: Record<string, [boolean, boolean, boolean, boolean, boolean, boolean, boolean]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
};

// Chamfered 7-segment polygons in a 52x88 viewBox
const SEGMENT_PATHS: string[] = [
  // a (top horizontal)
  'M 10,6 L 14,2 L 38,2 L 42,6 L 38,10 L 14,10 Z',
  // b (top-right vertical)
  'M 44,8 L 48,12 L 48,38 L 44,42 L 40,38 L 40,12 Z',
  // c (bottom-right vertical)
  'M 44,46 L 48,50 L 48,76 L 44,80 L 40,76 L 40,50 Z',
  // d (bottom horizontal)
  'M 10,82 L 14,78 L 38,78 L 42,82 L 38,86 L 14,86 Z',
  // e (bottom-left vertical)
  'M 8,46 L 12,50 L 12,76 L 8,80 L 4,76 L 4,50 Z',
  // f (top-left vertical)
  'M 8,8 L 12,12 L 12,38 L 8,42 L 4,38 L 4,12 Z',
  // g (middle horizontal)
  'M 10,44 L 14,40 L 38,40 L 42,44 L 38,48 L 14,48 Z',
];

interface GlassDigitProps {
  char: string;
  litGradId: string;
  unlitFill: string;
  litStroke: string;
  glowFilterId: string;
  dimmed?: boolean;
}

const GlassDigit: React.FC<GlassDigitProps> = ({
  char,
  litGradId,
  unlitFill,
  litStroke,
  glowFilterId,
  dimmed = false,
}) => {
  const segments = SEGMENT_MAP[char] ?? SEGMENT_MAP['0'];

  return (
    <svg
      viewBox="0 0 52 88"
      className="h-12 sm:h-16 w-auto overflow-visible select-none"
      aria-hidden="true"
    >
      {SEGMENT_PATHS.map((d, idx) => {
        const isLit = segments[idx] && !dimmed;
        return (
          <path
            key={idx}
            d={d}
            fill={isLit ? `url(#${litGradId})` : unlitFill}
            stroke={isLit ? litStroke : 'none'}
            strokeWidth={isLit ? 0.9 : 0}
            filter={isLit ? `url(#${glowFilterId})` : undefined}
            style={{
              transition: 'fill 180ms ease, opacity 180ms ease',
              opacity: isLit ? 1 : 0.9,
            }}
          />
        );
      })}
    </svg>
  );
};

export const GlassAlarmClock: React.FC<GlassAlarmClockProps> = ({
  remainingSeconds,
  activeAccent,
  isLightMode = false,
  isBrutalist = false,
  isBrutalistNight = false,
  isMaterial = false,
  isMaterialDark = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const litGradId = `glass-seg-lit-${uid}`;
  const glowFilterId = `glass-seg-glow-${uid}`;

  const safeSec = Math.max(0, Math.floor(remainingSeconds));
  const hours = Math.floor(safeSec / 3600);
  const mins = Math.floor((safeSec % 3600) / 60);
  const secs = safeSec % 60;

  const hh = hours.toString().padStart(2, '0');
  const mm = mins.toString().padStart(2, '0');
  const ss = secs.toString().padStart(2, '0');

  const showHours = hours > 0;
  const ariaLabel = showHours
    ? `Remaining lock time ${hh}:${mm}:${ss}`
    : `Remaining lock time ${mm}:${ss}`;

  const isDarkSurface = !isLightMode && !(isBrutalist && !isBrutalistNight) && !(isMaterial && !isMaterialDark);

  const accentSoft = hexToRgba(activeAccent, isDarkSurface ? 0.16 : 0.14);
  const accentMid = hexToRgba(activeAccent, isDarkSurface ? 0.09 : 0.08);
  const accentBorder = hexToRgba(activeAccent, isDarkSurface ? 0.34 : 0.38);
  const accentGlow = hexToRgba(activeAccent, isDarkSurface ? 0.22 : 0.16);

  const cardBackground = isDarkSurface
    ? `linear-gradient(135deg, ${accentSoft} 0%, ${accentMid} 55%, rgba(255, 255, 255, 0.04) 100%)`
    : `linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, ${accentSoft} 60%, ${accentMid} 100%)`;

  const cardBorder = isDarkSurface
    ? `1px solid ${accentBorder}`
    : '1px solid rgba(255, 255, 255, 0.82)';

  const cardShadow = isDarkSurface
    ? `0 18px 42px -12px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.32), inset 0 -1px 1px ${accentGlow}`
    : `0 16px 36px -14px ${accentGlow}, inset 0 1px 1px rgba(255, 255, 255, 0.9)`;

  const unlitFill = isDarkSurface ? 'rgba(255, 255, 255, 0.06)' : 'rgba(20, 24, 38, 0.10)';
  const litTopColor = '#FFFFFF';
  const litMidColor = activeAccent;
  const litBottomColor = activeAccent;
  const litStroke = isDarkSurface ? 'rgba(255, 255, 255, 0.68)' : 'rgba(255, 255, 255, 0.85)';

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-[26px] px-5 py-4 sm:px-7 sm:py-5 backdrop-blur-xl overflow-hidden"
      style={{
        background: cardBackground,
        border: cardBorder,
        boxShadow: cardShadow,
      }}
      role="timer"
      aria-label={ariaLabel}
    >
      {/* Subtle accent-matched specular sheen */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(120% 90% at 8% 10%, rgba(255, 255, 255, 0.26) 0%, transparent 48%), radial-gradient(90% 80% at 12% 95%, ${accentGlow} 0%, transparent 55%)`,
        }}
      />

      {/* Shared SVG defs for 3D glass segment gradient & glow */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id={litGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={litTopColor} stopOpacity="0.98" />
            <stop offset="52%" stopColor={litMidColor} stopOpacity="0.90" />
            <stop offset="100%" stopColor={litBottomColor} stopOpacity="0.86" />
          </linearGradient>
          <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5">
        {showHours && (
          <>
            <GlassDigit
              char={hh[0]}
              litGradId={litGradId}
              unlitFill={unlitFill}
              litStroke={litStroke}
              glowFilterId={glowFilterId}
              dimmed={hh[0] === '0'}
            />
            <GlassDigit
              char={hh[1]}
              litGradId={litGradId}
              unlitFill={unlitFill}
              litStroke={litStroke}
              glowFilterId={glowFilterId}
            />
            <div className="flex flex-col gap-2.5 sm:gap-3 px-0.5 sm:px-1" aria-hidden="true">
              <span
                className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${litTopColor}, ${litBottomColor})`,
                  boxShadow: `0 0 10px ${litMidColor}`,
                }}
              />
              <span
                className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full"
                style={{
                  background: `linear-gradient(135deg, ${litTopColor}, ${litBottomColor})`,
                  boxShadow: `0 0 10px ${litMidColor}`,
                }}
              />
            </div>
          </>
        )}

        <GlassDigit
          char={mm[0]}
          litGradId={litGradId}
          unlitFill={unlitFill}
          litStroke={litStroke}
          glowFilterId={glowFilterId}
          dimmed={!showHours && mm[0] === '0'}
        />
        <GlassDigit
          char={mm[1]}
          litGradId={litGradId}
          unlitFill={unlitFill}
          litStroke={litStroke}
          glowFilterId={glowFilterId}
        />

        <div className="flex flex-col gap-2.5 sm:gap-3 px-0.5 sm:px-1" aria-hidden="true">
          <span
            className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full"
            style={{
              background: `linear-gradient(135deg, ${litTopColor}, ${litBottomColor})`,
              boxShadow: `0 0 10px ${litMidColor}`,
            }}
          />
          <span
            className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full"
            style={{
              background: `linear-gradient(135deg, ${litTopColor}, ${litBottomColor})`,
              boxShadow: `0 0 10px ${litMidColor}`,
            }}
          />
        </div>

        <GlassDigit
          char={ss[0]}
          litGradId={litGradId}
          unlitFill={unlitFill}
          litStroke={litStroke}
          glowFilterId={glowFilterId}
        />
        <GlassDigit
          char={ss[1]}
          litGradId={litGradId}
          unlitFill={unlitFill}
          litStroke={litStroke}
          glowFilterId={glowFilterId}
        />
      </div>
    </div>
  );
};
