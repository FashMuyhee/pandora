package pandora.fashmuyhee.dev.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.DocumentsContract
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.R
import org.json.JSONArray
import org.json.JSONObject

/** Existing welcome and storage-access flow, including picker-only access and optional notifications. */
@Composable internal fun OnboardingScreen(onContinue: () -> Unit) {
    val context = LocalContext.current
    val c = LocalPandoraColors.current
    var stage by remember { mutableIntStateOf(0) }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        if (uri != null) {
            context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            val name = runCatching { DocumentsContract.getTreeDocumentId(uri).substringAfterLast(':').substringAfterLast('/') }.getOrDefault("Folder")
            val folders = AppServices.settings.array("access.folders")
            folders.put(JSONObject().put("uri", uri.toString()).put("name", name))
            AppServices.settings.put("access.folders", folders); stage = 2
        }
    }
    val notifications = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { AppServices.settings.put("onboarding.done", true); onContinue() }
    val access = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { if (AppServices.storage.hasAllFilesAccess()) stage = 2 }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(28.dp), verticalArrangement = Arrangement.spacedBy(22.dp)) {
        Spacer(Modifier.height(48.dp))
        Image(painterResource(R.drawable.pandora_brand), "Pandora", Modifier.size(92.dp).clip(RoundedCornerShape(26.dp)))
        Text(when (stage) { 0 -> "A calm place for your files."; 1 -> "Your files, within reach."; else -> "Stay in the loop." }, style = PandoraType.large)
        Text(when (stage) { 0 -> "Every file on your phone, calm and in order. Browse, organise and free up space, all on your device."; 1 -> "Allow file access to browse storage, search, clean up and organise your files. You can also choose specific folders."; else -> "Notifications show progress for copies, moves and Wi-Fi transfers. You can change this later in Android settings." }, style = PandoraType.body, color = c.secondary)
        if (stage == 0) {
            GroupCard { Text("No account. No ads. No tracking.", style = PandoraType.headline); Text("Your files stay on your phone unless you choose to share them.", style = PandoraType.body, color = c.secondary) }
            Button({ stage = if (AppServices.storage.hasAllFilesAccess()) 2 else 1 }, Modifier.fillMaxWidth()) { Text("Continue") }
        } else if (stage == 1) {
            Button({ if (Build.VERSION.SDK_INT >= 30) access.launch(Intent(android.provider.Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:${context.packageName}"))) else AppServices.storage.openAllFilesAccessSettings() }, Modifier.fillMaxWidth()) { Text("Allow file access") }
            OutlinedButton({ picker.launch(null) }, Modifier.fillMaxWidth()) { Text("Choose folders instead") }
        } else {
            Button({ if (Build.VERSION.SDK_INT >= 33) notifications.launch(Manifest.permission.POST_NOTIFICATIONS) else { AppServices.settings.put("onboarding.done", true); onContinue() } }, Modifier.fillMaxWidth()) { Text("Enable notifications") }
            TextButton({ AppServices.settings.put("onboarding.done", true); onContinue() }, Modifier.fillMaxWidth()) { Text("Not now") }
        }
    }
}
