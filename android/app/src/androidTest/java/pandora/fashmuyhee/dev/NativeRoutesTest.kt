package pandora.fashmuyhee.dev

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import kotlinx.coroutines.runBlocking
import androidx.activity.compose.setContent
import androidx.compose.runtime.*
import org.json.JSONArray
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.files.fileItem
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.services.*
import java.io.File

/** Device checks for Save to Pandora and the change-passcode, recovery-phrase and reset vault pages. */
@RunWith(AndroidJUnit4::class)
class NativeRoutesTest {
    @get:Rule val compose = createEmptyComposeRule()
    private lateinit var scenario: ActivityScenario<MainActivity>
    private lateinit var folder: File
    private lateinit var backup: String
    private var createdVault = false
    private val context get() = InstrumentationRegistry.getInstrumentation().targetContext
    @Before fun launch() {
        InstrumentationRegistry.getInstrumentation().uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        backup = AppServices.settings.exportBackup()
        AppServices.settings.put("onboarding.done", true)
        AppServices.settings.update("settings.security", "appLock", false)
        AppServices.settings.update("settings.theme", "motion", "reduced")
        folder = File(AppServices.files.root, "Download/PandoraRoutesTests").apply { deleteRecursively(); mkdirs() }
        scenario = ActivityScenario.launch(MainActivity::class.java)
    }
    @After fun cleanup() {
        scenario.close(); folder.deleteRecursively(); AppServices.settings.restoreBackup(backup)
        if (createdVault) { AppServices.vault.lock(); VaultStore.dir.deleteRecursively(); File(context.filesDir, "pandora-vault.json").delete(); VaultCrypto.deleteBiometricKey() }
    }
    private fun await(text: String, substring: Boolean = false) { compose.waitUntil(15_000) { compose.onAllNodesWithText(text, substring).fetchSemanticsNodes().isNotEmpty() } }
    private fun keypad(code: String) { code.forEach { compose.onNodeWithContentDescription("Digit $it").performClick() }; compose.waitForIdle() }
    private fun vault(pin: String): List<String> = runBlocking {
        Assume.assumeFalse("Don't alter a vault already present on the emulator", VaultStore.exists())
        createdVault = true
        AppServices.vault.create(pin, false).await().toList().also { AppServices.vault.lock() }
    }
    private fun open(extra: String) { scenario.onActivity { it.app.navigator.open(Destination("vault", extra = extra)) }; compose.waitForIdle() }

    @Test fun receiveSavesSharedFilesWithoutOverwritingAndOffersTheFolder() {
        File(folder, "note.txt").writeText("already here")
        val incoming = File(context.cacheDir, "incoming/test").apply { mkdirs() }
        val shared = listOf(File(incoming, "note.txt").apply { writeText("shared note") }, File(incoming, "photo.bin").apply { writeText("bytes") })
        AppServices.settings.put("transfer.recentDestinations", JSONArray(listOf(folder.path)))
        scenario.onActivity { it.app.prepareIncoming(shared.map(::fileItem)) }
        await("Save 2 files"); await("Shared with Pandora")
        compose.onNodeWithContentDescription("Save to Internal/Download/PandoraRoutesTests. Change folder").assertExists()
        compose.onNodeWithText("Save 2 files here").performClick()
        await("Open folder")
        await("Saved to Internal/Download/PandoraRoutesTests", substring = true)
        assertEquals("already here", File(folder, "note.txt").readText())
        val saved = folder.listFiles()!!.map { it.name }.toSet()
        assertEquals(3, saved.size); assertTrue("photo.bin" in saved)
        assertEquals("shared note", folder.listFiles()!!.first { it.name != "note.txt" && it.name.startsWith("note") }.readText())
        compose.onNodeWithText("Done").performClick(); compose.waitForIdle()
        assertFalse(incoming.exists() && incoming.listFiles()!!.isNotEmpty())
    }

