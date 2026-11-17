package pandora.fashmuyhee.dev.features.vault

import org.junit.Assert.*
import org.junit.Test
import pandora.fashmuyhee.dev.files.displayPath

/** Recovery phrase parsing, passcode prompts and human-readable folder paths. */
class RecoveryTextTest {
    @Test fun phraseIgnoresSpacingCaseAndNumbering() {
        assertEquals(listOf("orbit", "velvet", "harbor"), parsePhrase("  1. Orbit\n2) VELVET   12 harbor \n"))
        assertTrue(parsePhrase("   ").isEmpty())
    }
    @Test fun changePromptFollowsTheStage() {
        assertEquals("Enter your current passcode", changePrompt("unlock"))
        assertEquals("Choose a new 6-digit passcode", changePrompt("newPin"))
        assertEquals("Enter the new passcode again", changePrompt("newConfirm"))
    }
    @Test fun primaryRootReadsAsInternal() {
        assertEquals("Internal/Download", displayPath("/storage/emulated/0/Download", "/storage/emulated/0"))
        assertEquals("Internal", displayPath("/storage/emulated/0", "/storage/emulated/0"))
        assertEquals("/storage/ABCD-1234/Music", displayPath("/storage/ABCD-1234/Music", "/storage/emulated/0"))
        assertEquals("/storage/emulated/01", displayPath("/storage/emulated/01", "/storage/emulated/0"))
    }
}
