package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/** Section title ("Recent", "Favourites") with an optional accent text action such as "View all". */
@Composable internal fun SectionHeading(title: String, action: String? = null, onClick: () -> Unit = {}) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Text(title, Modifier.weight(1f).semantics { heading() }, style = PandoraType.title)
        if (action != null) Box(Modifier.heightIn(min = 44.dp).clickable(onClick = onClick).semantics { contentDescription = "$action ${title.lowercase()}" }, contentAlignment = Alignment.CenterEnd) {
            Text(action, color = LocalPandoraColors.current.accent, style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold))
        }
    }
}
