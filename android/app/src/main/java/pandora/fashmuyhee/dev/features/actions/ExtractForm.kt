package pandora.fashmuyhee.dev.features.actions

import androidx.compose.runtime.*
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.services.*
import java.io.File

/** The extractor's policy for "skip", "replace" and "keep". */
private fun policyOf(choice: String) = when (choice) { "skip" -> ConflictPolicy.SKIP; "replace" -> ConflictPolicy.REPLACE; else -> ConflictPolicy.KEEPBOTH }

/** Clash policies in the Extract sheet's order, as values and labels. */
internal val EXTRACT_POLICIES = listOf("ask" to "Ask", "skip" to "Skip", "replace" to "Replace", "keep" to "Keep both")

/**
 * State of the Extract sheet: the archive's details (read off the main thread), where to
 * extract, the name-clash policy with per-name choices for "Ask", free space and the password
 * for locked archives.
 *
 * @property target "here", "newFolder" or "chosen".
 * @param picked Archive paths chosen in the archive browser; empty extracts everything.
 */
internal class ExtractForm(val archive: String, private val scope: CoroutineScope, val picked: Set<String> = emptySet()) {
    val here: String = File(archive).parent ?: AppServices.files.root
    val newFolderName = archiveStem(File(archive).name)
    var info by mutableStateOf<ArchiveInfo?>(null); private set
    var password by mutableStateOf(ArchivePasswords.remembered(archive))
    var target by mutableStateOf("newFolder")
    var chosen by mutableStateOf<String?>(null); private set
    var policy by mutableStateOf("ask")
    var choices by mutableStateOf<Map<String, String>>(emptyMap())
    var names by mutableStateOf<Set<String>>(emptySet()); private set

    val parent get() = if (target == "chosen") chosen ?: here else here
    val entries get() = info?.takeIf { it.status == ArchiveStatus.OK }?.entries?.filter { isPicked(it.path, picked) }.orEmpty()
    val counts get() = archiveCounts(entries)
    val needed get() = entries.filter { !it.isDirectory }.sumOf { it.size.toLong() }
    val topNames get() = topLevelNames(entries)
    /** Names the extraction would collide with; none when it goes into a new folder. */
    val clashNames get() = if (target == "newFolder") emptyList() else topNames.filter { it in names }
    val volume get() = AppServices.storage.getVolumes().filter { parent == it.path || parent.startsWith(it.path + "/") }.maxByOrNull { it.path.length }

    init { read(password); listNames(here) }

    /**
     * Reads the archive's details with [pw]; a locked archive reports it needs (or got a wrong) password.
     * A password that works is remembered until Pandora closes, as the original app did.
     */
    fun read(pw: String) = scope.launch {
        val result = runCatching { AppServices.archives.inspect(archive, pw).await() }.getOrNull() ?: ArchiveInfo(ArchiveStatus.UNREADABLE, "", "", "", false, emptyArray(), 0.0)
        if (result.status == ArchiveStatus.OK && pw.isNotEmpty()) ArchivePasswords.remember(archive, pw)
        if (result.status == ArchiveStatus.WRONGPASSWORD && pw == ArchivePasswords.remembered(archive)) ArchivePasswords.remember(archive, "")
        info = result
    }

    private fun listNames(folder: String) = scope.launch { names = withContext(Dispatchers.IO) { File(folder).list()?.toSet().orEmpty() } }

    /** Picks "Here" or "New folder". */
    fun pick(next: String) { target = next; if (next == "here") listNames(here) }

    /** A folder chosen in the destination picker. */
    fun choose(folder: String) { chosen = folder; target = "chosen"; listNames(folder) }

    /** The extraction runs to start: one per chosen policy under "Ask", otherwise one. */
    fun steps(): List<() -> String> {
        val folderName = if (target == "newFolder") newFolderName else ""
        fun spec(entries: List<String>, policy: ConflictPolicy) = ExtractSpec(archive, password, parent, folderName, entries.toTypedArray(), policy)
        if (policy != "ask" || clashNames.isEmpty()) return listOf { AppServices.archives.startExtract(spec(picked.toList(), policyOf(if (policy == "ask") "keep" else policy))) }
        // Names without a clash go in with "keep" (there is nothing to clash with); skipped names are left out.
        return topNames.groupBy { choices[it] ?: "keep" }.filterKeys { it != "skip" }.map { (choice, group) -> { AppServices.archives.startExtract(spec(group.flatMap { pickedUnder(it, picked) }, policyOf(choice))) } }
    }
}
