package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.validName
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Existing ZIP/7z/TAR.GZ compression and extraction options, backed by the preserved native codecs. */
@Composable internal fun ArchiveActionSheet(state: ActionState, app: AppViewModel) {
    val compress = state.sheet == "compress"
    val first = state.targets.firstOrNull() ?: return
    var name by remember { mutableStateOf(if (compress) "Archive" else first.name.substringBeforeLast('.')) }
    var parent by remember { mutableStateOf(File(first.path).parent ?: AppServices.files.root) }
    var format by remember { mutableStateOf(ArchiveFormat.ZIP) }
    var level by remember { mutableStateOf(2) }
    var password by remember { mutableStateOf("") }
    var policy by remember { mutableStateOf(ConflictPolicy.KEEPBOTH) }
    var inFolder by remember { mutableStateOf(true) }
    SheetFrame(if (compress) "Compress" else "Extract", state, app::dismissSheet) {
        OutlinedTextField(parent, { parent = it }, Modifier.fillMaxWidth(), label = { Text("Destination folder") }, singleLine = true)
        if (compress || inFolder) OutlinedTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text(if (compress) "Archive name" else "New folder name") }, singleLine = true)
        if (compress) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { listOf(ArchiveFormat.ZIP to "ZIP", ArchiveFormat._7Z to "7z", ArchiveFormat.TAR_GZ to "TAR.GZ").forEach { (value, label) -> ChoiceChip(label, format == value, { format = value }) } }
            Text("Compression level", style = PandoraType.headline)
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { listOf("Store", "Fast", "Normal", "Max").forEachIndexed { index, label -> ChoiceChip(label, level == index, { level = index }) } }
        } else {
            SwitchSetting("Extract to a new folder", "Keep extracted files together", inFolder, { inFolder = it })
            Text("If a name is already used", style = PandoraType.headline)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { listOf(ConflictPolicy.KEEPBOTH to "Keep both", ConflictPolicy.SKIP to "Skip", ConflictPolicy.REPLACE to "Replace").forEach { (value, label) -> ChoiceChip(label, policy == value, { policy = value }) } }
        }
        if (!compress || format == ArchiveFormat.ZIP) OutlinedTextField(password, { password = it }, Modifier.fillMaxWidth(), label = { Text(if (compress) "Password (optional, at least 6 characters)" else "Archive password (if required)") }, singleLine = true, visualTransformation = PasswordVisualTransformation())
        Button({
            app.runWork {
                val id = if (compress) {
                    val ext = when (format) { ArchiveFormat.ZIP -> ".zip"; ArchiveFormat._7Z -> ".7z"; else -> ".tar.gz" }
                    AppServices.archives.startCompress(CompressSpec(state.targets.map { it.path }.toTypedArray(), File(parent, if (name.endsWith(ext)) name else name + ext).path, format, level.toDouble(), if (format == ArchiveFormat.ZIP) password else ""))
                } else AppServices.archives.startExtract(ExtractSpec(first.path, password, parent, if (inFolder) name else "", emptyArray(), policy))
                app.showSheet("task", state.targets, id)
            }
        }, Modifier.fillMaxWidth(), enabled = !state.busy && validName(name) && parent.isNotBlank() && (!compress || password.isBlank() || password.length >= 6)) { Text(if (compress) "Create archive" else "Extract") }
    }
}
