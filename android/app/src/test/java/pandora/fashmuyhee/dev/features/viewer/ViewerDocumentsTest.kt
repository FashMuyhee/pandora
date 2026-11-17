package pandora.fashmuyhee.dev.features.viewer

import org.junit.Assert.*
import org.junit.Test
import pandora.fashmuyhee.dev.services.*

/** Regression coverage for reference text routing, occurrence navigation and grouped PDF geometry. */
class ViewerDocumentsTest {
    @Test fun sourceAndMarkdownExtensionsRouteToTheTextViewer() {
        listOf("build.gradle", "setup.kts", "README.markdown", ".gitignore", "main.rs", "Pipfile.lock", "settings.cfg").forEach { assertTrue(it, isViewerText(it)) }
        assertEquals("Markdown", textLanguage("README.MDOWN"))
        assertEquals("Kotlin", textLanguage("build.gradle.kts"))
        assertFalse(isViewerText("movie.mp4"))
    }
    @Test fun textSearchVisitsEveryOccurrenceWithoutOverlapping() {
        assertEquals(listOf(0, 0, 2), textMatchLines(listOf("Pandora pandora", "none", "PANDORA"), "pandora"))
        assertEquals(listOf(0, 0), textMatchLines(listOf("aaaaa"), "aa"))
        assertEquals(emptyList<Int>(), textMatchLines(listOf("a"), ""))
    }
    @Test fun pdfSearchKeepsMultiRectangleOccurrencesTogether() {
        val result = PdfSearchResult(arrayOf(PdfSearchHit(2.0, 2.0, doubleArrayOf(.1, .2, .3, .04, .1, .24, .3, .04, .5, .7, .2, .04), doubleArrayOf(2.0, 1.0))), true)
        val matches = pdfMatches(result)
        assertEquals(2, matches.size)
        assertEquals(2, matches[0].page)
        assertEquals(2, matches[0].rects.size)
        assertEquals(listOf(.5f, .7f, .2f, .04f), matches[1].rects.single())
    }
    @Test fun markdownFencesKeepMarkupLiteralAndListsKeepTheirIndent() {
        val blocks = markdownBlocks("# Title\n\nFirst\nparagraph\n\n```kt\n# source\n```\n  - item\n> quote\n---")
        assertEquals(listOf("heading", "paragraph", "code", "list", "quote", "rule"), blocks.map { it.kind })
        assertEquals("First paragraph", blocks[1].text)
        assertEquals("# source", blocks[2].text)
        assertEquals(1, blocks[3].indent)
    }
}
