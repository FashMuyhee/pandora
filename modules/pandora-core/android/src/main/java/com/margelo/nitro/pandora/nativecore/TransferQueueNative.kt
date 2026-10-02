package com.margelo.nitro.pandora.nativecore

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip

/** The job the notification shows, parsed from the native snapshot. */
data class QueueSnapshot(
  val id: String,
  /** 0 queued, 1 running, 2 paused. */
  val state: Int,
  val isMove: Boolean,
  val title: String,
  val to: String,
  val bytesDone: Long,
  val bytesTotal: Long,
  val filesDone: Int,
  val filesTotal: Int,
  /** Other unfinished jobs behind it. */
  val waiting: Int,
) {
  val paused: Boolean get() = state == 2

  /** Several files are shown as a file count; a single file by its bytes. */
  val countsFiles: Boolean get() = filesTotal > 1 || bytesTotal == 0L

  /** 0–1, by files when they're what the notification counts, otherwise by bytes. */
  val fraction: Float
    get() = when {
      countsFiles && filesTotal > 0 -> (filesDone.toFloat() / filesTotal).coerceIn(0f, 1f)
      bytesTotal > 0 -> (bytesDone.toFloat() / bytesTotal).coerceIn(0f, 1f)
      else -> 0f
    }
}

/** JNI bridge to the C++ transfer queue (see TransferQueueJni.cpp). */
@DoNotStrip
@Keep
object TransferQueueNative {
  init {
    System.loadLibrary("PandoraCore")
  }

  @JvmStatic external fun snapshot(): String
  @JvmStatic external fun pause(id: String)
  @JvmStatic external fun resume(id: String)
  @JvmStatic external fun cancel(id: String)

  /** The current job, or null when the queue has nothing unfinished. */
  fun current(): QueueSnapshot? {
    val raw = snapshot()
    if (raw.isEmpty()) return null
    val f = raw.split('\u001f')
    if (f.size < 10) return null
    return QueueSnapshot(
      id = f[0],
      state = f[1].toInt(),
      isMove = f[2] == "1",
      title = f[3],
      to = f[4],
      bytesDone = f[5].toLong(),
      bytesTotal = f[6].toLong(),
      filesDone = f[7].toInt(),
      filesTotal = f[8].toInt(),
      waiting = f[9].toInt(),
    )
  }
}
