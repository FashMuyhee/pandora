package pandora.fashmuyhee.dev.features.tools

import org.junit.Test
import org.junit.Assert.*

/** Checks treemap geometry with uneven real-world weights, including many tiny files. */
class AnalyzerGeometryTest {
    @Test fun cellsPartitionTheUnitAreaWithoutOverlaps() {
        val nodes = (listOf(10_000L, 5000L, 2500L) + List(30) { 1L }).mapIndexed { index, size -> UsageNode("/$index", "$index", size, false, "other") }
        val cells = treemap(nodes)
        assertEquals(nodes.size, cells.size)
        assertEquals(1.0, cells.sumOf { (it.width * it.height).toDouble() }, .0001)
        for (cell in cells) {
            assertTrue(cell.x >= -.0001f && cell.y >= -.0001f)
            assertTrue(cell.x + cell.width <= 1.0001f && cell.y + cell.height <= 1.0001f)
            assertTrue(cell.width > 0 && cell.height > 0)
        }
        for (a in cells.indices) for (b in a + 1 until cells.size) {
            val left = cells[a]; val right = cells[b]
            val overlap = minOf(left.x + left.width, right.x + right.width) - maxOf(left.x, right.x)
            val vertical = minOf(left.y + left.height, right.y + right.height) - maxOf(left.y, right.y)
            assertTrue(overlap < .0001f || vertical < .0001f)
        }
    }
}
