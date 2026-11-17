package pandora.fashmuyhee.dev.ui

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.R

/** Text and completion values for the local sample copy. */
private enum class PreviewCopy(val title: String, val detail: String) {
    Running("Copying 128 photos to SD card", "42% · 38 MB/s · 1 min left"),
    Paused("Paused · 128 photos to SD card", "42% · 2.1 of 5.0 GB"),
    Cancelled("Copy cancelled", "54 of 128 photos copied"),
}

/** Interactive example of a transfer notification. Its controls change only the sample state. */
@Composable internal fun NotificationPreview() {
    val colors = LocalPandoraColors.current
    val shape = RoundedCornerShape(26.dp)
    var job by rememberSaveable { mutableStateOf(PreviewCopy.Running) }

    val progress = remember { Animatable(.42f) }
    val reduceMotion = LocalReducedMotion.current
    LaunchedEffect(job, reduceMotion) {
        if (job == PreviewCopy.Running && !reduceMotion) {
            progress.animateTo(.58f, infiniteRepeatable(tween(3600), RepeatMode.Reverse))
        }
    }

    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.fillMaxWidth()) {
            Box(Modifier.matchParentSize().padding(horizontal = 22.dp).padding(top = 20.dp)
                .offset(y = 16.dp).background(colors.raised, shape))
            Box(Modifier.matchParentSize().padding(horizontal = 10.dp).padding(top = 12.dp)
                .offset(y = 8.dp).background(colors.ground, shape).border(1.dp, colors.border, shape))
            Column(Modifier.fillMaxWidth().background(colors.surface, shape).border(1.dp, colors.border, shape)
                .padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    IconWell("logo", 20.dp, 6.dp, colors.accentSoft, colors.accent, iconSize = 13.dp)
                    Text("Pandora", style = PandoraType.label)
                    Text("· now", style = PandoraType.caption, color = colors.secondary)
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Image(painterResource(R.drawable.onboarding_photo_1), null, Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)),
                        contentScale = ContentScale.Crop)
                    Column(Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite }) {
                        Text(job.title, style = PandoraType.label)
                        Text(job.detail, style = PandoraType.code, color = colors.secondary)
                    }
                }
                LinearProgressIndicator(progress = { progress.value }, modifier = Modifier.fillMaxWidth().height(6.dp),
                    color = if (job == PreviewCopy.Running) colors.accent else colors.secondary, trackColor = colors.control)
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    if (job == PreviewCopy.Cancelled) {
                        TextButton({ job = PreviewCopy.Running }, Modifier.heightIn(min = 44.dp)) { Text("Start again") }
                    } else {
                        TextButton({ job = if (job == PreviewCopy.Paused) PreviewCopy.Running else PreviewCopy.Paused },
                            Modifier.heightIn(min = 44.dp)) { Text(if (job == PreviewCopy.Paused) "Resume" else "Pause") }
                        TextButton({ job = PreviewCopy.Cancelled }, Modifier.heightIn(min = 44.dp)) { Text("Cancel") }
                    }
                }
            }
        }
        Row(Modifier.padding(top = 24.dp).background(colors.raised, RoundedCornerShape(22.dp)).padding(horizontal = 14.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            IconWell("check", 32.dp, 16.dp, colors.successSoft, colors.success)
            Column {
                Text("Moved 3 items to Backups", style = PandoraType.label)
                Text("11.4 MB · 09:42", style = PandoraType.code, color = colors.secondary)
            }
        }
    }
}
