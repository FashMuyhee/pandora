package pandora.fashmuyhee.dev.features.tools

import android.graphics.Paint
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.features.home.categoryColor
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*
import kotlin.math.*

/** Interactive native treemap or two-ring sunburst; cell sizes always reflect actual indexed bytes. */
@Composable internal fun AnalyzerMap(nodes: List<UsageNode>, mode: String, selected: String?, onSelect: (UsageNode) -> Unit) {
    val c = LocalPandoraColors.current
    val cells = remember(nodes) { treemap(nodes) }
    val total = nodes.sumOf { it.size }.coerceAtLeast(1)
    Canvas(Modifier.fillMaxWidth().height(290.dp).pointerInput(nodes, mode) {
        detectTapGestures { point ->
            if (mode == "treemap") {
                val cell = cells.find { point.x / size.width >= it.x && point.x / size.width <= it.x + it.width && point.y / size.height >= it.y && point.y / size.height <= it.y + it.height }
                cell?.let { onSelect(it.node) }
            } else {
                val dx = point.x - size.width / 2f; val dy = point.y - size.height / 2f
                val radius = sqrt(dx * dx + dy * dy)
                val maxRadius = min(size.width, size.height) * .48f
                if (radius > maxRadius || radius < maxRadius * .27f) return@detectTapGestures
                val angle = ((atan2(dy, dx) * 180f / PI.toFloat()) + 450f) % 360f
                var start = 0f
                for (node in nodes) {
                    val span = node.size.toFloat() / total * 360
                    if (angle in start..(start + span)) {
                        if (radius > maxRadius * .65f && node.children.isNotEmpty()) {
                            var childStart = start
                            for (child in node.children) { val childSpan = child.size.toFloat() / total * 360; if (angle in childStart..(childStart + childSpan)) { onSelect(child); return@detectTapGestures }; childStart += childSpan }
                        }
                        onSelect(node); break
                    }
                    start += span
                }
            }
        }
    }) {
        if (mode == "treemap") {
            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.BLACK; textSize = 12.dp.toPx(); isFakeBoldText = true }
            cells.forEach { cell ->
                val rect = Rect(cell.x * size.width + 2, cell.y * size.height + 2, (cell.x + cell.width) * size.width - 2, (cell.y + cell.height) * size.height - 2)
                if (rect.width > 0 && rect.height > 0) {
                    drawRoundRect(categoryColor(cell.node.category).copy(alpha = if (selected == null || selected == cell.node.path) 1f else .45f), rect.topLeft, rect.size, CornerRadius(10.dp.toPx()))
                    if (rect.width > 58.dp.toPx() && rect.height > 40.dp.toPx()) {
                        val maxChars = (rect.width / paint.textSize * 1.5).toInt().coerceAtLeast(3)
                        drawContext.canvas.nativeCanvas.drawText(cell.node.name.take(maxChars), rect.left + 10.dp.toPx(), rect.top + 22.dp.toPx(), paint)
                        drawContext.canvas.nativeCanvas.drawText(formatBytes(cell.node.size), rect.left + 10.dp.toPx(), rect.top + 40.dp.toPx(), paint)
                    }
                }
            }
        } else {
            val radius = min(size.width, size.height) * .48f
            var start = -90f
            nodes.forEach { node ->
                val sweep = node.size.toFloat() / total * 360f
                val middle = radius * .46f
                drawArc(categoryColor(node.category), start, (sweep - 1f).coerceAtLeast(0f), false, Offset(center.x - middle, center.y - middle), Size(middle * 2, middle * 2), style = Stroke(radius * .34f))
                var childStart = start
                (node.children.ifEmpty { listOf(node) }).forEach { child ->
                    val childSweep = child.size.toFloat() / total * 360f
                    val outer = radius * .82f
                    drawArc(categoryColor(child.category).copy(alpha = if (selected == child.path || selected == null) .85f else .4f), childStart, (childSweep - 1f).coerceAtLeast(0f), false, Offset(center.x - outer, center.y - outer), Size(outer * 2, outer * 2), style = Stroke(radius * .28f))
                    childStart += childSweep
                }
                start += sweep
            }
        }
    }
}
