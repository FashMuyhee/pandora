package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*
import kotlin.math.*

/** Decorative waveform seek track, stable per filename, with a native accessible slider over it. */
@Composable internal fun AudioSeek(seed: String, position: Long, duration: Long, onSeek: (Long) -> Unit) {
    val c = LocalPandoraColors.current
    val progress = if (duration > 0) (position.toFloat() / duration).coerceIn(0f, 1f) else 0f
    Box(Modifier.fillMaxWidth().height(56.dp)) {
        Canvas(Modifier.fillMaxSize().padding(horizontal = 10.dp)) {
            val count = 60
            val hash = seed.fold(0) { value, char -> (value * 31 + char.code) % 1000 }
            repeat(count) { i ->
                val amplitude = .35 + .35 * abs(sin(i * .61 + hash)) + .3 * abs(sin(i * 1.7 + 1.3 + hash * 2))
                val height = (size.height * amplitude).toFloat()
                drawRoundRect(if (i.toFloat() / count <= progress) c.accent else c.raised, Offset(i * size.width / count, (size.height - height) / 2), Size((size.width / count - 2.dp.toPx()).coerceAtLeast(1f), height), CornerRadius(2.dp.toPx()))
            }
        }
        Slider(progress, { onSeek((it * duration).toLong()) }, Modifier.fillMaxSize().semantics { contentDescription = "Seek audio"; stateDescription = "${mediaTime(position)} of ${mediaTime(duration)}" }, enabled = duration > 0,
            colors = SliderDefaults.colors(activeTrackColor = Color.Transparent, inactiveTrackColor = Color.Transparent, activeTickColor = Color.Transparent, inactiveTickColor = Color.Transparent))
    }
}
