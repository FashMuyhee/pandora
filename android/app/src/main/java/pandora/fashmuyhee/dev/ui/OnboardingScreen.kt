package pandora.fashmuyhee.dev.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.core.net.toUri
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.R

/** Welcome → storage access (→ Choose folders) → notifications, then the app. */
@Composable internal fun OnboardingScreen(onContinue: () -> Unit) {
    val context = LocalContext.current
    val c = LocalPandoraColors.current
    var stage by rememberSaveable { mutableIntStateOf(0) }
    var granted by remember { mutableStateOf(AppServices.storage.hasAllFilesAccess()) }
    LifecycleResumeEffect(Unit) { granted = AppServices.storage.hasAllFilesAccess(); onPauseOrDispose {} }
    fun finish() { AppServices.settings.put("onboarding.done", true); onContinue() }
    val notifications = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { finish() }
    val access = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { granted = AppServices.storage.hasAllFilesAccess() }
    when (stage) {
        0 -> OnboardingWelcome { stage = 1 }
        1 -> OnboardingAccess(granted, {
            if (Build.VERSION.SDK_INT >= 30) access.launch(Intent(android.provider.Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, "package:${context.packageName}".toUri())) else AppServices.storage.openAllFilesAccessSettings()
        }, { stage = 3 }, { stage = 2 }, ::finish)
        3 -> Column(Modifier.fillMaxSize().background(c.ground).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(top = 16.dp, bottom = 28.dp)) { OnboardingFolders({ stage = 2 }, { stage = 1 }) }
        else -> Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(28.dp), verticalArrangement = Arrangement.spacedBy(22.dp)) {
            Spacer(Modifier.height(48.dp))
            Image(painterResource(R.drawable.pandora_brand), "Pandora", Modifier.size(92.dp).clip(RoundedCornerShape(26.dp)))
            Text("Stay in the loop.", style = PandoraType.large)
            Text("Notifications show progress for copies, moves and Wi-Fi transfers. You can change this later in Android settings.", style = PandoraType.body, color = c.secondary)
            Button({ if (Build.VERSION.SDK_INT >= 33) notifications.launch(Manifest.permission.POST_NOTIFICATIONS) else finish() }, Modifier.fillMaxWidth()) { Text("Enable notifications") }
            TextButton(::finish, Modifier.fillMaxWidth()) { Text("Not now") }
        }
    }
}
