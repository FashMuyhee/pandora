package pandora.fashmuyhee.dev.files

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import pandora.fashmuyhee.dev.data.SettingsStore
import java.io.File
import java.util.UUID
import java.util.concurrent.Executors
import java.util.concurrent.CancellationException

/** One resolved copy or move destination; collisions are decided before enqueuing. */
internal data class TransferItem(val source: String, val destination: String, val replace: Boolean = false)

/** Immutable job snapshot consumed by the Operations UI and foreground notification. */
internal data class TransferJob(
    val id: String, val items: List<TransferItem>, val move: Boolean, val title: String,
    val state: String = "queued", val bytesDone: Long = 0, val bytesTotal: Long = 0,
    val filesDone: Int = 0, val filesTotal: Int = 0, val current: String = "", val error: String = "",
    val started: Long = 0, val finished: Long = 0,
) {
    val fraction get() = if (bytesTotal > 0) (bytesDone.toFloat() / bytesTotal).coerceIn(0f, 1f) else if (state == "done") 1f else 0f
}

/** Ordered Kotlin transfer worker with cooperative pause, cancel and atomic file writes. */
internal class TransferQueue(private val context: Context, private val settings: SettingsStore, private val changed: () -> Unit) {
    private val worker = Executors.newSingleThreadExecutor()
    private val lock = Object()
    private val mutableJobs = MutableStateFlow<List<TransferJob>>(emptyList())
    val jobs = mutableJobs.asStateFlow()
    /** Enqueues already-resolved destinations and starts the background progress service. */
    fun enqueue(items: List<TransferItem>, move: Boolean): String {
        require(items.isNotEmpty())
        val id = UUID.randomUUID().toString()
        updateAll { listOf(TransferJob(id, items, move, "${if (move) "Move" else "Copy"} ${items.size} ${if (items.size == 1) "item" else "items"}")) + it }
        worker.execute { run(id) }
        TransferService.start(context)
        return id
    }
    fun pause(id: String) { update(id) { if (it.state in listOf("queued", "running")) it.copy(state = "paused") else it } }
    fun resume(id: String) { update(id) { if (it.state == "paused") it.copy(state = if (it.started > 0) "running" else "queued") else it }; synchronized(lock) { lock.notifyAll() } }
    fun cancel(id: String) { update(id) { if (it.state in listOf("queued", "running", "paused")) it.copy(state = "cancelled", finished = System.currentTimeMillis()) else it }; synchronized(lock) { lock.notifyAll() } }
    fun remove(id: String) { cancel(id); updateAll { it.filterNot { job -> job.id == id } } }
    private fun snapshot(id: String) = jobs.value.firstOrNull { it.id == id }
    @Synchronized private fun updateAll(change: (List<TransferJob>) -> List<TransferJob>) { mutableJobs.value = change(mutableJobs.value) }
    private fun update(id: String, change: (TransferJob) -> TransferJob) = updateAll { jobs -> jobs.map { if (it.id == id) change(it) else it } }
    private fun checkpoint(id: String) {
        synchronized(lock) {
            while (snapshot(id)?.state == "paused") lock.wait(250)
            if (snapshot(id)?.state == "cancelled" || snapshot(id) == null) throw CancellationException()
        }
    }
    private fun run(id: String) {
        var done = 0L
        var filesDone = 0
        var lastPublish = 0L
        try {
            checkpoint(id)
            val initial = snapshot(id) ?: return
            val all = initial.items.flatMap { walkFiles(File(it.source), false).filter { file -> file.isFile }.toList() }
            update(id) { it.copy(state = "running", started = System.currentTimeMillis(), bytesTotal = all.sumOf { f -> f.length() }, filesTotal = all.size) }
            for (item in initial.items) {
                checkpoint(id)
                val source = File(item.source)
                val destination = File(item.destination)
                require(source.canonicalPath != destination.canonicalPath) { "Source and destination are the same" }
                require(!source.isDirectory || !destination.canonicalPath.startsWith(source.canonicalPath + "/")) { "A folder can't be moved into itself" }
                update(id) { it.copy(current = source.name) }
                val bytes = walkFiles(source, false).filter { it.isFile }.sumOf { it.length() }
                val count = walkFiles(source, false).count { it.isFile }
                val renamed = initial.move && !destination.exists() && source.renameTo(destination)
                if (renamed) done += bytes else {
                    FileMutations.copy(source, destination, item.replace, { amount ->
                        done += amount
                        val now = System.currentTimeMillis()
                        if (now - lastPublish >= 80) { lastPublish = now; update(id) { it.copy(bytesDone = done) } }
                    }, { checkpoint(id) })
                    if (initial.move) check(source.deleteRecursively()) { "Copied ${source.name}, but couldn't remove the original" }
                }
                filesDone += count
                if (initial.move) settings.remap(source.path, destination.path)
                update(id) { it.copy(bytesDone = done, filesDone = filesDone) }
                changed()
            }
            update(id) { it.copy(state = "done", bytesDone = it.bytesTotal, current = "", finished = System.currentTimeMillis()) }
        } catch (_: CancellationException) { update(id) { it.copy(state = "cancelled", current = "", finished = System.currentTimeMillis()) } }
        catch (e: Exception) { update(id) { it.copy(state = "failed", error = e.message ?: "Transfer failed", finished = System.currentTimeMillis()) } }
        finally { changed() }
    }
}
