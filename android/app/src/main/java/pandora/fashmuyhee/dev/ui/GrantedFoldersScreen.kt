package pandora.fashmuyhee.dev.ui

import android.content.Intent
import android.provider.DocumentsContract
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.data.objects
import pandora.fashmuyhee.dev.navigation.Destination
import org.json.JSONObject

/** Picker-only browsing remains available when the user declines All files access. */
@Composable internal fun GrantedFoldersScreen(app: AppViewModel) {
    val context = LocalContext.current
    val revision by app.settings.revision.collectAsState()
    val folders = remember(revision) { app.settings.array("access.folders").objects() }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri ->
        if (uri != null) {
            context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            val array = app.settings.array("access.folders")
            array.put(JSONObject().put("uri", uri.toString()).put("name", DocumentsContract.getTreeDocumentId(uri).substringAfterLast(':').substringAfterLast('/').ifBlank { "Folder" }))
            app.settings.put("access.folders", array)
        }
    }
    PageScaffold("Files", "Folders you've allowed Pandora to read", actions = { RoundAction("plus", "Choose folder", { app.holdExternalLock = true; picker.launch(null) }) }) {
        if (folders.isEmpty()) item { StatusMessage("Choose a folder", "Allow access to specific folders, or enable All files access to browse all storage.", "folder", "Choose folder", { app.holdExternalLock = true; picker.launch(null) }) }
        item { GroupCard {
            folders.forEach { folder -> ActionRow(folder.optString("name"), icon = "folder", onClick = { app.navigator.open(Destination("folder", folder.optString("uri"), folder.optString("name"))) }) }
            ActionRow("Allow all files access", "Enables search, storage analysis and cleanup", "folder", { app.holdExternalLock = true; AppServices.storage.openAllFilesAccessSettings() })
        } }
    }
}
