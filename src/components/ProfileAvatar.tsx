import React, { useState } from 'react';
import type { ProfileAccent, ProfileAvatarId } from '../types';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { haptics } from '../utils/haptics';
import {
  AVATAR_ID_TO_EMBLEM,
  type AccentKey,
  type EmblemKey,
} from '../utils/profileAvatarThemes';

export type { AccentKey, EmblemKey };

// 2. Upgraded Multi-Layered Vector Emblem Icons (Drop-in SVG Renderer)
export const ZeroEmblemIcon: React.FC<{
  emblem: EmblemKey;
  color: string;
  size?: number;
  isBrutalist?: boolean;
}> = ({ emblem, color, size = 28, isBrutalist = false }) => {
  const sw = isBrutalist ? 2.5 : 1.75;
  const swSub = isBrutalist ? 2.4 : 1.2;
  const cap = isBrutalist ? 'square' : 'round';
  const join = isBrutalist ? 'miter' : 'round';
  const subOpacity = isBrutalist ? 1 : undefined;

  switch (emblem) {
    case 'Monk':
      // Concentric Zen Halo + Floating Meditation Core + 4 Cardinal Ticks
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="12"
            r="9.5"
            stroke={color}
            strokeWidth={isBrutalist ? 2.4 : 1.2}
            strokeOpacity={subOpacity ?? 0.35}
            strokeDasharray={isBrutalist ? '4 2.5' : '3 2'}
          />
          <circle cx="12" cy="12" r="6.5" stroke={color} strokeWidth={sw} />
          <circle cx="12" cy="12" r="2.5" fill={color} />
          <path
            d="M12 1.5V3.5M12 20.5V22.5M1.5 12H3.5M20.5 12H22.5"
            stroke={color}
            strokeWidth={isBrutalist ? 2.4 : 1.3}
            strokeLinecap={cap}
            strokeOpacity={subOpacity ?? 0.6}
          />
        </svg>
      );

    case 'Void Eye':
      // Cybernetic All-Seeing Geometry + Vertical Slit Pupil + Outer Rays
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M1.75 12C3.6 7.5 7.4 4.75 12 4.75C16.6 4.75 20.4 7.5 22.25 12C20.4 16.5 16.6 19.25 12 19.25C7.4 19.25 3.6 16.5 1.75 12Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin={join}
          />
          <circle cx="12" cy="12" r="4" stroke={color} strokeWidth={isBrutalist ? 2.4 : 1.4} strokeOpacity={subOpacity ?? 0.85} />
          <ellipse cx="12" cy="12" rx="1.3" ry="2.8" fill={color} />
          <path
            d="M12 2V3.2M12 20.8V22M7 3.2L7.6 4.3M17 3.2L16.4 4.3"
            stroke={color}
            strokeWidth={swSub}
            strokeLinecap={cap}
            strokeOpacity={subOpacity ?? 0.45}
          />
        </svg>
      );

    case 'Sentinel':
      // Tactical Double-Layered Aegis Shield + Precision Core Check
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.25L4.25 5.6V11.4C4.25 16.55 7.55 21.15 12 22.5C16.45 21.15 19.75 16.55 19.75 11.4V5.6L12 2.25Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin={join}
          />
          {!isBrutalist && (
            <path
              d="M12 5.1L6.75 7.4V11.3C6.75 15.1 9.05 18.5 12 19.65C14.95 18.5 17.25 15.1 17.25 11.3V7.4L12 5.1Z"
              stroke={color}
              strokeWidth="1.1"
              strokeOpacity="0.35"
              strokeLinejoin="round"
            />
          )}
          <path
            d="M9.25 12.1L11.15 14L15 9.85"
            stroke={color}
            strokeWidth={isBrutalist ? 2.6 : 1.9}
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
        </svg>
      );

    case 'Spark':
      // High-Voltage Split Lightning Bolt + Energy Orbit Nodes
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M13.2 2.25L5.25 13.2H11.5L10.3 21.75L18.75 10.6H12.4L13.2 2.25Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin={join}
          />
          {!isBrutalist && (
            <path
              d="M13.2 2.25L5.25 13.2H11.5L10.3 21.75L18.75 10.6H12.4L13.2 2.25Z"
              fill={color}
              fillOpacity="0.18"
            />
          )}
          <circle cx="4.5" cy="6.5" r={isBrutalist ? 1.4 : 1} fill={color} fillOpacity={subOpacity ?? 0.55} />
          <circle cx="19.5" cy="17.5" r={isBrutalist ? 1.4 : 1} fill={color} fillOpacity={subOpacity ?? 0.55} />
        </svg>
      );

    case 'Night Owl':
      // Sharp Crescent Moon + 4-Point Polaris Star + Constellation Nodes
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M19.8 14.6A8.25 8.25 0 0 1 9.4 4.2A8.25 8.25 0 1 0 19.8 14.6Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
          {!isBrutalist && (
            <path
              d="M19.8 14.6A8.25 8.25 0 0 1 9.4 4.2A8.25 8.25 0 1 0 19.8 14.6Z"
              fill={color}
              fillOpacity="0.14"
            />
          )}
          <path
            d="M16.5 4.25L17.25 6.5L19.5 7.25L17.25 8L16.5 10.25L15.75 8L13.5 7.25L15.75 6.5L16.5 4.25Z"
            fill={color}
          />
          <circle cx="13.2" cy="11.2" r={isBrutalist ? 1.2 : 0.9} fill={color} fillOpacity={subOpacity ?? 0.65} />
        </svg>
      );

    case 'Ember':
    default:
      // Twin-Crown Sacred Flame + Inner Core + Rising Sparks
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <path
            d="M12.3 2.25C12.5 5.6 9.8 7.5 9.8 10.4C9.8 11.7 10.7 12.6 11.9 12.6C13.2 12.6 14 11.5 14.1 10.1C16.6 11.6 17.75 13.9 17.75 16.15C17.75 19.65 15.15 22 12 22C8.6 22 6.25 19.45 6.25 15.95C6.25 11.65 9.6 7.85 12.3 2.25Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap={cap}
            strokeLinejoin={join}
          />
          <path
            d="M12 14.4C10.75 15.3 10.1 16.45 10.1 17.65C10.1 18.85 10.95 19.75 12 19.75C13.05 19.75 13.9 18.85 13.9 17.65C13.9 16.45 13.25 15.3 12 14.4Z"
            fill={color}
          />
          <circle cx="16.5" cy="6.5" r={isBrutalist ? 1.3 : 1} fill={color} fillOpacity={subOpacity ?? 0.6} />
          <circle cx="7.2" cy="8.5" r={isBrutalist ? 1.1 : 0.8} fill={color} fillOpacity={subOpacity ?? 0.4} />
        </svg>
      );
  }
};

