package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*

/** Final onboarding step, with a demo of transfer notifications and the current permission state. */
@Composable internal fun OnboardingNotifications(allowed: Boolean, onAllow: () -> Unit, onFinish: () -> Unit) {
    val colors = LocalPandoraColors.current
    Column(Modifier.fillMaxSize().background(colors.ground).verticalScroll(rememberScrollState())
        .padding(horizontal = 24.dp).padding(top = 16.dp, bottom = 28.dp)) {
        Row(Modifier.fillMaxWidth().heightIn(min = 44.dp), horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically) {
            Text("3 / 3", Modifier.clearAndSetSemantics { contentDescription = "Step 3 of 3" },
                style = PandoraType.code, color = colors.tertiary)
            if (!allowed) TextButton(onFinish, Modifier.heightIn(min = 44.dp)) { Text("Skip", color = colors.text) }
        }
        Spacer(Modifier.height(12.dp))
        NotificationPreview()
        Text("Know when big copies finish.", Modifier.padding(top = 30.dp).semantics { heading() },
            style = PandoraType.large.copy(fontSize = 32.sp, lineHeight = 36.sp))
        Text("Long copies keep running while you use other apps. A notification shows their progress.",
            Modifier.padding(top = 12.dp), style = PandoraType.body, color = colors.secondary)
        Column(Modifier.padding(top = 20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf("Live progress for copies and moves", "Pause or cancel without opening the app", "Never used for ads or reminders").forEach { promise ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    PandoraIcon("check", Modifier.size(18.dp), colors.accent, strokeWidth = 2.2f)
                    Text(promise, style = PandoraType.body)
                }
            }
        }
        Spacer(Modifier.height(28.dp))
        if (allowed) {
            Row(Modifier.fillMaxWidth().heightIn(min = 48.dp).background(colors.successSoft, RoundedCornerShape(24.dp))
                .padding(horizontal = 12.dp, vertical = 8.dp).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
                PandoraIcon("check", Modifier.size(16.dp), colors.success)
                Text("Notifications are on", style = PandoraType.label, color = colors.success)
            }
            PandoraButton(onFinish, Modifier.padding(top = 6.dp).fillMaxWidth().heightIn(min = 58.dp)) { Text("Open Pandora") }
        } else {
            PandoraButton(onAllow, Modifier.fillMaxWidth().heightIn(min = 58.dp)) { Text("Allow notifications") }
            TextButton(onFinish, Modifier.fillMaxWidth().heightIn(min = 44.dp)) { Text("Not now", color = colors.text) }
            Text("Without this, copies still run. You will see progress inside Pandora only.",
                Modifier.align(Alignment.CenterHorizontally), style = PandoraType.caption, color = colors.secondary,
                textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}
