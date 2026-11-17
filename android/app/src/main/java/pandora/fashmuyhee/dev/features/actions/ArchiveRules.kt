package pandora.fashmuyhee.dev.features.actions

import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.HintTone

/** Compression level names, 0 Store to 3 Max. */
internal val LEVEL_NAMES = listOf("Store", "Fast", "Normal", "Max")
/** Shortest password the Compress sheet accepts. */
internal const val PASSWORD_MIN = 6
/** Password length the Compress sheet calls strong. */
internal const val PASSWORD_STRONG = 10
/** Formats the Compress sheet offers, in order, with their labels and extensions. */
internal val ARCHIVE_FORMATS = listOf(Triple(ArchiveFormat.ZIP, "ZIP", ".zip"), Triple(ArchiveFormat._7Z, "7z", ".7z"), Triple(ArchiveFormat.TAR_GZ, "TAR.GZ", ".tar.gz"))

/** A verdict line under a field. @property ok The form can be submitted with this value. */
internal data class FieldCheck(val tone: HintTone, val message: String, val ok: Boolean)

/** Extension the format adds: ".zip", ".7z" or ".tar.gz". */
internal fun formatExt(format: ArchiveFormat): String = ARCHIVE_FORMATS.first { it.first == format }.third

/** Suggested archive name: the one item's name without its extension, else the folder's name. */
internal fun defaultArchiveName(items: List<FileItem>, folderName: String): String {
    val only = items.singleOrNull() ?: return folderName.ifBlank { "Archive" }
    val dot = if (only.directory) -1 else only.name.lastIndexOf('.')
    return if (dot > 0) only.name.take(dot) else only.name
}

/**
 * Checks the archive name against name rules and what is already in the folder.
 *
 * @param where Folder label for the OK message ("Internal / Download").
 */
internal fun checkArchiveName(name: String, ext: String, existing: Collection<String>, where: String): FieldCheck {
    if (name.isBlank()) return FieldCheck(HintTone.BAD, "Give the archive a name", false)
    val check = checkName(name.trim() + ext, existing, false)
    return if (check.ok) FieldCheck(HintTone.OK, "Saved in $where", true) else FieldCheck(HintTone.BAD, check.message, false)
}

/** Password strength for an encrypted archive: too short (blocks), OK, or strong. */
internal fun checkPassword(password: String): FieldCheck = when {
    password.length < PASSWORD_MIN -> FieldCheck(HintTone.BAD, "Use at least $PASSWORD_MIN characters", false)
    password.length < PASSWORD_STRONG -> FieldCheck(HintTone.WARN, "OK · longer is stronger", true)
    else -> FieldCheck(HintTone.OK, "Strong password", true)
}

/**
 * Rough archive size for the estimate card. Photos, video, audio, apps, archives and folders
 * barely shrink; documents and other files do.
 *
 * @param sized Items with their byte totals (folders: everything inside, when known).
 */
internal fun estimateArchiveBytes(sized: List<Pair<FileItem, Long>>, level: Int, format: ArchiveFormat): Double {
    val (text, media) = sized.partition { (item, _) -> !item.directory && item.kind in setOf("doc", "sheet", "other") }
    val textBytes = text.sumOf { it.second }.toDouble()
    val mediaBytes = media.sumOf { it.second }.toDouble()
    if (level == 0) return textBytes + mediaBytes
    val bonus = if (format == ArchiveFormat._7Z) .03 else 0.0
    return mediaBytes * (listOf(1.0, .97, .96, .95)[level] - bonus / 3) + textBytes * (listOf(1.0, .45, .35, .3)[level] - bonus)
}

/** Archive file name without its archive extension ("photos.tar.gz" becomes "photos"). */
internal fun archiveStem(name: String): String = name.replace(Regex("\\.(tar\\.(gz|bz2|xz)|tgz|tbz2?|txz|zip|7z|tar|gz)$", RegexOption.IGNORE_CASE), "").ifEmpty { name }

/** "ZIP · Deflate", "7z · AES-256", "TAR.GZ". */
internal fun formatChip(info: ArchiveInfo): String {
    val format = if (info.format == "7z") "7z" else info.format.uppercase()
    val detail = info.encryption.ifBlank { if (info.format == "zip" || info.format == "7z") info.method else "" }
    return if (detail.isBlank()) format else "$format · $detail"
}

/** Entry, file and folder counts for the Extract sheet's tiles; folders implied by file paths count too. */
internal fun archiveCounts(entries: List<ArchiveEntry>): Triple<Int, Int, Int> {
    val folders = mutableSetOf<String>()
    var files = 0
    for (entry in entries) {
        if (entry.path.isBlank()) continue
        if (entry.isDirectory) folders += entry.path else files++
        var parent = entry.path.substringBeforeLast('/', "")
        while (parent.isNotEmpty()) { folders += parent; parent = parent.substringBeforeLast('/', "") }
    }
    return Triple(files + folders.size, files, folders.size)
}

/** Whether [path] is one of the [picked] archive paths or inside a picked folder; everything matches when none are picked. */
internal fun isPicked(path: String, picked: Set<String>): Boolean {
    if (picked.isEmpty()) return true
    val clean = path.trim('/')
    return picked.any { val p = it.trim('/'); p.isNotEmpty() && (clean == p || clean.startsWith("$p/")) }
}

/**
 * The picked paths that sit under the top-level name [top], so a per-name clash choice extracts only
 * what was picked; with nothing picked, the whole top-level name.
 */
internal fun pickedUnder(top: String, picked: Set<String>): List<String> =
    if (picked.isEmpty()) listOf(top) else picked.filter { it.trim('/').substringBefore('/') == top }

/** Top-level names extraction would create, to count clashes at a destination. */
internal fun topLevelNames(entries: List<ArchiveEntry>): List<String> = entries.mapNotNull { it.path.substringBefore('/').ifBlank { null } }.distinct()

/**
 * Line under the clash policy saying what will happen to names that are taken.
 *
 * @param policy "ask", "skip", "replace" or "keep".
 * @param clashes Items that already exist at the destination (0 for a new folder).
 */
internal fun policyNote(policy: String, clashes: Int): String = when {
    clashes == 0 -> "Nothing there has the same name, so nothing gets overwritten"
    policy == "ask" -> if (clashes == 1) "One name is taken: pick what happens to it below" else "$clashes names are taken: pick what happens to each below"
    policy == "skip" -> "${plural(clashes, "item")} already there stay as they are"
    policy == "replace" -> "${plural(clashes, "item")} already there will be overwritten"
    else -> "${if (clashes == 1) "The copy gets" else "Copies get"} \" (2)\" added to the name"
}

/** Progress of a task from 0 to 1, by bytes, or by entries when there are no bytes. */
internal fun taskFraction(task: ArchiveTask?): Float = when {
    task == null -> 0f
    task.bytesTotal > 0 -> (task.bytesDone / task.bytesTotal).toFloat().coerceIn(0f, 1f)
    task.entriesTotal > 0 -> (task.entriesDone / task.entriesTotal).toFloat()
    else -> 0f
}

/** What a failed archive task's error code means to the user. */
internal fun taskErrorMessage(code: String): String = when (code) {
    "wrongPassword" -> "Wrong password"
    "needsPassword" -> "This archive needs a password"
    "exists" -> "An archive with that name already exists"
    "space" -> "Not enough free space"
    "unsupported" -> "Pandora can't open this kind of archive"
    else -> "Couldn't read or write the files"
}
