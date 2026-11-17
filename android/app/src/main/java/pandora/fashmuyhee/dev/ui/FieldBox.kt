package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.*
import androidx.compose.runtime.*
import androidx.compose.ui.focus.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.input.*
import androidx.compose.ui.unit.*

/**
 * 54 dp rounded text field with the accent focus ring (red when invalid), as in the form artboards.
 *
 * @param leading Visual before the text, such as a kind tile.
 * @param trailing Content after the text, such as a locked extension pill or a clear button.
 * @param autoFocus Takes focus (and opens the keyboard) when first shown, as form sheets do.
 * @param secret Masks the text with dots (a hidden password).
 * @param password Uses the password keyboard and Geist Mono.
 */
@Composable internal fun FieldBox(value: String, onChange: (String) -> Unit, label: String, modifier: Modifier = Modifier, placeholder: String = "", invalid: Boolean = false,
    onDone: () -> Unit = {}, leading: (@Composable () -> Unit)? = null, trailing: (@Composable () -> Unit)? = null, autoFocus: Boolean = false, password: Boolean = false, secret: Boolean = false) {
    val focus = remember { FocusRequester() }
    LaunchedEffect(autoFocus) { if (autoFocus) runCatching { focus.requestFocus() } }
    val c = LocalPandoraColors.current
    val ring = if (invalid) c.danger else c.accent
    val shape = RoundedCornerShape(16.dp)
    Row(modifier.fillMaxWidth().border(4.dp, ring.copy(alpha = .14f), RoundedCornerShape(20.dp)).padding(4.dp).height(54.dp).background(c.control, shape).border(1.5.dp, ring, shape)
        .padding(start = 12.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        leading?.invoke()
        Box(Modifier.weight(1f)) {
            if (value.isEmpty()) androidx.compose.material3.Text(placeholder, style = PandoraType.body.copy(fontSize = 16.sp), color = c.tertiary)
            BasicTextField(value, onChange, Modifier.fillMaxWidth().focusRequester(focus).semantics { contentDescription = label }, singleLine = true, textStyle = (if (password) PandoraType.code.copy(letterSpacing = .5.sp) else PandoraType.body).copy(fontSize = 16.sp, color = c.text),
                visualTransformation = if (secret) PasswordVisualTransformation() else VisualTransformation.None,
                cursorBrush = SolidColor(c.accent), keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done, keyboardType = if (password) KeyboardType.Password else KeyboardType.Text, autoCorrectEnabled = !password), keyboardActions = KeyboardActions(onDone = { onDone() }))
        }
        trailing?.invoke()
    }
}
