package pandora.fashmuyhee.dev.files

import org.junit.Assert.*
import org.junit.Test
import java.util.Calendar

/** The formatters match the original TypeScript helpers, since every screen's labels use them. */
class FormatTest {
    private fun at(y: Int, m: Int, d: Int, h: Int = 12, min: Int = 0) = Calendar.getInstance().apply { set(y, m, d, h, min, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis

    @Test fun bytesDropTrailingZeroAndDecimalsAboveOneHundred() {
        assertEquals("0 B", formatBytes(0)); assertEquals("999 B", formatBytes(999))
        assertEquals("329 KB", formatBytes(329_000)); assertEquals("1.5 MB", formatBytes(1_500_000))
        assertEquals("7.1 GB", formatBytes(7_100_000_000)); assertEquals("100 GB", formatBytes(100_400_000_000))
        assertEquals("100" to "GB", splitBytes(100_400_000_000))
    }

    @Test fun countsAndPlurals() {
        assertEquals("48,210", formatCount(48210)); assertEquals("1 item", plural(1, "item")); assertEquals("0 items", plural(0, "item"))
    }

    @Test fun datesFollowTheOriginalRules() {
        val now = at(2026, Calendar.NOVEMBER, 17, 15)
        assertEquals("09:14", formatDate(at(2026, Calendar.NOVEMBER, 17, 9, 14), now))
        assertEquals("Yesterday", formatDate(at(2026, Calendar.NOVEMBER, 16), now))
        assertEquals("23 Oct", formatDate(at(2026, Calendar.OCTOBER, 23), now))
        assertEquals("28 Sep 2024", formatDate(at(2024, Calendar.SEPTEMBER, 28), now))
        assertEquals("1 Oct 2026, 09:14", formatDateTime(at(2026, Calendar.OCTOBER, 1, 9, 14)))
    }

    @Test fun ageLabels() {
        val now = at(2026, Calendar.NOVEMBER, 17, 15)
        assertEquals("just now", timeAgo(now - 20_000, now)); assertEquals("4 min ago", timeAgo(now - 4 * 60_000, now))
        assertEquals("3 h ago", timeAgo(now - 3 * 3_600_000, now)); assertEquals("2 d ago", timeAgo(now - 2 * 86_400_000, now))
        assertEquals("23 Oct", timeAgo(at(2026, Calendar.OCTOBER, 23), now))
    }

    @Test fun nameChecks() {
        assertFalse(checkName("  ", emptyList(), true).let { it.ok || it.blocked })
        assertEquals("That character is not allowed in names", checkName("a/b", emptyList(), false).message)
        assertEquals("Names cannot end with a space or a dot", checkName("notes.", emptyList(), false).message)
        assertEquals("Photos already exists here", checkName("Photos", listOf("photos"), true).message)
        assertTrue(checkName("notes.txt", listOf("other.txt"), false).ok)
    }
}
