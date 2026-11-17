package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * The 24-word recovery phrase: step 2 of setup (with the paper acknowledgement), or shown again from
 * Settings. Copying is deliberately unavailable; the screen is already screenshot-protected.
 */
@Composable internal fun RecoveryPhraseScreen(words: List<String>, setup: Boolean, onDone: () -> Unit, onBack: () -> Unit) {
    val c = LocalPandoraColors.current
    var hidden by remember { mutableStateOf(true) }
    var copyTried by remember { mutableStateOf(false) }
    var ack by remember { mutableStateOf(false) }
    VaultPage("Recovery phrase", onBack, eyebrow = if (setup) "Step 2 of 2" else "",
        intro = "If you forget your passcode or reinstall Pandora, these 24 words are the only way back in. Write them on paper, in order.",
        footer = { PandoraButton(onDone, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = !setup || ack) { Text(if (setup) "Continue" else "Done") } }) {
        RecoveryWords(words, hidden) { hidden = false }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            OutlinedButton({ copyTried = true }, Modifier.weight(1f).heightIn(min = 44.dp), shape = CircleShape, border = BorderStroke(1.dp, c.border)) {
                PandoraIcon("copy", Modifier.size(15.dp), c.tertiary); Spacer(Modifier.width(8.dp)); Text("Copy blocked", style = PandoraType.callout, color = c.tertiary)
            }
            OutlinedButton({ hidden = !hidden }, Modifier.weight(1f).heightIn(min = 44.dp), shape = CircleShape, border = BorderStroke(1.dp, c.border)) {
                PandoraIcon(if (hidden) "eye" else "eyeOff", Modifier.size(15.dp), c.text); Spacer(Modifier.width(8.dp)); Text(if (hidden) "Show" else "Hide", style = PandoraType.callout, color = c.text)
            }
        }
        Text(if (copyTried) "Copying is off on purpose. Clipboards and cloud backups can leak it." else "Screenshots and copying are blocked on this screen. Write the words on paper.",
            Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = PandoraType.caption, color = if (copyTried) c.warning else c.tertiary)
        if (setup) RecoveryAck(ack) { ack = it }
    }
}
