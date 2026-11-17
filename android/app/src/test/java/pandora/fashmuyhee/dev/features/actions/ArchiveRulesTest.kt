package pandora.fashmuyhee.dev.features.actions

import org.junit.Assert.*
import org.junit.Test
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.HintTone

/** Compress and Extract sheet rules match the original TypeScript helpers. */
class ArchiveRulesTest {
    private fun entry(path: String, dir: Boolean = false, size: Double = 10.0) = ArchiveEntry(path, dir, size, size, 0.0)

    @Test fun namesAndPasswords() {
        assertEquals("photo", defaultArchiveName(listOf(FileItem("/s/photo.jpg", "photo.jpg")), "DCIM"))
        assertEquals("DCIM", defaultArchiveName(listOf(FileItem("/s/a", "a"), FileItem("/s/b", "b")), "DCIM"))
        assertFalse(checkArchiveName(" ", ".zip", emptyList(), "Internal").ok)
        assertFalse(checkArchiveName("Trip", ".zip", listOf("trip.ZIP"), "Internal").ok)
        assertEquals("Saved in Internal", checkArchiveName("Trip", ".zip", listOf("Trip.7z"), "Internal").message)
        assertEquals(HintTone.BAD, checkPassword("12345").tone)
        assertEquals(HintTone.WARN, checkPassword("123456").tone)
        assertEquals(HintTone.OK, checkPassword("1234567890").tone)
    }

    @Test fun estimateShrinksDocumentsMoreThanMedia() {
        val sized = listOf(FileItem("/s/a.jpg", "a.jpg") to 1000L, FileItem("/s/b.txt", "b.txt") to 1000L)
        assertEquals(2000.0, estimateArchiveBytes(sized, 0, ArchiveFormat.ZIP), .01)
        assertEquals(960.0 + 350.0, estimateArchiveBytes(sized, 2, ArchiveFormat.ZIP), .01)
        assertTrue(estimateArchiveBytes(sized, 2, ArchiveFormat._7Z) < estimateArchiveBytes(sized, 2, ArchiveFormat.ZIP))
    }

    @Test fun archiveTreeCountsAndNames() {
        val entries = listOf(entry("a/b/c.txt"), entry("a/d.txt"), entry("e", dir = true), entry("f.txt"))
        assertEquals(Triple(6, 3, 3), archiveCounts(entries))
        assertEquals(listOf("a", "e", "f.txt"), topLevelNames(entries))
        assertEquals("photos", archiveStem("photos.tar.gz"))
        assertEquals("notes", archiveStem("notes.ZIP"))
    }

    @Test fun policyNotesAndChips() {
        assertEquals("Nothing there has the same name, so nothing gets overwritten", policyNote("ask", 0))
        assertEquals("2 items already there will be overwritten", policyNote("replace", 2))
        assertEquals("ZIP · AES-256", formatChip(ArchiveInfo(ArchiveStatus.OK, "zip", "Deflate", "AES-256", false, emptyArray(), 0.0)))
        assertEquals("TAR.GZ", formatChip(ArchiveInfo(ArchiveStatus.OK, "tar.gz", "", "", false, emptyArray(), 0.0)))
    }
    @Test fun pickedEntriesIncludeFolderContentsOnly() {
        val picked = setOf("docs/", "notes.txt")
        assertTrue(isPicked("docs/a.md", picked)); assertTrue(isPicked("docs", picked)); assertTrue(isPicked("notes.txt", picked))
        assertFalse(isPicked("docsx/a.md", picked)); assertFalse(isPicked("other.txt", picked))
        assertTrue(isPicked("anything", emptySet()))
        assertEquals(listOf("docs/"), pickedUnder("docs", picked))
        assertEquals(listOf("photos"), pickedUnder("photos", emptySet()))
    }
    @Test fun archivePasswordsAreForgottenWithAnEmptyValue() {
        ArchivePasswords.remember("/a.zip", "secret"); assertEquals("secret", ArchivePasswords.remembered("/a.zip"))
        ArchivePasswords.remember("/a.zip", ""); assertEquals("", ArchivePasswords.remembered("/a.zip"))
    }
}
