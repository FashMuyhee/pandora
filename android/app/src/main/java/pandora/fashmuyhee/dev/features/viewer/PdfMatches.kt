package pandora.fashmuyhee.dev.features.viewer

import pandora.fashmuyhee.dev.services.PdfSearchResult

/**
 * A single search occurrence, which may span multiple text runs.
 * @param rects Normalized left, top, width and height values relative to the PDF page.
 */
internal data class PdfMatch(val page: Int, val ordinal: Int, val rects: List<List<Float>>)

/** Expands the platform's page-grouped matches so Previous/Next visit every occurrence in order. */
internal fun pdfMatches(result: PdfSearchResult?): List<PdfMatch> = buildList {
    result?.hits?.forEach { hit ->
        var offset = 0
        repeat(hit.count.toInt()) { index ->
            val count = hit.rectCounts.getOrNull(index)?.toInt()?.coerceAtLeast(0) ?: 0
            val rects = buildList {
                repeat(count) {
                    if (offset + 3 < hit.rects.size) add((0..3).map { hit.rects[offset + it].toFloat().coerceIn(0f, 1f) })
                    offset += 4
                }
            }
            add(PdfMatch(hit.page.toInt(), index, rects))
        }
    }
}
