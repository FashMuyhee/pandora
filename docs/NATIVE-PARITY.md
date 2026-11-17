# Native parity audit

This is the historical migration audit. The React Native source referenced below is available in Git history.

Side-by-side comparison of the Expo build (1.7.0, Pixel 8) and the native Kotlin build
(1.8.0, emulator), both 1080×2400 at 345 dpi, dark theme, mint, comfortable density.
The RN source in `src/` is the reference. Status: ✅ matched, 🟡 partly, ❌ open.

## Shared primitives (affect every screen)

| Gap | RN reference | Status |
| --- | --- | --- |
| Back button is a filled, bordered circle | `components/ui/BackButton.tsx`: transparent 44 dp, chevron only | ✅ |
| Stacked pages show a subtitle and no eyebrow | Settings pages: "Settings" eyebrow above the large title, no subtitle | ✅ |
| Grouped rows have bare accent icons, no separators | `ListRow` + `IconWell`: raised 36 dp well, neutral icon, hairline separators, chevron | ✅ |
| Section titles inside cards | `SectionLabel` (inset): tertiary callout label above a bordered `Group` | ✅ |
| Choices rendered as pill chips | `Segmented`: full-width track with a sliding accent thumb | ✅ |
| Theme lacks per-kind tints, `pressed`, `success`, category `free`/`other` | `theme/palettes.ts` | ✅ |
| Text pluralisation "1 items" | `formatCount` + "1 item" | ✅ |
| Sizes "329.0 KB", dates "Oct 23, 2026" | `lib/format.ts`: "329 KB", "23 Oct", "09:14", "3 h ago" | ✅ |
| Icon set missing palette, sdCard, chip, gallery… | `components/ui/Icon.tsx` `iconPaths` (now generated 1:1) | ✅ |

## Screens

