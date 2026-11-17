package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.features.browser.kindTitle
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.VaultItem
import pandora.fashmuyhee.dev.ui.*

/** Lists private files with pinned filters and the floating selection or transfer bar. */
@Composable internal fun VaultBrowser(state: VaultUi, model: VaultViewModel, onBack: () -> Unit,
    onImport: () -> Unit, onOpen: (VaultItem) -> Unit,
    onMoveOut: () -> Unit, onShare: () -> Unit, onDelete: () -> Unit) {
    val colors = LocalPandoraColors.current
    val groups = remember(state.items) {
        state.items.groupBy { item ->
            when (kindTitle(kindOf(item.name))) {
                "Images" -> "Photos"
                "Videos" -> "Videos"
                "Docs" -> "Docs"
                else -> "Other"
            }
        }
    }
    val filtered = if (state.filter == "All") state.items else groups[state.filter].orEmpty()
    val summary = remember(state.items) { "${plural(state.items.size, "file")} · ${formatBytes(state.items.sumOf { it.size })}" }
    Box(Modifier.fillMaxSize()) {
        LocationScaffold("Vault", summary, onBack, actions = {
            if (!state.busy) {
                RoundAction("plus", "Import files", onImport)
                RoundAction("lock", "Lock vault", model::lock)
            }
        }, chips = {
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("All", "Photos", "Videos", "Docs").forEach { label ->
                    val count = if (label == "All") state.items.size else groups[label].orEmpty().size
                    ChoiceChip("$label $count", state.filter == label, { model.filter(label) })
                }
            }
        }) {
            if (state.error.isNotBlank()) item("error") {
                Text(state.error, Modifier.padding(20.dp).semantics { liveRegion = LiveRegionMode.Polite }, color = colors.danger)
            }
            if (state.busy && state.progress == null) item("loading") {
                LinearProgressIndicator(Modifier.fillMaxWidth().padding(horizontal = 20.dp))
            }
            if (filtered.isEmpty() && !state.busy) item("empty") {
                if (state.items.isEmpty()) StatusMessage("Nothing here yet",
                    "Files in your vault are encrypted on this phone. Use Import, or “Move to Vault” from a file’s actions.",
                    "vault", action = "Import files", onAction = onImport)
                else Text("Nothing of this kind in the vault", Modifier.padding(20.dp), style = PandoraType.subhead, color = colors.secondary)
            }
            items(filtered.chunked(3), key = { it.first().id }) { row ->
                Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp).padding(bottom = 3.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                    row.forEach { item ->
                        Box(Modifier.weight(1f)) {
                            VaultTile(item, item.id in state.selected, state.selected.isNotEmpty(),
                                { if (!state.busy) onOpen(item) }, { if (!state.busy) model.select(item.id) })
                        }
                    }
                    repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
                }
            }
        }
        val progress = state.progress
        if (progress != null || state.selected.isNotEmpty() && !state.busy) {
            Surface(Modifier.align(Alignment.BottomCenter).padding(16.dp), shape = RoundedCornerShape(28.dp),
                color = colors.raised, border = BorderStroke(1.dp, colors.border)) {
                if (progress != null) {
                    Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(progress.title, style = PandoraType.label)
                        LinearProgressIndicator(progress = { progress.fraction }, modifier = Modifier.fillMaxWidth())
                    }
                } else {
                    Row(Modifier.padding(start = 12.dp, end = 8.dp, top = 6.dp, bottom = 6.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                        Column(Modifier.weight(1f)) {
                            Text("${state.selected.size} selected", style = PandoraType.label)
                            TextButton(model::clearSelection, Modifier.heightIn(min = 44.dp), contentPadding = PaddingValues(0.dp)) { Text("Clear") }
                        }
                        VaultAction("move", "Move out", onMoveOut)
                        VaultAction("share", "Share", onShare)
                        VaultAction("trash", "Delete", onDelete, destructive = true)
                    }
                }
            }
        }
    }
}

/** Labelled action in the Vault selection bar. */
@Composable private fun VaultAction(icon: String, label: String, onClick: () -> Unit, destructive: Boolean = false) {
    val colors = LocalPandoraColors.current
    val tint = if (destructive) colors.danger else colors.text
    TextButton(onClick, Modifier.sizeIn(minWidth = 44.dp, minHeight = 56.dp), contentPadding = PaddingValues(horizontal = 4.dp)) {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
            PandoraIcon(icon, Modifier.size(20.dp), tint)
            Text(label, color = tint, style = PandoraType.caption)
        }
    }
}