    @Test fun changePasscodeUsesTheKeypadAndRestartsAfterAMismatch() {
        vault("123456")
        open("change"); await("Enter your current passcode")
        compose.onAllNodesWithText("Use fingerprint").assertCountEquals(0)
        keypad("123456"); await("Choose a new 6-digit passcode")
        keypad("654321"); await("Enter the new passcode again")
        keypad("111111"); await("Those didn't match. Choose the new passcode again.")
        keypad("654321"); await("Enter the new passcode again")
        keypad("654321")
        compose.waitUntil(15_000) { scenario.let { var screen = ""; it.onActivity { a -> screen = a.app.navigator.current.screen }; screen != "vault" } }
        AppServices.vault.lock()
        assertEquals(UnlockResult.OK, runBlocking { AppServices.vault.unlockWithPasscode("654321").await() })
    }

    @Test fun recoveryPhraseIsMaskedUntilRevealedAndCopyIsBlocked() {
        val words = vault("123456")
        open("recovery"); await("Enter your passcode to show the 24 words.")
        keypad("123456"); await("Tap to reveal")
        compose.onAllNodesWithText(words[0]).assertCountEquals(0)
        compose.onNodeWithText("Tap to reveal").performClick(); await(words[0])
        compose.onNodeWithText("Copy blocked").performClick(); await("Copying is off on purpose", substring = true)
        compose.onAllNodesWithText("I wrote it down on paper").assertCountEquals(0)
        compose.onNodeWithText("Done").assertIsEnabled()
    }

    @Test fun forgotPasscodeRestoresWithThePhraseAndRejectsWrongWords() {
        val words = vault("123456")
        open("reset"); await("Forgot passcode")
        compose.onNodeWithText("Recovery phrase").performTextInput(words.reversed().joinToString(" "))
        await("24 of 24 words"); compose.onNodeWithText("Continue").performClick()
        await("New passcode"); keypad("222222"); compose.onNodeWithText("Open vault").performClick()
        await("Those words don't open this vault. Check each word and its order.")
        compose.onNodeWithText("Recovery phrase").performTextClearance()
        compose.onNodeWithText("Recovery phrase").performTextInput(words.mapIndexed { i, w -> "${i + 1}. $w" }.joinToString("\n"))
        await("24 of 24 words"); compose.onNodeWithText("Continue").performClick()
        await("New passcode"); keypad("222222"); compose.onNodeWithText("Open vault").performClick()
        compose.waitUntil(15_000) { var screen = ""; scenario.onActivity { screen = it.app.navigator.current.screen }; screen != "vault" }
        AppServices.vault.lock()
        assertEquals(UnlockResult.OK, runBlocking { AppServices.vault.unlockWithPasscode("222222").await() })
    }

    @Test fun vaultPagesRenderTheKeypadPhraseAndAcknowledgementWithoutAVault() {
        val words = (1..24).map { "word$it" }
        var done = false
        scenario.onActivity { activity -> activity.setContent {
            pandora.fashmuyhee.dev.ui.PandoraTheme(AppServices.settings.obj("settings.theme")) {
                var code by remember { mutableStateOf("") }
                androidx.compose.foundation.layout.Column {
                    pandora.fashmuyhee.dev.features.vault.PasscodeEntry(code, { code = it }, clearable = true)
                    pandora.fashmuyhee.dev.features.vault.RecoveryPhraseScreen(words, setup = true, { done = true }, {})
                }
            }
        } }
        keypad("12"); compose.onNodeWithContentDescription("2 of 6 digits entered").assertExists()
        compose.onNodeWithContentDescription("Delete digit").performClick(); compose.onNodeWithContentDescription("1 of 6 digits entered").assertExists()
        compose.onNodeWithContentDescription("Clear").performClick(); compose.onNodeWithContentDescription("0 of 6 digits entered").assertExists()
        compose.onNodeWithContentDescription("Recovery phrase hidden").assertExists()
        compose.onAllNodesWithText("word1").assertCountEquals(0)
        compose.onNodeWithText("STEP 2 OF 2").assertExists()
        compose.onNodeWithText("Continue").assertIsNotEnabled()
        compose.onNodeWithText("Tap to reveal").performScrollTo().performClick(); await("word24")
        compose.onNodeWithText("I wrote it down on paper").performScrollTo().performClick()
        compose.onNodeWithText("Continue").assertIsEnabled().performClick()
        assertTrue(done)
    }

