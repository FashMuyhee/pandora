package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.content.Intent
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.content.pm.PermissionInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileOutputStream
import java.security.MessageDigest
import java.security.cert.CertificateFactory
import java.security.cert.X509Certificate
import java.util.zip.ZipFile

/** Reads APK files without installing them (ApkDetails artboard), and hands them to the installer. */
internal object ApkInspector {
  private val EMPTY = ApkInfo("", "", "", 0.0, 0.0, 0.0, emptyArray(), "", emptyArray(), "", "", "", false, "")

  // Special-access permissions the user grants in Settings; worth flagging like runtime ones.
  private val SPECIAL =
    setOf(
      "android.permission.MANAGE_EXTERNAL_STORAGE",
      "android.permission.REQUEST_INSTALL_PACKAGES",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.WRITE_SETTINGS",
      "android.permission.QUERY_ALL_PACKAGES",
      "android.permission.BIND_ACCESSIBILITY_SERVICE",
      "android.permission.PACKAGE_USAGE_STATS",
      "android.permission.SCHEDULE_EXACT_ALARM",
    )

  fun read(context: Context, path: String): ApkInfo {
    val pm = context.packageManager
    @Suppress("DEPRECATION")
    val flags =
      PackageManager.GET_PERMISSIONS or
        (if (Build.VERSION.SDK_INT >= 28) PackageManager.GET_SIGNING_CERTIFICATES else PackageManager.GET_SIGNATURES)
    val info = pm.getPackageArchiveInfo(path, flags) ?: return EMPTY.copy(error = "unreadable")
    val app = info.applicationInfo ?: return EMPTY.copy(error = "unreadable")
    // Resources (label, icon) resolve only once the archive's own path is set.
    app.sourceDir = path
    app.publicSourceDir = path

    val cert = signingCert(info)
    val installed = installedPackage(pm, info.packageName)
    return ApkInfo(
      label = try { app.loadLabel(pm).toString() } catch (e: Exception) { info.packageName },
      packageName = info.packageName,
      versionName = info.versionName ?: "",
      versionCode = if (Build.VERSION.SDK_INT >= 28) info.longVersionCode.toDouble() else @Suppress("DEPRECATION") info.versionCode.toDouble(),
      minSdk = if (Build.VERSION.SDK_INT >= 24) app.minSdkVersion.toDouble() else 0.0,
      targetSdk = app.targetSdkVersion.toDouble(),
      abis = abisOf(path),
      iconPath = saveIcon(context, pm, info, path),
      permissions = permissionsOf(pm, info),
      certSha256 = cert?.let { sha256(it.encoded) } ?: "",
      certSubject = cert?.subjectX500Principal?.name ?: "",
      installedVersion = installed?.versionName ?: "",
      sameSigner = installed != null && cert != null && signingCert(installed)?.encoded?.contentEquals(cert.encoded) == true,
      error = "",
    )
  }

  /** Just the app icon, for file list thumbnails: no permissions or signature work. */
  fun icon(context: Context, path: String): String {
    val cached = iconFile(context, path)
    if (cached.exists()) return cached.path
    return try {
      val pm = context.packageManager
      val info = pm.getPackageArchiveInfo(path, 0) ?: return ""
      val app = info.applicationInfo ?: return ""
      app.sourceDir = path
      app.publicSourceDir = path
      saveIcon(context, pm, info, path)
    } catch (e: Exception) {
      ""
    }
  }

  /**
   * Hands an APK to the system package installer.
   *
   * Pandora registers itself for APK "Open with", so a bare ACTION_VIEW could resolve back to
   * Pandora (default handler, or picked in the chooser) and reopen APK details in a loop. The
   * intent is therefore pinned to another app's installer activity. Without "Install unknown
   * apps" the installer refuses anyway, so that Settings page opens first.
   */
  fun install(context: Context, path: String): ApkInstallResult {
    val pm = context.packageManager
    if (Build.VERSION.SDK_INT >= 26 && !pm.canRequestPackageInstalls()) {
      return try {
        val settings =
          Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(settings)
        ApkInstallResult.NEEDSPERMISSION
      } catch (e: Exception) {
        ApkInstallResult.FAILED
      }
    }
    return try {
      val uri = FileProvider.getUriForFile(context, "${context.packageName}.pandora.files", File(path))
      val intent =
        Intent(Intent.ACTION_VIEW)
          .setDataAndType(uri, "application/vnd.android.package-archive")
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
      val installer = installerFor(pm, intent, context.packageName) ?: return ApkInstallResult.FAILED
      context.startActivity(intent.setClassName(installer.first, installer.second))
      ApkInstallResult.STARTED
    } catch (e: Exception) {
      ApkInstallResult.FAILED
    }
  }

