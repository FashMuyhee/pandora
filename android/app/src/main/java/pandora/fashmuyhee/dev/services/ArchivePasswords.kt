package pandora.fashmuyhee.dev.services

/**
 * Archive passwords that worked, by archive path, held in memory only and gone when the process ends.
 * The archive browser and the Extract sheet share it, so unlocking once covers both.
 */
internal object ArchivePasswords {
    private val passwords = java.util.concurrent.ConcurrentHashMap<String, String>()

    /** Remembers [password] for [path]; an empty password forgets it. */
    fun remember(path: String, password: String) { if (password.isEmpty()) passwords.remove(path) else passwords[path] = password }

    /** @return The remembered password for [path], or "" when none is remembered. */
    fun remembered(path: String): String = passwords[path].orEmpty()
}
