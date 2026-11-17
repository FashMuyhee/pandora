package pandora.fashmuyhee.dev.files

import org.junit.Assert.*
import org.junit.Test

/** The destination picker's tree shows loaded folders depth-first and blocks impossible targets. */
class FolderTreeTest {
    private fun dir(path: String, children: Int = 2) = FileItem(path, path.substringAfterLast('/'), directory = true, children = children)

    @Test fun flattensOnlyExpandedFoldersDepthFirst() {
        val children = mapOf("/s" to listOf(dir("/s/A"), dir("/s/B", 0)), "/s/A" to listOf(dir("/s/A/x")))
        val closed = flattenTree("/s", children, emptySet())
        assertEquals(listOf("/s/A", "/s/B"), closed.map { it.path })
        assertFalse(closed[1].expandable)
        val open = flattenTree("/s", children, setOf("/s/A"))
        assertEquals(listOf("/s/A", "/s/A/x", "/s/B"), open.map { it.path })
        assertEquals(1, open[1].depth)
    }

    @Test fun ancestorsExcludeRootAndTarget() {
        assertEquals(listOf("/s/A", "/s/A/B"), ancestorsOf("/s", "/s/A/B/C"))
        assertEquals(emptyList<String>(), ancestorsOf("/s", "/s/A"))
        assertEquals(emptyList<String>(), ancestorsOf("/s", "/other/A"))
    }

    @Test fun blocksSameFolderMovesAndFoldersIntoThemselves() {
        val folder = dir("/s/A")
        assertEquals("Already in this folder", destinationProblem(listOf(folder), true, "/s", "/s"))
        assertNull(destinationProblem(listOf(folder), false, "/s", "/s"))
        assertNotNull(destinationProblem(listOf(folder), false, "/s", "/s/A/inner"))
        assertNull(destinationProblem(listOf(folder), false, "/s", "/s/AB"))
    }
}