| Screen | Differences | Status |
| --- | --- | --- |
| Home | Category tiles lack full-bleed newest photo/video with scrim, play badge and Documents' newest-file chip; quick chips are Material AssistChips without counts; Recent is a list instead of three preview cards with "10 h ago"; Favourites hidden when empty (RN shows hint); Pinned rows should be icon + name + location hint; legend lacks sizes and "Other" | ✅ |
| Files (folder) | Filter chips lack counts and use different set (RN: All, Folders n, Images n, Videos n, Docs n, Apps n, Archives n); extra breadcrumb at root; no "+" FAB beside the dock; "1 items" | ✅ |
| Clean | RN: "Ready to free" figure + bar, Duplicates scan card, one grouped list (Large files, Old downloads, Installed APKs, Screenshots, Thumbnail caches) with mono sizes and chevrons, single "Clean N" button. Native: checkbox cards and a "Move to Trash" card | ✅ |
| Tools | RN: grid/list segmented toggle, analyzer card with mini treemap, "Scanned … · N files", mono used figure; bordered tiles with icon wells; Operations full width. Native: hamburger, plain tiles | ✅ |
| Settings | RN: section labels (General, Privacy & power, Data), Storage access row with status dot, Wi-Fi transfer row, AI "Soon" row, version on About, footer note | ✅ |
| Appearance | RN: theme preview cards, accent swatches with preview (hex, slider, chip, FAB), segmented Motion and Density with hints | ✅ |
| Files & trash | RN: Trash / Browsing / Thumbnails sections, segmented auto-empty and sort, Open trash row, cache meter with "Clear cache" | ✅ |
| Storage analyzer | RN: "Analyzer" with scanned eyebrow, big figure, bar + legend, "What's using space" rows with bars, Biggest folders with bars. Native: treemap/sunburst | ✅ |
| Apps | RN: Tools / Apps eyebrow, search + sort buttons, usage-access card with button, User/System segmented counts, expandable rows with mono size | ✅ |
| Wi-Fi transfer | RN: status line, QR + PIN + network card, URL copy row, Activity list, Start server button. Native: a single switch | ✅ |
| Trash | RN: Tools / Trash eyebrow, size figure with Empty trash, retention picker, Recently deleted list with "Deletes in n days" | ✅ (empty state compared; rows ported from RN) |
| Operations | RN: Tools eyebrow, "Nothing running" dashed card | ✅ |
| Duplicates | RN: explainer + Scan button before scanning | ✅ |
| Large files | RN: Size sort chip + type chips with counts (both now shared with folders); header and rows not yet compared | ✅ (rows now "folder · size") |
| Security, Backup, About | RN: status card, App lock/Vault sections; pill-button export/restore rows; expandable What's new, Privacy and licences | ✅ |
| App detail | RN: icon header, storage card (app/data/cache), Backup/App info/Uninstall rows, dates and target SDK | ✅ |
| File actions sheet | RN: thumbnail header with mono meta, round Share/Copy/Move/Pin, borderless list with hints | ✅ |
| Rename, New item, Delete, Details, Tags sheets | RN: form title, 54 dp focus-ring field, live name checks with counter, locked extension pill and warnings; delete mode radio cards; details table with checksum rows; tag chips with partial state and colour swatches | ✅ (built and unit-tested; not yet checked on a device) |
| Destination picker | RN: recents chips, volume cards with usage bar, lazy folder tree with counts and New folder, fixed footer "Into …" with Copy/Move here and "Browse to a folder instead" | ✅ |
| Conflict | RN: asked per clash after choosing a folder: side-by-side previews with Newer badge, Replace/Merge, Keep both, Skip, "Apply to the other N". Native: chips per name before pasting | ✅ |
| Compress, Extract | RN: format segmented, 4-stop level slider, ZIP password with strength hint, name with locked extension, estimate card, progress inside the button; extract stats, Here/New folder/Choose folder, Ask/Skip/Replace/Keep both with per-name choices, space line, unlock for encrypted archives | ✅ |
| Archive browser | RN: floating Extract all / Extract selected bar with selection size; tapping a file selects it; Extract opens the shared Extract sheet limited to the picked entries; password sheet with Remember | ✅ (1.11.0; device tests for picked extraction and password carry-over) |
| View options | RN: layout cards, wrapped sort chips, sort-aware order segmented, group chips, "Apply to this folder only", Done applies a draft | ✅ |
| Image viewer | RN: tap-to-hide overlay, filename/date/position, dimension/size/format chips, bounded thumbnail strip and Share/Favourite/Open with/Details/Delete dock | ✅ (source compared; emulator swipe, tap, favourite and sheet checks) |
| Video viewer | RN: media metadata, neutral transport, timing/buffered seek and captioned Speed/Subtitles/PiP/Rotate/Lock/Fit dock | ✅ (source compared; emulator playback, seek, speed, fit, lock and rotation checks) |
| Audio viewer | RN: Playing from header, artwork, tag/format lines, waveform seek, selected transport toggles and inline Up next with real art/tags/duration | ✅ (source compared; emulator playback, queue and transport checks) |
| PDF viewer | RN: document header, occurrence search/highlights, shared list zoom with vertical scrolling, page pill and floating rendered thumbnail strip | ✅ (source compared; emulator search, zoom, thumbnail and page-jump checks) |
| Text/code viewer | RN: document header, language/encoding/wrap toolbar, occurrence search, Markdown preview and floating status/Edit/Save | ✅ (source compared; emulator find/edit/save/discard, encoding, external-change and theme checks) |
| APK viewer | RN: identity and metadata chips, expandable permission preview, signature and fixed Extract/Open/Install footer | ✅ (source compared; emulator identity, permission list and signature checks) |
| Vault | Compared by source (screenshots blocked on both). 1.15.0: RN lock screen for vault and app lock (fingerprint first when on, keypad, "Wrong passcode · N tries left", live wait countdown), single-entry setup with fingerprint switch and the three vault facts. Native keeps "Forgot passcode?" on the app lock | ✅ unlocked browser ported from RN source in 1.17.0 |

