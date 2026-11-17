package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Compress: format, level, optional ZIP password, archive name with live checks, size estimate, then progress in the button. */
@Composable internal fun CompressSheet(state: ActionState, app: AppViewModel) {
    val c = LocalPandoraColors.current
    val items = state.targets.ifEmpty { return }
    val folder = File(items.first().path).parent ?: AppServices.files.root
    val scope = rememberCoroutineScope()
    val job = remember { ArchiveJob(scope) }
    var format by remember { mutableStateOf(ArchiveFormat.ZIP) }
    var level by remember { mutableIntStateOf(2) }
    var encrypt by remember { mutableStateOf(false) }
    var password by remember { mutableStateOf("") }
    var name by remember { mutableStateOf(defaultArchiveName(items, File(folder).name)) }
    val existing by produceState(emptyList<String>(), folder) { value = withContext(Dispatchers.IO) { File(folder).list()?.toList().orEmpty() } }
    // Folder sizes come from the index; folders it hasn't seen count as 0 in the estimate.
    val sized by produceState(items.map { it to it.size }, items) {
        value = withContext(Dispatchers.Default) { val index = AppServices.files.entries.value; items.map { item -> item to if (item.directory) index.filter { !it.directory && it.path.startsWith(item.path + "/") }.sumOf { it.size } else item.size } }
    }
    val ext = formatExt(format)
    val canEncrypt = format == ArchiveFormat.ZIP
    val passwordOn = encrypt && canEncrypt
    val nameCheck = checkArchiveName(name, ext, existing, locationLabel(folder))
    val passwordCheck = if (passwordOn) checkPassword(password) else null
    fun dismiss() { job.cancel(); app.dismissSheet() }
    SheetFrame("", state, ::dismiss) {
        SheetTitle("Compress ${plural(items.size, "item")}", selectionMeta(items), mono = true) { ArchiveIcon() }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Format", style = PandoraType.callout, color = c.secondary)
            SegmentedControl(ARCHIVE_FORMATS.map { it.second }, ARCHIVE_FORMATS.indexOfFirst { it.first == format }, { format = ARCHIVE_FORMATS[it].first })
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row { Text("Level", Modifier.weight(1f), style = PandoraType.callout, color = c.secondary); Text(LEVEL_NAMES[level], style = PandoraType.callout) }
            LevelSlider(level) { level = it }
        }
        GroupCard(padded = false, bordered = false) {
            SwitchSetting("Password", if (canEncrypt) "AES-256 · needed to open the archive" else "${ARCHIVE_FORMATS.first { it.first == format }.second} archives are saved without a password", passwordOn, { if (canEncrypt) encrypt = it }, last = !passwordOn)
            if (passwordOn) Column(Modifier.padding(start = 12.dp, end = 12.dp, bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                PasswordField(password, { password = it }, invalid = passwordCheck?.tone == HintTone.BAD)
                passwordCheck?.let { ValidationHint(it.tone, it.message) }
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Archive name", style = PandoraType.callout, color = c.secondary)
            FieldBox(name, { name = it.take(240) }, "Archive name", invalid = !nameCheck.ok, trailing = { Text(ext, Modifier.padding(end = 8.dp), style = PandoraType.code.copy(fontSize = PandoraType.callout.fontSize), color = c.tertiary) })
            ValidationHint(nameCheck.tone, nameCheck.message)
        }
        EstimateCard(estimateArchiveBytes(sized, level, format), sized.sumOf { it.second }, level == 0)
        job.failure?.let { ValidationHint(HintTone.BAD, it) }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PandoraButton(::dismiss, Modifier.weight(1f), secondary = true) { Text("Cancel") }
            PhaseButton(job.phase, listOf("Compress", "Compressing…", "Saved"), {
                val spec = CompressSpec(items.map { it.path }.toTypedArray(), File(folder, name.trim() + ext).path, format, level.toDouble(), if (passwordOn) password else "")
                job.run(listOf { AppServices.archives.startCompress(spec) }) {
                    scope.launch { delay(600); app.dismissSheet(); app.message("Saved ${name.trim()}$ext") }
                }
            }, Modifier.weight(2f), enabled = nameCheck.ok && passwordCheck?.ok != false, progress = job.progress)
        }
    }
}
