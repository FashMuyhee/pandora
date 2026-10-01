# Pandora — Implementation Plan

Android file manager. Expo SDK 57 · React Native 0.86 (New Architecture) · TypeScript strict ·
Expo Router (typed routes) · C++ core exposed over Nitro Modules.

**Source of truth for UI:** the "Pandora UI Design" canvas, mirrored in
[`docs/design/screens`](design/screens) (68 artboards + `canvas.json`). Every screen we build
matches its artboard: spacing, radii, colours, copy and motion. When a screen
is implemented, note its artboard file in the PR/commit.

## Non-negotiables

- **Android only.** No iOS/web code paths (`app.json → platforms: ["android"]`).
- **Native feel.** Bottom sheets are native (TrueSheet → Android `BottomSheetDialog`), never
  JS/Reanimated sheets. Gestures and animations run on the UI thread (Reanimated 4 springs).
- **Heavy work off JS.** Directory listing, sorting, search indexing, hashing, archive work
  live in C++ (`native-core`), exposed through a Nitro HybridObject (`pandora-core`).
- **Themes:** System / Light / Dark / AMOLED × 6 accents (Iris default, Sky, Mint, Lime,
  Amber, Coral). Motion: Full / Reduced. Density: Comfortable / Compact.
- **Typography:** Geist (UI) + Geist Mono (sizes, paths, numbers).

## Repository layout

```
pandora/
├─ docs/
│  ├─ design/screens/          # design canvas mirror (read-only reference)
│  └─ IMPLEMENTATION_PLAN.md
├─ native-core/                # portable C++20 library, no RN/Android deps
│  ├─ include/pandora/         # public headers (listing.hpp, sort.hpp, entry.hpp)
│  ├─ src/                     # posix implementation
│  ├─ tests/                   # host unit tests (plain C++, no deps)
│  └─ CMakeLists.txt           # builds lib + host test binary
├─ modules/pandora-core/       # Nitro module wrapping native-core for JS
│  ├─ src/specs/*.nitro.ts     # Nitro specs (source of truth for the JS API)
│  ├─ cpp/                     # HybridPandoraCore (C++ impl → native-core)
│  ├─ android/                 # gradle + CMake glue (links native-core)
│  └─ nitrogen/generated/      # nitrogen output (committed)
└─ src/
   ├─ app/                     # Expo Router routes only
   │  ├─ _layout.tsx           # fonts, ThemeProvider, root Stack
   │  └─ (tabs)/               # Home · Files · Clean · Tools + glass dock
   ├─ theme/                   # tokens, palettes, motion, typography, ThemeProvider
   ├─ components/
   │  ├─ dock/                 # GlassDock (custom tab bar)
   │  ├─ sheet/                # <Sheet> wrapper over TrueSheet
   │  └─ ui/                   # Text, Icon, IconButton, Surface, …
   ├─ features/                # feature slices (browse, clean, tools, vault, …)
   └─ lib/                     # formatting, hooks, native bindings
```

## Milestones

### M0 — Foundation (this commit series)
- [x] Expo SDK 57 Android-only base, TS strict, typed routes, React Compiler.
- [x] Design canvas mirrored into `docs/design/screens`.
- [ ] Theme: tokens from the canvas (palettes for light/dark/AMOLED, 6 accents, radii,
      spacing, type scale, spring presets), `ThemeProvider` + `useTheme()`.
- [ ] Geist / Geist Mono loaded before first paint (splash held until ready).
- [ ] Tabs Home / Files / Clean / Tools with the floating **glass dock** (64 px pill,
      blurred, active pill slides with the *snappy* spring, label expands after landing).
- [ ] `<Sheet>` wrapper on TrueSheet styled per the Actions artboard
      (`#141417`, 1 px `#222228`, radius 32, 36×4 grabber).
- [ ] `native-core`: POSIX directory listing (name, kind, size, mtime, hidden, symlink)
      + stable sort (name natural/size/date/kind, folders first, asc/desc) + host tests.
- [ ] `pandora-core` Nitro spec skeleton (`listDirectory`, `sortEntries`, `version`) with
      nitrogen output and C++ HybridObject delegating to `native-core`.
- [ ] `npm run typecheck`, `npm run test:native` green.

### M1 — Browse
Onboarding + storage access (`Welcome`, `Onboarding`, `ChooseFolders`, `StorageAccess`,
`Restricted`), Files browser (`Browser`, `EmptyFolder`, `LoadingHuge`) backed by
`pandora-core.listDirectory`, FlashList, "arrive" row motion, breadcrumbs, view options sheet.

### M2 — File operations
Actions sheet, New folder, Rename, Batch rename, Delete/Trash/Undo, paste bar,
destination picker, conflict sheet, operations queue + foreground service, job detail.

### M3 — Home & categories
Storage summary, category tiles (Photos/Videos/Documents), chips, recents, pinned,
selection grid, image/video/audio/PDF/text viewers, APK details, properties & checksums.

### M4 — Clean & Tools
Clean screen, analyzer treemap, duplicates (C++ hashing), large files, app manager,
archives (compress/extract/browse/password).

### M5 — Network, Vault, Settings, AI
SMB/SFTP/LAN discovery/host-key trust, Wi-Fi transfer, Vault (setup, recovery, browser),
Settings (appearance, files, security), AI search/tags (on-device first, cloud consent).

### M6 — Large screens & polish
Tablet/foldable dual pane, accessibility pass, performance profiling on 10k+ folders.

## Conventions
- Colours, radii, spacing come **only** from `src/theme` — no literal hex in components.
- Icons are the canvas' stroke paths (24×24, stroke 1.8–1.9, round caps) via `<Icon>`.
- Every tap target ≥ 44 px. Respect `motion: reduced` (springs → instant/fade).
- Native code: C++20, no exceptions across the JSI boundary (return errors as values).
- Commits: Conventional Commits; local only until a remote is configured.
