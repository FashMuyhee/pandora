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

Status as of 2026-10-02. `[x]` done · `[~]` partly done · `[ ]` not started.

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
- [x] **Slice 4 — Copy & Move** (`PasteBar`, `DestinationPicker`, `Conflict`): native transfer
      jobs (copy via `.pandora-part` temp files, same-volume move as rename, cross-volume move as
      copy + delete, cancel cleanup), destination picker, clipboard + paste bar, conflict sheet.
      Search and galleries update immediately for every in-app change (`notifyFileChanges`).
- [x] **Slice 5 — Operations queue** (`OperationsQueue`, `JobDetail`): native `JobQueue` (one
      worker, ordered, pause / resume / cancel / remove), Operations and Job detail screens, and a
      `dataSync` foreground service (`TransferService`) that keeps jobs running in the background
      with a progress notification (Pause / Resume / Cancel) and stops itself when idle. On
      Android 16+ the notification is a Live Update (`ProgressStyle`, promoted ongoing) with an
      hourglass status-bar chip showing the file count ("325/3000").

### M3 — Home & categories (partly done)
- [x] Storage summary, category tiles with latest-file previews, quick chips, pinned folders.
- [x] Properties: details sheet with Checksums (MD5, SHA-1, SHA-256 in one native read, progress,
      Cancel, Copy, Compare with clipboard).
- [x] Outside changes: Home totals and the search index rescan on resume / focus when
      MediaStore's change counter moved since the last walk (skipped while transfers run).
- [x] Recent row on Home: newest visible files from the name index (`recentFiles`), refreshed on
      focus, after each walk and after in-app changes.
- [x] Pin action (Actions sheet toggle, files or folders) and real Pinned list on Home; pins
      follow in-app renames / moves and drop when trashed. Grid tiles support selection.
- [~] Viewers, in slices:
  - [x] **Slice 1 — Image viewer + Open with** (`Viewer`): tapping a picture (Files, Search, Home)
        opens a full-screen pager over the folder's pictures in its Files sort order, with pinch /
        double-tap zoom, info chips, thumbnail strip, Details and Move to Trash. Other files go to
        the system "Open with" chooser (`openWith`, FileProvider `<app>.pandora.files`), also live
        in the Actions sheet.
  - [x] Slice 2 — Text / code viewer (`TextViewer`): virtualised numbered lines, light syntax
        colours, Wrap, language / encoding / line-ending chips, Find with prev / next, tap a line,
        Edit + Save (keeps the file's line endings). Files over 2 MB offer Open with.
  - [x] Slice 3 — PDF viewer (`PdfViewer`): native `PdfRenderer` pages cached as JPEGs, page
        pill, thumbnail strip, search with hit dots (Android 15+ `searchText`).
  - [x] Slice 4 — Video and audio players (`VideoPlayer`, `AudioPlayer`, expo-video / expo-audio):
        video with auto-hiding controls, ±10 s, seek, speed, subtitles, PiP, lock, fit / fill;
        audio with embedded cover, tags, format line, waveform seek, shuffle / repeat folder,
        Up next, background playback with lock-screen controls.
  - [x] Slice 5 — APK details (`ApkDetails`): label, icon, version, min Android, ABIs,
        permissions (sensitive first), signing certificate SHA-256 (copy) vs the installed app,
        Install / Update / Reinstall through the system installer, Open.
  - All viewers open from one route (`/viewer?path=`) picked by `viewerKindOf`.
- [x] Favourites: heart in the image viewer's bar and beside the track in the audio player,
      persisted in MMKV (`files.favourites`); they follow in-app renames / moves and drop when trashed.
      Home shows the six newest as cards under Recent.
- [x] PDF thumbnail strip slides away while scrolling down and returns on scroll up or at the end.
- [x] APK files show their app icon (native `apkIcon`, cached PNG) in lists, grids, search,
      Recent and conflict previews; split bundles (.apks / .xapk / .aab) keep the APK glyph.
- [x] Collection screen (`/category?kind=`), one screen for every file list that isn't a folder:
  - the six categories behind Home's tiles and chips, from the name index (native
    `categoryFiles`), so the count and size always match the tile (Videos used to open only
    `Movies`);
  - "View all" for Recent and Favourites on Home;
  - Large files (see M4).
  Location chips (Camera, WhatsApp, Downloads…) or type chips, a sort chip, a View options sheet
  saved per collection (layout, sort, order, group by location / type / date / size, hidden
  folders), the folder screen's collapsing header with the chips pinned under the bar once the
  title has collapsed, and long-press selection with the folder actions (copy, move, share,
  delete with Undo, rename, pin, open with, details with "Show in folder").
