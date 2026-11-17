package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp

/** Original bordered settings group, or the borderless compact group used in sheets. */
@Composable internal fun GroupCard(modifier: Modifier = Modifier, padded: Boolean = true, bordered: Boolean = true, content: @Composable ColumnScope.() -> Unit) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(if (bordered) 24.dp else 20.dp)
    Column(modifier.fillMaxWidth().clip(shape).background(c.surface)
        .then(if (bordered) Modifier.border(1.dp, c.border, shape) else Modifier)
        .then(if (padded) Modifier.padding(16.dp) else Modifier),
        verticalArrangement = Arrangement.spacedBy(if (padded) 12.dp else 0.dp), content = content)
}
