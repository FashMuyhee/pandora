package com.margelo.nitro.pandora.nativecore

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.os.storage.StorageManager
import android.provider.Settings
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules

@DoNotStrip
@Keep
class HybridStorageAccess : HybridStorageAccessSpec() {
  private val context: Context
    get() = NitroModules.applicationContext ?: throw IllegalStateException("React context is not ready")

  override fun hasAllFilesAccess(): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) return Environment.isExternalStorageManager()
    return context.checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) ==
      android.content.pm.PackageManager.PERMISSION_GRANTED
  }

  override fun openAllFilesAccessSettings() {
    val ctx = context
    val intent =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:${ctx.packageName}"))
      } else {
        Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${ctx.packageName}"))
      }
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
      ctx.startActivity(intent)
    } catch (e: Exception) {
      // Some OEM builds lack the per-app page; fall back to the global list.
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        ctx.startActivity(
          Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        )
      }
    }
  }

  override fun getVolumes(): Array<StorageVolumeInfo> {
    val manager = context.getSystemService(Context.STORAGE_SERVICE) as StorageManager
    val volumes = mutableListOf<StorageVolumeInfo>()
    for (volume in manager.storageVolumes) {
      if (volume.state != Environment.MEDIA_MOUNTED && volume.state != Environment.MEDIA_MOUNTED_READ_ONLY) continue
      val dir =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) volume.directory
        else if (volume.isPrimary) Environment.getExternalStorageDirectory()
        else null
      dir ?: continue
      val stat = try { StatFs(dir.path) } catch (e: IllegalArgumentException) { continue }
      volumes.add(
        StorageVolumeInfo(
          path = dir.path,
          label = if (volume.isPrimary) "Internal storage" else volume.getDescription(context),
          isPrimary = volume.isPrimary,
          isRemovable = volume.isRemovable,
          totalBytes = stat.totalBytes.toDouble(),
          freeBytes = stat.availableBytes.toDouble(),
        ),
      )
    }
    volumes.sortBy { if (it.isPrimary) 0 else 1 }
    return volumes.toTypedArray()
  }
}
