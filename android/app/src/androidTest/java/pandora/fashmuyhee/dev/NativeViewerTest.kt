package pandora.fashmuyhee.dev

import android.graphics.*
import android.graphics.pdf.PdfDocument
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.navigation.Destination
import java.io.File

/** Device regressions for the viewer parity pass, including safe edits and screenshot evidence. */
@RunWith(AndroidJUnit4::class)
class NativeViewerTest {
    @get:Rule val compose = createEmptyComposeRule()
    private lateinit var scenario: ActivityScenario<MainActivity>
    private lateinit var folder: File
    private lateinit var backup: String
    private val context get() = InstrumentationRegistry.getInstrumentation().targetContext
    @Before fun launch() {
        InstrumentationRegistry.getInstrumentation().uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        backup = AppServices.settings.exportBackup()
        AppServices.settings.put("onboarding.done", true)
        AppServices.settings.update("settings.security", "appLock", false)
        AppServices.settings.update("settings.security", "blockScreenshots", false)
        AppServices.settings.update("settings.theme", "motion", "reduced")
        folder = File(AppServices.files.root, "Download/PandoraViewerTests").apply { mkdirs() }
        scenario = ActivityScenario.launch(MainActivity::class.java)
    }
    @After fun cleanup() {
        scenario.onActivity { pandora.fashmuyhee.dev.features.viewer.AudioPlayback.stop() }
        scenario.close(); folder.deleteRecursively(); AppServices.settings.restoreBackup(backup)
    }
    private fun open(file: File) { scenario.onActivity { it.app.navigator.open(Destination("viewer", file.path)) }; compose.waitForIdle() }
    private fun awaitText(text: String) { compose.waitUntil(15_000) { compose.onAllNodesWithText(text).fetchSemanticsNodes().isNotEmpty() } }
    private fun screenshot(name: String) {
        val destination = File(context.getExternalFilesDir(null), "viewer-parity/$name.png").apply { parentFile!!.mkdirs() }
        val image = if (name == "video") requireNotNull(InstrumentationRegistry.getInstrumentation().uiAutomation.takeScreenshot()) else compose.onRoot().captureToImage().asAndroidBitmap()
        destination.outputStream().use { image.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
    @Test fun textFindCountsOccurrencesAndDiscardCompletesBack() {
        val file = File(folder, "notes.kt").apply { writeText("val name = \"Pandora Pandora\"\n") }
        open(file); awaitText("val name = \"Pandora Pandora\"")
        compose.onNodeWithContentDescription("Find in file").performClick()
        compose.onNodeWithText("Find in file").performTextInput("Pandora")
        awaitText("1 / 2")
        compose.onNodeWithContentDescription("Next match").performClick(); awaitText("2 / 2")
        compose.onNodeWithContentDescription("Previous match").performClick(); awaitText("1 / 2")
        compose.onNodeWithText("Edit").performClick()
        compose.onNodeWithText("File contents").performTextReplacement("unsaved")
        compose.onNodeWithContentDescription("Back").performClick(); awaitText("Discard changes?")
        compose.onNodeWithText("Keep editing").performClick()
        compose.onNodeWithText("File contents").assertTextContains("unsaved")
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithText("Discard").performClick()
        scenario.onActivity { assertNotEquals("viewer", it.app.navigator.current.screen) }
        assertEquals("val name = \"Pandora Pandora\"\n", file.readText())
    }
    @Test fun textSavePreservesUtf16BomAndCrLf() {
        val file = File(folder, "encoded.txt").apply { writeBytes(byteArrayOf(0xff.toByte(), 0xfe.toByte()) + "First\r\nSecond\r\n".toByteArray(Charsets.UTF_16LE)) }
        open(file); awaitText("First")
        compose.onNodeWithText("UTF-16LE").assertExists(); compose.onNodeWithText("CRLF").assertExists()
        compose.onNodeWithText("Edit").performClick()
        compose.onNodeWithText("File contents").performTextReplacement("Edited\nSecond\n")
        compose.onNodeWithText("Save").performClick()
        compose.waitUntil(10_000) { file.readBytes().contentEquals(byteArrayOf(0xff.toByte(), 0xfe.toByte()) + "Edited\r\nSecond\r\n".toByteArray(Charsets.UTF_16LE)) }
    }
    @Test fun externalTextChangeIsNotOverwritten() {
        val file = File(folder, "changed.txt").apply { writeText("Original") }
        open(file); awaitText("Original")
        compose.onNodeWithText("Edit").performClick()
        compose.onNodeWithText("File contents").performTextReplacement("My edit")
        file.writeText("External edit"); file.setLastModified(System.currentTimeMillis() + 5000)
        compose.onNodeWithText("Save").performClick()
        awaitText("This file changed outside Pandora. Reopen it before saving.")
        assertEquals("External edit", file.readText())
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithText("Discard").performClick()
        open(file); awaitText("External edit")
    }
    @Test fun markdownPreviewAndSourceFollowEveryTheme() {
        val file = File(folder, "README.markdown").apply { writeText("# Pandora\n\n**Bold** and `code`.\n\n- Local files\n> A quote\n\n```kt\nval count = 1\n```\n") }
        open(file); awaitText("Pandora")
        listOf("light", "dark", "amoled").forEach { theme ->
            scenario.onActivity { it.app.settings.update("settings.theme", "theme", theme) }; compose.waitForIdle()
            screenshot("markdown-$theme")
        }
        compose.onNodeWithContentDescription("Show source").performClick()
        awaitText("# Pandora")
        compose.onNodeWithText("Markdown").assertExists()
        compose.onNodeWithText("Wrap").performClick(); compose.onNodeWithText("Wrap").performClick()
        screenshot("text-source")
        compose.onNodeWithContentDescription("Preview formatting").performClick(); awaitText("Pandora")
    }
    @Test fun imageChromeThumbnailsAndReviewedActionsWork() {
        listOf("first.png", "second.png").forEachIndexed { i, name ->
            val bitmap = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888).apply { eraseColor(if (i == 0) Color.GREEN else Color.BLUE) }
            File(folder, name).outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle()
        }
        File(folder, "second.png").setLastModified(System.currentTimeMillis() - 60_000)
        scenario.onActivity { it.app.settings.update("settings.theme", "theme", "light") }
        open(File(folder, "first.png")); awaitText("1 / 2")
        assertEquals(androidx.compose.ui.graphics.Color.Black, compose.onRoot().captureToImage().toPixelMap()[0, 0])
        compose.onNodeWithContentDescription("first.png").performTouchInput { click() }
        compose.waitUntil(5000) { compose.onAllNodesWithContentDescription("Share").fetchSemanticsNodes().isEmpty() }
        compose.onNodeWithContentDescription("first.png").performTouchInput { click() }
        compose.waitUntil(5000) { compose.onAllNodesWithContentDescription("Share").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("Add to favourites").performClick()
        assertTrue(AppServices.settings.isFavourite(File(folder, "first.png").path))
        compose.onNodeWithContentDescription("Remove from favourites").performClick()
        compose.onNodeWithContentDescription("Show second.png").performClick(); awaitText("2 / 2")
        screenshot("image")
        compose.onNodeWithContentDescription("Details").performClick(); awaitText("Show in folder")
        scenario.onActivity { it.app.dismissSheet() }; compose.waitForIdle()
        compose.onNodeWithContentDescription("Move to Trash").performClick(); awaitText("Delete second.png?")
        assertTrue(File(folder, "second.png").exists())
    }
    @Test fun pdfSearchVisitsEveryMatchAndThumbnailsNavigate() {
        val file = File(folder, "pages.pdf")
        val document = PdfDocument()
        repeat(2) { i ->
            val page = document.startPage(PdfDocument.PageInfo.Builder(300, 400, i + 1).create())
            page.canvas.drawText("Pandora Pandora", 20f, 60f, Paint().apply { textSize = 18f })
            document.finishPage(page)
        }
        file.outputStream().use { document.writeTo(it) }; document.close()
        open(file); awaitText("1 / 2")
        compose.onNodeWithContentDescription("Search in document").performClick()
        compose.onNodeWithText("Find in document").performTextInput("Pandora")
        awaitText("1 / 4")
        compose.onNodeWithContentDescription("Next match").performClick(); awaitText("2 / 4")
        compose.onNodeWithContentDescription("Previous match").performClick(); awaitText("1 / 4")
        compose.onNodeWithContentDescription("Close search").performClick()
        compose.onNodeWithContentDescription("PDF pages").performTouchInput { doubleClick() }
        compose.onNodeWithContentDescription("PDF pages").assert(SemanticsMatcher.expectValue(androidx.compose.ui.semantics.SemanticsProperties.StateDescription, "Zoom 250%"))
        compose.onNodeWithContentDescription("PDF pages").performTouchInput { swipeUp() }
        compose.onNodeWithContentDescription("PDF pages").performTouchInput { doubleClick() }
        compose.onNodeWithContentDescription("PDF pages").assert(SemanticsMatcher.expectValue(androidx.compose.ui.semantics.SemanticsProperties.StateDescription, "Zoom 100%"))
        compose.onNodeWithContentDescription("Show page 2").performClick(); awaitText("2 / 2")
        screenshot("pdf")
        compose.onNodeWithText("2 / 2").performClick(); awaitText("Go to page")
        compose.onNodeWithText("Page number").performTextInput("1")
        compose.onNodeWithText("Go").performClick(); awaitText("1 / 2")
    }
    @Test fun pdfThumbnailsToggleOnPageTapAndHideAfterTenSeconds() {
        val file = File(folder, "strip.pdf")
        val document = PdfDocument()
        repeat(3) { i -> document.finishPage(document.startPage(PdfDocument.PageInfo.Builder(300, 400, i + 1).create())) }
        file.outputStream().use { document.writeTo(it) }; document.close()
        open(file); awaitText("1 / 3")
        compose.onNodeWithContentDescription("Show page 2").assertExists()
        compose.onNodeWithContentDescription("PDF pages").performTouchInput { click(center) }
        compose.waitUntil(5_000) { compose.onAllNodesWithContentDescription("Show page 2").fetchSemanticsNodes().isEmpty() }
        compose.onNodeWithContentDescription("PDF pages").performTouchInput { click(center) }
        compose.waitUntil(5_000) { compose.onAllNodesWithContentDescription("Show page 2").fetchSemanticsNodes().isNotEmpty() }
        // Effect delays run on the test's virtual clock, so drive it explicitly across the 10 s timeout.
        compose.mainClock.autoAdvance = false
        compose.mainClock.advanceTimeBy(9_000); compose.onNodeWithContentDescription("Show page 2").assertExists()
        compose.mainClock.advanceTimeBy(1_500); compose.mainClock.autoAdvance = true
        compose.waitUntil(5_000) { compose.onAllNodesWithContentDescription("Show page 2").fetchSemanticsNodes().isEmpty() }
        compose.onNodeWithText("1 / 3").assertExists()
    }
    @Test fun playingVideoControlsHideAfterTenSecondsAndPauseShowsThem() {
        val file = File(folder, "auto.mp4")
        InstrumentationRegistry.getInstrumentation().context.assets.open("sample.mp4").use { source -> file.outputStream().use { source.copyTo(it) } }
        open(file)
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Pause video").fetchSemanticsNodes().isNotEmpty() }
        compose.waitUntil(15_000) { compose.onAllNodesWithContentDescription("Lock video controls").fetchSemanticsNodes().isEmpty() }
        compose.onRoot().performTouchInput { click(center) }
        awaitContent("Pause video")
        // The playback clock, not the test's polling, shows how long the controls stayed up.
        val played = compose.onAllNodes(hasText(" / 0:", substring = true)).onFirst().fetchSemanticsNode().config[androidx.compose.ui.semantics.SemanticsProperties.Text].first().text.substringBefore(" /")
        assertTrue("controls hid after only $played of playback", played.split(":").let { (m, sec) -> m.toInt() * 60 + sec.toInt() } >= 9)
        compose.onNodeWithContentDescription("Pause video").performClick(); awaitContent("Play video")
        Thread.sleep(11_000); compose.waitForIdle()
        compose.onNodeWithContentDescription("Lock video controls").assertExists()
    }
    private fun awaitContent(label: String) { compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription(label).fetchSemanticsNodes().isNotEmpty() } }
    @Test fun apkIdentityPermissionsAndSignatureAreVisible() {
        val file = File(folder, "pandora.apk"); File(context.applicationInfo.sourceDir).copyTo(file)
        open(file); awaitText("APK details")
        awaitText("v${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE})")
        compose.onNodeWithText("Reinstall").assertIsDisplayed()
        screenshot("apk")
        compose.onNodeWithText("Show all", substring = true).performScrollTo().performClick()
        compose.onNode(hasScrollToNodeAction()).performScrollToNode(hasContentDescription("Copy SHA-256 fingerprint"))
        compose.onNodeWithContentDescription("Copy SHA-256 fingerprint").performClick()
        awaitText("Certificate fingerprint copied")
    }
    @Test fun audioQueueAndTransportTogglesWork() {
        val first = File(folder, "first.m4a")
        val second = File(folder, "second.m4a")
        InstrumentationRegistry.getInstrumentation().context.assets.open("sample.m4a").use { source -> first.outputStream().use { source.copyTo(it) } }
        first.copyTo(second); second.setLastModified(System.currentTimeMillis() - 60_000)
        open(first)
        compose.waitUntil(10_000) { pandora.fashmuyhee.dev.features.viewer.AudioPlayback.state.value.playing }
        compose.onNodeWithContentDescription("Pause audio").performScrollTo().performClick()
        awaitText("Up next")
        screenshot("audio")
        compose.onNodeWithContentDescription("Shuffle").performScrollTo().performClick()
        compose.onNodeWithContentDescription("Shuffle").assertIsSelected()
        compose.onNodeWithContentDescription("Shuffle").performClick()
        compose.onNodeWithContentDescription("Repeat mode 0").performClick()
        compose.onNodeWithContentDescription("Repeat mode 2").assertIsSelected().performClick()
        compose.onNodeWithContentDescription("Repeat mode 1").performClick()
        compose.onNodeWithContentDescription("Next track").performClick()
        compose.waitUntil(10_000) { pandora.fashmuyhee.dev.features.viewer.AudioPlayback.state.value.path == second.path }
        compose.onNodeWithContentDescription("Previous track").performScrollTo().performClick()
        compose.waitUntil(10_000) { pandora.fashmuyhee.dev.features.viewer.AudioPlayback.state.value.path == first.path }
        compose.onNodeWithText("1.0×").performScrollTo().performClick(); awaitText("1.25×")
        compose.onNodeWithText("Queue · 2").performScrollTo().performClick(); awaitText("second.m4a")
    }
    @Test fun videoSeekSpeedFitLockAndRotationWork() {
        val file = File(folder, "sample.mp4")
        InstrumentationRegistry.getInstrumentation().context.assets.open("sample.mp4").use { source -> file.outputStream().use { source.copyTo(it) } }
        open(file)
        compose.waitUntil(10_000) { compose.onAllNodesWithContentDescription("Pause video").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("Pause video").performClick()
        compose.onNodeWithText("+10 s").performClick(); compose.onNodeWithText("−10 s").performClick()
        compose.onNodeWithContentDescription("Speed 1.0×").performClick()
        compose.onNodeWithContentDescription("Speed 1.25×").assertExists()
        compose.onNodeWithContentDescription("Fill screen").performClick()
        compose.onNodeWithContentDescription("Fit whole frame").performClick()
        screenshot("video")
        compose.onNodeWithContentDescription("Lock video controls").performClick()
        compose.onNodeWithText("Unlock controls").performClick()
        compose.onNodeWithContentDescription("Landscape").performClick(); compose.waitForIdle()
        compose.onNodeWithContentDescription("Back to portrait").performClick(); compose.waitForIdle()
    }
    @Test fun decryptedImageCopyKeepsOnlyReadOnlyActionsAndBlocksScreenshots() {
        val file = File(context.cacheDir, "vault-open/private.png").apply { parentFile!!.mkdirs() }
        val bitmap = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888).apply { eraseColor(Color.BLUE) }
        file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle()
        try {
            open(file); awaitText("1 / 1")
            compose.onNodeWithContentDescription("Share").assertExists()
            compose.onNodeWithContentDescription("Open with").assertExists()
            compose.onNodeWithContentDescription("Details").assertDoesNotExist()
            compose.onNodeWithContentDescription("Move to Trash").assertDoesNotExist()
            compose.onNodeWithContentDescription("Add to favourites").assertDoesNotExist()
            scenario.onActivity { assertTrue(it.window.attributes.flags and android.view.WindowManager.LayoutParams.FLAG_SECURE != 0) }
        } finally { file.delete() }
    }
    @Test fun textControlsRemainUsableAtLargeTypeOnANarrowViewport() {
        val file = File(folder, "narrow.kt").apply { writeText("val count = 42\n") }
        scenario.onActivity { activity -> activity.setContent {
            pandora.fashmuyhee.dev.ui.PandoraTheme(AppServices.settings.obj("settings.theme")) {
                val density = LocalDensity.current
                CompositionLocalProvider(LocalDensity provides Density(density.density, 2f)) {
                    Box(Modifier.fillMaxSize().windowInsetsPadding(WindowInsets.safeDrawing).background(pandora.fashmuyhee.dev.ui.LocalPandoraColors.current.ground)) {
                        Surface(Modifier.width(320.dp).fillMaxHeight()) { pandora.fashmuyhee.dev.features.viewer.TextScreen(file.path, activity.app) }
                    }
                }
            }
        } }
        awaitText("val count = 42")
        compose.onNodeWithText("Edit").assertIsDisplayed().performClick()
        compose.onNodeWithText("File contents").performTextReplacement("val count = 43\n")
        compose.onNodeWithText("Save").assertIsDisplayed().performClick()
        compose.waitUntil(10_000) { file.readText() == "val count = 43\n" }
        screenshot("text-large-type-narrow")
    }
}
