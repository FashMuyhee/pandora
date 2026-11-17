package pandora.fashmuyhee.dev

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import java.io.File

/** Exercises native navigation, file actions and all theme choices in the Android emulator. */
@RunWith(AndroidJUnit4::class)
class NativeUiTest {
    @get:Rule val compose = createEmptyComposeRule()
    private lateinit var scenario: ActivityScenario<MainActivity>
    private lateinit var folder: File
    private lateinit var backup: String
    @Before fun launch() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        instrumentation.uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        backup = AppServices.settings.exportBackup()
        AppServices.settings.put("onboarding.done", true)
        AppServices.settings.update("settings.security", "appLock", false)
        AppServices.settings.update("settings.security", "blockScreenshots", false)
        AppServices.settings.update("settings.theme", "motion", "reduced")
        folder = File(AppServices.files.root, "Download/PandoraUiTests").apply { mkdirs() }
        File(folder, "notes.txt").writeText("Hello native Pandora\nSecond line\n")
        scenario = ActivityScenario.launch(MainActivity::class.java)
    }
    @After fun cleanup() { scenario.close(); folder.deleteRecursively(); AppServices.settings.restoreBackup(backup) }
    private fun navigate(destination: Destination) { scenario.onActivity { it.app.navigator.open(destination) }; compose.waitForIdle() }
    private fun awaitText(text: String) { compose.waitUntil(15_000) { compose.onAllNodesWithText(text).fetchSemanticsNodes().isNotEmpty() } }

    @Test fun allDockTabsAndSettingsDestinationsWork() {
        listOf("Files", "Clean", "Tools", "Home").forEach { label -> compose.onNodeWithContentDescription(label).performClick(); compose.waitForIdle() }
        compose.onNodeWithContentDescription("Settings").performClick()
        listOf("Appearance", "Files & trash", "Security & vault", "Backup of settings", "About").forEach { section ->
            compose.onNodeWithText(section).performClick(); compose.waitForIdle()
            compose.onNodeWithContentDescription("Back").performClick(); compose.waitForIdle()
        }
    }
    @Test fun folderLayoutChangesAndFileRenameAreReal() {
        navigate(Destination("folder", folder.path))
        awaitText("notes.txt")
        compose.onNodeWithContentDescription("View options").performClick()
        compose.onNodeWithText("Grid").performClick()
        compose.onNodeWithText("Done").performClick()
        awaitText("notes.txt")
        compose.onNodeWithText("notes.txt").performTouchInput { longClick() }
        compose.onNodeWithContentDescription("More actions").performClick()
        compose.onNodeWithText("Rename").performClick()
        compose.onNode(hasSetTextAction()).performTextReplacement("renamed")
        compose.onAllNodesWithText("Rename").onLast().performClick()
        compose.waitUntil(10_000) { File(folder, "renamed.txt").exists() }
        assertEquals("Hello native Pandora\nSecond line\n", File(folder, "renamed.txt").readText())
    }
    @Test fun filenameSearchUsesFolderScopeAndSizeFilters() {
        File(folder, "pandora-parity-small.txt").writeText("small document")
        File(folder, "pandora-parity-large.txt").writeBytes(ByteArray(1_000_001))
        kotlinx.coroutines.runBlocking { AppServices.files.refresh() }
        navigate(Destination("search", folder.path))
        compose.onNodeWithText("This folder").assertExists()
        compose.onNode(hasSetTextAction()).performTextInput("pandora-parity")
        compose.onNode(hasSetTextAction()).performImeAction()
        awaitText("2 results for “pandora-parity”")
        compose.onNodeWithText("Any size").performClick()
        awaitText("1 result for “pandora-parity”")
        compose.onNodeWithText("pandora-parity-large.txt").assertExists()
        compose.onNodeWithText("pandora-parity-small.txt").assertDoesNotExist()
        compose.onNodeWithText("This folder").performScrollTo().performClick()
        compose.onNodeWithText("Everywhere").assertExists()
    }

    @Test fun textViewerFindAndAtomicSaveWork() {
        navigate(Destination("viewer", File(folder, "notes.txt").path))
        awaitText("Hello native Pandora")
        compose.onNodeWithContentDescription("Find in file").performClick()
        compose.onNodeWithText("Find in file").performTextInput("Second")
        awaitText("1 / 1")
        compose.onNodeWithText("Edit").performClick()
        compose.onNodeWithText("File contents").performTextReplacement("Edited in Kotlin\n")
        compose.onNodeWithText("Save").performClick()
        compose.waitUntil(10_000) { File(folder, "notes.txt").readText() == "Edited in Kotlin\n" }
    }
    @Test fun allThemesAndAccentsRenderAndPersist() {
        navigate(Destination("appearance"))
        listOf("Light", "Dark", "AMOLED", "System").forEach { title -> compose.onNodeWithText(title).performClick(); compose.waitForIdle() }
        scenario.onActivity { it.app.settings.update("settings.theme", "theme", "dark") }
        listOf("mint", "iris", "sky", "lime", "amber", "coral").forEach { accent ->
            scenario.onActivity { it.app.settings.update("settings.theme", "accent", accent) }; compose.waitForIdle()
            assertEquals(accent, AppServices.settings.obj("settings.theme").getString("accent"))
        }
    }
    @Test fun existingToolsOpenTheirNativeScreens() {
        listOf(Destination("duplicates"), Destination("analyzer"), Destination("trash"), Destination("operations"), Destination("apps"), Destination("wifi"), Destination("vault")).forEach { destination ->
            navigate(destination)
            compose.onNodeWithContentDescription("Back").assertExists()
            compose.onNodeWithContentDescription("Back").performClick(); compose.waitForIdle()
        }
    }
    @Test fun imagePagerSwipesWithoutZoomGestureStealingTheScroll() {
        listOf("first.png", "second.png").forEachIndexed { index, name ->
            val bitmap = android.graphics.Bitmap.createBitmap(64, 64, android.graphics.Bitmap.Config.ARGB_8888)
            bitmap.eraseColor(if (index == 0) android.graphics.Color.GREEN else android.graphics.Color.BLUE)
            File(folder, name).outputStream().use { bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }
            bitmap.recycle()
        }
        // The viewer follows the folder's default Recent sort, so make "first" the newer file.
        File(folder, "second.png").setLastModified(System.currentTimeMillis() - 60_000)
        navigate(Destination("viewer", File(folder, "first.png").path))
        compose.waitUntil(10_000) { compose.onAllNodesWithText("1 / 2", substring = true).fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("first.png").performTouchInput { swipeLeft() }
        compose.waitUntil(10_000) { compose.onAllNodesWithText("2 / 2", substring = true).fetchSemanticsNodes().isNotEmpty() }
    }
    @Test fun audioPlaysPausesAndKeepsItsMiniPlayer() {
        val audio = File(folder, "sample.m4a")
        InstrumentationRegistry.getInstrumentation().context.assets.open("sample.m4a").use { source -> audio.outputStream().use { source.copyTo(it) } }
        navigate(Destination("viewer", audio.path))
        compose.waitUntil(10_000) { pandora.fashmuyhee.dev.features.viewer.AudioPlayback.state.value.playing }
        compose.onNodeWithContentDescription("Pause audio").performScrollTo().performClick()
        compose.waitUntil(3000) { !pandora.fashmuyhee.dev.features.viewer.AudioPlayback.state.value.playing }
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithContentDescription("Play audio").assertExists()
        compose.onNodeWithContentDescription("Stop audio").performClick()
    }
    @Test fun pausedVideoDoesNotAutomaticallyEnterPictureInPicture() {
        val video = File(folder, "sample.mp4")
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        instrumentation.context.assets.open("sample.mp4").use { source -> video.outputStream().use { source.copyTo(it) } }
        navigate(Destination("viewer", video.path))
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Pause video").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("Pause video").performClick()
        compose.waitForIdle()
        instrumentation.uiAutomation.executeShellCommand("input keyevent 3").use { descriptor -> java.io.FileInputStream(descriptor.fileDescriptor).readBytes() }
        Thread.sleep(500)
        scenario.onActivity { assertFalse(it.isInPictureInPictureMode) }
        instrumentation.targetContext.startActivity(instrumentation.targetContext.packageManager.getLaunchIntentForPackage("pandora.fashmuyhee.dev")!!.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
    }
}
