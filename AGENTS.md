This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Code Style & Architecture (project rule — always follow)

Code must be modular, reusable and easy to read and debug. Apply these rules to every new or touched file.

### Keep components small and dumb

- A component renders UI. Keep it short (aim for under ~120 lines, hard limit ~200). If it grows past that, split it.
- No business logic in JSX files. Move state, effects, data loading and derived values into a **custom hook** (`useXxx.ts`), and pure transforms into **utils** (`xxx.ts`).
- One exported component per file, named like the file (`FolderTopBar.tsx` exports `FolderTopBar`). Tiny private helpers in the same file are fine if they are only used there.
- Screens in `src/app/` are thin: read route params, call feature hooks, compose feature components. No layout-heavy JSX or logic there.
- Repeated UI (2+ places) becomes a shared component in `src/components/ui/`. Repeated logic becomes a shared hook or util in `src/lib/`.

### Folder layout

```
src/
  app/                    # routes only (Expo Router)
  components/ui/          # app-wide primitives: Button, Chip, IconWell, BackButton, ...
  components/<area>/      # app-wide composite pieces (dock, sheet, layout)
  features/<feature>/
    components/           # UI for this feature
    hooks/                # stateful logic (useXxx.ts)
    utils/                # pure functions, no React, no side effects
    services/             # async side effects (native calls, storage) without React
    constants.ts          # static config / copy for the feature
    types.ts              # shared types for the feature
  lib/                    # app-wide pure helpers and hooks (format, files, store, navigation)
  theme/                  # tokens, palettes, ThemeProvider
```

- Navigation targets go through `src/lib/navigation.ts` helpers instead of hand-written `router.push({ pathname, params })` calls.
- Import across features through the specific file (`@/features/access/hooks/useStorageAccess`), never by relative paths that climb out of a feature.

### Doc comments (required)

Every exported function, hook, component, type and constant gets a JSDoc block that says:

1. **What it does** — one or two summary lines (the why, if it isn't obvious).
2. **`@param`** — each argument / prop that isn't self-explanatory. For components, document props on the props interface fields.
3. **`@returns`** — what comes back (skip for components that just render, and for `void`).

```ts
/**
 * Formats a byte count with decimal (SI) units, like the design: "83.4 GB", "248 KB".
 *
 * @param bytes - Size in bytes; non-finite or negative values format as "0 B".
 * @returns The human-readable size string.
 */
export function formatBytes(bytes: number): string { ... }
```

- Inside function bodies, comment only non-obvious decisions (perf workarounds, platform quirks, ordering constraints). Don't narrate obvious code.
- Keep comments true: update them when behaviour changes.

### File-location screens (project rule — always follow)

Any screen that stands for a place files live in — a folder, a collection (category, Large
files, Recent, Clean review lists), an archive's inside, the Trash, a vault — uses the same
iOS-style header as the folder browser (Search is the exception: its search field takes the
title's place):

- A large title (with its totals line) at the top of the list that collapses on scroll into a
  compact title in the fixed top bar (`useCollapsingHeader` + `CollapsedTitle` /
  `CategoryTopBar`-style bar with a hairline divider).
- When the screen has filter chips (type, location, format, sort), they sit right under the
  large title and stay pinned under the top bar once the title has collapsed
  (`useStickyChips` + `PinnedChips`).
- The list is the scroller (`renderScrollComponent` from `useCollapsingHeader`), so the header,
  chips and rows move as one.

New designs for such screens follow this even when the artboard shows a static header.

### Versioning (project rule — always follow)

Every feature or fix bumps the app version, in the same commit as the change:

- `expo.version` in `app.json` (and `version` in `package.json`, kept equal) follows semver:
  a new feature or visible behaviour change bumps the **minor** (1.1.0 → 1.2.0); a change that
  only fixes bugs bumps the **patch** (1.2.0 → 1.2.1). Breaking data or storage formats bump
  the **major**.
- `expo.android.versionCode` goes up by 1 every time, so each build installs over the last.
- Several changes in one commit or release take one bump (the biggest kind).
- After changing these, run `CI=1 npx expo prebuild --platform android --no-install` before a
  native build so the generated project picks them up.

### Commits (project rule — always follow)

- Commits and pull requests carry no AI attribution: no `Co-Authored-By: Claude …` trailer and no
  "Generated with Claude Code" line. The author is the repository owner alone.

### General

- Name things for what they are: `useFolderListing`, `buildBreadcrumbs`, `FolderEmptyState`.
- Prefer `StyleSheet.create` for static styles; inline only theme-dependent values.
- Stable callbacks (`useCallback`) and `memo` for list rows; keep list `renderItem` light.
- Run `npx tsc --noEmit` and `npx expo lint` before declaring work done.
