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
- [x] Archives (`Compress`, `Extract`, `ArchiveBrowser`, `ArchivePassword`): Kotlin `Archives`
      HybridObject (zip4j for zip incl. AES; Commons Compress + XZ for 7z, tar, tar.gz/bz2/xz, gz).
      Tapping an archive opens it like a folder (read-only, select entries, Extract all / selected);
      encrypted archives ask for the password first ("Remember until Pandora is closed" keeps it in
      memory). Compress (Actions sheet, one or many items, folders and collections): ZIP / 7z /
      TAR.GZ, four levels, AES-256 password (zip), name check, size estimate. Extract (Actions sheet
      on archives): here / new folder / chosen folder, Keep both / Skip / Replace, free-space check.
      Both run as background tasks with progress and Cancel; nothing half-written is left behind.
- [x] Clean tab (`Clean`): Duplicates (from the duplicate scan, best copy kept), Large files, old
      downloads (90 days), installed APKs, screenshots over 30 days and thumbnail caches, each
      from the name index (`findFiles`) with a review list; tap to include, one button moves the
      lot to the Trash with Undo. Large files start excluded.
- [x] Storage analyzer (`AnalyzerMap`): squarified treemap or donut of a folder from the name index
      (`folderUsage`), tinted by what each item mostly holds, drill-down with crumbs and Back,
      selection card (Open / Show in Files), per-type legend, Rescan. Opened from Tools.
- [x] App manager (`AppManager`, `AppDetail`): Kotlin `AppManager` HybridObject. User and updated
      system apps with app / data / cache sizes and last use (needs Usage access; a banner asks),
      search, sort, expandable rows, Backup APK (`Backups/APKs`, split apps as .apks), Share APK,
      Uninstall, App info.

### Integration (2026-10-02)
- [x] Share to Pandora: files (or text) shared from any app open a Save screen; pick a folder and
      they're copied there (Inbox HybridObject, SEND / SEND_MULTIPLE intent filters).
- [x] Open with Pandora: images, video, audio, PDF, text, archives and APKs from other apps open in
      Pandora's viewers / archive browser (VIEW intent filters, `+native-intent` keeps the router
      out of content:// links). `pandora://folder?path=…` (and archive / viewer) deep links work.
- [x] Share several files at once; Add tag (Tags sheet: apply / create, coloured dots on rows).
- [x] Image and PDF pinch zoom toward the fingers (double-tap toward the tap); PDF pages redraw
      sharper when zoomed. Video Rotate button for landscape fullscreen. Audio keeps playing after
      the player closes, with a mini player above the dock.
- [x] Destination picker listings are cached and prefetched when selection starts.
- [x] Fix: the whole app could stay shifted left after Android recreated the screen.

### M5 — Vault, Settings, Wi-Fi transfer, AI
Vault (setup, recovery, browser), Wi-Fi transfer,
Settings (appearance ✅, files, security), AI search/tags (on-device only).
Order: Vault → Settings (Files, Security) → Wi-Fi transfer → device testing → AI.

- [x] Vault: Tink AES-256-GCM (streaming for contents), master key wrapped by passcode
      (PBKDF2 + Keystore device key), fingerprint (Keystore, biometric-bound) and a 24-word BIP39
      recovery phrase (restores after a reinstall). Setup → recovery phrase → browser (collapsing
      header, pinned All/Photos/Videos/Docs chips, 3-column grid, Move out / Share / Shred),
      lock screen with rate limit, idle auto-lock (paused under the viewer), lock on leaving,
      FLAG_SECURE while open, "Move to Vault" in the Actions sheet.
- [x] Security & vault settings: app lock (vault passcode / fingerprint, overlay in the root
      layout), lock after leaving, block screenshots, change passcode, recovery phrase.
- [x] Files & trash settings: use trash, auto-empty 7/30/60/never, show hidden, folders first,
      confirm before delete, default sort, thumbnail cache size + clear, video thumbnails.
- [x] Wi-Fi transfer: Kotlin HTTP server in a foreground service (PIN once per browser,
      cookie session, Range downloads, streaming uploads, new folder; Android/data, obb and
      .Pandora hidden), QR code (zxing), connected browser and activity log.
- [x] Forgot passcode: the lock screen opens the recovery-phrase reset (new passcode, same files).
- [x] Screenshots blocked on vault screens only (browser, recovery, restore, a decrypted file in the
      viewer) unless "Block screenshots" is on. Vault copies in the viewer only offer Share / Open
      with. Share and Open with no longer trip the app lock or vault lock while you're away.
