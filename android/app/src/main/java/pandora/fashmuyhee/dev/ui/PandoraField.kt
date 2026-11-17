package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.input.*
import androidx.compose.ui.unit.*

/** Labelled input with the original 54 dp control, 16 dp corners and accent ring.
 * @param leadingIcon Optional icon well within the control.
 */
@Composable internal fun PandoraField(value: String, onValueChange: (String) -> Unit, modifier: Modifier = Modifier,
    label: String = "", placeholder: String = "", isError: Boolean = false, enabled: Boolean = true,
    leadingIcon: (@Composable () -> Unit)? = null, trailingIcon: (@Composable () -> Unit)? = null,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default, visualTransformation: VisualTransformation = VisualTransformation.None,
    fieldModifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    val ring = if (isError) c.danger else c.accent
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        if (label.isNotBlank()) Text(label, style = PandoraType.callout, color = c.secondary)
        Box(Modifier.fillMaxWidth().padding(2.dp).border(4.dp, ring.copy(alpha = .14f), RoundedCornerShape(20.dp)).padding(2.dp)) {
            BasicTextField(value, onValueChange, fieldModifier.fillMaxWidth().height(54.dp).clip(RoundedCornerShape(16.dp))
                .background(c.control).border(1.5.dp, ring, RoundedCornerShape(16.dp)), enabled = enabled, singleLine = true,
                textStyle = PandoraType.body.copy(fontSize = 16.sp, color = c.text), cursorBrush = SolidColor(c.accent),
                keyboardOptions = keyboardOptions, visualTransformation = visualTransformation,
                decorationBox = { inner ->
                    Row(Modifier.fillMaxSize().padding(start = 12.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        leadingIcon?.invoke()
                        Box(Modifier.weight(1f)) {
                            if (value.isEmpty()) Text(placeholder, style = PandoraType.body.copy(fontSize = 16.sp), color = c.tertiary)
                            inner()
                        }
                        trailingIcon?.invoke()
                    }
                })
        }
    }
}
