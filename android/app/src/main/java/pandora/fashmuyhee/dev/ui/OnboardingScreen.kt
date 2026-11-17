package pandora.fashmuyhee.dev.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.core.net.toUri
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*

/** Welcome → storage access (→ Choose folders) → notifications, then the app. */
@Composable internal fun OnboardingScreen(onContinue: () -> Unit) {
    val context = LocalContext.current
    val c = LocalPandoraColors.current
    var stage by rememberSaveable { mutableIntStateOf(0) }
    var granted by remember { mutableStateOf(AppServices.storage.hasAllFilesAccess()) }
    var notificationsAllowed by remember { mutableStateOf(hasNotificationPermission(context)) }
    LifecycleResumeEffect(Unit) {
        granted = AppServices.storage.hasAllFilesAccess()
        notificationsAllowed = hasNotificationPermission(context)
        onPauseOrDispose {}
    }
    fun finish() { AppServices.settings.put("onboarding.done", true); onContinue() }
    val notifications = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { notificationsAllowed = it }
    val access = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { granted = AppServices.storage.hasAllFilesAccess() }
    when (stage) {
        0 -> OnboardingWelcome { stage = 1 }
        1 -> OnboardingAccess(granted, {
            if (Build.VERSION.SDK_INT >= 30) access.launch(Intent(android.provider.Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, "package:${context.packageName}".toUri())) else AppServices.storage.openAllFilesAccessSettings()
        }, { stage = 3 }, { stage = 2 }, ::finish)
        3 -> Column(Modifier.fillMaxSize().background(c.ground).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(top = 16.dp, bottom = 28.dp)) { OnboardingFolders({ stage = 2 }, { stage = 1 }) }
        else -> OnboardingNotifications(notificationsAllowed,
            { if (Build.VERSION.SDK_INT >= 33) notifications.launch(Manifest.permission.POST_NOTIFICATIONS) }, ::finish)
    }
}

/** Older Android versions do not require the runtime permission for notifications. */
private fun hasNotificationPermission(context: android.content.Context): Boolean =
    Build.VERSION.SDK_INT < 33 || context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
