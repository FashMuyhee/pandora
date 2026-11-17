package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** The 24 words in two numbered columns, masked until revealed. */
@Composable internal fun RecoveryWords(words: List<String>, hidden: Boolean, onReveal: () -> Unit) {
    val c = LocalPandoraColors.current
    val half = (words.size + 1) / 2
    Box(Modifier.fillMaxWidth().background(c.surface, RoundedCornerShape(20.dp)).border(1.dp, c.border, RoundedCornerShape(20.dp)).padding(12.dp), contentAlignment = Alignment.Center) {
        Row(Modifier.fillMaxWidth().then(if (hidden) Modifier.clearAndSetSemantics { contentDescription = "Recovery phrase hidden" } else Modifier), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf(0, half).forEach { start ->
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    words.drop(start).take(half).forEachIndexed { i, word ->
                        Row(Modifier.fillMaxWidth().heightIn(min = 38.dp).border(1.dp, c.border, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp).semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("${start + i + 1}", Modifier.width(18.dp), style = PandoraType.code, color = c.tertiary, textAlign = androidx.compose.ui.text.style.TextAlign.End)
                            Text(if (hidden) "•••••" else word, style = PandoraType.body)
                        }
                    }
                }
            }
        }
        if (hidden && words.isNotEmpty()) PandoraButton(onReveal, Modifier.heightIn(min = 44.dp)) { PandoraIcon("eye", Modifier.size(16.dp), c.onAccent); Spacer(Modifier.width(8.dp)); Text("Tap to reveal") }
    }
}
