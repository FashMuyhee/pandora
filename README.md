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

- Kotlin and Jetpack Compose for the Android application, with native saved navigation.
- Kotlin file listing, a SQLite search index, cancellable duplicate hashing and an ordered
  copy/move queue with foreground notifications.
- Media3 for video, background audio and lock-screen controls; Android PdfRenderer for PDF.
- The existing Tink vault, zip4j/Commons Compress archives and local Wi-Fi server, called
  directly from Kotlin services.
- The existing MMKV id and JSON keys, vault encryption and per-volume trash formats.

The app builds with the Android SDK, JDK and Gradle wrapper.

## Project layout

```
android/app/src/main/java/pandora/fashmuyhee/dev/
  features/       Compose screens and feature ViewModels
  ui/             theme, shared controls, dock and file-location headers
  files/          Kotlin index, search, mutations, trash and transfer queue
  services/       Android storage, vault, archives, PDFs, apps and Wi-Fi
  data/           compatible persisted settings and backup format
  navigation/     saved route and tab stacks
android/app/src/test/          filesystem and geometry tests
android/app/src/androidTest/   emulator UI and data-compatibility tests
docs/                         existing design references
```

Coding conventions, the versioning rule and screen patterns are in [AGENTS.md](AGENTS.md).

## Getting started

Requirements: JDK 17, the Android SDK, and an Android device or emulator with USB debugging.
Set `ANDROID_HOME` to your SDK directory. Android Studio is not required.

```bash
./android/gradlew -p android assembleDebug
./android/gradlew -p android installDebug
adb shell am start -n pandora.fashmuyhee.dev/.MainActivity
```

The debug APK is `android/app/build/outputs/apk/debug/app-debug.apk`. It uses the existing
development keystore. Production release builds require the owner's release-signing configuration.
To compile a release artifact:

```bash
./android/gradlew -p android assembleRelease
```

Run one native build at a time.

## Checks

```bash
./android/gradlew -p android testDebugUnitTest lintDebug
./android/run-emulator-tests.sh  # builds, installs, tests and launches on the emulator
```

## Versioning

Set `versionName` and `versionCode` in [android/app/build.gradle](android/app/build.gradle).
See [AGENTS.md](AGENTS.md#versioning).
