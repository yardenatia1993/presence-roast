// Reference skeleton only. This file is not compiled until it is moved into the
// generated Android app source tree and registered in the dev build.

package com.presenceroast.usage

class PresenceUsageModule {
  fun isUsageAccessGranted(): Boolean {
    // TODO: Check AppOpsManager for PACKAGE_USAGE_STATS permission.
    return false
  }

  fun openUsageAccessSettings() {
    // TODO: Launch Settings.ACTION_USAGE_ACCESS_SETTINGS.
  }

  fun getForegroundApp(): String? {
    // TODO: Query UsageStatsManager with a small, transparent lookback window.
    return null
  }

  fun startWatchingForbiddenApps(appPackageNames: List<String>) {
    // TODO: Start consent-based foreground-app watching. Do not hard-block apps.
  }

  fun stopWatchingForbiddenApps() {
    // TODO: Stop foreground-app watching and release timers/listeners.
  }
}
