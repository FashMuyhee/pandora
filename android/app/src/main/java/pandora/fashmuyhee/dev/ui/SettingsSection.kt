package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable

/** Titled block on a settings page: an inset label above its group or control. */
@Composable internal fun SettingsSection(title: String, content: @Composable ColumnScope.() -> Unit) {
    Column { SectionLabel(title); content() }
}
