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

Results and the final delivery gate are recorded after the device pass below.
