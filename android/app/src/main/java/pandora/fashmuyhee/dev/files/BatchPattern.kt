package pandora.fashmuyhee.dev.files

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Existing batch-rename token and find/replace settings. */
internal data class BatchPattern(val pattern: String, val start: Int = 1, val find: String = "", val replace: String = "", val keepExtension: Boolean = true)

/** Expands original-name, padded-number, modified-date and extension tokens before find/replace. */
internal fun applyBatchPattern(item: FileItem, index: Int, options: BatchPattern): String {
    val dot = if (item.directory) -1 else item.name.lastIndexOf('.').takeIf { it > 0 } ?: -1
    val extension = if (dot < 0) "" else item.name.substring(dot + 1)
    val stem = if (dot < 0) item.name else item.name.take(dot)
    var name = Regex("\\{n(?::(\\d+))?}").replace(options.pattern) { match ->
        (options.start + index).toString().padStart(match.groupValues[1].toIntOrNull()?.coerceIn(1, 40) ?: 1, '0')
    }.replace("{name}", stem)
    name = Regex("\\{date(?::([^}]*))?}").replace(name) { match ->
        val format = match.groupValues[1].ifBlank { "yyyyMMdd" }
        runCatching { SimpleDateFormat(format, Locale.getDefault()).format(Date(item.modified)) }.getOrDefault("")
    }.replace("{ext}", extension)
    if (options.find.isNotEmpty()) name = name.replace(options.find, options.replace)
    return if (options.keepExtension && !options.pattern.contains("{ext}") && extension.isNotBlank()) "$name.$extension" else name
}
