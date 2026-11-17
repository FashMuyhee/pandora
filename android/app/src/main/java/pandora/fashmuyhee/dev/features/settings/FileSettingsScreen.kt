package pandora.fashmuyhee.dev.features.settings

import androidx.compose.runtime.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

private val retentionDays = listOf(7, 30, 60, 0)
private val sorts = listOf("name", "modified", "size")

/** Files & trash: trash and its retention, browsing defaults, and thumbnail previews. */
@Composable internal fun FileSettingsScreen(app: AppViewModel, model: SettingsViewModel = viewModel()) {
    val revision by app.settings.revision.collectAsState()
    val files = remember(revision) { app.settings.obj("settings.files") }
    val view = remember(revision) { app.settings.obj("view.default") }
    val retention = remember(revision) { app.settings.number("trash.retentionDays", 30) }
    val cache by model.cache.collectAsState()
    val freed by model.freed.collectAsState()
    val trash by model.trash.collectAsState()
    val useTrash = files.optBoolean("useTrash", true)
    fun setFiles(key: String, value: Boolean) = app.settings.update("settings.files", key, value)
    PageScaffold("Files & trash", onBack = { app.navigator.back() }, parent = "Settings") {
        item { SettingsSection("Trash") { GroupCard(padded = false) {
            SwitchSetting("Use trash", if (useTrash) "Deleted files can be restored" else "Off: deletes are permanent", useTrash, { setFiles("useTrash", it) })
            SegmentSetting("Empty automatically after", listOf("7 days", "30 days", "60 days", "Never"), retentionDays.indexOf(retention).coerceAtLeast(0),
                { app.settings.put("trash.retentionDays", retentionDays[it]) }, disabled = !useTrash)
            SettingsRow("trash", "Open trash", trash?.let { "${plural(it.first, "item")} · ${formatBytes(it.second)}" } ?: "Counting…", { app.navigator.open(Destination("trash")) }, last = true)
        } } }
        item { SettingsSection("Browsing") { GroupCard(padded = false) {
            SwitchSetting("Show hidden files", "Names starting with a dot", view.optBoolean("showHidden"), { app.settings.update("view.default", "showHidden", it) })
            SwitchSetting("Folders first", "", view.optBoolean("foldersFirst", true), { app.settings.update("view.default", "foldersFirst", it) })
            SwitchSetting("Confirm before delete", "Ask even when trash is on", files.optBoolean("confirmDelete", true), { setFiles("confirmDelete", it) })
            SegmentSetting("Default sort", listOf("Name", "Date", "Size"), sorts.indexOf(view.optString("sort", "modified")).let { if (it < 0) 1 else it },
                { app.settings.update("view.default", "sort", sorts[it]) }, note = "Folders with their own view keep it", last = true)
        } } }
        item { SettingsSection("Thumbnails") { GroupCard(padded = false) {
            ThumbnailCacheCard(cache, freed) { model.clearCache(app) }
            SwitchSetting("Video thumbnails", "Uses a little more battery", files.optBoolean("videoThumbs", true), { setFiles("videoThumbs", it) }, last = true)
        } } }
    }
}
