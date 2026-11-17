package pandora.fashmuyhee.dev.features.search

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Autofocused filename input with a clear control and the keyboard's search action. */
@Composable internal fun SearchField(value: String, onChange: (String) -> Unit) {
    val colors = LocalPandoraColors.current
    val focus = remember { FocusRequester() }
    val keyboard = LocalSoftwareKeyboardController.current
    val shape = RoundedCornerShape(25.dp)
    LaunchedEffect(Unit) { if (value.isEmpty()) focus.requestFocus() }
    BasicTextField(value, onChange, Modifier.fillMaxWidth().heightIn(min = 50.dp)
        .focusRequester(focus).semantics { contentDescription = "Search files" },
        singleLine = true, textStyle = PandoraType.body.copy(color = colors.text), cursorBrush = SolidColor(colors.accent),
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search, autoCorrectEnabled = false),
        keyboardActions = KeyboardActions(onSearch = { keyboard?.hide() }),
        decorationBox = { content ->
            Row(Modifier.fillMaxWidth().heightIn(min = 50.dp).background(colors.control, shape)
                .border(1.dp, colors.accent, shape).padding(start = 16.dp, end = 6.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                PandoraIcon("search", Modifier.size(18.dp), colors.secondary)
                Box(Modifier.weight(1f)) {
                    if (value.isEmpty()) Text("Search files", style = PandoraType.body, color = colors.tertiary)
                    content()
                }
                if (value.isNotEmpty()) RoundAction("close", "Clear search", { onChange(""); focus.requestFocus(); keyboard?.show() })
            }
        })
}
