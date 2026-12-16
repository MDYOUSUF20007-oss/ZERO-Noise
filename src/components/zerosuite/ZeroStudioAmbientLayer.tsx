import React, { memo } from 'react';
import { useInterfaceStyle } from '../../context/interfaceStyleStore';
import type { ZeroSuiteAppId } from '../../utils/zeroSuitePolicy';

interface ZeroStudioAmbientLayerProps {
  activeTab: ZeroSuiteAppId;
}

interface AmbientMeshConfig {
  node1Background: string;
  node1Opacity: string;
  node2Background: string;
  node2Opacity: string;
  node3Background: string;
  node3Opacity: string;
}

const STUDIO_AMBIENT_MESHES: Record<Exclude<ZeroSuiteAppId, 'notes'>, AmbientMeshConfig> = {
  suite: {
    node1Background:
      'radial-gradient(ellipse 62% 58% at 48% 48%, rgba(245, 158, 11, 0.28) 0%, rgba(251, 146, 60, 0.15) 32%, rgba(236, 72, 153, 0.05) 58%, transparent 100%)',
    node1Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.35)',
    node2Background:
      'radial-gradient(ellipse 60% 56% at 54% 54%, rgba(251, 191, 36, 0.18) 0%, rgba(245, 158, 11, 0.09) 36%, transparent 100%)',
    node2Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.15)',
    node3Background:
      'radial-gradient(ellipse 64% 54% at 50% 48%, rgba(245, 158, 11, 0.16) 0%, rgba(236, 72, 153, 0.05) 40%, transparent 100%)',
    node3Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.05)',
  },
  catalog: {
    node1Background:
      'radial-gradient(ellipse 62% 58% at 48% 48%, rgba(244, 63, 94, 0.28) 0%, rgba(244, 63, 94, 0.16) 26%, rgba(244, 63, 94, 0.065) 52%, rgba(244, 63, 94, 0.018) 75%, transparent 100%)',
    node1Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.70)',
    node2Background:
      'radial-gradient(ellipse 60% 56% at 54% 54%, rgba(251, 113, 133, 0.18) 0%, rgba(244, 63, 94, 0.095) 30%, rgba(190, 18, 60, 0.032) 56%, transparent 100%)',
    node2Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.54)',
    node3Background:
      'radial-gradient(ellipse 64% 54% at 50% 48%, rgba(255, 255, 255, 0.075) 0%, rgba(244, 63, 94, 0.085) 32%, rgba(244, 63, 94, 0.025) 60%, transparent 100%)',
    node3Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.38)',
  },
  docs: {
    node1Background:
      'radial-gradient(ellipse 62% 58% at 48% 48%, rgba(47, 118, 246, 0.26) 0%, rgba(90, 194, 244, 0.16) 28%, rgba(140, 228, 236, 0.07) 54%, rgba(140, 228, 236, 0.018) 76%, transparent 100%)',
    node1Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.65)',
    node2Background:
      'radial-gradient(ellipse 60% 56% at 54% 54%, rgba(140, 228, 236, 0.22) 0%, rgba(59, 130, 246, 0.10) 32%, rgba(90, 194, 244, 0.035) 58%, transparent 100%)',
    node2Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.52)',
    node3Background:
      'radial-gradient(ellipse 64% 54% at 50% 48%, rgba(255, 255, 255, 0.09) 0%, rgba(90, 194, 244, 0.09) 32%, rgba(47, 118, 246, 0.028) 60%, transparent 100%)',
    node3Opacity: 'calc(var(--ambient-glow-opacity, 0.35) * 1.32)',
  },
};

/**
 * Per-app ambient drift/glow layer for ZERO Studio (Fluent Glass only).
 * ZeroNotes intentionally omits ambient drift to preserve distraction-free ink & reading focus.
 */
export const ZeroStudioAmbientLayer: React.FC<ZeroStudioAmbientLayerProps> = memo(({ activeTab }) => {
  const { isBrutalist, isMaterial, isAero, isDusk } = useInterfaceStyle();

  if (isBrutalist || isMaterial || isAero || isDusk) {
    return null;
  }

  if (activeTab === 'notes') {
    return null;
  }

  const mesh = STUDIO_AMBIENT_MESHES[activeTab];

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
      style={{ contain: 'strict' }}
    >
      {/* Layer 1: Primary App-Specific Atmospheric Drift (pre-feathered gradient — 0 blur-filter cost) */}
      <div
        className="ambient-mesh-node-1 absolute -top-20 -left-24 w-[600px] h-[520px] sm:w-[820px] sm:h-[680px] pointer-events-none"
        style={{
          background: mesh.node1Background,
          opacity: mesh.node1Opacity,
        }}
      />
      {/* Layer 2: Secondary Complementary Counterbalance Drift */}
      <div
        className="ambient-mesh-node-2 absolute -bottom-16 -right-16 sm:-bottom-20 sm:-right-20 w-[560px] h-[480px] sm:w-[740px] sm:h-[640px] pointer-events-none"
        style={{
          background: mesh.node2Background,
          opacity: mesh.node2Opacity,
        }}
      />
      {/* Layer 3: Subtle Center Specular Halo */}
      <div
        className="ambient-mesh-node-3 absolute top-[28%] left-1/2 -translate-x-1/2 w-[520px] h-[420px] sm:w-[680px] sm:h-[520px] pointer-events-none"
        style={{
          background: mesh.node3Background,
          opacity: mesh.node3Opacity,
        }}
      />
    </div>
  );
});

ZeroStudioAmbientLayer.displayName = 'ZeroStudioAmbientLayer';
