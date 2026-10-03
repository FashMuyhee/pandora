# Pandora

Every file on your phone, calm and in order.

Pandora is an offline file manager for Android. It shows what's on your phone at a glance, helps you free up space safely, and keeps private files private. No account, no ads, no tracking: your files never leave the phone unless you send them.

## Features

- **Home at a glance**: storage breakdown by category (photos, videos, audio, documents, apps, archives), recent files, favourites, pins and tags.
- **Files**: a fast folder browser with grid and list views, sorting by name, date modified, date created, size or type, multi-select, copy/move/rename, and a full file viewer (images, video, audio, PDF, text with syntax colours).
- **Search**: instant search across the whole storage, backed by a native index.
- **Clean**: duplicates, large files, old downloads, installed APKs, screenshots and thumbnail caches, reviewed before anything is removed. Deletes go to the Trash first and can be restored for 30 days.
- **Storage analyzer**: where the space goes, the biggest folders and files, and a two-ring sunburst map.
- **WhatsApp aware**: media grouped into Received, Sent, Private, Status and Cache.
- **Archives**: open, browse and extract ZIP files, and create new ones.
- **Vault**: an encrypted, passcode-protected space for private files, with screenshot blocking while it's open.
- **Wi-Fi transfer**: browse, download and upload files from a computer's web browser on the same Wi-Fi, with no cable or app on the computer. Protected by a PIN.
- **Tags**: label files with coloured tags and browse by tag.
- **Apps**: see installed apps and their sizes.
- **Themes**: System, Light, Dark and AMOLED, six accent colours, and compact or comfortable density.
- **Backup**: export and restore settings, pins, favourites and tags.

## Tech stack

- [Expo](https://expo.dev) SDK 57 with React Native 0.86 (New Architecture) and Expo Router
- TypeScript with the React Compiler
- [Nitro Modules](https://nitro.margelo.com) bridging to native code:
  - `native-core/`: a C++ engine for walking, indexing, searching, sorting, hashing (duplicates), transfers and trash, with its own test suite
  - `modules/pandora-core/`: the Nitro module that exposes the engine plus Kotlin services (storage access, MediaStore, Wi-Fi server, vault)
- FlashList for long lists, Reanimated for motion

## Project layout

```
src/
  app/            routes (Expo Router)
  components/     shared UI (ui/, dock/, sheet/, ...)
  features/       one folder per feature: components, hooks, utils, services
  lib/            app-wide helpers
  theme/          palettes, accents, tokens, ThemeProvider
native-core/      C++ file engine + tests
modules/          pandora-core Nitro module (C++ / Kotlin)
docs/             implementation plan and design references
```

Coding conventions, the versioning rule and screen patterns are in [AGENTS.md](AGENTS.md).

## Getting started

Requirements: Node, the Android SDK, and an Android device or emulator with USB debugging. Pandora uses native modules, so it runs as a development build, not in Expo Go.

```bash
npm install
npx expo run:android          # build and install a development build
npx expo start --dev-client   # start Metro for an installed dev build
```

Release APK (arm64):

```bash
CI=1 npx expo prebuild --platform android --no-install
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

## Checks

```bash
npx tsc --noEmit   # typecheck
npx expo lint      # lint
```

Native engine tests:

```bash
cmake -S native-core -B native-core/build && cmake --build native-core/build
./native-core/build/native_core_tests
```

## Versioning

Every feature or fix bumps the version (`major.minor.patch`) in `app.json` and `package.json`, and Android's `versionCode` goes up by 1. See [AGENTS.md](AGENTS.md#versioning-project-rule--always-follow).
