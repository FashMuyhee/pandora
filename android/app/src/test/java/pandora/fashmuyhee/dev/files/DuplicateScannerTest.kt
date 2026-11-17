package pandora.fashmuyhee.dev.files

import kotlinx.coroutines.runBlocking
import org.junit.*
import org.junit.Assert.*
import java.io.File
import java.nio.file.Files

/** Confirms duplicate detection uses full content, including differences outside the sample windows. */
class DuplicateScannerTest {
    private lateinit var root: File
    @Before fun setup() { root = Files.createTempDirectory("pandora-duplicates-").toFile() }
    @After fun cleanup() { root.deleteRecursively() }
    @Test fun sameSizeAndSamplesStillRequireIdenticalFullContent() = runBlocking {
        val bytes = ByteArray(200_000) { 4 }
        val first = File(root, "first.bin").apply { writeBytes(bytes); setLastModified(1000) }
        val duplicate = File(root, "duplicate.bin").apply { writeBytes(bytes); setLastModified(2000) }
        bytes[40_000] = 9
        val different = File(root, "different.bin").apply { writeBytes(bytes) }
        val groups = findDuplicates(listOf(first, duplicate, different).map(::fileItem)) { _, _ -> }
        assertEquals(1, groups.size)
        assertEquals(listOf(first.path, duplicate.path), groups[0].files.map { it.path })
    }
}
