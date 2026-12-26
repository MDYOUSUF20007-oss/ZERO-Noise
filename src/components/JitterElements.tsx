import React, { useEffect, useId, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

type JitterSize = 'sm' | 'md' | 'lg';

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/* ==========================================================================
   1. JitterTraceButton — Animated border/rim trace glow on hover/focus/active
   ========================================================================== */
export interface JitterTraceButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'accent' | 'surface' | 'ghost' | 'danger';
  active?: boolean;
  size?: JitterSize;
  traceColor?: string;
}

const TRACE_SIZE_CLASSES: Record<JitterSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-2xl gap-2',
  lg: 'px-6 py-3.5 text-base rounded-2xl gap-2.5',
};

export const JitterTraceButton: React.FC<JitterTraceButtonProps> = ({
  variant = 'accent',
  active = false,
  size = 'md',
  traceColor,
  className,
  style,
  children,
  disabled,
  type = 'button',
  ...rest
}) => {
  const resolvedTraceColor =
    traceColor ??
    (variant === 'danger' ? 'var(--status-danger)' : 'var(--accent-primary)');

  const innerStyle: CSSProperties =
    variant === 'accent'
      ? {
          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
          color: active ? 'var(--text-on-accent)' : 'var(--text-primary)',
          borderColor: active ? 'var(--accent-primary)' : 'var(--accent-border)',
        }
      : variant === 'danger'
        ? {
            backgroundColor: active ? 'var(--status-danger)' : 'var(--bg-elevated)',
            color: active ? '#ffffff' : 'var(--status-danger)',
            borderColor: 'color-mix(in srgb, var(--status-danger) 45%, transparent)',
          }
        : variant === 'ghost'
          ? {
              backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
              color: 'var(--text-primary)',
              borderColor: active ? 'var(--accent-border)' : 'var(--border-subtle)',
            }
          : {
              backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
              color: 'var(--text-primary)',
              borderColor: active ? 'var(--accent-border)' : 'var(--border-strong)',
            };

  return (
    <button
      type={type}
      disabled={disabled}
      data-active={active ? 'true' : 'false'}
      style={
        {
          '--jitter-trace-color': resolvedTraceColor,
          padding: '1.5px',
          backgroundColor: 'var(--border-subtle)',
          ...style,
        } as CSSProperties
      }
      className={cn(
        'jitter-trace-btn inline-flex items-center justify-center font-medium select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        size === 'sm' ? 'rounded-xl' : 'rounded-2xl',
        className
      )}
      {...rest}
    >
      <span className="jitter-trace-rim" aria-hidden="true">
        <span className="jitter-trace-spinner" />
      </span>
      <span
        style={innerStyle}
        className={cn(
          'relative z-10 inline-flex w-full h-full items-center justify-center border font-medium leading-none',
          TRACE_SIZE_CLASSES[size]
        )}
      >
        {children}
      </span>
    </button>
  );
};

/* ==========================================================================
   2. JitterGlassButton — Frosted glassmorphic button with specular sheen
   ========================================================================== */
export interface JitterGlassButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'accent' | 'danger' | 'ghost';
  size?: JitterSize;
  active?: boolean;
}

const GLASS_SIZE_CLASSES: Record<JitterSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-2xl gap-2',
  lg: 'px-5 py-3 text-base rounded-2xl gap-2.5',
};

