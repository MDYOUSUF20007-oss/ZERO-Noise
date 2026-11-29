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

/**
 * Creative Cloud-inspired 2-letter rounded-square suite monogram badge (Zs, Zt, Zd, Zn).
 */
export const ZeroSuiteAppBadge: React.FC<ZeroSuiteAppBadgeProps> = React.memo(
  ({ appId, size = 'md', active = true }) => {
    const app = getZeroSuiteAppDescriptor(appId);
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center font-display font-extrabold tracking-tight shrink-0 select-none ${SIZE_CLASSES[size]}`}
        style={{
          background: active
            ? `linear-gradient(145deg, ${app.softBg}, rgba(12, 14, 20, 0.85))`
            : 'var(--surface-tonal)',
          border: `1.5px solid ${active ? app.borderHex : 'var(--border-strong)'}`,
          color: active ? app.accentHex : 'var(--text-secondary)',
          boxShadow: active ? `inset 0 1px 0 rgba(255,255,255,0.18), 0 4px 12px -4px ${app.softBg}` : undefined,
        }}
      >
        {app.monogram}
      </span>
    );
  }
);

ZeroSuiteAppBadge.displayName = 'ZeroSuiteAppBadge';
