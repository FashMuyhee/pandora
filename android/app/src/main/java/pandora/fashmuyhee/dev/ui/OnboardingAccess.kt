package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*

/** What Pandora promises on the access step. */
private val ACCESS_PROMISES = listOf("Nothing leaves your phone unless you send it", "No ads, no tracking, no accounts", "Deletes go to Trash first")

/**
 * Storage access, step 2 of 3: photo stack, promise checklist, then "Allow all files access" or,
 * once granted, Continue with a confirmation banner.
 */
@Composable internal fun OnboardingAccess(granted: Boolean, onAllow: () -> Unit, onFolders: () -> Unit, onContinue: () -> Unit, onSkip: () -> Unit) {
    val c = LocalPandoraColors.current
    Column(Modifier.fillMaxSize().background(c.ground).verticalScroll(rememberScrollState()).padding(horizontal = 24.dp).padding(top = 16.dp, bottom = 28.dp)) {
        Row(Modifier.fillMaxWidth().height(44.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("2 / 3", Modifier.semantics { contentDescription = "Step 2 of 3" }, style = PandoraType.code, color = c.tertiary)
            TextButton(onSkip, Modifier.heightIn(min = 44.dp)) { Text("Skip", style = PandoraType.label, color = c.text) }
        }
        PhotoStack(if (granted) "check" else "folderCheck", if (granted) Color(0xFF16A34A) else if (c.dark) Color(0xFF1F1F24) else Color(0xFF0A0A0C))
        Text("Every file, one calm place.", Modifier.padding(top = 40.dp).semantics { heading() }, style = PandoraType.large.copy(fontSize = 32.sp, lineHeight = 36.sp))
        Text("Pandora needs “All files access” to browse, copy and clean every folder on this phone and your SD card.", Modifier.padding(top = 12.dp), style = PandoraType.body.copy(fontSize = 16.sp, lineHeight = 24.sp), color = c.secondary)
        Column(Modifier.padding(top = 20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            ACCESS_PROMISES.forEach { line -> Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) { PandoraIcon("check", Modifier.size(18.dp), c.accent, strokeWidth = 2.2f); Text(line, style = PandoraType.body.copy(fontSize = 14.sp)) } }
        }
        Spacer(Modifier.height(28.dp))
        if (granted) {
            PandoraButton(onContinue, Modifier.fillMaxWidth().heightIn(min = 58.dp)) { Text("Continue") }
            Row(Modifier.padding(top = 6.dp).fillMaxWidth().height(48.dp).background(c.successSoft, RoundedCornerShape(24.dp)).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                PandoraIcon("check", Modifier.size(16.dp), c.success, strokeWidth = 2.6f); Text("All files access is on", style = PandoraType.label, color = c.success)
            }
        } else {
            PandoraButton(onAllow, Modifier.fillMaxWidth().heightIn(min = 58.dp)) { Text("Allow all files access") }
            TextButton(onFolders, Modifier.padding(top = 6.dp).fillMaxWidth().heightIn(min = 48.dp)) { Text("Choose folders instead", style = PandoraType.label, color = c.text) }
        }
    }
}