export const JitterGlassButton: React.FC<JitterGlassButtonProps> = ({
  variant = 'default',
  size = 'md',
  active = false,
  className,
  style,
  children,
  type = 'button',
  ...rest
}) => {
  const variantStyle: CSSProperties =
    variant === 'accent'
      ? {
          backgroundColor: active ? 'var(--accent-primary)' : 'var(--accent-soft)',
          borderColor: 'var(--accent-border)',
          color: active ? 'var(--text-on-accent)' : 'var(--accent-primary)',
        }
      : variant === 'danger'
        ? {
            backgroundColor: 'rgba(248, 113, 113, 0.12)',
            borderColor: 'rgba(248, 113, 113, 0.35)',
            color: 'var(--status-danger)',
          }
        : variant === 'ghost'
          ? {
              backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
              borderColor: active ? 'var(--border-strong)' : 'transparent',
              color: 'var(--text-secondary)',
            }
          : {
              backgroundColor: active
                ? 'var(--bg-elevated)'
                : 'color-mix(in srgb, var(--bg-surface) 78%, transparent)',
              borderColor: active ? 'var(--border-strong)' : 'var(--border-subtle)',
              color: 'var(--text-primary)',
            };

  return (
    <button
      type={type}
      style={{ ...variantStyle, ...style }}
      className={cn(
        'jitter-glass-btn inline-flex items-center justify-center border font-medium leading-none select-none',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        GLASS_SIZE_CLASSES[size],
        className
      )}
      {...rest}
    >
      <span className="jitter-sheen-layer" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center justify-center gap-inherit">
        {children}
      </span>
    </button>
  );
};

/* ==========================================================================
   3. JitterToggle — Liquid Glass tactile pill toggle with squash/stretch
   ========================================================================== */
export interface JitterToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: JitterSize;
  accentColor?: string;
  className?: string;
}

const TOGGLE_METRICS: Record<
  JitterSize,
  { trackW: number; trackH: number; thumb: number; pad: number }
> = {
  sm: { trackW: 36, trackH: 20, thumb: 14, pad: 3 },
  md: { trackW: 44, trackH: 24, thumb: 18, pad: 3 },
  lg: { trackW: 54, trackH: 30, thumb: 22, pad: 4 },
};

export const JitterToggle: React.FC<JitterToggleProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
  size = 'md',
  accentColor,
  className,
}) => {
  const [stretching, setStretching] = useState(false);
  const timerRef = useRef<number | null>(null);
  const m = TOGGLE_METRICS[size];
  const translateX = checked ? m.trackW - m.thumb - m.pad * 2 : 0;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleToggle = () => {
    if (disabled) return;
    setStretching(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setStretching(false), 260);
    onChange(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={handleToggle}
      style={{
        width: `${m.trackW}px`,
        height: `${m.trackH}px`,
        padding: `${m.pad}px`,
        backgroundColor: checked
          ? (accentColor ?? 'var(--accent-primary)')
          : 'var(--bg-elevated)',
        borderColor: checked
          ? (accentColor ?? 'var(--accent-primary)')
          : 'var(--border-strong)',
        transition:
          'background-color 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease',
      }}
      className={cn(
        'relative inline-flex shrink-0 items-center rounded-full border backdrop-blur-md cursor-pointer select-none',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        className
      )}
    >
      <span
        aria-hidden="true"
        style={{
          width: `${m.thumb}px`,
          height: `${m.thumb}px`,
          transform: `translate3d(${translateX}px, 0, 0)`,
        }}
        className="jitter-toggle-thumb relative inline-flex items-center justify-center rounded-full"
      >
        <span
          className={cn(
            'block w-full h-full rounded-full shadow-sm',
            stretching && 'jitter-toggle-stretch'
          )}
          style={{
            backgroundColor: checked ? 'var(--text-on-accent, #ffffff)' : 'var(--text-primary)',
            opacity: checked ? 0.96 : 0.88,
          }}
        />
      </span>
    </button>
  );
};

/* ==========================================================================
   4. JitterProgressRing — SVG circular/donut progress ring
   ========================================================================== */
export interface JitterProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  dotted?: boolean;
  showValue?: boolean;
  label?: string;
  color?: string;
  trackColor?: string;
  children?: ReactNode;
  className?: string;
}

