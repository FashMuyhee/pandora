package pandora.fashmuyhee.dev.features.home

import androidx.compose.ui.graphics.Color

/** One slice of the storage bar and its legend entry. */
internal data class Segment(val key: String, val label: String, val bytes: Double, val color: Color)

/** Original semantic colours for storage categories in bars, tiles and analyzer maps. */
internal fun categoryColor(name: String): Color = when (name) {
    "photos" -> Color(0xFF6FD39B); "videos" -> Color(0xFFFF8A9C); "apps" -> Color(0xFFA8E07A)
    "documents" -> Color(0xFF8AB8FF); "audio" -> Color(0xFFD5A6F0); "archives" -> Color(0xFFE0C98F)
    else -> Color(0xFF5A5A64)
}

/**
 * Storage bar segments in design order. "Other" absorbs archives, system and app data and anything
 * the scan cannot see.
 *
 * @param used Used bytes on the volume.
 * @return Non-empty segments, or a single grey "Used" segment before the first scan.
 */
internal fun buildSegments(state: HomeState, used: Double): List<Segment> {
    if (!state.scanned) return listOf(Segment("used", "Used", used, categoryColor("other")))
    val keys = listOf("photos" to "Photos", "videos" to "Videos", "apps" to "APKs", "documents" to "Documents", "audio" to "Audio")
    val known = keys.map { (key, label) -> Segment(key, label, (state.category(key)?.bytes ?: 0L).toDouble(), categoryColor(key)) }
    return (known + Segment("other", "Other", (used - known.sumOf { it.bytes }).coerceAtLeast(0.0), categoryColor("other"))).filter { it.bytes > 0 }
}
