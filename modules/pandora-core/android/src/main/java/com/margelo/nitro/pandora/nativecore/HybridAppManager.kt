package com.margelo.nitro.pandora.nativecore

import android.app.AppOpsManager
import android.app.usage.StorageStatsManager
import android.app.usage.UsageStatsManager
import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import androidx.annotation.Keep
import androidx.core.content.FileProvider
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Callable
import java.util.concurrent.Executors
import java.util.zip.CRC32
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

/** Installed apps for the App manager (AppManager spec). */
@DoNotStrip
@Keep
class HybridAppManager : HybridAppManagerSpec() {
  private val context: Context
    get() = NitroModules.applicationContext ?: throw IllegalStateException("React context is not ready")

  override fun listApps(): Promise<Array<InstalledApp>> {
    val ctx = context
    return Promise.async { list(ctx) }
  }

  override fun appIcon(packageName: String): Promise<String> {
    val ctx = context
    return Promise.async { icon(ctx, packageName) }
  }

  override fun hasUsageAccess(): Boolean = usageAccess(context)

  override fun openUsageAccessSettings() {
    val ctx = context
    // Android 10+ can open Pandora's own row; older releases show the list.
    val own = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, Uri.parse("package:${ctx.packageName}"))
    if (!start(ctx, own)) start(ctx, Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
  }

