package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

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
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat

/**
 * Foreground service that keeps compress / extract tasks running while Pandora is in the
 * background, with a progress notification and Cancel. Polls the tasks twice a second and stops
 * itself once none are running.
 */
class ArchiveService : Service() {
  private val handler = Handler(Looper.getMainLooper())
  private val tick = object : Runnable {
    override fun run() {
      if (update()) handler.postDelayed(this, POLL_MS)
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_CANCEL) ArchiveTasks.running().forEach { it.second.cancelled = true }
    // startForegroundService() requires startForeground() promptly, even if we stop right away.
    ServiceCompat.startForeground(this, NOTIFICATION_ID, build(), foregroundType())
    handler.removeCallbacks(tick)
    handler.post(tick)
    return START_NOT_STICKY
  }

  override fun onTimeout(startId: Int, fgsType: Int) = stop()

  override fun onDestroy() {
    handler.removeCallbacks(tick)
    super.onDestroy()
  }

  private fun update(): Boolean {
    if (ArchiveTasks.running().isEmpty()) {
      stop()
      return false
    }
    getSystemService(NotificationManager::class.java).notify(NOTIFICATION_ID, build())
    return true
  }

  private fun stop() {
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  private fun build(): Notification {
    ensureChannel(this)
    val running = ArchiveTasks.running()
    val first = running.firstOrNull()?.second
    val pct = ((first?.fraction ?: 0.0) * 100).toInt()
    val more = if (running.size > 1) " · ${running.size - 1} more" else ""
    val cancel = PendingIntent.getService(
      this, 1, Intent(this, ArchiveService::class.java).setAction(ACTION_CANCEL),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val open = packageManager.getLaunchIntentForPackage(packageName)?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.drawable.pandora_ic_transfer)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setCategory(NotificationCompat.CATEGORY_PROGRESS)
      .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
      .setContentIntent(open)
      .setContentTitle(first?.label ?: "Finishing up")
      .setContentText("$pct%$more")
      .setProgress(100, pct, first == null)
      .addAction(0, "Cancel", cancel)
      .build()
  }

  private fun foregroundType(): Int =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC else 0

  companion object {
    private const val CHANNEL_ID = "archives"
    private const val NOTIFICATION_ID = 4108
    private const val POLL_MS = 500L
    private const val ACTION_CANCEL = "dev.pandora.archives.CANCEL"

    /** Starts the service (or wakes it for a new task). Never throws: a task runs without it. */
    fun start(context: Context) {
      try {
        context.startForegroundService(Intent(context, ArchiveService::class.java))
      } catch (e: Exception) {
        // Starting a foreground service from the background can be refused; the task still runs.
      }
    }

    private fun ensureChannel(context: Context) {
      val manager = context.getSystemService(NotificationManager::class.java)
      if (manager.getNotificationChannel(CHANNEL_ID) != null) return
      val channel = NotificationChannel(CHANNEL_ID, "Compress and extract", NotificationManager.IMPORTANCE_LOW)
      channel.description = "Progress of archives being made or unpacked"
      manager.createNotificationChannel(channel)
    }
  }
}