Every RN route now has a native screen. Onboarding has the Choose folders step (1.12.0) and the
notifications step. In 1.13.0:

- `receive`: Save to Pandora (`Destination("receive")`) lists shared files, saves them to the most
  recent destination or Download under free names (never overwriting), then offers Done / Open folder.
  Pandora's private copies of shared content are deleted when the screen closes.
- `settings/passcode`, `vault/recovery`, `vault/reset`: kept on `Destination("vault", extra = change |
  recovery | reset)` so screenshot blocking and app-lock recovery are unchanged, now with RN's keypad
  and dots, the masked two-column phrase with Copy blocked and the paper acknowledgement, and the
  two-step phrase → new passcode restore. Change passcode no longer offers fingerprint in place of the
  current passcode (that path called `changePasscode` with an empty old passcode and always failed).
- Device tests for change, recovery and reset skip when the emulator already holds a vault, as the
  existing vault round-trip test does; their UI is also covered by a render-only test.
- 1.14.0 adds Delete vault (Security & vault → Delete vault, a native addition requested by the owner):
  passcode or fingerprint, then restore every file to the folder it came from (default) or shred them,
  then a confirmation. The vault is removed only once its index is empty; app lock turns off with it.

## Notes

- Clean keeps the native delete review sheet before moving files to Trash (AGENTS.md requires
  the existing confirmation flow), where the RN build moves them straight away with an Undo.
- "Thumbnail caches" on Clean is now the system `.thumbnails` folders, as in RN; Pandora's own
  preview cache stays under Settings › Files & trash.
- Trash keeps the confirmation dialog before permanent deletion and puts Restore/Delete in the
  top bar, where RN uses a bottom selection bar.
- About lists the libraries the native APK actually bundles, not RN's JavaScript dependencies.
- Wi-Fi transfer speed in Operations is the average since the job started (the queue reports
  bytes, not a rate).
- App detail keeps native's "Open app" row, which the RN build does not have.
- Duplicates now scans when asked (as in RN) instead of on opening; Free goes through the
  existing delete review sheet.
- Archive passwords live in one in-memory store (`ArchivePasswords`) shared by the browser and the
  Extract sheet, as in RN: a password that works in Extract is kept until Pandora closes; one entered
  in the browser without "Remember" is forgotten when the browser closes.
- Closing the Compress or Extract sheet while it works cancels the task, as RN's sheet did;
  progress shows in the button instead of the separate task sheet.
- Emulator verification: launch with `adb shell am start -W -n pandora.fashmuyhee.dev/.MainActivity`.
  Launching through `monkey` sometimes leaves SystemUI's splash window stuck over the app.
- Viewer pass: native 1.9.0, version code 15. 1.10.0 adds auto-hiding PDF thumbnails, image and video
  chrome (tap to toggle, 10 s timeout).
- Viewer pass detail: Comparisons used RN source and saved artboards;
  no fresh RN build was made. See [viewer verification](VIEWER-VERIFICATION.md) for evidence and limits.
- Image/video retain a black AMOLED canvas. Audio and document viewers now follow the saved theme.
- Viewer delete actions retain the native review sheet. Decrypted image copies expose only Share
  and Open with, and retain screenshot protection.
- Native audio's queue sheet, playback speed and three repeat modes remain available; PDF keeps
  its page-jump dialog. Narrow document controls stack at large font sizes instead of clipping.

## 1.17.0 parity pass

- Search uses the filename index with the original type, date, size and folder-scope filters, highlighted filenames, a result summary and expandable groups.
- The unlocked Vault uses square private thumbnails, counted filters, a filtered empty state, a selection bar and transfer progress. Move out returns files to their original shared folders under free names, with Downloads as the fallback.
- The notifications step includes the interactive sample transfer, the checklist and the granted-permission confirmation.
- Wi-Fi transfer requests Android 17 Local network permission before listening and prefers the address on Android’s connected Wi-Fi link.
- Compare the populated Vault and Search screens on the original phone build when checking exact spacing and motion.
