package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.os.StatFs
import java.io.File
import java.io.InputStream

/** Extracts archives (any format `ArchiveReader` reads) with progress, cancel and a name-clash policy. */
internal object ArchiveExtractor {
  // Unfinished files carry this suffix, like Pandora's copies, so nothing half-written looks done.
  private const val PART = ".pandora-part"

  fun run(spec: ExtractSpec, task: ArchiveProgress): String {
    val info = ArchiveReader.inspect(spec.archive, spec.password)
    when (info.status) {
      ArchiveStatus.OK -> Unit
      ArchiveStatus.NEEDSPASSWORD -> throw TaskFailure("needsPassword")
      ArchiveStatus.WRONGPASSWORD -> throw TaskFailure("wrongPassword")
      ArchiveStatus.UNSUPPORTED -> throw TaskFailure("unsupported")
      ArchiveStatus.UNREADABLE -> throw TaskFailure("io")
    }
    val selected = spec.entries.map { it.trim('/') }.filter { it.isNotEmpty() }
    val wanted = { path: String -> selected.isEmpty() || selected.any { path == it || path.startsWith("$it/") } }
    val files = info.entries.filter { !it.isDirectory && wanted(it.path) }
    val bytes = files.sumOf { it.size.toLong() }
    task.totals(files.size.toLong(), bytes)

    val parent = File(spec.parent)
    if (!parent.isDirectory) throw TaskFailure("io")
    if (StatFs(parent.path).availableBytes < bytes) throw TaskFailure("space")
    val newFolder = spec.folderName.isNotBlank()
    val dest = if (newFolder) freeFile(parent, spec.folderName.trim(), true) else parent
    if (newFolder && !dest.mkdirs()) throw TaskFailure("io")

    try {
      val root = dest.canonicalPath + File.separator
      ArchiveReader.forEachEntry(spec.archive, spec.password) { entry, content ->
        if (task.cancelled) throw TaskCancelled()
        if (!wanted(entry.path)) return@forEachEntry
        val target = File(dest, entry.path)
        // Zip-slip: "../" or absolute names must never land outside the destination.
        if (!target.canonicalPath.startsWith(root)) {
          if (!entry.isDirectory) task.skip()
          return@forEachEntry
        }
        if (entry.isDirectory || content == null) {
          target.mkdirs()
          return@forEachEntry
        }
        writeFile(target, entry, content, spec.policy, task)
      }
    } catch (e: Throwable) {
      // A cancelled or failed extraction into its own folder leaves nothing behind.
      if (newFolder) dest.deleteRecursively()
      throw e
    }
    return dest.path
  }

  private fun writeFile(target: File, entry: ArchiveEntry, content: InputStream, policy: ConflictPolicy, task: ArchiveProgress) {
    task.startEntry(target.name)
    var out = target
    if (out.exists()) {
      when (policy) {
        ConflictPolicy.SKIP -> return task.skip()
        ConflictPolicy.REPLACE -> if (out.isDirectory) return task.skip()
        ConflictPolicy.KEEPBOTH -> out = freeFile(out.parentFile!!, out.name, false)
      }
    }
    out.parentFile?.mkdirs()
    val part = File(out.path + PART)
    try {
      part.outputStream().buffered(IO_BUFFER_BYTES).use { task.copy(content, it) }
      if (out.exists() && !out.delete()) throw TaskFailure("io")
      if (!part.renameTo(out)) throw TaskFailure("io")
    } catch (e: Throwable) {
      part.delete()
      throw e
    }
    if (entry.modifiedMs > 0) out.setLastModified(entry.modifiedMs.toLong())
    task.entryDone()
  }
}
