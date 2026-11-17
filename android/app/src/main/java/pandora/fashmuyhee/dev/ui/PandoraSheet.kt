package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp

/** Auto-height sheet with the original 32 dp corners, grabber and inset-aware body. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable internal fun PandoraSheet(onDismiss: () -> Unit, content: @Composable ColumnScope.() -> Unit) {
    val c = LocalPandoraColors.current
    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        shape = RoundedCornerShape(topStart = 32.dp, topEnd = 32.dp), containerColor = c.sheet,
        scrimColor = androidx.compose.ui.graphics.Color.Black.copy(alpha = if (c.amoled) .7f else if (c.dark) .5f else .3f),
        dragHandle = {
            Box(Modifier.fillMaxWidth().height(28.dp), contentAlignment = Alignment.TopCenter) {
                Box(Modifier.padding(top = 10.dp).size(36.dp, 4.dp).background(c.grabber, RoundedCornerShape(2.dp)))
            }
        }) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).imePadding().padding(horizontal = 16.dp).padding(bottom = 18.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp), content = content)
    }
}
