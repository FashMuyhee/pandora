package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** First picture group: the kept copy, then up to two ticked extra copies. */
@Composable private fun DuplicatePreview(group: DuplicateGroup) {
    val c = LocalPandoraColors.current
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        group.files.take(3).forEachIndexed { i, file ->
            Box(Modifier.weight(1f).height(92.dp)) {
                AsyncImage(File(file.path), null, Modifier.fillMaxSize().clip(RoundedCornerShape(14.dp)).alpha(if (i == 0) 1f else .55f), contentScale = ContentScale.Crop)
                if (i == 0) Text("Keep", Modifier.padding(6.dp).background(c.surface, RoundedCornerShape(8.dp)).padding(horizontal = 7.dp, vertical = 2.dp), style = PandoraType.micro)
                else IconWell("check", 22.dp, 11.dp, c.accent, c.onAccent, Modifier.align(Alignment.TopEnd).padding(6.dp), iconSize = 13.dp, strokeWidth = 3.2f)
            }
        }
    }
}

/** Clean tab's Duplicates card: wasted space, a picture preview, then Review or Scan. */
@Composable internal fun DuplicatesCard(state: DuplicateState, bytes: Long, included: Boolean, onToggle: () -> Unit, onScan: () -> Unit, onReview: () -> Unit) {
    val c = LocalPandoraColors.current
    val done = state.scanned && !state.running
    val groups = state.groups.filter { it.files.size > 1 }
    val copies = groups.sumOf { it.files.size - 1 }
    val pictures = groups.firstOrNull { it.files.first().kind == "image" }
    val status = when {
        state.running -> "Scanning… ${if (state.total > 0) state.done * 100 / state.total else 0}%"
        done -> if (groups.isNotEmpty()) "${if (copies == 1) "1 copy" else "${formatCount(copies)} copies"} in ${plural(groups.size, "group")}" else "No duplicates found"
        else -> "Not scanned yet"
    }
    GroupCard(padded = false) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(Modifier.fillMaxWidth().alpha(if (!done || included) 1f else .42f).toggleable(included, enabled = done, role = Role.Switch) { onToggle() }
                .clearAndSetSemantics { contentDescription = "${if (included) "Included" else "Excluded"}: Duplicates, ${formatBytes(bytes)}" }) {
                Text("Duplicates", Modifier.weight(1f).alignByBaseline(), style = PandoraType.headline)
                Text(if (done) formatBytes(bytes) else "—", Modifier.alignByBaseline(), style = PandoraType.code.copy(textDecoration = if (!included && done) TextDecoration.LineThrough else null), color = c.secondary)
            }
            if (pictures != null) Box(Modifier.alpha(if (included) 1f else .42f)) { DuplicatePreview(pictures) }
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(status, Modifier.weight(1f), style = PandoraType.subhead, color = c.secondary)
                val review = done && groups.isNotEmpty()
                PandoraButton(if (review || state.running) onReview else onScan, Modifier.height(40.dp).widthIn(min = 96.dp)) {
                    Text(if (review) "Review" else if (state.running) "Open" else if (done) "Scan again" else "Scan")
                }
            }
            if (!done && !state.running) Text("Compares files byte for byte; takes a few minutes on a full phone.", style = PandoraType.caption, color = c.tertiary)
        }
    }
}
