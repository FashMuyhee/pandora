package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Shared sheet surface with a scrollable body, visible service errors and in-flight feedback. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable internal fun SheetFrame(title: String, state: ActionState, onDismiss: () -> Unit, content: @Composable ColumnScope.() -> Unit) {
    ModalBottomSheet(onDismiss, containerColor = LocalPandoraColors.current.surface, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).imePadding().padding(horizontal = 20.dp).padding(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            SectionHeading(title, if (state.busy) null else "Close", onDismiss)
            if (state.busy) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (state.error.isNotBlank()) Text(state.error, color = LocalPandoraColors.current.danger, style = PandoraType.body)
            content()
        }
    }
}
