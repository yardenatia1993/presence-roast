import { NativeModules, Platform } from 'react-native';

interface PresenceUsageNativeModule {
  isUsageAccessGranted?: () => Promise<boolean>;
  openUsageAccessSettings?: () => Promise<void>;
  getForegroundApp?: () => Promise<string | null>;
  startWatchingForbiddenApps?: (appPackageNames: string[]) => Promise<void>;
  stopWatchingForbiddenApps?: () => Promise<void>;
}

const nativeUsageModule = NativeModules.PresenceUsageModule as PresenceUsageNativeModule | undefined;

export const androidUsageService = {
  async isUsageAccessGranted(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }

    return nativeUsageModule?.isUsageAccessGranted?.() ?? false;
  },

  async openUsageAccessSettings(): Promise<void> {
    if (Platform.OS !== 'android') {
      return;
    }

    if (nativeUsageModule?.openUsageAccessSettings) {
      await nativeUsageModule.openUsageAccessSettings();
      return;
    }

    // TODO: Open ACTION_USAGE_ACCESS_SETTINGS from the Kotlin module in the dev build.
    console.log('[Mock Android usage] Usage access settings would open here.');
  },

  async getForegroundApp(): Promise<string | null> {
    if (Platform.OS !== 'android') {
      return null;
    }

    return nativeUsageModule?.getForegroundApp?.() ?? null;
  },

  async startWatchingForbiddenApps(appPackageNames: string[]): Promise<void> {
    if (Platform.OS !== 'android') {
      return;
    }

    if (nativeUsageModule?.startWatchingForbiddenApps) {
      await nativeUsageModule.startWatchingForbiddenApps(appPackageNames);
      return;
    }

    // TODO: Poll UsageStatsManager in Kotlin only after explicit user consent and permission grant.
    console.log('[Mock Android usage] Watching forbidden apps:', appPackageNames);
  },

  async stopWatchingForbiddenApps(): Promise<void> {
    if (Platform.OS !== 'android') {
      return;
    }

    if (nativeUsageModule?.stopWatchingForbiddenApps) {
      await nativeUsageModule.stopWatchingForbiddenApps();
      return;
    }

    console.log('[Mock Android usage] Stopped watching forbidden apps.');
  },
};
