# PresenceRoast

Android-first Expo dev-build MVP for social quality-time accountability.

## Run

```sh
npm install
npm run typecheck
npm run android
```

The app runs in mock mode unless Firebase public config is provided through Expo environment variables:

```sh
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

## Notes

- App detection is mocked behind `src/services/androidUsage/androidUsageService.ts`.
- The future Kotlin module reference lives in `native/android/`.
- No Accessibility Service, hard blocking, or hidden tracking is implemented.
- Text-to-Speech currently uses a mock fallback until a native TTS dependency is added.
