package pandora.fashmuyhee.dev.files

import java.io.File
import java.nio.file.Files
import java.util.Locale

/** A native file or SAF document, identified by its full path or content URI. */
internal data class FileItem(
    val path: String,
    val name: String,
    val directory: Boolean = false,
    val size: Long = 0,
    val modified: Long = 0,
    val children: Int = -1,
    val created: Long = modified,
) {
    val kind: String get() = if (directory) "folder" else kindOf(name)
    val category: String get() = when (kind) { "image" -> "photos"; "video" -> "videos"; "audio" -> "audio"; "apk" -> "apps"; "archive" -> "archives"; "doc", "pdf", "sheet" -> "documents"; else -> "other" }
}

/** Maps existing supported extensions to Pandora's file icon and viewer families. */
internal fun kindOf(name: String): String = when (name.substringAfterLast('.', "").lowercase(Locale.ROOT)) {
    "jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "bmp", "avif", "svg", "tif", "tiff", "dng" -> "image"
    "mp4", "mkv", "mov", "webm", "3gp", "m4v", "avi", "ts", "mpeg", "mpg" -> "video"
    "mp3", "m4a", "aac", "flac", "ogg", "opus", "wav", "wma", "aiff", "amr" -> "audio"
    "pdf" -> "pdf"
    "xls", "xlsx", "csv", "ods", "tsv" -> "sheet"
    "apk", "apks", "xapk", "aab" -> "apk"
    "zip", "7z", "tar", "gz", "tgz", "bz2", "xz", "tbz2", "txz" -> "archive"
    "txt", "md", "json", "xml", "html", "htm", "css", "js", "jsx", "ts", "tsx", "kt", "java", "py", "c", "cpp", "h", "yaml", "yml", "sh", "log", "ini", "conf", "toml", "sql", "doc", "docx", "odt", "rtf", "ppt", "pptx", "epub", "srt", "vtt" -> "doc"
    else -> "other"
}

/** Reads one filesystem entry without following directory symlinks during recursive walks. */
internal fun fileItem(file: File, countChildren: Boolean = false): FileItem = FileItem(file.path, file.name, file.isDirectory, if (file.isFile) file.length() else 0L, file.lastModified(), if (countChildren && file.isDirectory) file.list()?.size ?: -1 else -1)

/** Rejects names that Android, archive writers and Windows-compatible volumes cannot represent. */
internal fun validName(name: String): Boolean = name.isNotBlank() && name !in setOf(".", "..") && name.last() !in setOf('.', ' ') && name.none { it.code < 32 || it in "/\\:*?\"<>|" }

/** Finds a collision-free sibling path without overwriting an existing entry. */
internal fun availableFile(parent: File, name: String, directory: Boolean = false): File {
    var result = File(parent, name)
    val dot = if (directory) -1 else name.lastIndexOf('.').takeIf { it > 0 } ?: -1
    val stem = if (dot < 0) name else name.take(dot)
    val extension = if (dot < 0) "" else name.substring(dot)
    var n = 1
    while (result.exists()) result = File(parent, "$stem (${n++})$extension")
    return result
}

/** Visits real descendants once; symlink directories never escape the selected tree. */
internal fun walkFiles(root: File, skipPrivate: Boolean = true): Sequence<File> = sequence {
    val stack = ArrayDeque<File>()
    stack.add(root)
    while (stack.isNotEmpty()) {
        val file = stack.removeLast()
        if (Files.isSymbolicLink(file.toPath())) continue
        if (file != root && skipPrivate && (file.name == ".Pandora" || file.path.endsWith("/Android/data") || file.path.endsWith("/Android/obb"))) continue
        yield(file)
        if (file.isDirectory) file.listFiles()?.forEach { stack.add(it) }
    }
}
