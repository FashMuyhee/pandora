package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R
import android.content.Context
import pandora.fashmuyhee.dev.AppServices

import java.io.File

/** Archive browsing, extraction and compression for JS (Archives spec). */
internal class Archives(private val context: Context) {

  fun inspect(path: String, password: String): NativeTask<ArchiveInfo> = NativeTask.async { ArchiveReader.inspect(path, password) }

  fun startExtract(spec: ExtractSpec): String =
    ArchiveTasks.start(context, "x-", "Extracting ${File(spec.archive).name}") { ArchiveExtractor.run(spec, it) }

  fun startCompress(spec: CompressSpec): String =
    ArchiveTasks.start(context, "c-", "Compressing ${File(spec.destination).name}") { ArchiveWriter.run(spec, it) }

  fun getTask(taskId: String): ArchiveTask? = ArchiveTasks.get(taskId)?.snapshot()

  fun cancelTask(taskId: String) {
    ArchiveTasks.get(taskId)?.cancelled = true
  }
}
