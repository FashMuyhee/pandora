# Viewer parity verification

Scope: native viewer pass for 1.9.0 (Android version code 15), 17 Nov 2026.
Reference: `src/features/viewer/` and the existing Viewer, TextViewer and PdfViewer artboards.
The RN runtime was not rebuilt. Comparisons are against its source and saved artboards.

## Design decisions

- ENERGY 1 / RHYTHM 2 / MOTION 1: content is the focal point, controls remain quiet, and gestures drive motion.
- Keep Geist for controls and prose, Geist Mono for source and metadata, because these are Pandora's existing type roles.
- Keep image/video on the AMOLED palette for media contrast; documents and audio follow the saved light/dark/AMOLED preference.
- Keep existing icon paths and component radii. Chips describe real file metadata; they are not decorative badges.
- Use dark scrims behind media chrome so labels stay readable over bright frames.
- Retain native delete review sheets, audio queue/speed/repeat modes, and PDF page-jump controls.
- On narrow displays with large text, place document actions and text status controls on separate rows.
- The waveform is the same filename-seeded decoration as RN, not measured audio amplitude.

## Verification

Device: Android API 37 emulator, 1080 × 2400, 420 dpi. The narrow text case renders at 320 dp with font scale 2.

### Results (17 Nov 2026, native 1.10.0)

- `assembleDebug`, `testDebugUnitTest` and `lintDebug`: pass (lint 0 errors, 78 pre-existing warnings).
- `connectedDebugAndroidTest`: 30/30 pass across NativeDataTest, NativeMediaTest, NativeUiTest and NativeViewerTest.
- Earlier failures in the image, PDF and APK device tests were fixed before this run.
- `externalTextChangeIsNotOverwritten` had regressed: Discard restored the in-memory copy, and the reopen
  reload was skipped when Back and reopen landed in one frame. Discard now re-reads a file changed on disk.

### Auto-hiding chrome (1.10.0)

- PDF: tapping a page shows or hides the thumbnail strip; it fades and slides down, and the page pill
  follows it. Search matches bring it back. TalkBack gets a "Show or hide page thumbnails" action.
- Image: the top bar and bottom dock hide on the same timer and tap toggle as before.
- Video: controls hide 10 s after playback starts or after the last touch (was 3 s and re-armed on every
  player event). Pausing brings them back and keeps them up. Lock/Unlock follows the same timer.
- All three: 10 s with no touch inside the chrome; touches on its buttons restart the timer.
  Reduced motion removes the animation. Auto-hide is off while touch exploration (TalkBack) is enabled,
  so screen-reader users always have time to reach the controls.
- Audio, text and APK have no chrome that covers content, so they are unchanged.
- Device tests: `pdfThumbnailsToggleOnPageTapAndHideAfterTenSeconds` drives the Compose clock across the
  timeout; `playingVideoControlsHideAfterTenSecondsAndPauseShowsThem` runs in real time.
