package pandora.fashmuyhee.dev

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.files.fileItem
import pandora.fashmuyhee.dev.navigation.Destination
import java.io.File

/** Device checks for the Rename, New item, Delete, Details and Tags sheets against real files. */
@RunWith(AndroidJUnit4::class)
class NativeSheetsTest {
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
        AppServices.settings.update("settings.files", "useTrash", true)
        folder = File(AppServices.files.root, "Download/PandoraSheetsTests").apply { deleteRecursively(); mkdirs() }
        scenario = ActivityScenario.launch(MainActivity::class.java)
        scenario.onActivity { it.app.navigator.open(Destination("folder", folder.path)) }; compose.waitForIdle()
    }
    @After fun cleanup() { scenario.close(); folder.deleteRecursively(); AppServices.settings.restoreBackup(backup) }
    private fun await(text: String) { compose.waitUntil(15_000) { compose.onAllNodesWithText(text).fetchSemanticsNodes().isNotEmpty() } }
    private fun sheet(name: String, vararg files: File, folderPath: String = "") { scenario.onActivity { it.app.showSheet(name, files.map(::fileItem), folderPath) }; compose.waitForIdle() }
    private fun field() = compose.onAllNodes(hasSetTextAction()).onFirst()

    @Test fun renameKeepsTheExtensionAndRenamesOnDisk() {
        val file = File(folder, "draft.txt").apply { writeText("x") }
        sheet("rename", file); await("Rename")
        compose.onNodeWithContentDescription("Extension .txt locked").assertExists()
        field().performTextReplacement("final")
        compose.onAllNodesWithText("Rename").onLast().performClick()
        compose.waitUntil(10_000) { File(folder, "final.txt").isFile }
        assertFalse(file.exists())
    }

    @Test fun newFolderIsCreatedAndATakenNameIsRefused() {
        File(folder, "Taken").mkdirs()
        sheet("newFolder", folderPath = folder.path); await("Create")
        field().performTextInput("Taken"); compose.waitForIdle()
        compose.onNodeWithText("Create").assertIsNotEnabled()
        field().performTextReplacement("Docs")
        compose.onNodeWithText("Create").assertIsEnabled().performClick()
        compose.waitUntil(10_000) { File(folder, "Docs").isDirectory }
    }

    @Test fun deleteReviewsTheItemAndMovesItToTrash() {
        val file = File(folder, "old.log").apply { writeText("log") }
        sheet("delete", file); await("Delete old.log?")
        compose.onNodeWithText("Delete permanently").assertExists()
        compose.onAllNodesWithText("Move to Trash").onLast().performClick()
        compose.waitUntil(10_000) { !file.exists() }
        val trash = File(AppServices.files.root, ".Pandora/Trash")
        val records = File(trash, "info").listFiles()!!.filter { it.readText().contains("PandoraSheetsTests/old.log") }
        assertTrue(records.isNotEmpty())
        // Remove only this test's Trash entry (record and file share a name stem).
        records.forEach { info -> File(trash, "files/${info.nameWithoutExtension}").deleteRecursively(); info.delete() }
    }

    @Test fun detailsShowsSizeAndLocation() {
        val file = File(folder, "facts.txt").apply { writeText("12345") }
        sheet("details", file)
        listOf("Size", "Location", "Modified").forEach { await(it) }
        compose.onAllNodesWithText("5 B", substring = true).fetchSemanticsNodes().let { assertTrue(it.isNotEmpty()) }
    }

    @Test fun tagsCreatesAndAssignsATag() {
        val file = File(folder, "plan.md").apply { writeText("# plan") }
        sheet("tag", file); await("Tags")
        compose.onNode(hasSetTextAction() and hasContentDescription("Tag name")).let { if (it.isDisplayedSafe()) it.performTextInput("Work") else field().performTextInput("Work") }
        compose.onNodeWithText("Add").performClick(); await("Work")
        compose.waitUntil(10_000) { AppServices.settings.obj("files.tags").toString().contains("Work") }
        compose.onNodeWithText("Done · 1 item").performClick()
    }
    private fun SemanticsNodeInteraction.isDisplayedSafe() = runCatching { assertExists(); true }.getOrDefault(false)
}
