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
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat

/**
 * Foreground service that keeps Wi-Fi transfer serving while Pandora is in the background, with
 * the address in its notification and a Stop button.
 */
class WifiTransferService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    if (intent?.action == ACTION_STOP) WifiHost.stop()
    ServiceCompat.startForeground(this, NOTIFICATION_ID, build(), foregroundType())
    if (WifiHost.server == null) {
      ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
      stopSelf()
    }
    return START_NOT_STICKY
  }

  // Android caps dataSync services; the server stops with it.
  override fun onTimeout(startId: Int, fgsType: Int) {
    WifiHost.stop()
    ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
    stopSelf()
  }

  override fun onTaskRemoved(rootIntent: Intent?) {
    WifiHost.stop()
    stopSelf()
  }

  private fun build(): Notification {
    ensureChannel(this)
    val stop = PendingIntent.getService(
      this, 2, Intent(this, WifiTransferService::class.java).setAction(ACTION_STOP),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val open = packageManager.getLaunchIntentForPackage(packageName)?.let {
      PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
    val server = WifiHost.server
    return NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.drawable.pandora_ic_transfer)
      .setOngoing(true)
      .setSilent(true)
      .setCategory(NotificationCompat.CATEGORY_SERVICE)
      .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
      .setContentIntent(open)
      .setContentTitle("Wi-Fi transfer is on")
      .setContentText(if (server != null) "${WifiHost.address} · PIN ${server.pin}" else "Stopping")
      .addAction(0, "Stop", stop)
      .build()
  }

  private fun foregroundType(): Int =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC else 0

  companion object {
    private const val CHANNEL_ID = "wifi-transfer"
    private const val NOTIFICATION_ID = 4109
    private const val ACTION_STOP = "dev.pandora.wifi.STOP"

    fun start(context: Context) {
      try {
        context.startForegroundService(Intent(context, WifiTransferService::class.java))
      } catch (e: Exception) {
        // Refused from the background: the server still runs while Pandora is open.
      }
    }

    /** Stops serving immediately and lets the service finish its Android foreground startup. */
    internal fun stop(context: Context) {
      WifiHost.stop()
      // Stopping a pending startForegroundService before onStartCommand runs can crash the app.
      // Re-deliver the state instead so the service can promote itself before stopping.
      runCatching { context.startService(Intent(context, WifiTransferService::class.java)) }
    }

    private fun ensureChannel(context: Context) {
      val manager = context.getSystemService(NotificationManager::class.java)
      if (manager.getNotificationChannel(CHANNEL_ID) != null) return
      val channel = NotificationChannel(CHANNEL_ID, "Wi-Fi transfer", NotificationManager.IMPORTANCE_LOW)
      channel.description = "Shown while a browser can reach your files"
      manager.createNotificationChannel(channel)
    }
  }
}
