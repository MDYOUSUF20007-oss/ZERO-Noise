import React, { useEffect, useState } from 'react';

export type M3ShapeVariant =
  | 'squircle'
  | 'clover'
  | 'cookie7'
  | 'burst'
  | 'arch'
  | 'flower'
  | 'gem'
  | 'pentagon'
  | 'scallop'
  | 'leaf'
  | 'pillStar'
  | 'triangle';

const SHAPE_PATHS: Record<M3ShapeVariant, string> = {
  // Smooth superellipse / squircle
  squircle:
    'M 50 4 C 82 4 96 18 96 50 C 96 82 82 96 50 96 C 18 96 4 82 4 50 C 4 18 18 4 50 4 Z',
  // 4-leaf clover
  clover:
    'M 50 18 C 58 4 82 4 86 22 C 96 26 96 50 82 50 C 96 50 96 74 86 78 C 82 96 58 96 50 82 C 42 96 18 96 14 78 C 4 74 4 50 18 50 C 4 50 4 26 14 22 C 18 4 42 4 50 18 Z',
  // 7-sided scalloped cookie
  cookie7:
    'M 50 5 C 58 5 61 12 68 10 C 75 8 83 14 82 22 C 81 29 89 32 93 39 C 97 46 93 55 86 58 C 80 61 81 70 86 76 C 90 82 84 91 76 89 C 69 87 64 93 58 96 C 51 99 42 94 40 87 C 38 80 29 80 24 85 C 18 90 9 84 11 76 C 13 69 7 63 4 57 C 1 50 6 41 13 39 C 20 37 20 28 15 23 C 10 17 16 8 24 10 C 31 12 36 6 42 4 C 45 3 48 5 50 5 Z',
  // 8-point soft burst
  burst:
    'M 50 4 L 60 19 L 78 12 L 77 31 L 95 38 L 83 52 L 92 69 L 73 72 L 72 91 L 55 83 L 43 96 L 36 78 L 17 82 L 22 63 L 5 53 L 19 41 L 11 23 L 30 25 L 35 7 Z',
  // Soft arch
  arch:
    'M 50 6 C 78 6 94 26 94 56 L 94 84 C 94 90 90 94 84 94 L 16 94 C 10 94 6 90 6 84 L 6 56 C 6 26 22 6 50 6 Z',
  // 6-petal flower
  flower:
    'M 50 6 C 61 6 66 16 74 14 C 84 12 92 22 86 32 C 82 39 92 44 94 53 C 96 63 86 71 77 67 C 70 64 68 74 72 82 C 76 91 64 98 55 92 C 48 87 42 93 35 95 C 25 97 17 87 23 77 C 27 70 17 65 11 58 C 4 50 11 39 20 41 C 28 43 29 33 23 26 C 17 18 26 8 36 13 C 43 17 45 6 50 6 Z',
  // Soft rounded gem / diamond
  gem:
    'M 50 5 C 58 5 64 12 76 24 C 88 36 95 42 95 50 C 95 58 88 64 76 76 C 64 88 58 95 50 95 C 42 95 36 88 24 76 C 12 64 5 58 5 50 C 5 42 12 36 24 24 C 36 12 42 5 50 5 Z',
  // Soft rounded pentagon
  pentagon:
    'M 50 6 C 57 6 88 27 92 36 C 96 45 84 84 76 90 C 68 96 32 96 24 90 C 16 84 4 45 8 36 C 12 27 43 6 50 6 Z',
  // 12-scallop badge
  scallop:
    'M 50 4 C 55 4 58 9 63 8 C 68 7 73 11 75 16 C 77 21 83 22 86 27 C 89 32 87 38 91 42 C 95 46 95 54 91 58 C 87 62 89 68 86 73 C 83 78 77 79 75 84 C 73 89 68 93 63 92 C 58 91 55 96 50 96 C 45 96 42 91 37 92 C 32 93 27 89 25 84 C 23 79 17 78 14 73 C 11 68 13 62 9 58 C 5 54 5 46 9 42 C 13 38 11 32 14 27 C 17 22 23 21 25 16 C 27 11 32 7 37 8 C 42 9 45 4 50 4 Z',
  // Organic leaf
  leaf:
    'M 86 14 C 54 10 26 24 16 52 C 12 64 14 78 14 86 C 22 86 36 88 48 84 C 76 74 90 46 86 14 Z',
  // 4-point pill star
  pillStar:
    'M 50 6 C 58 6 60 32 68 38 C 76 44 94 42 94 50 C 94 58 76 56 68 62 C 60 68 58 94 50 94 C 42 94 40 68 32 62 C 24 56 6 58 6 50 C 6 42 24 44 32 38 C 40 32 42 6 50 6 Z',
  // Soft rounded triangle
  triangle:
    'M 50 8 C 60 8 89 68 92 78 C 95 88 85 93 74 93 L 26 93 C 15 93 5 88 8 78 C 11 68 40 8 50 8 Z',
};

