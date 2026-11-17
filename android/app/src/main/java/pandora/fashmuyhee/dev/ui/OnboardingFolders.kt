package pandora.fashmuyhee.dev.ui

import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.data.objects
import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.services.GrantedFolders

/** Shared folders offered as one-tap grants on the Choose folders step. */
private val SUGGESTED_FOLDERS = listOf("Documents", "Pictures", "Music")

/**
 * Onboarding "Choose folders": the picker-only alternative when All files access is declined.
 * @param onContinue Moves on to the notifications step.
 * @param onRetryAccess Returns to the All files access step.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun OnboardingFolders(onContinue: () -> Unit, onRetryAccess: () -> Unit) {
    val c = LocalPandoraColors.current
    val context = LocalContext.current
    val revision by AppServices.settings.revision.collectAsState()
    val folders = remember(revision) { AppServices.settings.array("access.folders").objects() }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocumentTree()) { uri -> if (uri != null) GrantedFolders.add(context, uri) }
    val suggested = SUGGESTED_FOLDERS.filter { name -> folders.none { it.optString("name") == name } }
    BackHandler(onBack = onRetryAccess)
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(Modifier.fillMaxWidth().offset(x = (-12).dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            BackButton(onRetryAccess)
            Text("2 / 3", Modifier.offset(x = 12.dp).semantics { contentDescription = "Step 2 of 3" }, style = PandoraType.code, color = c.tertiary)
        }
        Text("Choose folders", Modifier.semantics { heading() }, style = PandoraType.large)
        Text("No problem. Pandora will only see the folders you pick. You can switch to All files access later in Settings.", style = PandoraType.body, color = c.secondary)
        if (suggested.isNotEmpty()) {
            Text("Suggested", Modifier.padding(top = 12.dp), style = PandoraType.callout, color = c.secondary)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                suggested.forEach { name ->
                    Surface({ picker.launch(GrantedFolders.initialUri(name)) }, Modifier.heightIn(min = 44.dp).semantics { contentDescription = "Grant $name" }, shape = RoundedCornerShape(22.dp), color = c.surface, border = BorderStroke(1.dp, c.border)) {
                        Row(Modifier.padding(start = 10.dp, end = 14.dp, top = 10.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            PandoraIcon("plus", Modifier.size(16.dp), c.text, strokeWidth = 2f); Text(name, style = PandoraType.body)
                        }
                    }
                }
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 14.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Granted", style = PandoraType.callout, color = c.secondary)
            Text(plural(folders.size, "folder"), style = PandoraType.code, color = c.tertiary)
        }
        GroupCard(padded = false) {
            if (folders.isEmpty()) Text("No folders yet. Pick one above or add your own.", Modifier.padding(18.dp), style = PandoraType.body, color = c.tertiary)
            folders.forEach { folder -> GrantedFolderRow(folder.optString("name"), folder.optString("uri")) { GrantedFolders.remove(context, folder.optString("uri")) } }
            HorizontalDivider(color = c.separator)
            TextButton({ picker.launch(null as Uri?) }, Modifier.fillMaxWidth().heightIn(min = 52.dp)) { Text("Add folder", color = c.accent) }
        }
        Text("Clean and Analyzer only look inside these folders. Categories like Photos and Videos still work.", Modifier.padding(horizontal = 4.dp), style = PandoraType.caption, color = c.tertiary)
        Spacer(Modifier.height(8.dp))
        PandoraButton(onContinue, Modifier.fillMaxWidth().heightIn(min = 58.dp), secondary = folders.isEmpty()) { Text(if (folders.isEmpty()) "Continue without folders" else "Continue with ${plural(folders.size, "folder")}") }
        TextButton(onRetryAccess, Modifier.fillMaxWidth().heightIn(min = 48.dp)) { Text("Try All files access again") }
    }
}
