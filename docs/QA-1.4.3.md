# Pandora 1.4.3: QA pass

Code review of every feature area (4 parallel reviews) plus device testing of 1.4.2 on a Pixel 8
(Android 17) and a Redmi 15 (Android 16). Fixtures live in `/sdcard/Download/QA`.

## Device results (1.4.2 release build)

| Area | Status | Notes |
|---|---|---|
| Home tiles, chips, storage totals, Recent | Pass | Totals add up; header stays pinned. |
| Favourites | Partial | Names with `#` never listed. Fixed in 1.4.3 (`fileUri`). |
| Browse: sort, filter chips, hidden files, large title | Pass | |
| Breadcrumbs | Fail | Tapping a crumb did nothing. Fixed in 1.4.3 (`useGoToAncestor`). |
| Filter chips pinned under the top bar | Fail | Scrolled away. Fixed in 1.4.3 (`useStickyChips` + `PinnedChips`). |
| Create folder (empty, `/`, duplicate) | Pass | |
| Rename: case-only | Fail | Toast said renamed, file unchanged. Fixed in 1.4.3 (native `renameEntry`). |
| Rename: empty name with extension locked | Fail | File became `.bin`. Fixed in 1.4.3. |
| Copy/paste, Replace / Keep both / Skip | Pass | Checked with md5. |
| Move folder into itself | Pass | Refused. |
| Trash, Undo, restore onto a taken name | Pass | |
| Tags sheet | Fail | Closing it froze the UI (2 of 3 runs). Fix in 1.4.3, **needs device check**. |
| Search (special chars, long, scope switch) | Pass | Unicode typing not testable over adb. |
| Viewers: corrupt/zero PDF, big text, CRLF, empty | Pass | Error states, no spinners. |
| Images named with `#` | Fail | Black. Fixed in 1.4.3 (`fileUri`). |
| Latin-1 text | Fail | Shown as `caf�`; saving destroyed bytes. 1.4.3 blocks editing such files. |
| corrupt.jpg / corrupt.mp4 | Partial | Black page / 00:00 with no error message. Open. |
| Archives open and list | Pass | Zip-slip guarded in code review; extract not yet run on device. |
| No crashes | Pass | Empty crash buffer on both phones. |

## Not yet tested on a device

Run 2 (text edit and save, PDF search, video and audio controls, archive extract and compress,
checksums, App manager, Clean, Duplicates, analyzer) and run 3 (vault, app lock, settings, backup,
Wi-Fi transfer) stopped early. The Redmi 15 blocks injected taps unless Developer options →
"USB debugging (Security settings)" is on.

## Fixed from code review (1.4.3)

- **Data loss:**
  - Clean could trash every copy of a duplicate.
  - A stale or vanished "keep" choice did the same.
  - Clean offered your own APK backups for deletion.
  - Concurrent vault imports dropped files.
  - Saving non-UTF-8 text replaced every non-ASCII byte.
- **Security:**
  - Wi-Fi blocked folders were reachable with a different case (`.pandora`).
  - The PIN limit could be dodged by rotating IP addresses or racing requests.
  - The server listened on mobile data.
  - A newly enrolled fingerprint opened the app lock.
  - Decrypted vault copies survived an app kill.
  - Lock holds could skip a lock.
  - TalkBack could reach the app behind the lock screen.
  - Unknown `pandora://` links opened any screen.
- **Files:**
  - Case-only rename.
  - Copying names of 243–255 bytes.
  - A damaged trash record broke the whole Trash.
  - Removing a queued paste stuck its bar.
  - Paste while busy was dropped silently.
  - Pasting a folder into itself gave an unclear error.
  - Clashes with hidden names were never asked about.
  - Names with `#`, `?` or `%` broke across viewers, thumbnails, favourites and backup.
- **Other:**
  - Same-name Wi-Fi uploads corrupted each other.
  - A crash when stopping the Wi-Fi server.
  - A bad backup crashed the app on every launch.
  - Huge PDF pages ran out of memory.
  - Checksum progress froze.
  - Search showed the old scope's results.
  - Storage bars could get a NaN width.
  - The analyzer showed the wrong "needs access" message.
  - App search was case-sensitive on package names.

## Known, not fixed

- The passcode lockout uses wall-clock time, so changing the clock skips it.
- "Move to Vault" from the system picker can leave the original in place.
- Text save doesn't detect changes made outside the app.
- Very long single lines freeze the text view.
- Name search folds ASCII case only.
- The Wi-Fi notification shows the PIN on the lock screen.
- Keep-both names can pass 255 bytes.
