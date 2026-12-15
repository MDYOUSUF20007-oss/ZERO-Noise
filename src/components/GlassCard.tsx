import React, { type CSSProperties } from 'react';
import type { ObsidianCardProps } from './ObsidianCard';
import { ModalAmbientDrift } from './ModalAmbientDrift';

export type GlassCardProps = ObsidianCardProps;

/**
 * Aurora Glass Surface Card:
 * Frosted dark glass with hairline border and top specular highlight.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  headerContent,
  footerContent,
  overlays,
  ambientGlow: _ambientGlow = false,
  ambientDrift = false,
  fullWidth = true,
  staggerIndex,
  className = '',
  headerClassName,
  footerClassName,
  style,
  onClick,
  onSubmit,
  asButton = false,
  disabled = false,
  title,
  'aria-label': ariaLabel,
  'data-amoled-banner': dataAmoledBanner,
  'data-restricted-guide': dataRestrictedGuide,
}) => {
  const resolvedHeaderClass = headerClassName ?? 'p-4 sm:p-5';
  const resolvedFooterClass = footerClassName ?? 'px-4 sm:px-5 py-3';
  const widthClass = fullWidth ? 'w-full' : '';

  const interactiveClasses =
    onClick && !disabled
      ? 'cursor-pointer liquid-spring zn-hover-float hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--zn-border-strong,rgba(255,255,255,0.17))]'
      : '';

  const staggerClass = typeof staggerIndex === 'number' ? 'zn-stagger-item' : '';

  const sharedClassName = `relative flex flex-col justify-between ${widthClass} rounded-[22px] overflow-hidden zn-card font-sans ${staggerClass} ${interactiveClasses} ${className}`;

  const cleanedStyle: CSSProperties | undefined = style
    ? (() => {
        const {
          background: _bg,
          backgroundColor: _bgc,
          border: _b,
          borderColor: _bc,
          boxShadow: _bs,
          ...rest
        } = style;
        return rest;
      })()
    : undefined;

  const surfaceStyle: CSSProperties = {
    background: 'var(--zn-surface-glass, rgba(24, 24, 29, 0.70))',
    backdropFilter: 'blur(22px) saturate(140%)',
    WebkitBackdropFilter: 'blur(22px) saturate(140%)',
    border: '1px solid var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
    boxShadow:
      'var(--zn-specular-top, inset 0 1px 0 rgba(255, 255, 255, 0.13)), 0 18px 42px -14px rgba(0, 0, 0, 0.6)',
    ...cleanedStyle,
    ...(typeof staggerIndex === 'number'
      ? ({ '--zn-stagger-idx': staggerIndex } as CSSProperties)
      : undefined),
  };

  const innerMarkup = (
    <>
      {/* Top Specular Optical Highlight Rim */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-4 right-4 h-[1px] pointer-events-none z-20"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 18%, rgba(255,255,255,0.62) 50%, rgba(255,255,255,0.22) 82%, transparent 100%)',
          opacity: 0.55,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10 rounded-[inherit]"
        style={{
          background:
            'radial-gradient(120% 60% at 14% 0%, rgba(255,255,255,0.05) 0%, transparent 55%)',
        }}
      />

      {ambientDrift && <ModalAmbientDrift />}
      {overlays}

      {/* Tier 1: Primary Content */}
      <div className={`relative z-10 ${resolvedHeaderClass}`}>{headerContent}</div>

      {/* Tier 2: Footer Strip */}
      {footerContent && (
        <div
          className="relative z-10 shrink-0 border-t"
          style={{
            borderColor: 'var(--zn-border-hairline, rgba(255, 255, 255, 0.09))',
            backgroundColor: 'rgba(14, 14, 18, 0.52)',
          }}
        >
          <div className={resolvedFooterClass}>{footerContent}</div>
        </div>
      )}
    </>
  );

  if (onSubmit) {
    return (
      <form
        onSubmit={onSubmit}
        onClick={onClick}
        title={title}
        aria-label={ariaLabel}
        data-obsidian-card="true"
        data-liquid-card="true"
        data-amoled-banner={dataAmoledBanner}
        data-restricted-guide={dataRestrictedGuide}
        className={sharedClassName}
        style={surfaceStyle}
      >
        {innerMarkup}
      </form>
    );
  }

  if (asButton && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title}
        aria-label={ariaLabel}
        data-obsidian-card="true"
        data-liquid-card="true"
        data-amoled-banner={dataAmoledBanner}
        data-restricted-guide={dataRestrictedGuide}
        className={`items-stretch text-left ${sharedClassName}`}
        style={surfaceStyle}
      >
        {innerMarkup}
      </button>
    );
  }

  return (
    <div
      onClick={disabled ? undefined : onClick}
      onKeyDown={
        onClick && !disabled
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      title={title}
      aria-label={ariaLabel}
      data-obsidian-card="true"
      data-liquid-card="true"
      data-amoled-banner={dataAmoledBanner}
      data-restricted-guide={dataRestrictedGuide}
      className={sharedClassName}
      style={surfaceStyle}
    >
      {innerMarkup}
    </div>
  );
};
