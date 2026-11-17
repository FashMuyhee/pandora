package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.*
import androidx.compose.foundation.text.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Tag colours in the original order, with their spoken names. */
internal val tagColors = listOf("Yellow" to "#F5C04A", "Red" to "#FF6B6B", "Green" to "#6FD39B", "Orange" to "#FFAE70", "Blue" to "#8AB8FF", "Purple" to "#D5A6F0", "Teal" to "#6FE0CF", "Grey" to "#B8B8C0")

/** Parses a saved "#RRGGBB" tag colour. */
internal fun tagColor(hex: String, fallback: Color) = runCatching { Color(android.graphics.Color.parseColor(hex)) }.getOrDefault(fallback)

/**
 * "Create tag" box: name with Add, then the colour swatches.
 *
 * @param problem Why the name cannot be used, or null when it can.
 */
@Composable internal fun TagCreator(name: String, onName: (String) -> Unit, color: String, onColor: (String) -> Unit, problem: String?, onCreate: () -> Unit) {
    val c = LocalPandoraColors.current
    val ready = name.isNotBlank() && problem == null
    Column(Modifier.fillMaxWidth().background(c.surface, RoundedCornerShape(20.dp)).padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Create tag", style = PandoraType.callout, color = c.secondary)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(Modifier.weight(1f).height(46.dp).background(c.control, RoundedCornerShape(14.dp)).border(1.dp, if (problem != null) c.danger else c.border, RoundedCornerShape(14.dp)).padding(horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatusDot(tagColor(color, c.accent), 10.dp)
                Box(Modifier.weight(1f)) {
                    if (name.isEmpty()) Text("Tag name", style = PandoraType.body, color = c.tertiary)
                    BasicTextField(name, { onName(it.take(32)) }, Modifier.fillMaxWidth().semantics { contentDescription = "Tag name" }, singleLine = true, textStyle = PandoraType.body.copy(color = c.text),
                        cursorBrush = SolidColor(c.accent), keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done), keyboardActions = KeyboardActions(onDone = { if (ready) onCreate() }))
                }
            }
            Row(Modifier.height(46.dp).alpha(if (ready) 1f else .4f).clip(CircleShape).background(c.raised).clickable(enabled = ready, role = Role.Button, onClick = onCreate).padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                PandoraIcon("plus", Modifier.size(16.dp), c.text, strokeWidth = 2.2f); Text("Add", style = PandoraType.label)
            }
        }
        if (problem != null) ValidationHint(HintTone.BAD, problem)
        Row(Modifier.fillMaxWidth().semantics { contentDescription = "Tag colour" }, horizontalArrangement = Arrangement.SpaceBetween) {
            tagColors.forEach { (label, hex) ->
                Box(Modifier.size(32.dp).border(2.dp, if (hex == color) c.text else Color.Transparent, CircleShape).clip(CircleShape).selectable(hex == color, role = Role.RadioButton) { onColor(hex) }
                    .semantics { contentDescription = label }, contentAlignment = Alignment.Center) { Box(Modifier.size(20.dp).background(tagColor(hex, c.accent), CircleShape)) }
            }
        }
    }
}
