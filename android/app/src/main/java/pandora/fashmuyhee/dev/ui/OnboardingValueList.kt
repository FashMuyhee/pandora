package pandora.fashmuyhee.dev.ui

import androidx.compose.animation.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/** Welcome value rows: icon, title, subtitle and the line shown when expanded. */
private val VALUES = listOf(
    listOf("grid", "See everything at a glance", "Photos, videos, docs and storage", "Home shows every volume, category and recent file the moment you open it."),
    listOf("clean", "Free up space safely", "Deletes go to Trash first, for 30 days", "Clean finds duplicates and large files. You review everything before it goes."),
    listOf("lock", "Private by design", "Works offline, nothing is tracked", "No account, no analytics. Cloud features only run when you say so."),
)

/** The welcome page's three expandable promises; one open at a time. */
@Composable internal fun OnboardingValueList() {
    val c = LocalPandoraColors.current
    val reduced = LocalReducedMotion.current
    var open by remember { mutableIntStateOf(-1) }
    Column(Modifier.padding(top = 18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        VALUES.forEachIndexed { i, (icon, title, sub, more) ->
            val expanded = open == i
            Row(Modifier.fillMaxWidth().offset(x = (-8).dp).clip(RoundedCornerShape(16.dp)).background(if (expanded) c.surface else androidx.compose.ui.graphics.Color.Transparent)
                .clickable(role = Role.Button) { open = if (expanded) -1 else i }.semantics { stateDescription = if (expanded) "Expanded" else "Collapsed" }
                .then(if (reduced) Modifier else Modifier.animateContentSize()).padding(horizontal = 8.dp, vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                IconWell(icon, 36.dp, 12.dp, if (expanded) c.accentSoft else c.surface, if (expanded) c.accent else c.text, Modifier.border(1.dp, c.border, RoundedCornerShape(12.dp)), iconSize = 18.dp)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
                    Text(title, style = PandoraType.label)
                    Text(sub, style = PandoraType.subhead, color = c.secondary)
                    AnimatedVisibility(expanded, enter = if (reduced) EnterTransition.None else fadeIn(), exit = ExitTransition.None) { Text(more, style = PandoraType.caption, color = c.tertiary) }
                }
                PandoraIcon("chevronDown", Modifier.padding(top = 10.dp).size(16.dp).rotate(if (expanded) 180f else 0f), c.tertiary, strokeWidth = 2f)
            }
        }
    }
}
