package pandora.fashmuyhee.dev.files

import org.junit.*
import org.junit.Assert.*
import java.io.File
import java.nio.file.Files
import java.util.concurrent.CancellationException

/** Exercises real filesystem mutations, including the failure cases that can lose user files. */
class FileMutationsTest {
    private lateinit var root: File
    @Before fun setup() { root = Files.createTempDirectory("pandora-files-").toFile() }
    @After fun cleanup() { root.deleteRecursively() }

    @Test fun batchRenamePermitsSwapsWithoutReplacingData() {
        val a = File(root, "a.txt").apply { writeText("first") }
        val b = File(root, "b.txt").apply { writeText("second") }
        FileMutations.rename(listOf(a to b, b to a))
        assertEquals("second", a.readText())
        assertEquals("first", b.readText())
        assertEquals(setOf("a.txt", "b.txt"), root.list()!!.toSet())
    }
    @Test fun conflictingRenameLeavesEverySourceIntact() {
        val a = File(root, "a.txt").apply { writeText("first") }
        val b = File(root, "b.txt").apply { writeText("second") }
        assertThrows(IllegalArgumentException::class.java) { FileMutations.rename(listOf(a to b)) }
        assertEquals("first", a.readText()); assertEquals("second", b.readText())
    }
    @Test fun createRefusesToOverwriteExistingFiles() {
        val file = File(root, "notes.txt").apply { writeText("irreplaceable") }
        assertThrows(IllegalArgumentException::class.java) { FileMutations.create(root, "notes.txt", false) }
        assertEquals("irreplaceable", file.readText())
    }
    @Test fun cancellationKeepsOldDestinationAndCleansTemporaryFile() {
        val source = File(root, "source.bin").apply { writeBytes(ByteArray(3 * 1024 * 1024) { 7 }) }
        val destination = File(root, "destination.bin").apply { writeText("old data") }
        var copied = 0L
        assertThrows(CancellationException::class.java) { FileMutations.copy(source, destination, true, { copied += it }, { if (copied > 0) throw CancellationException() }) }
        assertEquals("old data", destination.readText())
        assertEquals(3L * 1024 * 1024, source.length())
        assertFalse(root.list()!!.any { it.endsWith(".pandora-part") })
    }
    @Test fun foldersCannotBeCopiedIntoThemselves() {
        val source = File(root, "folder").apply { mkdir() }
        File(source, "keep.txt").writeText("keep")
        assertThrows(IllegalArgumentException::class.java) { FileMutations.copy(source, File(source, "child"), false, {}, {}) }
        assertFalse(File(source, "child").exists())
        assertEquals("keep", File(source, "keep.txt").readText())
    }
    @Test fun directorySymlinksAreNeverTraversed() {
        val folder = File(root, "folder").apply { mkdir() }
        Files.createSymbolicLink(File(folder, "loop").toPath(), root.toPath())
        assertEquals(listOf(folder), walkFiles(folder).toList())
    }
    @Test fun freeNamePreservesExtensionsAndDotfiles() {
        File(root, "report.pdf").createNewFile()
        assertEquals("report (1).pdf", availableFile(root, "report.pdf").name)
        File(root, ".hidden").createNewFile()
        assertEquals(".hidden (1)", availableFile(root, ".hidden").name)
    }
}
