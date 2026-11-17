package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.ArchiveStatus
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Extract: archive stats, where to extract, the name-clash policy, a space check, then progress in the button. */
@Composable internal fun ExtractSheet(state: ActionState, app: AppViewModel) {
    val c = LocalPandoraColors.current
    val archive = state.targets.firstOrNull()?.path ?: return
    val scope = rememberCoroutineScope()
    val form = remember(archive, state.entries) { ExtractForm(archive, scope, state.entries) }
    val job = remember { ArchiveJob(scope) }
    var picking by remember { mutableStateOf(false) }
    val info = form.info
    val ok = info?.status == ArchiveStatus.OK
    val locked = info?.status == ArchiveStatus.NEEDSPASSWORD || info?.status == ArchiveStatus.WRONGPASSWORD
    val free = form.volume?.freeBytes?.toLong() ?: 0L
    val tooBig = ok && free > 0 && form.needed > free
    val (entries, files, folders) = form.counts
    fun dismiss() { job.cancel(); app.dismissSheet() }
    SheetFrame("", state, ::dismiss, scrollable = !picking) {
        if (picking) {
            FolderPicker("Extract to", File(archive).name, "Extract here", form.chosen ?: form.here, { null }, { form.choose(it); picking = false })
            return@SheetFrame
        }
        SheetTitle(if (form.picked.isEmpty()) "Extract archive" else "Extract selected", if (info != null && info.format.isNotBlank()) "${File(archive).name} · ${formatChip(info)}" else File(archive).name, mono = true) { ArchiveIcon() }
        when {
            info == null -> Text("Reading the archive…", style = PandoraType.callout, color = c.tertiary)
            locked -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Password", style = PandoraType.callout, color = c.secondary)
                PasswordField(form.password, { form.password = it }, invalid = info.status == ArchiveStatus.WRONGPASSWORD, onDone = { form.read(form.password) })
                if (info.status == ArchiveStatus.WRONGPASSWORD) ValidationHint(HintTone.BAD, "Wrong password. Check caps lock.") else ValidationHint(HintTone.MUTED, "This archive is encrypted.")
                PandoraButton({ form.read(form.password) }, Modifier.fillMaxWidth(), enabled = form.password.isNotEmpty()) { Text("Unlock") }
            }
            !ok -> ValidationHint(HintTone.BAD, if (info.status == ArchiveStatus.UNSUPPORTED) "Pandora can't open this kind of archive" else "This archive can't be read")
            else -> {
                StatTiles(listOf("entries" to entries, "files" to files, "folders" to folders))
                ExtractTargets(form.target, form.here, form.newFolderName, form.chosen, form::pick) { picking = true }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("If a file already exists", style = PandoraType.callout, color = c.secondary)
                    SegmentedControl(EXTRACT_POLICIES.map { it.second }, EXTRACT_POLICIES.indexOfFirst { it.first == form.policy }, { form.policy = EXTRACT_POLICIES[it].first })
                    Text(policyNote(form.policy, form.clashNames.size), Modifier.padding(horizontal = 4.dp), style = PandoraType.caption, color = c.tertiary)
                    if (form.policy == "ask" && form.clashNames.isNotEmpty()) ClashChoices(form.clashNames, form.choices) { name, choice -> form.choices = form.choices + (name to choice) }
                }
                Row(Modifier.padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    PandoraIcon("info", Modifier.size(14.dp), if (tooBig) c.danger else c.tertiary, strokeWidth = 2f)
                    Text("Needs ${formatBytes(form.needed)} · ${formatBytes(free)} free on ${form.volume?.let { if (it.isPrimary) "Internal" else it.label } ?: "this storage"}", style = PandoraType.caption, color = if (tooBig) c.danger else c.tertiary)
                }
            }
        }
        job.failure?.let { ValidationHint(HintTone.BAD, it) }
        val task = job.task
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PandoraButton(::dismiss, Modifier.weight(1f), secondary = true) { Text("Cancel") }
            PhaseButton(job.phase, listOf("Extract ${formatCount(entries)} ${if (entries == 1) "entry" else "entries"}",
                if (task == null || task.entriesTotal == 0.0) "Extracting…" else "Extracting… ${formatCount(task.entriesDone)} / ${formatCount(task.entriesTotal)}", "Extracted"), {
                job.run(form.steps()) { scope.launch { delay(600); app.dismissSheet(); app.message("Extracted ${File(archive).name}") } }
            }, Modifier.weight(2f), enabled = ok && !tooBig, progress = job.progress)
        }
    }
}
