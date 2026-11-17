package pandora.fashmuyhee.dev.files

import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.*
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.R

/** Keeps the Kotlin transfer worker alive and exposes pause, resume and cancel in Android. */
class TransferService : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private var wake: PowerManager.WakeLock? = null
    private val tick = object : Runnable {
        override fun run() {
            val job = AppServices.transfers.jobs.value.lastOrNull { it.state in setOf("running", "paused", "queued") }
            if (job == null) { ServiceCompat.stopForeground(this@TransferService, ServiceCompat.STOP_FOREGROUND_REMOVE); stopSelf() }
            else { getSystemService(NotificationManager::class.java).notify(4107, notification(job)); handler.postDelayed(this, 1000) }
        }
    }
    override fun onBind(intent: Intent?): IBinder? = null
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        intent?.getStringExtra("id")?.let { id -> when (intent.action) {
            "pause" -> AppServices.transfers.pause(id); "resume" -> AppServices.transfers.resume(id); "cancel" -> AppServices.transfers.cancel(id)
        } }
        val manager = getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(NotificationChannel("transfers", "File operations", NotificationManager.IMPORTANCE_LOW))
        ServiceCompat.startForeground(this, 4107, notification(AppServices.transfers.jobs.value.lastOrNull()), if (Build.VERSION.SDK_INT >= 29) ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC else 0)
        if (wake == null) wake = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "pandora:transfers").apply { acquire(6 * 60 * 60 * 1000L) }
        handler.removeCallbacks(tick); handler.post(tick)
        return START_NOT_STICKY
    }
    private fun notification(job: TransferJob?): Notification {
        fun action(name: String) = PendingIntent.getService(this, name.hashCode(), Intent(this, TransferService::class.java).setAction(name).putExtra("id", job?.id), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val open = packageManager.getLaunchIntentForPackage(packageName)?.let { PendingIntent.getActivity(this, 0, it, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT) }
        return NotificationCompat.Builder(this, "transfers").setSmallIcon(R.drawable.pandora_ic_transfer)
            .setContentTitle(job?.title ?: "Finishing up").setContentText(job?.current ?: "")
            .setProgress(100, ((job?.fraction ?: 0f) * 100).toInt(), job?.bytesTotal == 0L)
            .setOngoing(true).setSilent(true).setOnlyAlertOnce(true).setContentIntent(open)
            .addAction(0, if (job?.state == "paused") "Resume" else "Pause", action(if (job?.state == "paused") "resume" else "pause"))
            .addAction(0, "Cancel", action("cancel")).build()
    }
    override fun onTimeout(startId: Int, fgsType: Int) { stopSelf() }
    override fun onDestroy() { handler.removeCallbacks(tick); wake?.takeIf { it.isHeld }?.release(); super.onDestroy() }
    companion object {
        /** Starts promptly while a user-initiated transfer is in the foreground. */
        fun start(context: Context) { runCatching { context.startForegroundService(Intent(context, TransferService::class.java)) } }
    }
}