export interface M3ExpressiveShapeProps {
  variant?: M3ShapeVariant;
  size?: number;
  color?: string;
  strokeColor?: string;
  strokeWidth?: number;
  className?: string;
  title?: string;
  children?: React.ReactNode;
}

/**
 * M3 Expressive 35-Shape Library primitive (SVG).
 */
export const M3ExpressiveShape: React.FC<M3ExpressiveShapeProps> = ({
  variant = 'cookie7',
  size = 20,
  color = 'currentColor',
  strokeColor,
  strokeWidth = 0,
  className = '',
  title,
  children,
}) => {
  return (
    <span
      title={title}
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full transition-transform duration-300"
        style={{
          transitionTimingFunction: 'cubic-bezier(0.42, 1.67, 0.21, 0.90)',
        }}
      >
        <path
          d={SHAPE_PATHS[variant]}
          fill={color}
          stroke={strokeColor ?? 'none'}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </svg>
      {children && (
        <span className="relative z-10 flex items-center justify-center">
          {children}
        </span>
      )}
    </span>
  );
};

const LOADING_SEQUENCE: M3ShapeVariant[] = ['squircle', 'clover', 'cookie7', 'flower'];

export interface M3ExpressiveLoadingIndicatorProps {
  contained?: boolean;
  size?: number;
  label?: string;
  className?: string;
}

/**
 * M3 Expressive Loading Indicator:
 * Morphs across organic shapes with spring-like scale & rotation for short waits (<5s).
 */
