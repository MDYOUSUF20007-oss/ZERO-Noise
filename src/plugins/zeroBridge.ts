import { Capacitor, registerPlugin } from '@capacitor/core';

export interface ZeroBridgePluginInterface {
  verifyAuthorIntegrity(): Promise<{
    valid: boolean;
    author: string;
    kofi: string;
    supportEmail: string;
  }>;
  syncRoutinesToNative(options: { routinesJson: string }): Promise<{ success: boolean }>;
  exitApp(): Promise<void>;
  setTargetFps(options: { fps: number }): Promise<{ success: boolean; fps: number }>;
  getTargetFps(): Promise<{ fps: number }>;
  setAppIcon(options: { icon: 'new' | 'classic' | 'studio' }): Promise<{ success: boolean; icon: string }>;
  getAppIcon(): Promise<{ icon: string }>;
  setZeroScorciaEnabled(options: {
    appId: 'catalog' | 'docs' | 'notes';
    enabled: boolean;
  }): Promise<{ success: boolean; appId: string; enabled: boolean; pinRequested: boolean }>;
  getZeroScorciaState(): Promise<{ catalog: boolean; docs: boolean; notes: boolean }>;
  consumePendingScorciaLaunch(): Promise<{ appId: string }>;
}

export const ZeroBridge = registerPlugin<ZeroBridgePluginInterface>('ZeroBridge');

export function isZeroBridgePluginAvailable(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('ZeroBridge');
  } catch {
    return false;
  }
}

/**
 * Dispatches the target display refresh rate / frame rate (24, 30, 60, 90, 120 FPS or 0 for display native).
 * Android's WindowManager.LayoutParams sets preferredDisplayRefreshRate via SurfaceFlinger.
 */
export async function setNativeTargetFps(fps: number): Promise<boolean> {
  try {
    if (isZeroBridgePluginAvailable()) {
      await ZeroBridge.setTargetFps({ fps });
      return true;
    }
  } catch {
    // Graceful fallback on web or unsupported platforms
  }
  return false;
}

export async function setNativeAppIcon(icon: 'new' | 'classic' | 'studio'): Promise<boolean> {
  try {
    if (isZeroBridgePluginAvailable()) {
      await ZeroBridge.setAppIcon({ icon });
      return true;
    }
  } catch {
    // Graceful fallback on web or unsupported platforms
  }
  return false;
}

export async function getNativeAppIcon(): Promise<'new' | 'classic' | 'studio'> {
  try {
    if (isZeroBridgePluginAvailable()) {
      const res = await ZeroBridge.getAppIcon();
      if (res.icon === 'studio' || res.icon === 'classic') return res.icon;
      return 'new';
    }
  } catch {
    // Graceful fallback on web or unsupported platforms
  }
  return 'new';
}

export async function setNativeZeroScorciaEnabled(
  appId: 'catalog' | 'docs' | 'notes',
  enabled: boolean
): Promise<boolean> {
  try {
    if (isZeroBridgePluginAvailable()) {
      const res = await ZeroBridge.setZeroScorciaEnabled({ appId, enabled });
      return Boolean(res.success);
    }
  } catch {
    // Graceful fallback on web or unsupported platforms
  }
  return false;
}

export async function getNativeZeroScorciaState(): Promise<{
  catalog: boolean;
  docs: boolean;
  notes: boolean;
} | null> {
  try {
    if (isZeroBridgePluginAvailable()) {
      return await ZeroBridge.getZeroScorciaState();
    }
  } catch {
    // Graceful fallback on web or unsupported platforms
  }
  return null;
}

export async function consumePendingNativeScorciaLaunch(): Promise<'catalog' | 'docs' | 'notes' | null> {
  try {
    if (isZeroBridgePluginAvailable()) {
      const res = await ZeroBridge.consumePendingScorciaLaunch();
      if (res.appId === 'catalog' || res.appId === 'docs' || res.appId === 'notes') {
        return res.appId;
      }
    }
  } catch {
    // Graceful fallback on web or unsupported platforms
  }
  return null;
}
