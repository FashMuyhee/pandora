package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Shared sheet surface in the original sheet colour with a grabber, a scrollable body, visible
 * service errors and in-flight feedback.
 *
 * @param title Heading with a Close link; blank leaves the top to the content (the Actions sheet).
 * @param scrollable False when the content scrolls itself (the destination picker's lazy tree).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable internal fun SheetFrame(title: String, state: ActionState, onDismiss: () -> Unit, scrollable: Boolean = true, content: @Composable ColumnScope.() -> Unit) {
    val c = LocalPandoraColors.current
    ModalBottomSheet(onDismiss, containerColor = c.sheet, shape = RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp), sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        dragHandle = { Box(Modifier.padding(top = 10.dp, bottom = 14.dp).size(40.dp, 5.dp).background(c.grabber, CircleShape)) }) {
        Column(Modifier.fillMaxWidth().then(if (scrollable) Modifier.verticalScroll(rememberScrollState()) else Modifier).imePadding().padding(horizontal = 20.dp).padding(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (title.isNotBlank()) SectionHeading(title, if (state.busy) null else "Close", onDismiss)
            if (state.busy) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (state.error.isNotBlank()) Text(state.error, color = c.danger, style = PandoraType.body)
            content()
        }
    }
}
