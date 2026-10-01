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

Status as of 2026-10-01. `[x]` done · `[~]` partly done · `[ ]` not started.

### M0 — Foundation ✅
- [x] Expo SDK 57 Android-only base, TS strict, typed routes, React Compiler.
- [x] Design canvas mirrored into `docs/design/screens`.
- [x] Theme: tokens from the canvas (palettes for light/dark/AMOLED, 6 accents, radii,
      spacing, type scale, spring presets), `ThemeProvider` + `useTheme()`.
- [x] Geist / Geist Mono embedded at build time (available on the first frame).
- [x] Tabs Home / Files / Clean / Tools with the floating **glass dock**.
- [x] `<Sheet>` wrapper on TrueSheet (lazy: mounts on present, unmounts on dismiss).
- [x] `native-core`: POSIX listing + stable sort + host tests.
- [x] `pandora-core` Nitro spec with nitrogen output and C++ HybridObject.
- [x] `npm run typecheck`, `npm run test:native` green.

### M1 — Browse ✅
- [x] Onboarding + storage access (`Welcome`, `Onboarding`, `ChooseFolders`, `NotifyPermission`,
      `Restricted`) with the SAF (picker) fallback.
- [x] Files browser (`Browser`, `EmptyFolder`, `LoadingHuge`): FlashList, "arrive" motion,
      breadcrumbs, filters, sort chip, list / grid / gallery, image + video previews.
- [x] View options sheet (per-folder or default), details sheet, New folder / file.
- [x] Collapsing folder header on scroll (UI-thread, `useListScrollOffset`).
- [x] Search (`SearchResults`) backed by an on-disk name index (`native-core/src/index.cpp`).

### M2 — File operations (in progress)
- [x] **Slice 1 — Selection + Actions** (`Selection`, `Actions`): long-press multi-select,
      floating action bar replacing the dock, Actions sheet. `READY_ACTIONS` gates what's live.
- [x] **Slice 2 — Rename** (`Rename`, `BatchRename`): native `renameEntry` / two-phase
      `renameBatch`, extension lock, pattern tokens, clash detection.
- [x] **Slice 3 — Delete, Trash, Undo** (`DeleteConfirm`, `Trash`, `TrashEmptyConfirm`,
      `UndoSnackbar`): per-volume trash in `<volume>/.Pandora/Trash` (freedesktop
      `files/` + `info/` layout), restore, auto-delete period, media rescans.
- [ ] **Slice 4 — Copy & Move** (`PasteBar`, `DestinationPicker`, `Conflict`): native copy with
      progress, same-volume move as rename, cross-volume move as copy + delete, conflict choices
      (replace / skip / keep both), paste bar.
- [ ] **Slice 5 — Operations queue** (`OperationsQueue`, `JobDetail`): long jobs keep running in a
      foreground service with a progress notification (as previewed in onboarding).

### M3 — Home & categories (partly done)
- [x] Storage summary, category tiles with latest-file previews, quick chips, pinned folders.
- [~] Properties: details sheet done; checksums not yet.
- [ ] Recents, real pinned folders (Pin action), selection grid.
- [ ] Image / video / audio / PDF / text viewers ("Open with"), APK details.

### M4 — Clean & Tools
Clean screen, analyzer treemap, duplicates (C++ hashing), large files, app manager,
archives (compress/extract/browse/password). Tools hub and Trash are already in place.

### M5 — Network, Vault, Settings, AI
SMB/SFTP/LAN discovery/host-key trust, Wi-Fi transfer, Vault (setup, recovery, browser),
Settings (appearance ✅, files, security), AI search/tags (on-device first, cloud consent).

### M6 — Large screens & polish
Tablet/foldable dual pane, accessibility pass, performance profiling on 10k+ folders.

## Architecture notes
- Code style and folder layout are a project rule in [`AGENTS.md`](../AGENTS.md): thin routes,
  logic in hooks / pure utils / services, one documented component per file.
- Every file action is listed in `FILE_ACTIONS` (`src/features/browse/constants.ts`); a slice
  makes one live by adding it to `READY_ACTIONS` and passing a handler.
- Trash: one per volume so trashing is a rename, never a copy; records survive app reinstalls.

## Known follow-ups
- The search index isn't updated by renames, trashes or restores; it catches up on its next
  rebuild (stale after 10 minutes). Add incremental index updates.
- The category scan counts files in the trash (they still use space); decide whether Home
  should exclude them.
- Share, Pin, Compress, Add tag and Open with still show "Soon" (M3 / M4).
- `FolderBrowser.tsx` (~155 lines) is over the ~120-line target; split when slice 4 adds sheets.

## Conventions
- Colours, radii, spacing come **only** from `src/theme` — no literal hex in components.
- Icons are the canvas' stroke paths (24×24, stroke 1.8–1.9, round caps) via `<Icon>`.
- Every tap target ≥ 44 px. Respect `motion: reduced` (springs → instant/fade).
- Native code: C++20, no exceptions across the JSI boundary (return errors as values).
- Commits: Conventional Commits; local only until a remote is configured.
- Work happens on feature branches, merged into `main` when a milestone slice is done.
