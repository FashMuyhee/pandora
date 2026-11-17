package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.*

/** Short lines with bullets, as in What's new, Privacy and the backup contents. */
@Composable internal fun BulletList(items: List<String>) {
    val c = LocalPandoraColors.current
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        items.forEach { item ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("•", style = PandoraType.subhead, color = c.tertiary)
                Text(item, Modifier.weight(1f), style = PandoraType.subhead.copy(lineHeight = 19.sp), color = c.secondary)
            }
        }
    }
}
