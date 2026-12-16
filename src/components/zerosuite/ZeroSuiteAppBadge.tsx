import React from 'react';
import {
  BRUTALIST_SUITE_COLORS,
  getZeroSuiteAppDescriptor,
  getZeroSuiteThemeTokens,
  type ZeroSuiteAppId,
} from '../../utils/zeroSuitePolicy';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';

interface ZeroSuiteAppBadgeProps {
  appId: ZeroSuiteAppId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
  noOuterGlow?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ZeroSuiteAppBadgeProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-[5px] text-[10px]',
  sm: 'w-6 h-6 rounded-[6px] text-[10px]',
  md: 'w-8 h-8 rounded-[7px] text-[12px]',
  lg: 'w-11 h-11 rounded-[10px] text-[15px]',
};

const BRUTALIST_SIZE_CLASSES: Record<NonNullable<ZeroSuiteAppBadgeProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-[5px] text-[10px]',
  sm: 'w-6 h-6 rounded-[6px] text-[10px]',
  md: 'w-8 h-8 rounded-[8px] text-[12px]',
  lg: 'w-11 h-11 rounded-[10px] text-[15px]',
};

/**
 * Creative Cloud-inspired 2-letter rounded-square suite monogram badge (Zs, Zt, Zd, Zn).
 */
export const ZeroSuiteAppBadge: React.FC<ZeroSuiteAppBadgeProps> = React.memo(
  ({ appId, size = 'md', active = true, noOuterGlow = false }) => {
    const { isBrutalist, isMaterial, materialMode } = useInterfaceStyle();
    const isLightMaterial = isMaterial && materialMode === 'light';
    const app = getZeroSuiteAppDescriptor(appId);
    const brutalPalette = BRUTALIST_SUITE_COLORS[appId];
    const tokens = getZeroSuiteThemeTokens(appId, isBrutalist, isMaterial, isLightMaterial);

    if (isBrutalist) {
      const useWhite = active && brutalPalette.ink === '#FFFFFF';
      return (
        <span
          aria-hidden="true"
          data-force-white={useWhite ? 'true' : undefined}
          className={`inline-flex items-center justify-center font-display font-black tracking-tight shrink-0 select-none ${BRUTALIST_SIZE_CLASSES[size]}`}
          style={{
            backgroundColor: active ? brutalPalette.bg : 'var(--nb-surface-alt)',
            border: '2px solid var(--nb-border-color)',
            color: active ? brutalPalette.ink : brutalPalette.paperText,
            boxShadow: active ? '2px 2px 0 0 var(--nb-shadow-color)' : 'none',
          }}
        >
          {app.monogram}
        </span>
      );
    }

    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center font-display font-extrabold tracking-tight shrink-0 select-none ${SIZE_CLASSES[size]}`}
        style={{
          background: active
            ? tokens.badgeBg
            : isMaterial
            ? 'var(--md-sys-color-surface-container)'
            : 'var(--surface-tonal)',
          border: `1.5px solid ${active ? tokens.border : 'var(--border-strong)'}`,
          color: active ? tokens.badgeInk : 'var(--text-secondary)',
          boxShadow:
            active && !isMaterial
              ? noOuterGlow
                ? 'inset 0 1px 0 rgba(255,255,255,0.32)'
                : `inset 0 1px 0 rgba(255,255,255,0.32), 0 6px 16px -4px ${app.softBg}`
              : undefined,
        }}
      >
        {app.monogram}
      </span>
    );
  }
);

ZeroSuiteAppBadge.displayName = 'ZeroSuiteAppBadge';
