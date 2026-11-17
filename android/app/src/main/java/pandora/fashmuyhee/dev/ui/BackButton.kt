package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/** Transparent 44 dp back chevron at the top-left of stacked screens, as in the original. */
@Composable internal fun BackButton(onClick: () -> Unit, modifier: Modifier = Modifier, label: String = "Back", color: Color = LocalPandoraColors.current.text) {
    Box(modifier.size(44.dp).clip(CircleShape).clickable(role = Role.Button, onClick = onClick).semantics { contentDescription = label }, contentAlignment = Alignment.Center) {
        PandoraIcon("back", Modifier.size(22.dp), color, strokeWidth = 1.9f)
    }
}
