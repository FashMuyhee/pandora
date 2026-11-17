package pandora.fashmuyhee.dev.features.tools

import pandora.fashmuyhee.dev.files.FileItem

/** A folder with everything inside it. */
internal data class FolderSize(val path: String, val bytes: Long, val files: Int)

/** Share of a folder's space that, sitting in one subfolder, makes that subfolder the better answer. */
private const val DOMINANT = 0.7

/**
 * The folders where space actually sits, largest first: a folder whose space is mostly (70%+) in
 * one subfolder gives way to that subfolder, and no folder is listed with one inside it.
 * Pandora's own trash is left out.
 *
 * @param root Folder to look under, usually internal storage.
 */
internal fun biggestFolders(entries: List<FileItem>, root: String, limit: Int): List<FolderSize> {
    val base = root.trimEnd('/')
    val bytes = HashMap<String, Long>(); val files = HashMap<String, Int>(); val children = HashMap<String, MutableSet<String>>()
    entries.forEach { item ->
        if (item.directory || !item.path.startsWith("$base/") || item.path.startsWith("$base/.Pandora/")) return@forEach
        var folder = item.path.substringBeforeLast('/')
        while (folder.length > base.length) {
            bytes[folder] = (bytes[folder] ?: 0L) + item.size; files[folder] = (files[folder] ?: 0) + 1
            val parent = folder.substringBeforeLast('/')
            children.getOrPut(parent) { mutableSetOf() }.add(folder)
            folder = parent
        }
    }
    fun settle(folder: String): String {
        val own = bytes[folder] ?: return folder
        val top = children[folder]?.maxByOrNull { bytes[it] ?: 0L } ?: return folder
        return if ((bytes[top] ?: 0L) >= own * DOMINANT) settle(top) else folder
    }
    return (children[base] ?: emptySet<String>()).map(::settle).distinct()
        .map { FolderSize(it, bytes[it] ?: 0L, files[it] ?: 0) }.filter { it.bytes > 0 }.sortedByDescending { it.bytes }.take(limit)
}
