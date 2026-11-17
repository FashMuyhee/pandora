package pandora.fashmuyhee.dev

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import net.lingala.zip4j.ZipFile
import net.lingala.zip4j.model.ZipParameters
import net.lingala.zip4j.model.enums.EncryptionMethod
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.services.ArchivePasswords
import java.io.File

/** Device checks for the archive browser's Extract bar, picked entries and session passwords. */
@RunWith(AndroidJUnit4::class)
class NativeArchiveTest {
    @get:Rule val compose = createEmptyComposeRule()
    private lateinit var scenario: ActivityScenario<MainActivity>
    private lateinit var folder: File
    private lateinit var backup: String
    @Before fun launch() {
        InstrumentationRegistry.getInstrumentation().uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        backup = AppServices.settings.exportBackup()
        AppServices.settings.put("onboarding.done", true)
        AppServices.settings.update("settings.security", "appLock", false)
        AppServices.settings.update("settings.theme", "motion", "reduced")
        folder = File(AppServices.files.root, "Download/PandoraArchiveTests").apply { deleteRecursively(); mkdirs() }
        scenario = ActivityScenario.launch(MainActivity::class.java)
    }
    @After fun cleanup() { scenario.close(); folder.deleteRecursively(); AppServices.settings.restoreBackup(backup) }
    private fun archive(name: String, password: String? = null): File {
        val sources = File(folder, "src-$name").apply { mkdirs() }
        val a = File(sources, "a.txt").apply { writeText("first") }
        val b = File(sources, "b.txt").apply { writeText("second") }
        val zip = File(folder, name)
        val params = ZipParameters().apply { if (password != null) { isEncryptFiles = true; encryptionMethod = EncryptionMethod.AES } }
        ZipFile(zip, password?.toCharArray()).use { it.addFiles(listOf(a, b), params) }
        sources.deleteRecursively()
        return zip
    }
    private fun open(file: File) { scenario.onActivity { it.app.navigator.open(Destination("archive", file.path)) }; compose.waitForIdle() }
    private fun await(text: String) { compose.waitUntil(15_000) { compose.onAllNodesWithText(text).fetchSemanticsNodes().isNotEmpty() } }

    @Test fun extractSelectedOpensTheExtractSheetForOnlyThatEntry() {
        val zip = archive("pick.zip")
        open(zip); await("a.txt")
        compose.onNodeWithText("Extract selected").assertIsNotEnabled()
        compose.onNodeWithText("a.txt").performClick(); await("1 item · 5 B")
        compose.onNodeWithText("Extract selected").performClick(); compose.waitUntil(10_000) { compose.onAllNodesWithText("Extract selected").fetchSemanticsNodes().size >= 2 }
        await("Extract 1 entry")
        compose.onNodeWithText("Extract 1 entry").performClick()
        compose.waitUntil(15_000) { File(folder, "pick/a.txt").isFile }
        assertFalse(File(folder, "pick/b.txt").exists())
    }

    @Test fun passwordUnlockedInTheBrowserCarriesIntoExtractAndIsForgottenOnLeave() {
        val zip = archive("locked.zip", "pandora")
        open(zip); await("This archive needs a password")
        compose.onNodeWithText("Archive password").performTextInput("pandora")
        compose.onNodeWithText("Unlock archive").performClick(); await("a.txt")
        compose.onNodeWithText("Extract all").performClick(); await("Extract 2 entries")
        compose.onAllNodesWithText("Unlock").assertCountEquals(0)
        scenario.onActivity { it.app.dismissSheet(); it.app.navigator.back() }; compose.waitForIdle()
        assertEquals("", ArchivePasswords.remembered(zip.path))
    }
}