  /** (package, activity) of the installer that should take `intent`: the system one when present, never Pandora. */
  private fun installerFor(pm: PackageManager, intent: Intent, self: String): Pair<String, String>? {
    @Suppress("DEPRECATION")
    val candidates =
      pm.queryIntentActivities(intent, PackageManager.MATCH_DEFAULT_ONLY).map { it.activityInfo }.filter { it.packageName != self }
    val pick =
      candidates.firstOrNull { (it.applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_SYSTEM) != 0 }
        ?: candidates.firstOrNull()
        ?: return null
    return pick.packageName to pick.name
  }

  fun launch(context: Context, packageName: String): Boolean {
    val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
    return try {
      context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      true
    } catch (e: Exception) {
      false
    }
  }

  private fun installedPackage(pm: PackageManager, packageName: String): PackageInfo? =
    try {
      @Suppress("DEPRECATION")
      pm.getPackageInfo(packageName, if (Build.VERSION.SDK_INT >= 28) PackageManager.GET_SIGNING_CERTIFICATES else PackageManager.GET_SIGNATURES)
    } catch (e: PackageManager.NameNotFoundException) {
      null
    }

  @Suppress("DEPRECATION")
  private fun signingCert(info: PackageInfo): X509Certificate? {
    val sig =
      if (Build.VERSION.SDK_INT >= 28) info.signingInfo?.let { if (it.hasMultipleSigners()) it.apkContentsSigners else it.signingCertificateHistory }?.lastOrNull()
      else info.signatures?.firstOrNull()
    sig ?: return null
    return try {
      CertificateFactory.getInstance("X.509").generateCertificate(ByteArrayInputStream(sig.toByteArray())) as X509Certificate
    } catch (e: Exception) {
      null
    }
  }

  private fun permissionsOf(pm: PackageManager, info: PackageInfo): Array<ApkPermission> =
    (info.requestedPermissions ?: emptyArray()).map { name ->
      val pi = try { pm.getPermissionInfo(name, 0) } catch (e: Exception) { null }
      val dangerous =
        pi != null &&
          (if (Build.VERSION.SDK_INT >= 28) pi.protection else @Suppress("DEPRECATION") pi.protectionLevel and PermissionInfo.PROTECTION_MASK_BASE) ==
          PermissionInfo.PROTECTION_DANGEROUS
      ApkPermission(name, pi?.loadLabel(pm)?.toString()?.takeIf { it != name } ?: "", dangerous || name in SPECIAL)
    }
      // Sensitive first, then alphabetical.
      .sortedWith(compareBy({ !it.sensitive }, { it.name }))
      .toTypedArray()

  private fun abisOf(path: String): Array<String> =
    try {
      ZipFile(path).use { zip ->
        zip.entries().asSequence().mapNotNull { e -> e.name.takeIf { it.startsWith("lib/") }?.split('/')?.getOrNull(1) }.toSortedSet().toTypedArray()
      }
    } catch (e: Exception) {
      emptyArray()
    }

  private fun saveIcon(context: Context, pm: PackageManager, info: PackageInfo, path: String): String =
    try {
      val drawable = info.applicationInfo!!.loadIcon(pm)
      val size = 192
      val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
      drawable.setBounds(0, 0, size, size)
      drawable.draw(Canvas(bitmap))
      val out = iconFile(context, path)
      FileOutputStream(out).use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
      bitmap.recycle()
      out.path
    } catch (e: Exception) {
      ""
    }

  /** Cache file of an APK's icon; a new name whenever the APK changes. */
  private fun iconFile(context: Context, path: String): File {
    val dir = File(context.cacheDir, "apk-icons").apply { mkdirs() }
    return File(dir, "${sha256("$path:${File(path).lastModified()}".toByteArray()).take(16)}.png")
  }

  private fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256").digest(bytes).joinToString("") { "%02x".format(it) }
}
