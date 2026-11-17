package pandora.fashmuyhee.dev.features.tools

import kotlin.math.max
import kotlin.math.min

/** One treemap cell in unit coordinates, independent of the rendering toolkit. */
internal data class MapCell(val node: UsageNode, val x: Float, val y: Float, val width: Float, val height: Float)

/** Squarifies weighted children into a normalized unit rectangle, avoiding skinny equal-width bars. */
internal fun treemap(nodes: List<UsageNode>): List<MapCell> {
    val total = nodes.sumOf { it.size }.toDouble()
    if (total <= 0) return emptyList()
    val remaining = nodes.filter { it.size > 0 }.sortedByDescending { it.size }.map { it to (it.size / total).toFloat() }.toMutableList()
    val result = mutableListOf<MapCell>()
    var x = 0f; var y = 0f; var w = 1f; var h = 1f
    fun worst(row: List<Pair<UsageNode, Float>>, side: Float): Float {
        if (row.isEmpty() || side <= 0) return Float.POSITIVE_INFINITY
        val sum = row.sumOf { it.second.toDouble() }.toFloat()
        val high = row.maxOf { it.second }; val low = row.minOf { it.second }
        return max(side * side * high / (sum * sum), sum * sum / (side * side * low))
    }
    while (remaining.isNotEmpty()) {
        val row = mutableListOf(remaining.removeAt(0))
        val side = min(w, h)
        while (remaining.isNotEmpty() && worst(row + remaining[0], side) <= worst(row, side)) row.add(remaining.removeAt(0))
        val sum = row.sumOf { it.second.toDouble() }.toFloat()
        if (w >= h) {
            val rowWidth = sum / h.coerceAtLeast(.00001f)
            var top = y
            row.forEach { (node, area) -> val height = area / rowWidth.coerceAtLeast(.00001f); result.add(MapCell(node, x, top, rowWidth, height)); top += height }
            x += rowWidth; w = (w - rowWidth).coerceAtLeast(0f)
        } else {
            val rowHeight = sum / w.coerceAtLeast(.00001f)
            var left = x
            row.forEach { (node, area) -> val width = area / rowHeight.coerceAtLeast(.00001f); result.add(MapCell(node, left, y, width, rowHeight)); left += width }
            y += rowHeight; h = (h - rowHeight).coerceAtLeast(0f)
        }
    }
    return result
}
