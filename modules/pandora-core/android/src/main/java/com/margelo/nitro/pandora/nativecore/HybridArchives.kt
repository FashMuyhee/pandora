package com.margelo.nitro.pandora.nativecore

import androidx.annotation.Keep
import android.content.Context
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import java.io.File

/** Archive browsing, extraction and compression for JS (Archives spec). */
@DoNotStrip
@Keep
class HybridArchives : HybridArchivesSpec() {
  private val context: Context
    get() = NitroModules.applicationContext ?: throw IllegalStateException("React context is not ready")

  override fun inspect(path: String, password: String): Promise<ArchiveInfo> = Promise.async { ArchiveReader.inspect(path, password) }

  override fun startExtract(spec: ExtractSpec): String =
    ArchiveTasks.start(context, "x-", "Extracting ${File(spec.archive).name}") { ArchiveExtractor.run(spec, it) }

  override fun startCompress(spec: CompressSpec): String =
    ArchiveTasks.start(context, "c-", "Compressing ${File(spec.destination).name}") { ArchiveWriter.run(spec, it) }

  override fun getTask(taskId: String): ArchiveTask? = ArchiveTasks.get(taskId)?.snapshot()

  override fun cancelTask(taskId: String) {
    ArchiveTasks.get(taskId)?.cancelled = true
  }
}
