package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import java.io.File
import java.io.InputStream
import java.io.OutputStream

/** Thrown inside a task when the user cancelled it. */
internal class TaskCancelled : Exception()

/** Thrown inside a task with the error code JS shows ("wrongPassword", "space", "io"…). */
internal class TaskFailure(val code: String) : Exception(code)

/** Progress of one extraction or compression, written by its worker thread and polled from JS. */
internal class ArchiveProgress(
  /** Notification title, e.g. "Extracting photos.zip". */
  val label: String,
) {
  @Volatile var cancelled = false
  private val lock = Any()
  private var state = TaskState.RUNNING
  private var entriesDone = 0L
  private var entriesTotal = 0L
  private var bytesDone = 0L
  private var bytesTotal = 0L
  private var currentName = ""
  private var outputPath = ""
  private var skipped = 0L
  private var error = ""

  val finished: Boolean
    get() = synchronized(lock) { state != TaskState.RUNNING }

  /** 0–1 by bytes (by entries when there are no bytes). */
  val fraction: Double
    get() = synchronized(lock) {
      when {
        bytesTotal > 0 -> bytesDone.toDouble() / bytesTotal
        entriesTotal > 0 -> entriesDone.toDouble() / entriesTotal
        else -> 0.0
      }
    }

  fun totals(entries: Long, bytes: Long) {
    synchronized(lock) {
      entriesTotal = entries
      bytesTotal = bytes
    }
  }

  fun startEntry(name: String) {
    synchronized(lock) { currentName = name }
  }

  fun entryDone() {
    synchronized(lock) { entriesDone++ }
  }

  fun skip() {
    synchronized(lock) {
      skipped++
      entriesDone++
    }
  }

  fun addBytes(n: Long) {
    synchronized(lock) { bytesDone += n }
    if (cancelled) throw TaskCancelled()
  }

  fun finish(state: TaskState, output: String = "", error: String = "") {
    synchronized(lock) {
      this.state = state
      this.outputPath = output
      this.error = error
      currentName = ""
      if (state == TaskState.DONE) bytesDone = bytesTotal
    }
  }

  fun snapshot(): ArchiveTask = synchronized(lock) {
    ArchiveTask(state, entriesDone.toDouble(), entriesTotal.toDouble(), bytesDone.toDouble(), bytesTotal.toDouble(), currentName, outputPath, skipped.toDouble(), error)
  }

  /** Copies a stream in 1 MiB steps, counting bytes and stopping when cancelled. */
  fun copy(input: InputStream, output: OutputStream) {
    val buffer = ByteArray(IO_BUFFER_BYTES)
    while (true) {
      val n = input.read(buffer)
      if (n < 0) break
      output.write(buffer, 0, n)
      addBytes(n.toLong())
    }
  }
}


/**
 * Copy buffer for files on shared storage. Every write there is a FUSE round trip: writing
 * 256 MB in 1 MiB steps took ~1.4-2.0 s on a Pixel 8, in 64 KB steps ~2.2-2.8 s.
 */
internal const val IO_BUFFER_BYTES = 1 shl 20

/** Running and recently finished archive tasks, by id. */
internal object ArchiveTasks {
  // Finished tasks kept (oldest dropped first) so a screen can read a result after it remounts.
  private const val KEEP_FINISHED = 8
  private val tasks = LinkedHashMap<String, ArchiveProgress>()
  private var next = 1L

  /**
   * Runs `work` on its own thread; it returns the output path or throws. The archive service
   * keeps the process alive (with a progress notification) while any task runs.
   */
  fun start(context: Context, prefix: String, label: String, work: (ArchiveProgress) -> String): String {
    val task = ArchiveProgress(label)
    val id = synchronized(tasks) {
      val id = "$prefix${next++}"
      tasks[id] = task
      prune()
      id
    }
    Thread({
      try {
        task.finish(TaskState.DONE, work(task))
      } catch (e: TaskCancelled) {
        task.finish(TaskState.CANCELLED)
      } catch (e: TaskFailure) {
        task.finish(TaskState.FAILED, error = e.code)
      } catch (e: Throwable) {
        task.finish(TaskState.FAILED, error = ArchiveReader.errorCodeOf(e))
      }
    }, "pandora-archive").start()
    ArchiveService.start(context)
    return id
  }

  /** Tasks still running, oldest first, with their ids. */
  fun running(): List<Pair<String, ArchiveProgress>> = synchronized(tasks) { tasks.entries.filter { !it.value.finished }.map { it.key to it.value } }

  fun get(id: String): ArchiveProgress? = synchronized(tasks) { tasks[id] }

  /** Retained tasks in newest-first order for the native Operations screen. */
  fun all(): List<Pair<String, ArchiveProgress>> = synchronized(tasks) {
    tasks.entries.map { it.key to it.value }.asReversed()
  }

  private fun prune() {
    var finished = tasks.values.count { it.finished }
    val it = tasks.entries.iterator()
    while (finished > KEEP_FINISHED && it.hasNext()) {
      if (it.next().value.finished) {
        it.remove()
        finished--
      }
    }
  }
}

/** `name`, or `name (2)`, `name (3)`… (before the extension for files) when it is taken. */
internal fun freeFile(parent: File, name: String, isFolder: Boolean): File {
  var candidate = File(parent, name)
  if (!candidate.exists()) return candidate
  val dot = if (isFolder) -1 else name.lastIndexOf('.')
  val stem = if (dot > 0) name.substring(0, dot) else name
  val ext = if (dot > 0) name.substring(dot) else ""
  var n = 2
  while (candidate.exists()) candidate = File(parent, "$stem (${n++})$ext")
  return candidate
}
