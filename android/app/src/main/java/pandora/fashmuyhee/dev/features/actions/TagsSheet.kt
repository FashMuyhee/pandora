package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.data.objects
import pandora.fashmuyhee.dev.ui.*

/** Applies existing coloured tags, and creates tags using the original tag model. */
@Composable internal fun TagsSheet(state: ActionState, app: AppViewModel) {
    val revision by app.settings.revision.collectAsState()
    val data = remember(revision) { app.settings.obj("files.tags") }
    var name by remember { mutableStateOf("") }
    var color by remember { mutableStateOf("#6FE0CF") }
    val colors = listOf("#6FE0CF", "#8E8CFF", "#8AB8FF", "#F5C04A", "#FF8F87", "#D5A6F0")
    SheetFrame("Add tag", state, app::dismissSheet) {
        data.optJSONArray("tags")?.objects()?.forEach { tag ->
            val id = tag.optString("id")
            val checked = state.targets.all { target -> data.optJSONArray("items")?.objects()?.find { it.optString("path") == target.path }?.optJSONArray("tags")?.let { values -> (0 until values.length()).any { values.optString(it) == id } } == true }
            Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).clickable { app.applyTag(id, !checked) }, verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(10.dp).background(runCatching { Color(android.graphics.Color.parseColor(tag.optString("color"))) }.getOrDefault(LocalPandoraColors.current.accent), CircleShape))
                Text(tag.optString("name"), Modifier.weight(1f).padding(start = 12.dp))
                Checkbox(checked, { app.applyTag(id, it) })
            }
        }
        OutlinedTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text("New tag name") }, singleLine = true)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { colors.forEach { hex ->
            Box(Modifier.size(44.dp).background(Color(android.graphics.Color.parseColor(hex)), CircleShape).clickable { color = hex }, contentAlignment = Alignment.Center) { if (color == hex) PandoraIcon("check", color = Color.Black) }
        } }
        Button({ app.newTag(name, color); name = "" }, Modifier.fillMaxWidth(), enabled = name.isNotBlank()) { Text("Create tag") }
        TextButton(app::dismissSheet, Modifier.fillMaxWidth()) { Text("Done") }
    }
}
