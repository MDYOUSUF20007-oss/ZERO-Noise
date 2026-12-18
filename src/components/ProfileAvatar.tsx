import React, { useState } from 'react';
import type { ProfileAccent, ProfileAvatarId } from '../types';
import { useInterfaceStyle } from '../context/interfaceStyleStore';
import { haptics } from '../utils/haptics';
import {
  AVATAR_ID_TO_EMBLEM,
  type AccentKey,
  type EmblemKey,
} from '../utils/profileAvatarThemes';
import { M3ExpressiveShape } from './M3ExpressiveElements';

export type { AccentKey, EmblemKey };

// 2. Phosphor Duotone Vector Emblem Icons (Drop-in SVG Renderer)
const EMBLEM_PATHS: Record<EmblemKey, { bg: string; fg: string }> = {
  Lotus: {
    bg: 'M128,200c-15.37,0-40.77-.18-70-17.64S19.31,143,16.28,131.82A7.94,7.94,0,0,1,21.74,122a69.59,69.59,0,0,1,30.82-.64h0c-7.63-23.88-4-42.44-1-51.71A8.2,8.2,0,0,1,61,64.18C68.56,65.79,81.28,70,94.6,80.8v0A108.49,108.49,0,0,0,88,119.18C88,178,128,200,128,200Zm106.26-78a69.59,69.59,0,0,0-30.82-.64h0c7.63-23.88,4-42.44,1-51.71A8.2,8.2,0,0,0,195,64.18c-7.52,1.61-20.24,5.8-33.56,16.62v0A108.49,108.49,0,0,1,168,119.18C168,178,128,200,128,200c15.37,0,40.77-.18,70-17.64s38.69-39.34,41.72-50.54A7.94,7.94,0,0,0,234.26,122Z',
    fg: 'M245.83,121.63a15.53,15.53,0,0,0-9.52-7.33,73.51,73.51,0,0,0-22.17-2.22c4-19.85,1-35.55-2.06-44.86a16.15,16.15,0,0,0-18.79-10.88,85.53,85.53,0,0,0-28.55,12.12,94.58,94.58,0,0,0-27.11-33.25,16.05,16.05,0,0,0-19.26,0A94.48,94.48,0,0,0,91.26,68.46,85.53,85.53,0,0,0,62.71,56.34,16.15,16.15,0,0,0,43.92,67.22c-3,9.31-6,25-2.06,44.86a73.51,73.51,0,0,0-22.17,2.22,15.53,15.53,0,0,0-9.52,7.33,16,16,0,0,0-1.6,12.27c3.39,12.57,13.8,36.48,45.33,55.32S113.13,208,128.05,208s42.67,0,74-18.78c31.53-18.84,41.94-42.75,45.33-55.32A16,16,0,0,0,245.83,121.63ZM59.14,72.14a.2.2,0,0,1,.23-.15A70.43,70.43,0,0,1,85.18,83.66,118.65,118.65,0,0,0,80,119.17c0,18.74,3.77,34,9.11,46.28A123.59,123.59,0,0,1,69.57,140C51.55,108.62,55.3,84,59.14,72.14Zm3,103.35C35.47,159.57,26.82,140.05,24,129.7a59.82,59.82,0,0,1,22.5-1.17,129.08,129.08,0,0,0,9.15,19.41,142.28,142.28,0,0,0,34,39.56A114.92,114.92,0,0,1,62.1,175.49ZM128,190.4c-9.33-6.94-32-28.23-32-71.23C96,76.7,118.38,55.24,128,48c9.62,7.26,32,28.72,32,71.19C160,162.17,137.33,183.46,128,190.4ZM170.82,83.66A70.43,70.43,0,0,1,196.63,72a.2.2,0,0,1,.23.15C200.7,84,204.45,108.62,186.43,140a123.32,123.32,0,0,1-19.54,25.48c5.34-12.26,9.11-27.54,9.11-46.28A118.65,118.65,0,0,0,170.82,83.66ZM232,129.72c-2.77,10.25-11.4,29.81-38.09,45.77a114.92,114.92,0,0,1-27.55,12,142.28,142.28,0,0,0,34-39.56,129.08,129.08,0,0,0,9.15-19.41A59.69,59.69,0,0,1,232,129.71Z',
  },
  Eclipse: {
    bg: 'M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z',
    fg: 'M245.11,60.68c-7.65-13.19-27.84-16.16-58.5-8.66A95.93,95.93,0,0,0,32,128a98,98,0,0,0,.78,12.31C5.09,169,5.49,186,10.9,195.32,16,204.16,26.64,208,40.64,208a124.11,124.11,0,0,0,28.79-4A95.93,95.93,0,0,0,224,128a97.08,97.08,0,0,0-.77-12.25c12.5-13,20.82-25.35,23.65-35.92C248.83,72.51,248.24,66.07,245.11,60.68ZM128,48a80.11,80.11,0,0,1,78,62.2c-17.06,16.06-40.15,32.53-62.07,45.13C116.38,171.14,92.48,181,73.42,186.4A79.94,79.94,0,0,1,128,48ZM24.74,187.29c-1.46-2.51-.65-7.24,2.22-13a79.05,79.05,0,0,1,10.29-15.05,96,96,0,0,0,18,31.32C38,193.46,27.24,191.61,24.74,187.29ZM128,208a79.45,79.45,0,0,1-38.56-9.94,370,370,0,0,0,62.43-28.86c21.58-12.39,40.68-25.82,56.07-39.08A80.07,80.07,0,0,1,128,208ZM231.42,75.69c-1.7,6.31-6.19,13.53-12.63,21.13a95.69,95.69,0,0,0-18-31.35c14.21-2.35,27.37-2.17,30.5,3.24C232.19,70.28,232.24,72.63,231.42,75.69Z',
  },
  Aegis: {
    bg: 'M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z',
    fg: 'M80.57,117A8,8,0,0,1,91,112.57l29,11.61V96a8,8,0,0,1,16,0v28.18l29-11.61A8,8,0,1,1,171,127.43l-30.31,12.12L158.4,163.2a8,8,0,1,1-12.8,9.6L128,149.33,110.4,172.8a8,8,0,1,1-12.8-9.6l17.74-23.65L85,127.43A8,8,0,0,1,80.57,117ZM224,56v56c0,52.72-25.52,84.67-46.93,102.19-23.06,18.86-46,25.27-47,25.53a8,8,0,0,1-4.2,0c-1-.26-23.91-6.67-47-25.53C57.52,196.67,32,164.72,32,112V56A16,16,0,0,1,48,40H208A16,16,0,0,1,224,56Zm-16,0L48,56l0,56c0,37.3,13.82,67.51,41.07,89.81A128.25,128.25,0,0,0,128,223.62a129.3,129.3,0,0,0,39.41-22.2C194.34,179.16,208,149.07,208,112Z',
  },
  Volt: {
    bg: 'M96,240l16-80L48,136,160,16,144,96l64,24Z',
    fg: 'M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z',
  },
  Nocturne: {
    bg: 'M210.69,158.18A88,88,0,1,1,97.82,45.31,96.08,96.08,0,0,0,192,160,96.78,96.78,0,0,0,210.69,158.18Z',
    fg: 'M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z',
  },
  Phoenix: {
    bg: 'M208,144a80,80,0,0,1-160,0c0-30.57,14.42-58.26,31-80l33,32,26.27-72C159.86,41.92,208,88.15,208,144Z',
    fg: 'M183.89,153.34a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68ZM216,144a88,88,0,0,1-176,0c0-27.92,11-56.47,32.66-84.85a8,8,0,0,1,11.93-.89l24.12,23.41,22-60.41a8,8,0,0,1,12.63-3.41C165.21,36,216,84.55,216,144Zm-16,0c0-46.09-35.79-85.92-58.21-106.33L119.52,98.74a8,8,0,0,1-13.09,3L80.06,76.16C64.09,99.21,56,122,56,144a72,72,0,0,0,144,0Z',
  },
  Sovereign: {
    bg: 'M216.71,99.73l-15.6,93.59a8,8,0,0,1-7.89,6.68H62.78a8,8,0,0,1-7.89-6.68L39.29,99.73l.08,0a19.82,19.82,0,0,0,9.22-4.16h0L88,144l32-73.65h0a20,20,0,0,0,15.92,0h0L168,144l39.39-48.48h0a19.82,19.82,0,0,0,9.22,4.16Z',
    fg: 'M248,80a28,28,0,1,0-51.12,15.77l-26.79,33L146,73.4a28,28,0,1,0-36.06,0L85.91,128.74l-26.79-33a28,28,0,1,0-26.6,12L47,194.63A16,16,0,0,0,62.78,208H193.22A16,16,0,0,0,209,194.63l14.47-86.85A28,28,0,0,0,248,80ZM128,40a12,12,0,1,1-12,12A12,12,0,0,1,128,40ZM24,80A12,12,0,1,1,36,92,12,12,0,0,1,24,80ZM193.22,192H62.78L48.86,108.52,81.79,149A8,8,0,0,0,88,152a7.83,7.83,0,0,0,1.08-.07,8,8,0,0,0,6.26-4.74l29.3-67.4a27,27,0,0,0,6.72,0l29.3,67.4a8,8,0,0,0,6.26,4.74A7.83,7.83,0,0,0,168,152a8,8,0,0,0,6.21-3l32.93-40.52ZM220,92a12,12,0,1,1,12-12A12,12,0,0,1,220,92Z',
  },
  Pathfinder: {
    bg: 'M248,128l-96,24-24,96-24-96L8,128l96-24L128,8l24,96Z',
    fg: 'M249.94,120.24l-27.05-6.76a95.86,95.86,0,0,0-80.37-80.37l-6.76-27a8,8,0,0,0-15.52,0l-6.76,27.05a95.86,95.86,0,0,0-80.37,80.37l-27,6.76a8,8,0,0,0,0,15.52l27.05,6.76a95.86,95.86,0,0,0,80.37,80.37l6.76,27.05a8,8,0,0,0,15.52,0l6.76-27.05a95.86,95.86,0,0,0,80.37-80.37l27.05-6.76a8,8,0,0,0,0-15.52Zm-95.49,22.9L139.31,128l15.14-15.14L215,128Zm-52.9,0L41,128l60.57-15.14L116.69,128ZM205.77,109.2,158.6,97.4,146.8,50.23A79.88,79.88,0,0,1,205.77,109.2Zm-62.63-7.65L128,116.69l-15.14-15.14L128,41ZM109.2,50.23,97.4,97.4,50.23,109.2A79.88,79.88,0,0,1,109.2,50.23Zm-59,96.57L97.4,158.6l11.8,47.17A79.88,79.88,0,0,1,50.23,146.8Zm62.63,7.65L128,139.31l15.14,15.14L128,215Zm33.94,51.32,11.8-47.17,47.17-11.8A79.88,79.88,0,0,1,146.8,205.77Z',
  },
  Quantum: {
    bg: 'M210.26,210.26c-17.23,17.23-68-5.63-113.46-51.06S28.51,63,45.74,45.74s68,5.63,113.46,51.06S227.49,193,210.26,210.26Z',
    fg: 'M196.12,128c24.65-34.61,37.22-70.38,19.74-87.86S162.61,35.23,128,59.88C93.39,35.23,57.62,22.66,40.14,40.14S35.23,93.39,59.88,128c-24.65,34.61-37.22,70.38-19.74,87.86h0c5.63,5.63,13.15,8.14,21.91,8.14,18.48,0,42.48-11.17,66-27.88C151.47,212.83,175.47,224,194,224c8.76,0,16.29-2.52,21.91-8.14h0C233.34,198.38,220.77,162.61,196.12,128Zm8.43-76.55c7.64,7.64,2.48,32.4-18.52,63.28a300.33,300.33,0,0,0-21.19-23.57A300.33,300.33,0,0,0,141.27,70C172.15,49,196.91,43.8,204.55,51.45ZM176.29,128a289.14,289.14,0,0,1-22.76,25.53A289.14,289.14,0,0,1,128,176.29a289.14,289.14,0,0,1-25.53-22.76A289.14,289.14,0,0,1,79.71,128,298.62,298.62,0,0,1,128,79.71a289.14,289.14,0,0,1,25.53,22.76A289.14,289.14,0,0,1,176.29,128ZM51.45,51.45c2.2-2.21,5.83-3.35,10.62-3.35C73.89,48.1,92.76,55,114.72,70A304,304,0,0,0,91.16,91.16,300.33,300.33,0,0,0,70,114.73C49,83.85,43.81,59.09,51.45,51.45Zm0,153.1C43.81,196.91,49,172.15,70,141.27a300.33,300.33,0,0,0,21.19,23.57A304.18,304.18,0,0,0,114.73,186C83.85,207,59.09,212.2,51.45,204.55Zm153.1,0c-7.64,7.65-32.4,2.48-63.28-18.52a304.18,304.18,0,0,0,23.57-21.19A300.33,300.33,0,0,0,186,141.27C207,172.15,212.19,196.91,204.55,204.55ZM140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Z',
  },
  Vanguard: {
    bg: 'M141.66,201,129,213.66a8,8,0,0,1-11.32,0L92,188,58.35,221.66a8,8,0,0,1-11.32,0L34.34,209a8,8,0,0,1,0-11.31L68,164,42.34,138.36a8,8,0,0,1,0-11.32L55,114.34a8,8,0,0,1,11.32,0l75.3,75.3A8,8,0,0,1,141.66,201Z',
    fg: 'M216,32H152a8,8,0,0,0-6.34,3.12l-64,83.21L72,108.69a16,16,0,0,0-22.64,0l-12.69,12.7a16,16,0,0,0,0,22.63l20,20-28,28a16,16,0,0,0,0,22.63l12.69,12.68a16,16,0,0,0,22.62,0l28-28,20,20a16,16,0,0,0,22.64,0l12.69-12.7a16,16,0,0,0,0-22.63l-9.64-9.64,83.21-64A8,8,0,0,0,224,104V40A8,8,0,0,0,216,32ZM52.69,216,40,203.32l28-28L80.68,188Zm70.61-8L48,132.71,60.7,120,136,195.31ZM208,100.06l-81.74,62.88L115.32,152l50.34-50.34a8,8,0,0,0-11.32-11.31L104,140.68,93.07,129.74,155.94,48H208Z',
  },
};