    private fun vaultWithFile(): File = runBlocking {
        vault("123456")
        val source = File(folder, "secret.txt").apply { writeText("private words") }
        assertEquals(UnlockResult.OK, AppServices.vault.unlockWithPasscode("123456").await())
        val id = AppServices.vault.startImport(arrayOf(source.path))
        repeat(200) { if (AppServices.archives.getTask(id)?.state == TaskState.DONE) return@repeat; Thread.sleep(50) }
        AppServices.vault.lock()
        assertFalse(source.exists())
        source
    }
    private fun deleteVaultThroughSettings(choice: String?) {
        open("delete"); await("Enter your passcode to delete the vault.")
        keypad("123456"); await("Restore 1 file")
        if (choice != null) compose.onNodeWithText(choice).performClick()
        // The title and the footer button both read "Delete vault"; the button is the last one.
        compose.onAllNodesWithText("Delete vault").onLast().performClick()
        await("Delete the vault?")
        compose.onAllNodesWithText(if (choice == null) "Delete vault" else "Shred and delete").onLast().performClick()
        compose.waitUntil(20_000) { !VaultStore.exists() }
        createdVault = false
    }

    @Test fun vaultBrowserFiltersAndMovesFilesBackWithoutOverwriting() {
        val source = vaultWithFile()
        source.writeText("replacement")
        assertEquals(UnlockResult.OK, runBlocking { AppServices.vault.unlockWithPasscode("123456").await() })
        open("")
        await("Docs 1")
        compose.onNodeWithText("Photos 0").performClick()
        await("Nothing of this kind in the vault")
        compose.onNodeWithText("Docs 1").performClick()
        compose.onNodeWithContentDescription(source.name).performTouchInput { longClick() }
        await("1 selected")
        compose.onNodeWithText("Move out").performClick()
        await("Nothing here yet")
        assertEquals("replacement", source.readText())
        assertTrue(folder.listFiles()!!.any { it != source && it.readText() == "private words" })
    }

    @Test fun deletingTheVaultRestoresItsFilesToWhereTheyCameFrom() {
        val source = vaultWithFile()
        AppServices.settings.update("settings.security", "appLock", true)
        deleteVaultThroughSettings(null)
        compose.waitUntil(10_000) { source.isFile }
        assertEquals("private words", source.readText())
        assertFalse(AppServices.vault.status().exists)
        assertFalse(AppServices.settings.obj("settings.security").optBoolean("appLock"))
    }

    @Test fun deletingTheVaultCanShredItsFilesInstead() {
        val source = vaultWithFile()
        deleteVaultThroughSettings("Shred 1 file")
        assertFalse(source.exists())
        assertTrue(folder.listFiles()!!.isEmpty())
        assertFalse(AppServices.vault.status().exists)
    }

    @Test fun vaultSetupAndLockScreenUseTheKeypad() {
        Assume.assumeFalse("Don't alter a vault already present on the emulator", VaultStore.exists())
        createdVault = true
        open(""); await("Create your vault")
        compose.onNodeWithText("6 more digits").assertIsNotEnabled()
        keypad("1234"); await("2 more digits")
        keypad("56"); await("Passcode set. You can change it later in Settings.")
        compose.onAllNodesWithText("Unlock with fingerprint").fetchSemanticsNodes().let { if (it.isNotEmpty()) compose.onNodeWithText("Unlock with fingerprint").performClick() }
        compose.onNodeWithText("Continue").performClick(); await("STEP 2 OF 2")
        compose.onNodeWithText("I wrote it down on paper").performScrollTo().performClick()
        compose.onNodeWithText("Continue").performClick(); await("Nothing here yet")
        compose.onNodeWithContentDescription("Lock vault").performClick()
        // The keypad view prompts for the passcode; the fingerprint view (when enabled) shows the locked status instead.
        compose.waitUntil(15_000) { listOf("Enter your 6-digit passcode", "Use passcode").any { compose.onAllNodesWithText(it).fetchSemanticsNodes().isNotEmpty() } }
        if (compose.onAllNodesWithText("Use passcode").fetchSemanticsNodes().isNotEmpty()) compose.onNodeWithText("Use passcode").performClick()
        keypad("000000"); await("Wrong passcode · 4 tries left")
        keypad("123456"); await("Nothing here yet")
    }
}