  override fun openAppSettings(packageName: String): Boolean =
    start(context, Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))

  override fun uninstall(packageName: String): Boolean =
    start(context, Intent(Intent.ACTION_DELETE, Uri.parse("package:$packageName")))

  override fun isInstalled(packageName: String): Boolean = packageInfo(context.packageManager, packageName) != null

  override fun backupApk(packageName: String, folder: String): Promise<String> {
    val ctx = context
    return Promise.async { backup(ctx, packageName, File(folder))?.path ?: "" }
  }

  override fun shareApk(packageName: String): Promise<Boolean> {
    val ctx = context
    return Promise.async {
      val dir = File(ctx.cacheDir, "shared").apply { deleteRecursively(); mkdirs() }
      val file = backup(ctx, packageName, dir) ?: return@async false
      val uri = FileProvider.getUriForFile(ctx, "${ctx.packageName}.pandora.files", file)
      val send =
        Intent(Intent.ACTION_SEND)
          .setType("application/vnd.android.package-archive")
          .putExtra(Intent.EXTRA_STREAM, uri)
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      send.clipData = ClipData.newRawUri(file.name, uri)
      start(ctx, Intent.createChooser(send, "Share").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
    }
  }

  override fun installedApkFiles(paths: Array<String>): Promise<Array<String>> {
    val ctx = context
    return Promise.async {
      val pm = ctx.packageManager
      paths
        .filter { path ->
          try {
            val archive = pm.getPackageArchiveInfo(path, 0)
            val installed = archive?.let { packageInfo(pm, it.packageName) }
            installed != null && versionOf(installed) >= versionOf(archive)
          } catch (e: Exception) {
            false
          }
        }
        .toTypedArray()
    }
  }

  private companion object {
    const val DAY_MS = 86_400_000L

    /** Apps described at once by `list`. */
    const val LIST_THREADS = 4

    fun start(ctx: Context, intent: Intent): Boolean =
      try {
        ctx.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        true
      } catch (e: Exception) {
        false
      }

    fun packageInfo(pm: PackageManager, packageName: String): PackageInfo? =
      try {
        pm.getPackageInfo(packageName, 0)
      } catch (e: PackageManager.NameNotFoundException) {
        null
      }

    @Suppress("DEPRECATION")
    fun versionOf(info: PackageInfo): Long = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else info.versionCode.toLong()

    fun usageAccess(ctx: Context): Boolean {
      val ops = ctx.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
      val mode =
        if (Build.VERSION.SDK_INT >= 29) ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
        else @Suppress("DEPRECATION") ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
      return mode == AppOpsManager.MODE_ALLOWED
    }

    fun apkFiles(app: ApplicationInfo): List<File> = (listOf(app.sourceDir) + (app.splitSourceDirs?.toList() ?: emptyList())).map(::File)

    /** User apps plus updated system apps (the design's System tab lists "updates only"). */
    fun list(ctx: Context): Array<InstalledApp> {
      val pm = ctx.packageManager
      val canQuery = usageAccess(ctx) && Build.VERSION.SDK_INT >= 26
      val now = System.currentTimeMillis()
      val lastUsed: Map<String, Long> =
        if (canQuery) {
          val usm = ctx.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
          usm.queryAndAggregateUsageStats(now - 730 * DAY_MS, now).mapValues { it.value.lastTimeUsed }
        } else {
          emptyMap()
        }
      val stats = if (canQuery) ctx.getSystemService(StorageStatsManager::class.java) else null
      val shown =
        pm.getInstalledPackages(0).filter { info ->
          val app = info.applicationInfo ?: return@filter false
          val system = app.flags and ApplicationInfo.FLAG_SYSTEM != 0
          !system || app.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP != 0
        }
      // Each app's sizes and label are separate system-service calls; a few at a time instead of
      // one by one keeps the list from waiting on ~2 IPC round trips per installed app.
      val pool = Executors.newFixedThreadPool(LIST_THREADS)
      return try {
        pool.invokeAll(shown.map { info -> Callable { describe(pm, stats, info, lastUsed) } }).map { it.get() }.toTypedArray()
      } finally {
        pool.shutdown()
      }
    }

    fun describe(pm: PackageManager, stats: StorageStatsManager?, info: PackageInfo, lastUsed: Map<String, Long>): InstalledApp {
      val app = info.applicationInfo!!
      val system = app.flags and ApplicationInfo.FLAG_SYSTEM != 0
      var appBytes = 0L
      var dataBytes = 0L
      var cacheBytes = 0L
      var known = false
      if (stats != null && Build.VERSION.SDK_INT >= 26) {
        try {
          val s = stats.queryStatsForPackage(app.storageUuid, info.packageName, Process.myUserHandle())
          appBytes = s.appBytes
          // dataBytes includes the cache; the design shows them apart.
          cacheBytes = s.cacheBytes
          dataBytes = (s.dataBytes - s.cacheBytes).coerceAtLeast(0)
          known = true
        } catch (e: Exception) {
          // Falls back to the APK size below.
        }
      }
      if (!known) appBytes = apkFiles(app).sumOf { it.length() }
      return InstalledApp(
        packageName = info.packageName,
        label = try { app.loadLabel(pm).toString() } catch (e: Exception) { info.packageName },
        versionName = info.versionName ?: "",
        versionCode = versionOf(info).toDouble(),
        system = system,
        appBytes = appBytes.toDouble(),
        dataBytes = dataBytes.toDouble(),
        cacheBytes = cacheBytes.toDouble(),
        sizesKnown = known,
        lastUsedMs = (lastUsed[info.packageName] ?: 0L).toDouble(),
        installedMs = info.firstInstallTime.toDouble(),
        updatedMs = info.lastUpdateTime.toDouble(),
        targetSdk = app.targetSdkVersion.toDouble(),
        minSdk = (if (Build.VERSION.SDK_INT >= 24) app.minSdkVersion else 0).toDouble(),
        splitCount = (app.splitSourceDirs?.size ?: 0).toDouble(),
        apkPath = app.sourceDir,
      )
    }

    /** Cached PNG of the launcher icon; a new file whenever the app updates. */
    fun icon(ctx: Context, packageName: String): String =
      try {
        val pm = ctx.packageManager
        val info = pm.getPackageInfo(packageName, 0)
        val dir = File(ctx.cacheDir, "app-icons").apply { mkdirs() }
        val out = File(dir, "$packageName-${info.lastUpdateTime}.png")
        if (!out.exists()) {
          val drawable = info.applicationInfo!!.loadIcon(pm)
          val size = 144
          val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
          drawable.setBounds(0, 0, size, size)
          drawable.draw(Canvas(bitmap))
          val tmp = File(dir, "${out.name}.tmp")
          FileOutputStream(tmp).use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
          bitmap.recycle()
          tmp.renameTo(out)
        }
        out.path
      } catch (e: Exception) {
        ""
      }

    /** "<label>-<version>.apk", or an .apks bundle (stored zip of every split) for split apps. */
    fun backup(ctx: Context, packageName: String, folder: File): File? {
      val pm = ctx.packageManager
      val info = packageInfo(pm, packageName) ?: return null
      val app = info.applicationInfo ?: return null
      val label = try { app.loadLabel(pm).toString() } catch (e: Exception) { packageName }
      val stem = "$label-${info.versionName ?: versionOf(info)}".replace(Regex("[\\\\/:*?\"<>|\\s]+"), "-").trim('-')
      val apks = apkFiles(app)
      if (!folder.isDirectory && !folder.mkdirs()) return null
      val out = freeFile(folder, if (apks.size == 1) "$stem.apk" else "$stem.apks", false)
      val part = File(out.path + ".pandora-part")
      return try {
        if (apks.size == 1) {
          apks[0].inputStream().use { input -> part.outputStream().use { input.copyTo(it, IO_BUFFER_BYTES) } }
        } else {
          ZipOutputStream(part.outputStream().buffered(IO_BUFFER_BYTES)).use { zip ->
            for (apk in apks) {
              // Stored, not deflated: APKs are already compressed and installers read them faster.
              val crc = CRC32()
              apk.inputStream().buffered().use { s ->
                val buf = ByteArray(64 * 1024)
                while (true) {
                  val n = s.read(buf)
                  if (n < 0) break
                  crc.update(buf, 0, n)
                }
              }
              val entry = ZipEntry(apk.name).apply {
                method = ZipEntry.STORED
                size = apk.length()
                compressedSize = apk.length()
                this.crc = crc.value
              }
              zip.putNextEntry(entry)
              apk.inputStream().use { it.copyTo(zip, IO_BUFFER_BYTES) }
              zip.closeEntry()
            }
          }
        }
        if (!part.renameTo(out)) throw IllegalStateException("rename")
        out
      } catch (e: Exception) {
        part.delete()
        null
      }
    }
  }
}
