package pandora.fashmuyhee.dev.files

/** Characters names may not contain, as listed under name fields. */
internal const val FORBIDDEN_CHARS = "/ \\ : * ? \" < > |"

/** Result of checking a proposed name. @property ok Whether the name can be used. */
internal data class NameCheck(val ok: Boolean, val blocked: Boolean, val message: String)

/**
 * Checks a new file or folder name the way the original form did: empty, forbidden characters,
 * trailing space or dot, or an existing sibling (ignoring case).
 *
 * @param existing Names already in the folder, excluding the item being renamed.
 */
internal fun checkName(name: String, existing: Collection<String>, folder: Boolean): NameCheck {
    val trimmed = name.trim()
    if (trimmed.isEmpty()) return NameCheck(false, false, if (folder) "Give the folder a name" else "Give the file a name")
    if (!validName(trimmed)) return NameCheck(false, true, when {
        trimmed.any { it in "/\\:*?\"<>|" } -> "That character is not allowed in names"
        trimmed.last() == ' ' || trimmed.last() == '.' -> "Names cannot end with a space or a dot"
        else -> "That name is not allowed"
    })
    if (existing.any { it.equals(trimmed, ignoreCase = true) }) return NameCheck(false, true, "$trimmed already exists here")
    return NameCheck(true, false, "Looks good")
}
