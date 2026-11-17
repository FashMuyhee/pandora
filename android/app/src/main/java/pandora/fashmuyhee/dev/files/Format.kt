package pandora.fashmuyhee.dev.files

import pandora.fashmuyhee.dev.AppServices
import java.text.NumberFormat
import java.util.Calendar
import java.util.Locale
import kotlin.math.roundToLong

private const val DAY_MS = 86_400_000L
private val UNITS = listOf("B", "KB", "MB", "GB", "TB")
private val MONTHS = listOf("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")

/**
 * Formats a byte count with decimal units like the original design: "83.4 GB", "248 KB", "3 MB".
 *
 * @return One decimal under 100 of a unit, none above, and never a trailing ".0".
 */
internal fun formatBytes(bytes: Number): String {
    var value = bytes.toDouble()
    if (!value.isFinite() || value <= 0) return "0 B"
    var unit = 0
    while (value >= 1000 && unit < UNITS.lastIndex) { value /= 1000; unit++ }
    val text = if (unit == 0 || value >= 100) value.roundToLong().toString() else String.format(Locale.US, "%.1f", value).removeSuffix(".0")
    return "$text ${UNITS[unit]}"
}

/**
 * Splits a size into number and unit for the large storage figures.
 *
 * @return The number ("83.4") and the unit ("GB").
 */
internal fun splitBytes(bytes: Number): Pair<String, String> = formatBytes(bytes).split(' ').let { it[0] to it.getOrElse(1) { "B" } }

/** Formats a count with thousands separators: 48210 becomes "48,210". */
internal fun formatCount(n: Number): String = NumberFormat.getIntegerInstance(Locale.US).format(n.toDouble().roundToLong())

/** Count plus a noun that agrees with it: "1 item", "24 items". */
internal fun plural(n: Number, noun: String): String = "${formatCount(n)} $noun${if (n.toDouble() == 1.0) "" else "s"}"

/**
 * Short file-row date: "09:14" today, "Yesterday", "28 Sep" this year, otherwise "28 Sep 2024".
 *
 * @param now Reference time, injectable for tests.
 */
internal fun formatDate(ms: Long, now: Long = System.currentTimeMillis()): String {
    val today = Calendar.getInstance().apply { timeInMillis = now; set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
    if (ms >= today) return Calendar.getInstance().apply { timeInMillis = ms }.let { String.format(Locale.US, "%02d:%02d", it.get(Calendar.HOUR_OF_DAY), it.get(Calendar.MINUTE)) }
    if (ms >= today - DAY_MS) return "Yesterday"
    return dayMonth(ms, now)
}

/**
 * Coarse age label: "just now", "4 min ago", "3 h ago", "2 d ago", then the date after a week.
 *
 * @param now Reference time, injectable for tests.
 */
internal fun timeAgo(at: Long, now: Long = System.currentTimeMillis()): String {
    val minutes = ((now - at) / 60_000.0).roundToLong()
    if (minutes < 1) return "just now"
    if (minutes < 60) return "$minutes min ago"
    val hours = (minutes / 60.0).roundToLong()
    if (hours < 24) return "$hours h ago"
    val days = (hours / 24.0).roundToLong()
    return if (days <= 7) "$days d ago" else dayMonth(at, now)
}

/** "28 Sep", with the year when it is not the current one ("28 Sep 2024"). */
private fun dayMonth(ms: Long, now: Long): String {
    val date = Calendar.getInstance().apply { timeInMillis = ms }
    val year = Calendar.getInstance().apply { timeInMillis = now }.get(Calendar.YEAR)
    val base = "${date.get(Calendar.DAY_OF_MONTH)} ${MONTHS[date.get(Calendar.MONTH)]}"
    return if (date.get(Calendar.YEAR) == year) base else "$base ${date.get(Calendar.YEAR)}"
}

/** Long date and time for the details sheet: "1 Oct 2026, 09:14". */
internal fun formatDateTime(ms: Long): String = Calendar.getInstance().apply { timeInMillis = ms }.let {
    String.format(Locale.US, "%d %s %d, %02d:%02d", it.get(Calendar.DAY_OF_MONTH), MONTHS[it.get(Calendar.MONTH)], it.get(Calendar.YEAR), it.get(Calendar.HOUR_OF_DAY), it.get(Calendar.MINUTE))
}

/**
 * A folder path for people: the primary storage root reads as "Internal" ("Internal/Download").
 * @param root The primary storage root to replace.
 */
internal fun displayPath(path: String, root: String = AppServices.files.root): String =
    if (path == root || path.startsWith("$root/")) "Internal" + path.removePrefix(root) else path
