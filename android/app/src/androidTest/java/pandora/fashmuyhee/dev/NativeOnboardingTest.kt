package pandora.fashmuyhee.dev

import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.*
import androidx.test.platform.app.InstrumentationRegistry
import java.io.File
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.ui.*

/**
 * Device check for the Choose folders onboarding step. It renders the step directly: revoking All
 * files access to reach it through the flow would make Android kill the app under test.
 */
@RunWith(AndroidJUnit4::class)
class NativeOnboardingTest {
    @get:Rule val compose = createEmptyComposeRule()
    private lateinit var scenario: ActivityScenario<MainActivity>
    private lateinit var backup: String
    @Before fun launch() {
        backup = AppServices.settings.exportBackup()
        AppServices.settings.put("onboarding.done", true)
        AppServices.settings.update("settings.security", "appLock", false)
        AppServices.settings.put("access.folders", org.json.JSONArray())
        scenario = ActivityScenario.launch(MainActivity::class.java)
    }
    @After fun cleanup() { scenario.close(); AppServices.settings.restoreBackup(backup) }

    @Test fun chooseFoldersStepOffersSuggestionsAndBothExits() {
        var continued = false; var retried = false
        scenario.onActivity { activity -> activity.setContent {
            PandoraTheme(AppServices.settings.obj("settings.theme")) { Surface { Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(28.dp)) { OnboardingFolders({ continued = true }, { retried = true }) } } }
        } }
        compose.onNodeWithText("Choose folders").assertExists()
        compose.onNodeWithContentDescription("Step 2 of 3").assertExists()
        listOf("Documents", "Pictures", "Music").forEach { compose.onNodeWithContentDescription("Grant $it").assertHasClickAction() }
        compose.onNodeWithText("0 folders").assertExists()
        compose.onNodeWithText("No folders yet. Pick one above or add your own.").assertExists()
        compose.onNodeWithText("Add folder").assertHasClickAction()
        compose.onNodeWithText("Try All files access again").performScrollTo().performClick()
        compose.onNodeWithText("Continue without folders").performScrollTo().performClick()
        compose.waitForIdle()
        assertTrue(retried); assertTrue(continued)
    }

    private fun shot(name: String) {
        compose.waitForIdle(); Thread.sleep(800)
        val out = File(InstrumentationRegistry.getInstrumentation().targetContext.getExternalFilesDir(null), "onboarding/$name.png").apply { parentFile!!.mkdirs() }
        InstrumentationRegistry.getInstrumentation().uiAutomation.takeScreenshot()?.let { b -> out.outputStream().use { b.compress(android.graphics.Bitmap.CompressFormat.PNG, 90, it) } }
        File("/sdcard/Download/pandora-onboarding-$name.png").let { runCatching { out.copyTo(it, true) } }
    }

    @Test fun welcomeAndAccessFollowTheOriginalFlow() {
        InstrumentationRegistry.getInstrumentation().uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        scenario.close()
        AppServices.settings.put("onboarding.done", false)
        scenario = ActivityScenario.launch(MainActivity::class.java)
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Every file on your phone, calm and in order.").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithContentDescription("Step 1 of 3").assertExists()
        compose.onNodeWithText("Free up space safely").performScrollTo().performClick()
        compose.onNodeWithText("Clean finds duplicates and large files. You review everything before it goes.").assertExists()
        shot("welcome")
        compose.onNodeWithText("Get started").performScrollTo().performClick()
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Every file, one calm place.").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithText("All files access is on").performScrollTo().assertExists()
        shot("access")
        compose.onNodeWithText("Continue").performScrollTo().performClick()
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Stay in the loop.").fetchSemanticsNodes().isNotEmpty() }
        compose.onNodeWithText("Not now").performClick()
        compose.waitUntil(10_000) { AppServices.settings.bool("onboarding.done") }
    }
}
