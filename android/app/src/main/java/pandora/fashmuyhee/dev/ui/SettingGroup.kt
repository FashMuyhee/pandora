package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.*

/**
 * Padded bordered card holding a control (picker, segmented choice) with an optional caption.
 *
 * @param gap Space between the children.
 */
@Composable internal fun SettingGroup(caption: String? = null, gap: Dp = 12.dp, content: @Composable ColumnScope.() -> Unit) {
    GroupCard(padded = false) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(gap)) {
            content()
            if (caption != null) Text(caption, style = PandoraType.caption.copy(lineHeight = 17.sp), color = LocalPandoraColors.current.tertiary)
        }
    }
}
