package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/** Pandora's 54 dp pill button; secondary actions use the raised surface. */
@Composable internal fun PandoraButton(onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, secondary: Boolean = false, danger: Boolean = false, content: @Composable RowScope.() -> Unit) {
    val c = LocalPandoraColors.current
    val background = if (secondary) c.raised else if (danger) c.danger else c.accent
    CompositionLocalProvider(LocalContentColor provides if (secondary) c.text else c.onAccent) {
        ProvideTextStyle(PandoraType.body.copy(fontWeight = FontWeight.SemiBold)) {
            Row(modifier.height(54.dp).alpha(if (enabled) 1f else .45f).clip(CircleShape).background(background)
                .clickable(enabled = enabled, role = Role.Button, onClick = onClick).padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally), content = content)
        }
    }
}
