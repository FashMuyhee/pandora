package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.ui.*

/**
 * The original 3×4 passcode keypad: 72 dp round digit keys, Clear (when offered) and Delete.
 * @param onClear Shown as "Clear" in the bottom-left key only when provided.
 */
@Composable internal fun Keypad(onDigit: (String) -> Unit, onDelete: () -> Unit, onClear: (() -> Unit)? = null, enabled: Boolean = true) {
    val c = LocalPandoraColors.current
    val haptics = LocalHapticFeedback.current
    @Composable fun Key(label: String, onClick: (() -> Unit)?, outlined: Boolean, content: @Composable () -> Unit) {
        val active = onClick != null && enabled
        Box(Modifier.size(72.dp).clip(CircleShape).then(if (outlined) Modifier.background(c.surface).border(1.dp, c.border, CircleShape) else Modifier)
            .alpha(if (enabled || !outlined) 1f else .4f)
            .then(if (onClick != null) Modifier.clickable(enabled = active, role = Role.Button, onClick = onClick).semantics { contentDescription = label } else Modifier.clearAndSetSemantics {}),
            contentAlignment = Alignment.Center) { content() }
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        (listOf(listOf("1", "2", "3"), listOf("4", "5", "6"), listOf("7", "8", "9"), listOf("", "0", "⌫"))).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                row.forEach { key ->
                    when (key) {
                        "" -> Key("Clear", onClear, false) { if (onClear != null) Text("Clear", style = PandoraType.callout, color = c.secondary) }
                        "⌫" -> Key("Delete digit", onDelete, false) { PandoraIcon("backspace", Modifier.size(24.dp), c.secondary) }
                        else -> Key("Digit $key", { haptics.performHapticFeedback(HapticFeedbackType.TextHandleMove); onDigit(key) }, true) { Text(key, style = PandoraType.title.copy(fontSize = 26.sp, lineHeight = 32.sp), color = c.text) }
                    }
                }
            }
        }
    }
}
