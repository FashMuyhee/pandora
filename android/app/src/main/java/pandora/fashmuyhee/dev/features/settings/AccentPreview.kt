package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.ui.*

/** Lighter accent tones for text on the soft accent fill in dark schemes. */
private val darkInks = mapOf("mint" to 0xFFA6EDE2, "iris" to 0xFFB7B6FF, "sky" to 0xFFB5D2FF, "lime" to 0xFFC9EDA9, "amber" to 0xFFF9D888, "coral" to 0xFFFFB9B3)

/** Accent name and hex, then sample accent UI: a progress bar, a soft chip and a round add button. */
@Composable internal fun AccentPreview(accent: String) {
    val c = LocalPandoraColors.current
    val hex = "#" + Integer.toHexString(c.accent.toArgb()).uppercase().takeLast(6)
    Row(Modifier.fillMaxWidth()) {
        Text(accent.replaceFirstChar { it.uppercase() } + if (accent == "mint") " (default)" else "", Modifier.weight(1f), style = PandoraType.label.copy(fontSize = 13.sp))
        Text(hex, style = PandoraType.code.copy(fontSize = 13.sp), color = c.secondary)
    }
    Row(Modifier.fillMaxWidth().clearAndSetSemantics {}, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.weight(1f).height(6.dp).background(c.raised, CircleShape)) { Box(Modifier.fillMaxWidth(.62f).fillMaxHeight().background(c.accent, CircleShape)) }
        Box(Modifier.height(30.dp).background(c.accentSoft, CircleShape).padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
            Text("3 selected", style = PandoraType.label.copy(fontSize = 12.sp, lineHeight = 16.sp), color = if (c.dark) Color(darkInks[accent] ?: 0xFFA6EDE2) else c.accent)
        }
        IconWell("plus", 40.dp, 20.dp, c.accent, c.onAccent, iconSize = 18.dp, strokeWidth = 2.2f)
    }
}
