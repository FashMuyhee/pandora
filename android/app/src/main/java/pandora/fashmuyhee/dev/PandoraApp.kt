package pandora.fashmuyhee.dev

import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.files.kindOf
import android.view.WindowManager
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import org.json.JSONObject
import pandora.fashmuyhee.dev.features.actions.*
import pandora.fashmuyhee.dev.features.home.*
import pandora.fashmuyhee.dev.features.browser.*
import pandora.fashmuyhee.dev.features.tools.*
import pandora.fashmuyhee.dev.features.settings.*
import pandora.fashmuyhee.dev.features.vault.*
import pandora.fashmuyhee.dev.features.viewer.*
import pandora.fashmuyhee.dev.features.archives.*
import pandora.fashmuyhee.dev.features.apps.*
import pandora.fashmuyhee.dev.features.wifi.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Native application composition: saved navigation, shared file actions, app lock and original dock. */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun PandoraApp(app: AppViewModel, lock: LockViewModel, pip: Boolean) {
    val revision by app.settings.revision.collectAsState()
    val stack by app.navigator.stack.collectAsState()
    val actions by app.actions.collectAsState()
    val selection by app.selection.collectAsState()
    val clipboard by app.clipboard.collectAsState()
    val locked by lock.locked.collectAsState()
    val lockBusy by lock.busy.collectAsState()
    val lockError by lock.error.collectAsState()
    val destination = stack.last()
    val snackbar = remember { SnackbarHostState() }
    val clean: CleanViewModel = viewModel()
    var access by remember { mutableStateOf(AppServices.storage.hasAllFilesAccess()) }
    val onboarded = remember(revision) { app.settings.bool("onboarding.done") }
    val appearance = remember(revision) { app.settings.obj("settings.theme") }
    val security = remember(revision) { app.settings.obj("settings.security") }
    val recovering = destination.screen == "vault" && destination.extra == "reset"
    val privateScreen = destination.screen == "vault" || destination.path.contains("/vault-open/") || locked
    val showDock = destination.screen in setOf("home", "files", "clean", "tools") || (destination.screen == "folder" && app.navigator.selectedTab == "files")
    LifecycleResumeEffect(Unit) { access = AppServices.storage.hasAllFilesAccess(); onPauseOrDispose {} }
    BackHandler(selection.isNotEmpty() || actions.sheet.isNotBlank() || app.navigator.canGoBack || app.navigator.selectedTab != "home") {
        when { actions.sheet.isNotBlank() -> app.dismissSheet(); selection.isNotEmpty() -> app.clearSelection(); else -> app.navigator.back() }
    }
    LaunchedEffect(Unit) { app.notices.collect { notice -> val result = snackbar.showSnackbar(notice.message, if (notice.undo) "Undo" else null, withDismissAction = true); if (result == SnackbarResult.ActionPerformed && notice.undo) app.undo() } }
    PandoraTheme(appearance) {
        val c = LocalPandoraColors.current
        SideEffect {
            AppServices.activity?.let { activity ->
                if (privateScreen || security.optBoolean("blockScreenshots")) activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE) else activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
                val bars = WindowCompat.getInsetsController(activity.window, activity.window.decorView)
                val blackViewer = destination.screen == "viewer" && kindOf(destination.path) in setOf("image", "video")
                bars.isAppearanceLightStatusBars = !c.dark && !blackViewer
                bars.isAppearanceLightNavigationBars = !c.dark && !blackViewer
            }
        }
        val mediaViewer = destination.screen == "viewer" && kindOf(destination.path) in setOf("image", "video")
        Surface(Modifier.fillMaxSize(), color = if (mediaViewer) androidx.compose.ui.graphics.Color.Black else c.ground) {
            val immersive = destination.screen == "viewer" && kindOf(destination.path) in setOf("image", "video")
            Box(Modifier.fillMaxSize().then(if (!pip) Modifier.windowInsetsPadding(if (immersive) WindowInsets.statusBarsIgnoringVisibility.union(WindowInsets.navigationBars) else WindowInsets.safeDrawing) else Modifier)) {
                when {
                    !onboarded -> OnboardingScreen { AppServices.files.changed() }
                    locked && !recovering -> LockScreen("Pandora", "Locked", "App lock · uses your vault passcode", lockBusy, lockError, { lock.unlock(it) },
                        if (AppServices.vault.status().biometricEnabled) ({ lock.biometric() }) else null, onForgot = { app.navigator.open(Destination("vault", extra = "reset")) })
                    else -> key(destination.encode()) {
                        when (destination.screen) {
                            "home" -> HomeScreen(app)
                            "files" -> if (access) BrowserScreen(destination, app) else GrantedFoldersScreen(app)
                            "folder", "category" -> BrowserScreen(destination, app)
                            "search" -> pandora.fashmuyhee.dev.features.search.SearchScreen(destination.path, app)
                            "tools" -> ToolsScreen(app)
                            "clean" -> CleanScreen(app, clean)
                            "cleanReview" -> CleanReviewScreen(destination.path, app, clean)
                            "duplicates" -> DuplicatesScreen(app)
                            "analyzer" -> AnalyzerScreen(app)
                            "trash" -> TrashScreen(app)
                            "operations" -> OperationsScreen(app)
                            "job" -> JobDetailScreen(app, destination.path)
                            "archive" -> ArchiveScreen(destination.path, app)
                            "wifi" -> WifiScreen(app)
                            "receive" -> pandora.fashmuyhee.dev.features.receive.ReceiveScreen(app)
                            "vault" -> VaultScreen(app, destination.extra) {
                                lock.locked.value = false
                                if (destination.extra == "reset") app.navigator.back()
                            }
                            "apps" -> AppsScreen(app)
                            "appDetail" -> AppDetailScreen(destination.path, app)
                            "settings" -> SettingsScreen(app)
                            "appearance" -> AppearanceScreen(app)
                            "fileSettings" -> FileSettingsScreen(app)
                            "security" -> SecurityScreen(app)
                            "backup" -> BackupScreen(app)
                            "about" -> AboutScreen(app)
                            "viewer" -> ViewerScreen(destination.path, app, pip)
                        }
                    }
                }
                if (onboarded && !locked && !pip && destination.screen != "viewer" && destination.screen != "vault") Column(Modifier.align(Alignment.BottomCenter).padding(horizontal = 20.dp).padding(bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    MiniPlayer(app)
                    when {
                        selection.isNotEmpty() -> SelectionBar(app)
                        clipboard != null -> Surface(shape = androidx.compose.foundation.shape.RoundedCornerShape(26.dp), color = c.raised, border = BorderStroke(1.dp, c.border)) {
                            Row(Modifier.padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                IconButton(app::cancelPaste) { PandoraIcon("close") }
                                Text(plural(clipboard?.items?.size ?: 0, "item"), style = PandoraType.caption)
                                TextButton({ app.showSheet("destination", clipboard?.items ?: emptyList(), if (destination.screen == "folder") destination.path else AppServices.files.root) }) { Text(if (clipboard?.move == true) "Move here" else "Paste") }
                            }
                        }
                        showDock -> DockBar(app.navigator.selectedTab, { app.clearSelection(); app.navigator.selectTab(it) },
                            fab = if (app.navigator.selectedTab == "files" && access) ({ CreateFab { kind -> app.showSheet(kind, folder = if (destination.screen == "folder") destination.path else AppServices.files.root) } }) else null)
                    }
                }
                SnackbarHost(snackbar, Modifier.align(Alignment.BottomCenter).padding(horizontal = 16.dp).padding(bottom = if (showDock) 110.dp else 20.dp))
                if (!locked) ActionSheets(actions, app)
            }
        }
    }
}
