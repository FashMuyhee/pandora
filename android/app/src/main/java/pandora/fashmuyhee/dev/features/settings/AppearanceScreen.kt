package pandora.fashmuyhee.dev.features.settings

import androidx.compose.runtime.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.ui.*

/** Appearance: theme, accent, motion and density, each saved the moment it changes. */
@Composable internal fun AppearanceScreen(app: AppViewModel) {
    val revision by app.settings.revision.collectAsState()
    val settings = remember(revision) { app.settings.obj("settings.theme") }
    fun set(key: String, value: String) { app.settings.update("settings.theme", key, value) }
    val accent = settings.optString("accent", "mint")
    val motion = settings.optString("motion", "full")
    val density = settings.optString("density", "comfortable")
    PageScaffold("Appearance", onBack = { app.navigator.back() }, parent = "Settings") {
        item { SettingsSection("Theme") { ThemePicker(settings.optString("theme", "system")) { set("theme", it) } } }
        item { SettingsSection("Accent") { SettingGroup(gap = 16.dp) { AccentPicker(accent) { set("accent", it) }; AccentPreview(accent) } } }
        item { SettingsSection("Motion") { SettingGroup("Reduced swaps springs for short fades.") {
            SegmentedControl(listOf("Full", "Reduced"), if (motion == "reduced") 1 else 0, { set("motion", if (it == 1) "reduced" else "full") })
        } } }
        item { SettingsSection("Density") { SettingGroup("List rows 62 px · compact is 48 px") {
            SegmentedControl(listOf("Comfortable", "Compact"), if (density == "compact") 1 else 0, { set("density", if (it == 1) "compact" else "comfortable") })
        } } }
    }
}
