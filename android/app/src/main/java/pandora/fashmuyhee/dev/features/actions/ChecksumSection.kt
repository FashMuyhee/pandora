package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Checksums block: MD5, SHA-1 and SHA-256 rows with Copy, Compare with clipboard, and progress with Cancel.
 *
 * @param matched Algorithm whose digest matched the clipboard, drawn in the success colour.
 */
@Composable internal fun ChecksumSection(hashes: Map<String, String>, running: Boolean, progress: Float, matched: String?, copied: String?, onCompute: () -> Unit, onCancel: () -> Unit, onCopy: (String) -> Unit, onCompare: () -> Unit) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    val done = hashes.isNotEmpty() && !running
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(Modifier.fillMaxWidth()) {
            Text("Checksums", Modifier.weight(1f).semantics { heading() }, style = PandoraType.callout, color = c.secondary)
            if (done) Text("Compare with clipboard", Modifier.clickable(onClick = onCompare), style = PandoraType.callout, color = c.accent)
        }
        GroupCard(padded = false, bordered = false) {
            listOf("MD5", "SHA-1", "SHA-256").forEachIndexed { i, algorithm ->
                val digest = if (done) hashes[algorithm].orEmpty() else ""
                val tint = if (matched == algorithm) c.success else null
                Row(Modifier.fillMaxWidth().drawBehind { if (i < 2) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(algorithm, style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold))
                            Text(if (matched == algorithm) "Matches clipboard" else if (running) "Computing" else if (done) "Done" else "Not computed", style = PandoraType.caption, color = tint ?: c.tertiary)
                        }
                        SelectionContainer { Text(digest.ifEmpty { "—" }, style = PandoraType.code, color = tint ?: if (digest.isEmpty()) c.tertiary else c.text) }
                    }
                    if (digest.isNotEmpty()) Box(Modifier.size(34.dp).clip(CircleShape).background(if (copied == algorithm) c.success else c.control).clickable { onCopy(algorithm) }
                        .semantics { contentDescription = if (copied == algorithm) "Copied" else "Copy $algorithm"; role = Role.Button }, contentAlignment = Alignment.Center) {
                        PandoraIcon(if (copied == algorithm) "check" else "copy", Modifier.size(16.dp), if (copied == algorithm) c.ground else c.text)
                    }
                }
            }
        }
        if (running) {
            Box(Modifier.fillMaxWidth().height(4.dp).background(c.control, CircleShape)) { Box(Modifier.fillMaxWidth(progress.coerceIn(0f, 1f)).fillMaxHeight().background(c.accent, CircleShape)) }
            Row { Text("${(progress * 100).toInt()}%", Modifier.weight(1f), style = PandoraType.caption, color = c.tertiary); Text("Cancel", Modifier.clickable(onClick = onCancel), style = PandoraType.callout, color = c.danger) }
        } else if (!done) PandoraButton(onCompute, Modifier.fillMaxWidth().height(44.dp), secondary = true) { Text("Compute") }
    }
}
