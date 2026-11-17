package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.LocalPandoraColors

/** Ground, card, border, title and muted line colours a preview needs for one scheme. */
private data class Mock(val ground: Color, val card: Color, val border: Color, val text: Color, val soft: Color)

private val mocks = mapOf(
    "light" to Mock(Color(0xFFF7F7F8), Color.White, Color(0xFFE4E4E8), Color(0xFF0A0A0C), Color(0xFFC9C9CF)),
    "dark" to Mock(Color(0xFF0A0A0C), Color(0xFF17171B), Color(0xFF26262C), Color(0xFFF5F5F7), Color(0xFF3A3A42)),
    "amoled" to Mock(Color.Black, Color(0xFF0B0B0D), Color(0xFF1E1E23), Color(0xFFF5F5F7), Color(0xFF2A2A30)),
)

/** Mini screen drawn in the target theme's own colours; "system" shows light beside dark. */
@Composable internal fun ThemePreview(value: String, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(11.dp)
    if (value == "system") {
        Row(modifier.fillMaxSize().clip(shape).border(1.dp, c.border, shape)) {
            Box(Modifier.weight(1f).fillMaxHeight().background(mocks.getValue("light").ground))
            Box(Modifier.weight(1f).fillMaxHeight().background(mocks.getValue("dark").ground))
        }
        return
    }
    val m = mocks.getValue(value)
    Column(modifier.fillMaxSize().clip(shape).background(m.ground).border(1.dp, m.border, shape).padding(vertical = 10.dp, horizontal = 8.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
        Box(Modifier.fillMaxWidth(.6f).height(7.dp).background(m.text, RoundedCornerShape(4.dp)))
        Box(Modifier.fillMaxWidth(.36f).height(4.dp).background(m.soft, RoundedCornerShape(2.dp)))
        Box(Modifier.padding(top = 4.dp).fillMaxWidth().height(18.dp).background(m.card, RoundedCornerShape(6.dp)))
        Box(Modifier.fillMaxWidth().height(18.dp).background(m.card, RoundedCornerShape(6.dp)))
        Spacer(Modifier.weight(1f))
        Box(Modifier.align(Alignment.End).size(16.dp).background(c.accent, CircleShape))
    }
}
