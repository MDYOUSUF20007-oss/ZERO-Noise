import React from 'react';
import { getZeroSuiteAppDescriptor, type ZeroSuiteAppId } from '../../utils/zeroSuitePolicy';

interface ZeroSuiteAppBadgeProps {
  appId: ZeroSuiteAppId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ZeroSuiteAppBadgeProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-md text-[9px]',
  sm: 'w-6 h-6 rounded-lg text-[10px]',
  md: 'w-8 h-8 rounded-xl text-[12px]',
  lg: 'w-11 h-11 rounded-2xl text-[15px]',
};

const AURORA_BADGE_TINTS: Record<ZeroSuiteAppId, { gradient: string; opacity: number }> = {
  suite: { gradient: 'var(--zn-aurora-gradient-primary)', opacity: 0.34 },
  catalog: { gradient: 'var(--zn-aurora-gradient-primary)', opacity: 0.28 },
  docs: { gradient: 'var(--zn-aurora-gradient-cool)', opacity: 0.28 },
  notes: { gradient: 'var(--zn-aurora-gradient-cool)', opacity: 0.34 },
};

/**
 * Cohesive Aurora Glass 2-letter rounded-square suite monogram badge (Zs, Zt, Zd, Zn).
 */
export const ZeroSuiteAppBadge: React.FC<ZeroSuiteAppBadgeProps> = React.memo(
  ({ appId, size = 'md', active = true }) => {
    const app = getZeroSuiteAppDescriptor(appId);
    const tint = AURORA_BADGE_TINTS[appId];

    return (
      <span
        aria-hidden="true"
        className={`relative overflow-hidden inline-flex items-center justify-center font-display font-extrabold tracking-tight shrink-0 select-none ${SIZE_CLASSES[size]}`}
        style={{
          backgroundColor: active
            ? 'var(--zn-surface-glass-strong, rgba(16, 16, 21, 0.88))'
            : 'var(--zn-surface-pill, rgba(255, 255, 255, 0.055))',
          border: `1px solid ${
            active
              ? 'var(--zn-border-strong, rgba(255, 255, 255, 0.17))'
              : 'var(--zn-border-hairline, rgba(255, 255, 255, 0.09))'
          }`,
          color: active
            ? 'var(--zn-text-primary, #F7F7FA)'
            : 'var(--zn-text-secondary, rgba(247, 247, 250, 0.64))',
          boxShadow: active
            ? 'var(--zn-specular-top, inset 0 1px 0 rgba(255, 255, 255, 0.13)), 0 6px 16px -6px rgba(0, 0, 0, 0.55)'
            : undefined,
        }}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: tint.gradient,
              opacity: tint.opacity,
            }}
          />
        )}
        <span className="relative z-10">{app.monogram}</span>
      </span>
    );
  }
);

ZeroSuiteAppBadge.displayName = 'ZeroSuiteAppBadge';