export const ZeroEmblemIcon: React.FC<{
  emblem: EmblemKey;
  color: string;
  size?: number;
  isBrutalist?: boolean;
}> = ({ emblem, color, size = 28, isBrutalist = false }) => {
  const paths = EMBLEM_PATHS[emblem] || EMBLEM_PATHS.Lotus;
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill={color} className="ph-icon" aria-hidden="true">
      <path d={paths.bg} opacity={isBrutalist ? 0.32 : 0.22} />
      <path d={paths.fg} />
    </svg>
  );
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
  const { isBespoke, isFluentGlass, isBrutalist, isMaterial } = useInterfaceStyle();
  const [pulsing, setPulsing] = useState(false);
  const emblem = AVATAR_ID_TO_EMBLEM[avatarId] || 'Lotus';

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

  if (isMaterial) {
    const highlighted = glowHighlighted || pulsing;
    const boxPx = size === 'lg' ? 56 : size === 'sm' ? 36 : 44;
    const bgToken = highlighted
      ? 'var(--md-sys-color-tertiary-container)'
      : 'var(--md-sys-color-primary-container)';
    const fgToken = highlighted
      ? 'var(--md-sys-color-on-tertiary-container)'
      : 'var(--md-sys-color-on-primary-container)';

    const shapeNode = (
      <M3ExpressiveShape
        variant={highlighted ? 'cookie7' : 'squircle'}
        size={boxPx}
        color={bgToken}
        strokeColor="var(--md-sys-color-outline-variant)"
        strokeWidth={4}
        className={pulsing ? 'scale-110' : ''}
      >
        <ZeroEmblemIcon emblem={emblem} color={fgToken} size={iconPx} />
      </M3ExpressiveShape>
    );

    if (interactive) {
      return (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Interactive profile emblem"
          className="inline-flex items-center justify-center shrink-0 cursor-pointer liquid-spring focus-visible:outline-none"
        >
          {shapeNode}
        </button>
      );
    }

    return <div className="inline-flex items-center justify-center shrink-0">{shapeNode}</div>;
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
