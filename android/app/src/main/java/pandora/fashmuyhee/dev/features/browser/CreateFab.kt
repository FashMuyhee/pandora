package pandora.fashmuyhee.dev.features.browser

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Accent 64 dp "+" button that opens a small menu with New folder and New text file; the plus
 * turns into an × while the menu is open.
 *
 * @param onPick Called with "newFolder" or "newFile".
 */
@Composable internal fun CreateFab(onPick: (String) -> Unit) {
    val c = LocalPandoraColors.current
    var open by remember { mutableStateOf(false) }
    val turn by animateFloatAsState(if (open) 45f else 0f, label = "fab")
    Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (open) Surface(Modifier.width(212.dp), RoundedCornerShape(24.dp), color = c.sheet, border = BorderStroke(1.dp, c.sheetBorder), shadowElevation = if (c.amoled) 0.dp else 8.dp) {
            Column(Modifier.padding(6.dp)) {
                listOf(Triple("New folder", "newFolder", "folder"), Triple("New text file", "newFile", "doc")).forEach { (label, kind, tone) ->
                    Row(Modifier.fillMaxWidth().height(48.dp).clip(RoundedCornerShape(18.dp)).clickable { open = false; onPick(kind) }.padding(horizontal = 12.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        PandoraIcon(kind, color = c.kind(tone).fg)
                        Text(label, style = PandoraType.body)
                    }
                }
            }
        }
        Box(Modifier.size(64.dp).shadow(if (c.amoled) 0.dp else 12.dp, CircleShape, spotColor = c.accent).clip(CircleShape).background(c.accent)
            .clickable(role = Role.Button) { open = !open }.semantics { contentDescription = if (open) "Close menu" else "New" }, contentAlignment = Alignment.Center) {
            PandoraIcon("plus", Modifier.size(26.dp).rotate(if (LocalReducedMotion.current) (if (open) 45f else 0f) else turn), c.onAccent, strokeWidth = 2.2f)
        }
    }
}
