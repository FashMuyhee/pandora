# Pandora

Pandora is a native Kotlin Android file manager. Preserve the existing features and UI in
`docs/design/screens/` and the prior implementation in `src/`. Do not add roadmap features.
Do not open Android Studio. Use the Android SDK command-line tools and Gradle wrapper.

## Native builds

Run only ONE native build at a time, in any project. Finish it and check its actual exit
status before starting another. This includes Gradle, Expo, Android and iOS builds.

`android/` is now handwritten, source-controlled native application code. NEVER run Expo
prebuild or `expo run:android`: these regenerate and overwrite this application.

## Commands

Set `ANDROID_HOME` to the local Android SDK and use JDK 17.

```sh
./android/gradlew -p android assembleDebug
./android/gradlew -p android installDebug
./android/gradlew -p android testDebugUnitTest lintDebug
./android/gradlew -p android connectedDebugAndroidTest
```

Run native compilation, relevant tests and Android lint before declaring changes done.
While the previous TypeScript source remains, also run `npm run typecheck` and `npm run lint`.
Never launch a second native build while the first is running.

## Architecture

Application source lives in `android/app/src/main/java/pandora/fashmuyhee/dev/`:

- `features/<feature>/`: small Compose screens and components, with ViewModels for state,
  effects, loading and derived content.
- `ui/`: app-wide native primitives, theme, typography and shared file-location layouts.
- `files/`: Kotlin listing, indexing, searching, sorting, transfers, trash and checksums.
- `services/`: Android integrations, archives, vault encryption, Wi-Fi and document rendering.
- `data/`: existing MMKV preferences and portable backup format.
- `navigation/`: saved native route and per-tab navigation stacks.

Keep UI components small (aim under 120 lines, hard limit 200). One exported component per
file, named like its file. Put asynchronous operations in services/ViewModels and pure
transforms in utility files. Use bounded background work for disk access and long lists.
Every exported function, class, type and constant gets KDoc explaining what it does, with
`@param` for non-obvious arguments and `@return` for non-obvious results. Inside function
bodies, comment only platform quirks or non-obvious decisions.

## Preserve the UI

Keep the existing Geist/Geist Mono fonts, mint brand, six accent choices, light/dark/AMOLED
palettes, spacing, radii and floating Home/Files/Clean/Tools dock. Reuse original icon paths.
Respect density, reduced-motion and system accessibility preferences. Targets are at least
44dp; icons that act as controls need accessible names and state semantics.

Every file-location screen uses `LocationScaffold`: a large title and totals inside the list,
a compact fixed header revealed on scroll with a hairline divider, and filter chips pinned
under that bar. Search replaces the title with its search field. The list is the scroller.

Use the `Navigator` helpers rather than constructing Android activities for in-app screens.
Preserve independent tab stacks and Back behavior. Maintain empty/loading/error states.

## Preserve user data

Keep the application id `pandora.fashmuyhee.dev`. Read the existing MMKV id `pandora` under
`files/mmkv`, with its original JSON keys. Vault encryption and recovery formats remain
compatible with `.Pandora/Vault`; Trash retains its per-volume `files/` and `info/` records.
Do not replace encryption formats or lose settings, favourites, pins, tags or recoverable files.
Destructive actions require the existing review/confirmation flow. Never silently overwrite
collisions, traverse symlinks outside a selected tree, or permit archive path traversal.

The previous Expo/React Native code in `src/`, `modules/` and `native-core/` is retained as
migration reference, including any pre-existing uncommitted changes. It is not linked into
the native APK. Do not expand or revive the previous runtime.

## Versioning

Every feature/fix bumps `expo.version` in `app.json` and `version` in `package.json` together,
plus the root package version in `package-lock.json`. Increment `expo.android.versionCode`
once per release. Gradle reads versionName/versionCode directly from `app.json`.
Visible behavior/features bump minor, bug fixes patch, incompatible data formats major.
Do not run prebuild to propagate versions: the native Gradle configuration reads them.

## Commits

No AI attribution in commits or PRs. The repository owner is the author. Preserve unrelated
uncommitted work. Do not commit, publish or push unless the task requests it.
