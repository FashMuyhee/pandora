package pandora.fashmuyhee.dev.files

import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import java.io.File
import java.io.RandomAccessFile
import java.security.MessageDigest

/** Confirmed identical files; the oldest visible copy is kept by default. */
internal data class DuplicateGroup(val digest: String, val files: List<FileItem>)

/** Samples same-size files before computing full SHA-256, checking cancellation between reads. */
internal suspend fun findDuplicates(entries: List<FileItem>, progress: (Int, Int) -> Unit): List<DuplicateGroup> {
    val sized = entries.filter { it.size >= 100_000 && !it.path.contains("/Android/") }.groupBy { it.size }.values.filter { it.size > 1 }
    val candidates = sized.flatten()
    val sampled = mutableMapOf<String, MutableList<FileItem>>()
    for ((i, item) in candidates.withIndex()) {
        currentCoroutineContext().ensureActive()
        runCatching {
            val digest = MessageDigest.getInstance("SHA-256")
            RandomAccessFile(item.path, "r").use { input ->
                for (offset in listOf(0L, item.size / 2, (item.size - 4096).coerceAtLeast(0))) {
                    input.seek(offset)
                    val buffer = ByteArray(4096)
                    val count = input.read(buffer)
                    if (count > 0) digest.update(buffer, 0, count)
                }
            }
            val key = "${item.size}:" + digest.digest().joinToString("") { "%02x".format(it) }
            sampled.getOrPut(key) { mutableListOf() }.add(item)
        }
        progress(i + 1, candidates.size)
    }
    val hashes = mutableMapOf<String, MutableList<FileItem>>()
    for (item in sampled.values.filter { it.size > 1 }.flatten()) {
        currentCoroutineContext().ensureActive()
        val digest = MessageDigest.getInstance("SHA-256")
        runCatching {
            File(item.path).inputStream().use { input ->
                val buffer = ByteArray(1 shl 20)
                while (true) {
                    currentCoroutineContext().ensureActive()
                    val count = input.read(buffer)
                    if (count < 0) break
                    digest.update(buffer, 0, count)
                }
            }
            val hash = digest.digest().joinToString("") { "%02x".format(it) }
            hashes.getOrPut(hash) { mutableListOf() }.add(item)
        }.onFailure { currentCoroutineContext().ensureActive() }
    }
    return hashes.filter { it.value.size > 1 }.map { (hash, files) -> DuplicateGroup(hash, files.sortedWith(compareBy<FileItem> { it.path.split('/').any { part -> part.startsWith('.') } }.thenBy { it.modified })) }
}
