package pandora.fashmuyhee.dev.ui

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/** Chip labels per sort, as in the original. */
private val sortLabels = mapOf("name" to "Name", "modified" to "Recent", "created" to "Created", "size" to "Size", "kind" to "Type")

/**
 * Chip naming the current sort with an arrow that turns to show the direction; tapping reverses it.
 *
 * @param order Saved order, "a" for each sort's natural direction or "b" for reversed.
 */
@Composable internal fun SortChip(sort: String, order: String, onFlip: () -> Unit) {
    val c = LocalPandoraColors.current
    val natural = sort in setOf("modified", "size", "created")
    val descending = natural != (order == "b")
    val label = sortLabels[sort] ?: "Name"
    val turn by animateFloatAsState(if (descending) 0f else 180f, label = "sort-arrow")
    Row(Modifier.height(34.dp).clip(CircleShape).border(1.dp, c.border, CircleShape).clickable(onClick = onFlip)
        .clearAndSetSemantics { contentDescription = "Sorted by ${label.lowercase()}, ${if (descending) "descending" else "ascending"}. Tap to reverse."; role = Role.Button }
        .padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(label, style = PandoraType.callout, color = c.secondary)
        PandoraIcon("arrowDown", Modifier.size(12.dp).rotate(if (LocalReducedMotion.current) (if (descending) 0f else 180f) else turn), c.secondary, strokeWidth = 2.4f)
    }
}