export const M3ExpressiveLoadingIndicator: React.FC<M3ExpressiveLoadingIndicatorProps> = ({
  contained = true,
  size = 34,
  label = 'Loading',
  className = '',
}) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((prev) => (prev + 1) % LOADING_SEQUENCE.length);
    }, 680);
    return () => window.clearInterval(id);
  }, []);

  const currentShape = LOADING_SEQUENCE[step];

  return (
    <span
      role="progressbar"
      aria-label={label}
      className={`inline-flex items-center justify-center shrink-0 ${
        contained
          ? 'rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[var(--md-sys-color-outline-variant)]'
          : 'text-[var(--md-sys-color-primary)]'
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <span
        className="inline-flex items-center justify-center transition-transform duration-500"
        style={{
          transform: `rotate(${step * 90}deg) scale(${step % 2 === 0 ? 1 : 0.92})`,
          transitionTimingFunction: 'cubic-bezier(0.42, 1.67, 0.21, 0.90)',
        }}
      >
        <M3ExpressiveShape
          variant={currentShape}
          size={Math.round(size * 0.56)}
          color={
            contained
              ? 'var(--md-sys-color-on-primary-container)'
              : 'var(--md-sys-color-primary)'
          }
        />
      </span>
    </span>
  );
};

export interface M3ButtonGroupOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

export interface M3ExpressiveButtonGroupProps<T extends string> {
  options: M3ButtonGroupOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * M3 Expressive Connected Button Group:
 * Tight 2px gap, outer pill corners, inner 4px corners morphing to full pill on selection.
 */
export function M3ExpressiveButtonGroup<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: M3ExpressiveButtonGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`grid gap-[2px] w-full ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt, idx) => {
        const selected = opt.value === value;
        const isFirst = idx === 0;
        const isLast = idx === options.length - 1;

        const radiusClass = selected
          ? 'rounded-full'
          : isFirst
          ? 'rounded-l-full rounded-r-[6px]'
          : isLast
          ? 'rounded-r-full rounded-l-[6px]'
          : 'rounded-[6px]';

        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={`min-h-[44px] px-3 py-2 flex items-center justify-center gap-2 text-xs cursor-pointer border active:scale-[0.96] focus-visible:outline-none ${radiusClass} ${
              selected
                ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border-[var(--md-sys-color-outline)] font-bold'
                : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border-[var(--md-sys-color-outline-variant)] font-semibold hover:bg-[var(--md-sys-color-surface-container-high)] hover:text-[var(--md-sys-color-on-surface)]'
            }`}
            style={{
              transition:
                'border-radius 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), transform 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1)',
            }}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface M3SplitMenuAction {
  id: string;
  label: string;
  onSelect: () => void;
}

export interface M3ExpressiveSplitButtonProps {
  primaryLabel: string;
  primaryIcon?: React.ReactNode;
  onPrimaryClick: () => void;
  actions: M3SplitMenuAction[];
  className?: string;
}

/**
 * M3 Expressive Split Button:
 * Primary pill action + 2px gap + attached menu trigger with independent spin & shape morph.
 */
export const M3ExpressiveSplitButton: React.FC<M3ExpressiveSplitButtonProps> = ({
  primaryLabel,
  primaryIcon,
  onPrimaryClick,
  actions,
  className = '',
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative inline-flex items-center gap-[2px] ${className}`}>
      <button
        type="button"
        onClick={onPrimaryClick}
        className="min-h-[40px] pl-4 pr-3.5 py-2 rounded-l-full rounded-r-[6px] bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-[0.96] focus-visible:outline-none"
        style={{
          transition:
            'transform 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), border-radius 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90)',
        }}
      >
        {primaryIcon}
        <span>{primaryLabel}</span>
      </button>

      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="More options"
        onClick={() => setOpen((v) => !v)}
        className={`min-h-[40px] min-w-[40px] px-2.5 py-2 bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] flex items-center justify-center cursor-pointer active:scale-[0.95] focus-visible:outline-none ${
          open ? 'rounded-full' : 'rounded-r-full rounded-l-[6px]'
        }`}
        style={{
          transition:
            'border-radius 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), transform 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90)',
        }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="transition-transform duration-300"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transitionTimingFunction: 'cubic-bezier(0.42, 1.67, 0.21, 0.90)',
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 bottom-full mb-2 min-w-[180px] p-1.5 rounded-[20px] bg-[var(--md-sys-color-surface-container-high)] border border-[var(--md-sys-color-outline-variant)] shadow-xl z-50 space-y-0.5"
        >
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                action.onSelect();
              }}
              className="w-full text-left px-3 py-2 rounded-[14px] text-xs font-semibold text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-primary-container)] transition-colors cursor-pointer"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export interface M3ExpressiveWavyProgressProps {
  value: number; // 0 to 100
  className?: string;
  height?: number;
  label?: string;
}

/**
 * M3 Expressive Wavy Progress Indicator:
 * Sine-wave active track with rounded caps and spring width transition.
 */
export const M3ExpressiveWavyProgress: React.FC<M3ExpressiveWavyProgressProps> = ({
  value,
  className = '',
  height = 10,
  label = 'Progress',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`relative w-full overflow-hidden rounded-full bg-[var(--md-sys-color-surface-container-highest)] border border-[var(--md-sys-color-outline-variant)] ${className}`}
      style={{ height }}
    >
      <div
        className="h-full rounded-full overflow-hidden"
        style={{
          width: `${clamped}%`,
          transition: 'width 500ms cubic-bezier(0.38, 1.21, 0.22, 1.00)',
          backgroundColor: 'var(--md-sys-color-primary)',
        }}
      >
        <svg
          viewBox="0 0 120 12"
          preserveAspectRatio="none"
          className="w-full h-full opacity-35"
          aria-hidden="true"
        >
          <path
            d="M0 6 Q 7.5 1, 15 6 T 30 6 T 45 6 T 60 6 T 75 6 T 90 6 T 105 6 T 120 6"
            fill="none"
            stroke="var(--md-sys-color-on-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

export interface M3SqueezeOption<T extends string | number> {
  value: T;
  label: string;
  note?: string;
}

export interface M3ExpressiveSqueezeButtonGroupProps<T extends string | number> {
  options: M3SqueezeOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * M3 Expressive Standard (Squeeze) Button Group:
 * Selected segment widens with spring physics and morphs to full pill while neighbors stay soft-rounded.
 */
export function M3ExpressiveSqueezeButtonGroup<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: M3ExpressiveSqueezeButtonGroupProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-stretch gap-1.5 w-full ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={`min-h-[44px] px-3 py-2 border text-center flex flex-col items-center justify-center cursor-pointer active:scale-[0.95] focus-visible:outline-none ${
              selected
                ? 'flex-[1.28] rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border-[var(--md-sys-color-outline)] font-bold'
                : 'flex-1 rounded-[14px] bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] border-[var(--md-sys-color-outline-variant)] font-semibold hover:bg-[var(--md-sys-color-surface-container-high)] hover:text-[var(--md-sys-color-on-surface)] hover:rounded-[18px]'
            }`}
            style={{
              minWidth: '88px',
              transition:
                'flex-grow 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), border-radius 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), transform 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90), background-color 150ms cubic-bezier(0.2, 0, 0, 1)',
            }}
          >
            <span className="text-xs leading-tight">{opt.label}</span>
            {opt.note && (
              <span className="text-[10px] leading-tight mt-0.5 opacity-75">
                {opt.note}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