interface ProfileAvatarProps {
  avatarId: ProfileAvatarId;
  accent?: ProfileAccent;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  glowHighlighted?: boolean;
  onPulse?: () => void;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  avatarId,
  size = 'md',
  interactive = false,
  glowHighlighted = false,
  onPulse,
}) => {
  const { isBespoke, isFluentGlass, isBrutalist } = useInterfaceStyle();
  const [pulsing, setPulsing] = useState(false);
  const emblem = AVATAR_ID_TO_EMBLEM[avatarId] || 'Monk';

  const boxSize = isBrutalist
    ? size === 'lg'
      ? 'w-14 h-14 rounded-[12px]'
      : size === 'sm'
      ? 'w-9 h-9 rounded-[8px]'
      : 'w-11 h-11 rounded-[10px]'
    : isBespoke
    ? size === 'lg'
      ? 'w-14 h-14 rounded-md'
      : size === 'sm'
      ? 'w-9 h-9 rounded-sm'
      : 'w-11 h-11 rounded-md'
    : size === 'lg'
    ? 'w-14 h-14 rounded-2xl'
    : size === 'sm'
    ? 'w-9 h-9 rounded-xl'
    : 'w-11 h-11 rounded-2xl';
  const iconPx = size === 'lg' ? 28 : size === 'sm' ? 20 : 24;

  const handleClick = (e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    haptics.tick(960);
    setPulsing(true);
    setTimeout(() => setPulsing(false), isBespoke || isFluentGlass || isBrutalist ? 180 : 550);
    onPulse?.();
  };

  if (isBrutalist) {
    const highlighted = glowHighlighted || pulsing;
    const brutalistStyle: React.CSSProperties = {
      backgroundColor: highlighted ? 'var(--nb-pop)' : 'var(--nb-surface)',
      border: '2px solid var(--nb-border-color)',
      boxShadow: pulsing
        ? '1px 1px 0 0 var(--nb-shadow-color)'
        : '3px 3px 0 0 var(--nb-shadow-color)',
      transform: pulsing ? 'translate3d(1.5px, 1.5px, 0)' : undefined,
    };
    const iconColor = highlighted ? 'var(--nb-pop-ink)' : 'var(--nb-ink)';

    if (interactive) {
      return (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Interactive profile emblem"
          style={brutalistStyle}
          className={`${boxSize} liquid-spring flex items-center justify-center shrink-0 cursor-pointer`}
        >
          <ZeroEmblemIcon emblem={emblem} color={iconColor} size={iconPx} isBrutalist />
        </button>
      );
    }

    return (
      <div
        style={brutalistStyle}
        className={`${boxSize} flex items-center justify-center shrink-0`}
      >
        <ZeroEmblemIcon emblem={emblem} color={iconColor} size={iconPx} isBrutalist />
      </div>
    );
  }

  if (isFluentGlass) {
    const highlighted = glowHighlighted || pulsing;
    const glassClass = highlighted ? 'liquid-inset' : 'liquid-squircle';
    const glassColor = highlighted ? '#7DD3FC' : '#F4F4F5';
    const scaleCls = pulsing ? 'scale-105' : '';

    if (interactive) {
      return (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Interactive profile emblem"
          style={{ width: undefined, height: undefined }}
          className={`${boxSize} ${glassClass} liquid-spring ${scaleCls} flex items-center justify-center shrink-0`}
        >
          <ZeroEmblemIcon emblem={emblem} color={glassColor} size={iconPx} />
        </button>
      );
    }

    return (
      <div
        style={{ width: undefined, height: undefined }}
        className={`${boxSize} ${glassClass} ${scaleCls} flex items-center justify-center shrink-0`}
      >
        <ZeroEmblemIcon emblem={emblem} color={glassColor} size={iconPx} />
      </div>
    );
  }

  if (isBespoke) {
    const bespokeBorderClass = pulsing
      ? 'border-blue-400'
      : glowHighlighted
      ? 'border-blue-500'
      : 'border-neutral-800';
    const bespokeIconColor = '#3B82F6';

    if (interactive) {
      return (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Interactive profile emblem"
          className={`${boxSize} border ${bespokeBorderClass} bg-neutral-950 hover:border-neutral-600 flex items-center justify-center shrink-0 transition-colors duration-75`}
        >
          <ZeroEmblemIcon emblem={emblem} color={bespokeIconColor} size={iconPx} />
        </button>
      );
    }

    return (
      <div
        className={`${boxSize} border ${bespokeBorderClass} bg-neutral-950 flex items-center justify-center shrink-0 transition-colors duration-75`}
      >
        <ZeroEmblemIcon emblem={emblem} color={bespokeIconColor} size={iconPx} />
      </div>
    );
  }

  const boxGlowStyle: React.CSSProperties =
    glowHighlighted || pulsing
      ? {
          background:
            'radial-gradient(circle at 50% 35%, rgba(var(--accent-rgb, 255, 255, 255), 0.24), rgba(10, 10, 12, 0.96))',
          borderColor: 'rgba(var(--accent-rgb, 255, 255, 255), 0.72)',
          boxShadow: pulsing
            ? '0 0 24px rgba(var(--accent-rgb, 255, 255, 255), 0.42), inset 0 0 8px rgba(var(--accent-rgb, 255, 255, 255), 0.2)'
            : '0 0 14px -1px rgba(var(--accent-rgb, 255, 255, 255), 0.42), inset 0 0 8px rgba(var(--accent-rgb, 255, 255, 255), 0.18)',
        }
      : {
          background:
            'radial-gradient(circle at 50% 35%, rgba(var(--accent-rgb, 255, 255, 255), 0.14), rgba(10, 10, 12, 0.94))',
          borderColor: 'rgba(var(--accent-rgb, 255, 255, 255), 0.45)',
          boxShadow:
            '0 0 10px -2px rgba(var(--accent-rgb, 255, 255, 255), 0.2), inset 0 0 6px rgba(var(--accent-rgb, 255, 255, 255), 0.08)',
        };

  if (interactive) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Interactive profile emblem"
        style={boxGlowStyle}
        className={`${boxSize} border-2 flex items-center justify-center shrink-0 transition-all duration-300 ${
          pulsing ? 'scale-110 rotate-6' : 'hover:scale-105 active:scale-95'
        }`}
      >
        <ZeroEmblemIcon emblem={emblem} color="var(--accent-hex, #FFFFFF)" size={iconPx} />
      </button>
    );
  }

  return (
    <div
      style={boxGlowStyle}
      className={`${boxSize} border-2 flex items-center justify-center shrink-0 transition-all duration-300`}
    >
      <ZeroEmblemIcon emblem={emblem} color="var(--accent-hex, #FFFFFF)" size={iconPx} />
    </div>
  );
};