- [x] About (version, what's new, privacy, export logs, open-source licences) and Backup of
      settings (export / restore a JSON file in Download).
- [x] Browse by tag (Home's Tags row → the tag's files), tags kept through Trash → Undo / Restore,
      Extract "Ask" (choose per clashing name), retries skip files already copied, two-ring sunburst.
- [~] Device testing: vault, Forgot passcode, app lock, Security / Files / About / Backup tested on
      a Galaxy S21. Wi-Fi transfer only tested without Wi-Fi (the phone was on LTE).

**AI stack (decided 2026-10-03): on-device only, ~300–500 MB of models, no Gemini Nano dependency**
(Nano only exists on some phones). Models download on demand over Wi-Fi from AI settings and can
be deleted there.
- Question → filters (the "Understood as" chips): a rule parser first, then **Gemma 3 270M IT**
  (INT4 QAT, ~125 MB) through LiteRT-LM / MediaPipe LLM Inference for phrasing the rules miss,
  asked to return JSON filters. Runs on CPU/GPU of any arm64 phone.
- Photos by content and suggested tags: **MobileCLIP-S0** image + text encoders (~54 M params,
  ~110 MB fp16, ~55 MB int8) via LiteRT or ONNX Runtime. Image vectors live in a native-core
  vector index (int8, cosine), built while charging, updated from file changes. Tags are
  zero-shot matches against a label list (no extra model).
- Text in screenshots / receipts: **ML Kit Text Recognition v2, bundled** (~5–10 MB, offline).
  PDF text from the platform renderer. Text meaning: **EmbeddingGemma 300M** quantized
  (~180–200 MB RAM) via LiteRT; keyword ranking (BM25 in native-core) as the fallback.
- Total ≈ 125 + 110 + 190 + 10 ≈ 435 MB. No cloud; the cloud consent artboard isn't used.

Network (SMB / SFTP / LAN discovery / host-key trust) is dropped from the roadmap (2026-10-03);
its artboards (Network, AddConnection, LanDiscovery, HostKeyTrust) stay in the canvas unused.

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
- Tagged folders aren't listed on a tag's screen (it lists files); their rows still show the dot.
- Archives: 7z is created without a password (Commons Compress can't encrypt 7z); RAR isn't
  supported.
  Compress / extract keep running in the background through their own foreground service, not the
  Operations queue.
- Share to Pandora copies (other apps' files can't be moved). "Open with Pandora" opens the real
  file when it's on shared storage, otherwise a copy in the app cache (edits there don't go back).
- Clean: moving to Pandora's Trash frees space only once the Trash is emptied (as the design's
  "in Trash" says). Other apps' caches can't be cleared by a third-party app, so App detail's
  "Clear cache" opens Android's App info. "Open data folder via Shizuku" isn't built.
- App manager uses QUERY_ALL_PACKAGES (fine for sideloading; Play would need a declaration).
- Analyzer: breakdown by type, biggest folders (native `biggestFolders`), biggest files and a
  one-level map (two-ring sunburst); folders open in Files instead of drilling down.
- Collection screens load at most 5,000 files (newest first for categories, biggest first for
  Large files). Sorting a bigger category by size or name only orders those 5,000.
- Duplicates hash with SHA-256 (the design says BLAKE3); reads through FUSE dominate either way.
- PDF search marks pages, not words. The audio waveform is decorative, not real loudness. APK
  Extract has no progress or cancel. Pins and tags only follow changes made in the app.
- Moving to an SD card (cross-volume copy + delete) is untested on a device with a card.
- Retries skip files already copied by matching size and exact (nanosecond) modified time; a
  volume that rounds times (some FUSE / FAT cards) copies them again.
- Android 15 caps `dataSync` services at ~6 h a day; on timeout the service stops but the job
  keeps going only while the app stays alive.
- The stack transition library (react-native-screen-transitions) can keep a stale "screen above"
  after Android recreates the Activity while JS lives on; `slide()` now only shifts the page below
  while the page above is moving, so it can't get stuck off-screen.

## Conventions
- Colours, radii, spacing come **only** from `src/theme` — no literal hex in components.
- Icons are the canvas' stroke paths (24×24, stroke 1.8–1.9, round caps) via `<Icon>`.
- Every tap target ≥ 44 px. Respect `motion: reduced` (springs → instant/fade).
- Native code: C++20, no exceptions across the JSI boundary (return errors as values).
- Commits: Conventional Commits; local only until a remote is configured.
- Work happens on feature branches, merged into `main` when a milestone slice is done.
