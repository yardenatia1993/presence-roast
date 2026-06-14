# Planned Android Usage Module

This folder is a reference placeholder for the future Expo dev-build native module.

The MVP intentionally does not implement hard blocking, Accessibility Service tracking, or invasive spying. The planned implementation should use Android `UsageStatsManager` only after the user grants Usage Access permission and understands what the session watches.

React Native calls should stay behind `src/services/androidUsage/androidUsageService.ts`:

- `isUsageAccessGranted()`
- `openUsageAccessSettings()`
- `getForegroundApp()`
- `startWatchingForbiddenApps(appPackageNames)`
- `stopWatchingForbiddenApps()`

When the Android project is generated with `npx expo prebuild --platform android`, move the Kotlin module skeleton into the app source tree and register it as an Expo/RN native module.
