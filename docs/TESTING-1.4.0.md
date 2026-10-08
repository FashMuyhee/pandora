# Pandora 1.4.0: device test checklist

Install `app-release.apk` (arm64) over 1.3.0. One check per reported issue.

| # | Issue | Steps | Expected |
|---|-------|-------|----------|
| 1 | Option sheet scrolling | Long-press a file to open its actions sheet. Also try View options (⋯ in a folder) and Info. Use a small phone, or set Display size to Largest. | The sheet sizes to its content. When the content is taller than the screen, it scrolls and the last row (e.g. Delete) can be reached. |
| 2 | Toast text size | Settings → Display → Font size Max and Display size Largest. Rename a file, copy then paste, delete with Undo. | The toast, Undo snackbar and paste bar text stay inside their pills (max 2 lines, nothing clipped). |
| 3 | Duplicates | Tools → Duplicates → scan, then "Move N to Trash". | Snackbar: "N items moved to Trash · X freed". The scan runs again on its own. If nothing is left: "All duplicates cleared · X freed…". Undo puts the copies back and rescans. |
| 4 | Home header | Scroll Home down. | The Pandora mark, Search and Settings stay pinned at the top. A hairline appears under them. Content never shows behind the status bar. |
| 5 | Folder filters | Open a folder with mixed files (images + videos + PDFs + subfolders). Open another that holds only one type, e.g. only photos. | Mixed: chips All / Folders / Images / Videos / Docs… with counts, scrolling sideways, sort chip last. Single type: only the sort chip. |
| 6 | PDF search highlights | Android 15+: open a PDF → search → type a word. | Every match gets a yellow mark and the current one is outlined in orange. "x of N" counts matches. Next/prev jump to each match. |
| 7 | APK install loop | Open an .apk → Install. Test both without "Install unknown apps" granted and with it. Also try opening the APK from another file manager via "Open with Pandora". | Without the permission, Settings opens with a hint to tap Install again. With it, the **system** installer opens and returning never reopens APK details again. |
| 8 | Wi-Fi server | Tools → Wi-Fi transfer. | It opens in "Not running · tap Start server…" and nothing starts until **Start server** is tapped. After Stop, leaving and coming back keeps it stopped. |