export const JitterProgressRing: React.FC<JitterProgressRingProps> = ({
  value,
  max = 100,
  size = 64,
  strokeWidth = 5,
  dotted = false,
  showValue = false,
  label,
  color,
  trackColor,
  children,
  className,
}) => {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const ratio = clamped / safeMax;
  const radius = Math.max(1, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);
  const center = size / 2;
  const displayPercent = Math.round(ratio * 100);

  return (
    <div
      className={cn('relative inline-flex items-center justify-center shrink-0', className)}
      style={{ width: `${size}px`, height: `${size}px` }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-label={label}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor ?? 'var(--border-subtle)'}
          strokeWidth={strokeWidth}
          strokeLinecap={dotted ? 'round' : 'butt'}
          strokeDasharray={dotted ? `1 ${Math.max(4, strokeWidth * 1.4)}` : undefined}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color ?? 'var(--accent-primary)'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="jitter-ring-progress"
        />
      </svg>
      {(children || showValue) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {children ?? (
            <span
              className="tabular-nums font-semibold leading-none"
              style={{
                color: 'var(--text-primary)',
                fontSize: `${Math.max(10, Math.round(size * 0.24))}px`,
              }}
            >
              {displayPercent}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   5. JitterFrostedCounter — Frosted numeric counter with slide/fade change
   ========================================================================== */
export interface JitterFrostedCounterProps {
  value: number | string;
  prefix?: string;
  suffix?: string;
  label?: string;
  size?: JitterSize;
  className?: string;
}

const COUNTER_SIZE_CLASSES: Record<
  JitterSize,
  { wrap: string; val: string; label: string }
> = {
  sm: { wrap: 'px-2.5 py-1 rounded-xl gap-0.5', val: 'text-sm', label: 'text-[10px]' },
  md: { wrap: 'px-3.5 py-2 rounded-2xl gap-1', val: 'text-lg', label: 'text-[11px]' },
  lg: { wrap: 'px-4 py-2.5 rounded-2xl gap-1', val: 'text-2xl', label: 'text-xs' },
};

export const JitterFrostedCounter: React.FC<JitterFrostedCounterProps> = ({
  value,
  prefix,
  suffix,
  label,
  size = 'md',
  className,
}) => {
  const s = COUNTER_SIZE_CLASSES[size];
  const displayKey = `${prefix ?? ''}${String(value)}${suffix ?? ''}`;

  return (
    <div
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 80%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
      className={cn(
        'inline-flex flex-col items-start justify-center border backdrop-blur-md',
        s.wrap,
        className
      )}
    >
      <div
        className={cn('inline-flex items-baseline overflow-hidden tabular-nums font-semibold leading-none', s.val)}
        style={{ color: 'var(--text-primary)' }}
      >
        {prefix && (
          <span className="mr-0.5 opacity-75" style={{ color: 'var(--text-secondary)' }}>
            {prefix}
          </span>
        )}
        <span key={displayKey} className="jitter-counter-digit">
          {value}
        </span>
        {suffix && (
          <span className="ml-0.5 text-[0.72em] opacity-75" style={{ color: 'var(--text-secondary)' }}>
            {suffix}
          </span>
        )}
      </div>
      {label && (
        <span
          className={cn('leading-tight tracking-tight', s.label)}
          style={{ color: 'var(--text-muted)' }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

/* ==========================================================================
   6. JitterSpinnerSuccess + JitterLoadingBars
   ========================================================================== */
export interface JitterSpinnerSuccessProps {
  status: 'idle' | 'loading' | 'success' | 'error';
  size?: number;
  label?: string;
  className?: string;
}

export const JitterSpinnerSuccess: React.FC<JitterSpinnerSuccessProps> = ({
  status,
  size = 24,
  label,
  className,
}) => {
  const stroke = Math.max(2, Math.round(size * 0.1));
  const color =
    status === 'success'
      ? 'var(--status-success)'
      : status === 'error'
        ? 'var(--status-danger)'
        : 'var(--accent-primary)';

  return (
    <span
      className={cn('inline-flex items-center gap-2 shrink-0', className)}
      role="status"
      aria-live="polite"
      aria-label={label ?? status}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {status === 'idle' && (
          <circle
            cx="12"
            cy="12"
            r="8"
            stroke="var(--border-strong)"
            strokeWidth={stroke}
            opacity={0.7}
          />
        )}

        {status === 'loading' && (
          <g className="jitter-spinner-arc">
            <circle
              cx="12"
              cy="12"
              r="8.5"
              stroke="var(--border-subtle)"
              strokeWidth={stroke}
            />
            <path
              d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
            />
          </g>
        )}

        {status === 'success' && (
          <g className="jitter-check-pop">
            <circle
              cx="12"
              cy="12"
              r="9.5"
              fill="color-mix(in srgb, var(--status-success) 16%, transparent)"
              stroke={color}
              strokeWidth={stroke * 0.85}
            />
            <path
              d="M8 12.4l2.7 2.8L16.3 9.4"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="jitter-check-draw"
            />
          </g>
        )}

        {status === 'error' && (
          <g className="jitter-check-pop">
            <circle
              cx="12"
              cy="12"
              r="9.5"
              fill="color-mix(in srgb, var(--status-danger) 16%, transparent)"
              stroke={color}
              strokeWidth={stroke * 0.85}
            />
            <path
              d="M9 9l6 6M15 9l-6 6"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
              className="jitter-check-draw"
            />
          </g>
        )}
      </svg>
      {label && (
        <span className="text-xs leading-none" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </span>
      )}
    </span>
  );
};

export interface JitterLoadingBarsProps {
  bars?: number;
  height?: number;
  color?: string;
  className?: string;
}

export const JitterLoadingBars: React.FC<JitterLoadingBarsProps> = ({
  bars = 4,
  height = 14,
  color,
  className,
}) => {
  return (
    <span
      className={cn('inline-flex items-end gap-1 shrink-0', className)}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      {Array.from({ length: bars }, (_, idx) => (
        <span
          key={idx}
          className="jitter-loading-bar block w-1 rounded-full"
          style={{
            height: '100%',
            backgroundColor: color ?? 'var(--accent-primary)',
            animationDelay: `${idx * 110}ms`,
          }}
        />
      ))}
    </span>
  );
};

/* ==========================================================================
   7. JitterNotificationPill — iOS-style floating notification pill entrance
   ========================================================================== */
export interface JitterNotificationPillProps {
  title: string;
  subtitle?: string;
  timestamp?: string;
  icon?: ReactNode;
  visible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export const JitterNotificationPill: React.FC<JitterNotificationPillProps> = ({
  title,
  subtitle,
  timestamp,
  icon,
  visible = true,
  onDismiss,
  className,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 88%, transparent)',
        borderColor: 'var(--border-strong)',
        color: 'var(--text-primary)',
      }}
      className={cn(
        'jitter-notification-pill-enter flex items-center gap-3 rounded-full border px-3.5 py-2.5 backdrop-blur-xl shadow-lg',
        className
      )}
    >
      {icon && (
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent-primary)',
          }}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-xs font-semibold leading-tight">{title}</p>
          {timestamp && (
            <span
              className="ml-auto shrink-0 text-[10px] tabular-nums"
              style={{ color: 'var(--text-muted)' }}
            >
              {timestamp}
            </span>
          )}
        </div>
        {subtitle && (
          <p
            className="truncate text-[11px] leading-snug"
            style={{ color: 'var(--text-secondary)' }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2.5 2.5l7 7M9.5 2.5l-7 7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

/* ==========================================================================
   8. JitterSearchReveal — Expandable glass search bar reveal
   ========================================================================== */
export interface JitterSearchRevealProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
}

export const JitterSearchReveal: React.FC<JitterSearchRevealProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  expanded: controlledExpanded,
  onExpandedChange,
  className,
}) => {
  const [internalExpanded, setInternalExpanded] = useState(Boolean(value));
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputId = useId();
  const isExpanded = controlledExpanded ?? internalExpanded;

  const setExpanded = (next: boolean) => {
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  useEffect(() => {
    if (isExpanded) {
      inputRef.current?.focus();
    }
  }, [isExpanded]);

  return (
    <div className={cn('inline-flex items-center justify-end gap-1.5 max-w-full', className)}>
      <div
        className="jitter-search-reveal flex min-w-0 items-center overflow-hidden rounded-full border backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
          borderColor: isExpanded ? 'var(--accent-border)' : 'var(--border-subtle)',
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? 'scaleX(1) translate3d(0,0,0)' : 'scaleX(0.25) translate3d(8px,0,0)',
          pointerEvents: isExpanded ? 'auto' : 'none',
          flex: isExpanded ? '1 1 auto' : '0 0 0px',
          maxWidth: isExpanded ? '100%' : '0px',
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          {placeholder}
        </label>
        <input
          id={inputId}
          ref={inputRef}
          type="text"
          inputMode="search"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          tabIndex={isExpanded ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              if (value) onChange('');
              else setExpanded(false);
            }
          }}
          className="w-full min-w-0 flex-1 bg-transparent px-3 py-1.5 text-xs outline-none placeholder:opacity-60"
          style={{ color: 'var(--text-primary)' }}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full opacity-70 hover:opacity-100"
            style={{ color: 'var(--text-secondary)' }}
          >
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => setExpanded(!isExpanded)}
        aria-label={isExpanded ? 'Close search' : 'Open search'}
        aria-expanded={isExpanded}
        style={{
          backgroundColor: isExpanded
            ? 'var(--accent-soft)'
            : 'color-mix(in srgb, var(--bg-surface) 84%, transparent)',
          borderColor: isExpanded ? 'var(--accent-border)' : 'var(--border-subtle)',
          color: isExpanded ? 'var(--accent-primary)' : 'var(--text-secondary)',
        }}
        className="jitter-glass-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
};

/* ==========================================================================
   9. JitterSwatchFan — Animated overlapping color palette swatch fan
   ========================================================================== */
export interface JitterSwatchItem {
  id: string;
  color: string;
  label?: string;
}

export interface JitterSwatchFanProps {
  swatches: JitterSwatchItem[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  size?: JitterSize;
  className?: string;
}

const SWATCH_SIZE: Record<JitterSize, { dim: number; overlap: number; spread: number }> = {
  sm: { dim: 22, overlap: -6, spread: 5 },
  md: { dim: 28, overlap: -8, spread: 7 },
  lg: { dim: 34, overlap: -10, spread: 9 },
};

export const JitterSwatchFan: React.FC<JitterSwatchFanProps> = ({
  swatches,
  selectedId,
  onSelect,
  size = 'md',
  className,
}) => {
  const m = SWATCH_SIZE[size];
  const mid = (swatches.length - 1) / 2;

  return (
    <div
      className={cn('jitter-swatch-fan inline-flex items-center px-1 py-1', className)}
      role="radiogroup"
      aria-label="Color palette"
    >
      {swatches.map((swatch, idx) => {
        const offset = idx - mid;
        const isSelected = swatch.id === selectedId;
        const fanX = `${Math.round(idx * m.spread)}px`;
        const fanY = `${Math.round(Math.abs(offset) * 1 - 3)}px`;
        const fanDeg = `${(offset * 4.5).toFixed(1)}deg`;

        return (
          <button
            key={swatch.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={swatch.label ?? swatch.id}
            title={swatch.label ?? swatch.id}
            data-selected={isSelected ? 'true' : 'false'}
            onClick={() => onSelect?.(swatch.id)}
            style={
              {
                width: `${m.dim}px`,
                height: `${m.dim}px`,
                marginLeft: idx === 0 ? 0 : `${m.overlap}px`,
                backgroundColor: swatch.color,
                borderColor: isSelected ? 'var(--text-primary)' : 'rgba(255,255,255,0.45)',
                zIndex: isSelected ? 20 : idx + 1,
                '--jitter-fan-x': fanX,
                '--jitter-fan-y': fanY,
                '--jitter-fan-deg': fanDeg,
              } as CSSProperties
            }
            className={cn(
              'jitter-swatch-item relative rounded-full border-2 shadow-sm cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2'
            )}
          />
        );
      })}
    </div>
  );
};

/* ==========================================================================
   10. JitterMorphArrow — Crisp SVG directional arrow/chevron rotation morph
   ========================================================================== */
export interface JitterMorphArrowProps {
  direction: 'up' | 'down' | 'left' | 'right';
  size?: number;
  className?: string;
}

const ARROW_ROTATION: Record<JitterMorphArrowProps['direction'], number> = {
  right: 0,
  down: 90,
  left: 180,
  up: -90,
};

export const JitterMorphArrow: React.FC<JitterMorphArrowProps> = ({
  direction,
  size = 16,
  className,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('jitter-morph-arrow shrink-0', className)}
      style={{
        transform: `rotate(${ARROW_ROTATION[direction]}deg)`,
      }}
    >
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
