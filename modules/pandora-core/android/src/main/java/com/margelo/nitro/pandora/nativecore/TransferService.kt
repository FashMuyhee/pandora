package com.margelo.nitro.pandora.nativecore

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.text.format.Formatter
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import java.text.NumberFormat

/**
 * Foreground service that keeps the native transfer queue running while Pandora is in the
 * background (the copy itself runs on a C++ thread; this keeps the process and CPU alive) and
 * shows the current job as a progress notification with Pause / Resume and Cancel. On Android 16+
 * it is a Live Update: promoted to the top of the shade and the lock screen, with a status-bar
 * chip showing the file count ("325/3000").
 * It polls the queue once a second and stops itself when nothing is left.
 */
class TransferService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private var wakeLock: PowerManager.WakeLock? = null
  private val tick = object : Runnable {
    override fun run() {
      if (update()) handler.postDelayed(this, POLL_MS)
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val id = intent?.getStringExtra(EXTRA_JOB)
    when (intent?.action) {
      ACTION_PAUSE -> id?.let(TransferQueueNative::pause)
      ACTION_RESUME -> id?.let(TransferQueueNative::resume)
      ACTION_CANCEL -> id?.let(TransferQueueNative::cancel)
    }
    // startForegroundService() requires startForeground() promptly, even if we stop right away.
    ServiceCompat.startForeground(this, NOTIFICATION_ID, build(TransferQueueNative.current()), foregroundType())
    acquireWakeLock()
    handler.removeCallbacks(tick)
    handler.post(tick)
    return START_NOT_STICKY
  }

  /** Android 15+: dataSync services get a daily time budget; stop cleanly when it runs out. */
  override fun onTimeout(startId: Int, fgsType: Int) = stop()

  override fun onDestroy() {
    handler.removeCallbacks(tick)
    wakeLock?.takeIf { it.isHeld }?.release()
    wakeLock = null
    super.onDestroy()
  }

  /** Refreshes the notification; returns false (and stops) once the queue is idle. */
  private fun update(): Boolean {
    val job = TransferQueueNative.current()
    if (job == null) {
      stop()
      return false
    }
    getSystemService(NotificationManager::class.java).notify(NOTIFICATION_ID, build(job))
    return true
  }

  private fun stop() {
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  private fun build(job: QueueSnapshot?): Notification {
    ensureChannel(this)
    val builder = NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.drawable.pandora_ic_transfer)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setCategory(NotificationCompat.CATEGORY_PROGRESS)
      .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
      .setContentIntent(openApp())
    if (job == null) return builder.setContentTitle("Finishing up").build()

    val verb = if (job.isMove) "Moving" else "Copying"
    val pct = (job.fraction * 100).toInt()
    // Files for anything with more than one; bytes say more about a single big file.
    val amount = if (job.countsFiles) {
      "${count(job.filesDone)} of ${count(job.filesTotal)} files"
    } else {
      "${Formatter.formatShortFileSize(this, job.bytesDone)} of ${Formatter.formatShortFileSize(this, job.bytesTotal)}"
    }
    val status = when (job.state) {
      0 -> "Waiting"
      2 -> "Paused · $pct%"
      else -> "$pct% · $amount"
    }
    val waiting = if (job.waiting > 0) " · ${job.waiting} more queued" else ""
    builder
      .setContentTitle("$verb ${job.title}")
      .setContentText("$status$waiting")
      .setSubText(job.to.substringAfterLast(" / "))
      .setStyle(progressStyle(job))
      .setRequestPromotedOngoing(true)
      .setShortCriticalText(chipText(job, pct))
    if (job.paused) {
      builder.addAction(0, "Resume", action(ACTION_RESUME, job.id, 1))
    } else if (job.state == 1) {
      builder.addAction(0, "Pause", action(ACTION_PAUSE, job.id, 1))
    }
    builder.addAction(0, "Cancel", action(ACTION_CANCEL, job.id, 2))
    return builder.build()
  }

  private fun count(n: Int): String = NumberFormat.getIntegerInstance().format(n)

  /** One segment the length of the bar; ProgressStyle takes its max from the segments. */
  private fun progressStyle(job: QueueSnapshot): NotificationCompat.ProgressStyle =
    NotificationCompat.ProgressStyle()
      .setProgressSegments(listOf(NotificationCompat.ProgressStyle.Segment(PROGRESS_MAX)))
      .setProgress((job.fraction * PROGRESS_MAX).toInt())
      .setProgressIndeterminate(job.state == 0)

  /** Status-bar chip: the chip is narrow, so no thousands separators ("325/3000", "42%"). */
  private fun chipText(job: QueueSnapshot, pct: Int): String = when {
    job.state == 0 -> "Waiting"
    job.countsFiles -> "${job.filesDone}/${job.filesTotal}"
    else -> "$pct%"
  }

  private fun action(name: String, id: String, code: Int): PendingIntent {
    val intent = Intent(this, TransferService::class.java).setAction(name).putExtra(EXTRA_JOB, id)
    return PendingIntent.getService(this, code, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun openApp(): PendingIntent? {
    val launch = packageManager.getLaunchIntentForPackage(packageName) ?: return null
    return PendingIntent.getActivity(this, 0, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun acquireWakeLock() {
    if (wakeLock?.isHeld == true) return
    wakeLock = getSystemService(PowerManager::class.java)
      .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Pandora:transfers")
      .apply { acquire(WAKE_LOCK_MAX_MS) }
  }

  private fun foregroundType(): Int =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC else 0

  companion object {
    private const val CHANNEL_ID = "transfers"
    private const val NOTIFICATION_ID = 4107
    private const val POLL_MS = 1000L
    private const val PROGRESS_MAX = 1000
    private const val WAKE_LOCK_MAX_MS = 6 * 60 * 60 * 1000L
    private const val EXTRA_JOB = "job"
    private const val ACTION_PAUSE = "dev.pandora.transfers.PAUSE"
    private const val ACTION_RESUME = "dev.pandora.transfers.RESUME"
    private const val ACTION_CANCEL = "dev.pandora.transfers.CANCEL"

    /** Starts the service, or wakes it so it picks up newly queued jobs. */
    fun start(context: Context) {
      context.startForegroundService(Intent(context, TransferService::class.java))
    }

    private fun ensureChannel(context: Context) {
      val manager = context.getSystemService(NotificationManager::class.java)
      if (manager.getNotificationChannel(CHANNEL_ID) != null) return
      val channel = NotificationChannel(CHANNEL_ID, "Copies and moves", NotificationManager.IMPORTANCE_LOW)
      channel.description = "Progress of files being copied or moved"
      manager.createNotificationChannel(channel)
    }
  }
}
