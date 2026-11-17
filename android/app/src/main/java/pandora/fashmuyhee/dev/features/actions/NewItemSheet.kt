package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.validName

/** Creates an existing folder/file type with live name validation and no silent overwrite. */
@Composable internal fun NewItemSheet(state: ActionState, app: AppViewModel) {
    var name by remember(state.sheet) { mutableStateOf("") }
    val folder = state.sheet == "newFolder"
    SheetFrame(if (folder) "New folder" else "New file", state, app::dismissSheet) {
        OutlinedTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text("Name") }, singleLine = true, isError = name.isNotEmpty() && !validName(name), supportingText = { Text(if (folder) "A folder will be created in this location." else "Include an extension, such as notes.txt.") })
        Button({ app.create(name, folder) }, Modifier.fillMaxWidth(), enabled = validName(name) && !state.busy) { Text("Create") }
    }
}
