# SportConnect Mobile

React Native + Expo (SDK 57) + Expo Router + TypeScript app for SportConnect, wired to the same backend as the web app.

## Structure

```text
mobile/
├── app/            Expo Router screens (file-based routing)
│   ├── (auth)/      login, register
│   ├── (tabs)/      Home, Discover, Map, Activities, Profile
│   ├── club/[id].tsx
│   ├── facility/[id].tsx   (slot booking)
│   ├── activity/[id].tsx   (join/leave)
│   ├── event/[id].tsx
│   ├── group/[id].tsx
│   ├── messages/
│   ├── notifications/
│   └── settings.tsx
├── components/     Shared UI (Button, cards, PasswordInput, EmptyState)
├── contexts/       AuthContext, LocationContext (expo-location)
├── services/       api.ts (axios + AsyncStorage + refresh interceptor), authService, resourceService
├── constants/      theme.ts (colors, spacing, sport icons)
└── types/          Shared TypeScript types
```

## Running

```bash
cd mobile
npm install
npm start          # Expo dev server — scan the QR code with Expo Go, or:
npm run android
npm run ios
npm run web         # React Native Web — useful for quick iteration without a device/simulator
```

Set `EXPO_PUBLIC_API_URL` (see root `.env.example`) to point at your running backend, e.g.:

```bash
EXPO_PUBLIC_API_URL=http://localhost:5000/api npm start
```

On a physical device, `localhost` won't reach your dev machine — use your machine's LAN IP instead (e.g. `http://192.168.1.10:5000/api`).

## Notes

- The interactive map (`react-native-maps`) only renders on iOS/Android; the Map tab shows an explanatory fallback on web, since Google/Apple native map views have no web target.
- Push notifications (`expo-notifications`) and image picking (`expo-image-picker`) are installed but not yet wired into a screen — the backend already supports storing Expo push tokens (`User.expoPushTokens`) and image uploads (`POST /api/uploads`), so this is a case of connecting existing native APIs to existing endpoints, not new backend work.
- Verified by running the Expo web target in a real headless Chrome session: registration, login, all 5 tabs, activity join, and facility slot booking (a real `201 CONFIRMED` reservation) all confirmed working end-to-end. Native-only surfaces (real GPS, native map, push notifications, camera/gallery picker) still need a on-device or simulator pass, which requires a physical device or Xcode/Android Studio not available in this environment.
