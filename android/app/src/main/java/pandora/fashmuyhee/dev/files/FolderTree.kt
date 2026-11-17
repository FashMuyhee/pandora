package pandora.fashmuyhee.dev.files

/**
 * One visible row of the destination picker's folder tree.
 *
 * @property depth Nesting below the volume root (0 is the top level).
 * @property count Items inside, or -1 when unknown.
 */
internal data class TreeRow(val path: String, val name: String, val depth: Int, val count: Int, val expandable: Boolean, val expanded: Boolean)

/**
 * Flattens the loaded part of a folder tree into visible rows, depth-first.
 *
 * @param children Loaded subfolders per folder path.
 * @param expanded Folders whose children are shown.
 * @return Rows in display order.
 */
internal fun flattenTree(root: String, children: Map<String, List<FileItem>>, expanded: Set<String>): List<TreeRow> {
    val rows = mutableListOf<TreeRow>()
    fun visit(folder: String, depth: Int) {
        for (item in children[folder].orEmpty()) {
            val open = item.path in expanded
            rows += TreeRow(item.path, item.name, depth, item.children, item.children != 0, open)
            if (open) visit(item.path, depth + 1)
        }
    }
    visit(root, 0)
    return rows
}

/**
 * Folders between a volume root and [path], outermost first, excluding the root and [path]
 * itself, so the tree can be expanded to reveal it.
 */
internal fun ancestorsOf(root: String, path: String): List<String> {
    if (!path.startsWith("$root/")) return emptyList()
    val parts = path.removePrefix("$root/").split('/').dropLast(1)
    return parts.runningFold(root) { acc, part -> "$acc/$part" }.drop(1)
}

/**
 * Why the clipboard can't go into [folder], if it can't.
 *
 * @param from Folder the items came from.
 * @return A short reason, or null when the destination works.
 */
internal fun destinationProblem(items: List<FileItem>, move: Boolean, from: String, folder: String): String? {
    if (move && from == folder) return "Already in this folder"
    if (items.any { it.directory && (folder == it.path || folder.startsWith(it.path + "/")) }) return "A folder can’t go inside itself"
    return null
}