- [x] APK "Extract": unpacks the APK (native `extractZip`, zip-slip safe) into
      `Download/<label>-<version>`, adding " (2)" when taken.

### Fixes from device testing (2026-10-02)
- [x] USB / OTG drives appear as soon as they're mounted (native media-mount receiver →
      `subscribeVolumes`), not only after restarting the app.
- [x] Eject: a button on removable volume cards and "Eject <drive>" in a drive root's More menu
      open the system Storage settings (apps can't unmount volumes themselves).
- [x] Folders opened from Home, Search, pins and recents stack above the tabs (`/folder`), so
      each opens the right folder and Back returns to Home; the Files tab keeps its own stack.
- [x] Folder filter chips only show kinds the folder has, with counts (Images 12, Docs 3).

### M4 — Clean & Tools
- [x] Large files (`LargeFiles`): files over 100 MB, biggest first (native `largeFiles`, skips
      Pandora's trash), type chips, from Tools and the Clean tab. Uses the collection screen.
- [x] Duplicates (`Duplicates`): native scan from the name index (same size → sampled hash → full
      SHA-256, skipping the trash and Android/data|obb, files over 100 KB) as a background task with
      progress and Cancel; groups by type chip, best copy suggested (visible, oldest), tap a copy to
      keep it or "Keep all"; extra copies go to the Trash with Undo. The result survives leaving
      the screen and drops copies removed anywhere in the app. From Tools and the Clean tab.
- [ ] Clean screen scan (junk, caches), analyzer treemap, app manager,
      archives (compress / extract / browse / password). Tools hub and Trash are already in place.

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
- Transfers run in the process-wide native `JobQueue` on its own thread. JS polls `listTransfers`
  while jobs are active; `TransferService` (Kotlin, JNI view in `TransferQueueJni.cpp`) keeps the
  process alive in the background and drives the notification from the same queue.
- Floating bottom bars use `BottomBar` (entrance after the dock leaves); conditional animated
  overlays sit in `OverlaySlot`s to avoid Fabric mount-index crashes.

## Known follow-ups
- The category scan counts files in the trash (they still use space); decide whether Home
  should exclude them.
- Compress and Add tag still show "Soon" (M4). Share works for single files (Actions sheet,
  selection bar and every viewer); sharing several files at once isn't built.
- Viewer zoom scales from the centre, not the pinch focal point.
- Collection screens load at most 5,000 files (newest first for categories, biggest first for
  Large files). Sorting a bigger category by size or name only orders those 5,000.
- Duplicates hash with SHA-256 (the design says BLAKE3); reads through FUSE dominate either way.
- PDF pages don't zoom yet, and search marks pages, not words. Video has no landscape
  fullscreen (the app is portrait). Audio stops when its screen closes (no mini player); the
  waveform is decorative, not real loudness. APK Extract has no progress or cancel (fine for APKs; M4 archives need both). Pins only follow changes made in the app (outside renames leave a dead pin).
- Destination picker takes ~2 s to open the first time (native sheet setup); prefetch the tree.
- Moving to an SD card (cross-volume copy + delete) is untested on a device with a card.
- Deep links (`pandora://files/folder?path=…`) aren't handled in the dev build yet.
- Retrying a stopped folder re-copies the files that already made it (merge with overwrite);
  skipping identical files (same size and mtime) would make retries much faster.
- Android 15 caps `dataSync` services at ~6 h a day; on timeout the service stops but the job
  keeps going only while the app stays alive.

## Conventions
- Colours, radii, spacing come **only** from `src/theme` — no literal hex in components.
- Icons are the canvas' stroke paths (24×24, stroke 1.8–1.9, round caps) via `<Icon>`.
- Every tap target ≥ 44 px. Respect `motion: reduced` (springs → instant/fade).
- Native code: C++20, no exceptions across the JSI boundary (return errors as values).
- Commits: Conventional Commits; local only until a remote is configured.
- Work happens on feature branches, merged into `main` when a milestone slice is done.
