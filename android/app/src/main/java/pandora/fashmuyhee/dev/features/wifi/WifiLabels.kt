package pandora.fashmuyhee.dev.features.wifi

import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.services.WifiLogItem

/** "Chrome on Windows" from a browser's user agent. */
internal fun browserName(agent: String): String {
    val browser = when { "Edg/" in agent -> "Edge"; "OPR/" in agent -> "Opera"; "Firefox/" in agent -> "Firefox"; "Chrome/" in agent -> "Chrome"; "Safari/" in agent -> "Safari"; else -> "A browser" }
    val system = when { "iPhone" in agent || "iPad" in agent -> "iPhone"; "Android" in agent -> "Android"; "Mac OS X" in agent || "Macintosh" in agent -> "Mac"; "Windows" in agent -> "Windows"; "CrOS" in agent -> "Chromebook"; "Linux" in agent -> "Linux"; else -> "" }
    return if (system.isNotEmpty()) "$browser on $system" else browser
}

/** How long a browser has been connected: "just now", "4 min", "1 h 5 min". */
internal fun connectedFor(sinceMs: Double, now: Long = System.currentTimeMillis()): String {
    val minutes = ((now - sinceMs) / 60_000).toLong().coerceAtLeast(0)
    return if (minutes < 1) "just now" else if (minutes < 60) "$minutes min" else "${minutes / 60} h ${minutes % 60} min"
}

/** Status line of an activity row: progress, failure, or "Received · 2 MB". */
internal fun logMeta(item: WifiLogItem): String = when (item.state) {
    "active" -> if (item.total > 0) "${(item.bytes / item.total * 100).toInt()}%" else formatBytes(item.bytes)
    "failed" -> if (item.upload) "Upload failed" else "Download stopped"
    // An upload goes from the browser to this phone, which "received" it.
    else -> "${if (item.upload) "Received" else "Sent"} · ${formatBytes(item.total)}"
}

/** "123 456", or dashes while the server is stopped. */
internal fun spacedPin(pin: String) = if (pin.isNotEmpty()) "${pin.take(3)} ${pin.drop(3)}" else "––– –––"
