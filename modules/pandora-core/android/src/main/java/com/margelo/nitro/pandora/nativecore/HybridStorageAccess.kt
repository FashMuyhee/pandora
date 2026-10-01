package com.margelo.nitro.pandora.nativecore

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.os.storage.StorageManager
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import android.provider.Settings
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise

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

  override fun listTree(uri: String, countChildren: Boolean): Promise<ListResult> =
    Promise.async {
      try {
        val tree = Uri.parse(uri)
        val entries = mutableListOf<FileEntry>()
        val found =
          queryChildren(tree, documentIdOf(tree), CHILD_COLUMNS) { c ->
            val docId = c.getString(0)
            val name = c.getString(1) ?: return@queryChildren
            val isDir = c.getString(2) == Document.MIME_TYPE_DIR
            val children = if (isDir && countChildren) childCount(tree, docId) else -1
            entries.add(
              FileEntry(
                name = name,
                kind = if (isDir) EntryKind.DIRECTORY else EntryKind.FILE,
                size = if (isDir || c.isNull(3)) 0.0 else c.getLong(3).toDouble(),
                modifiedMs = if (c.isNull(4)) 0.0 else c.getLong(4).toDouble(),
                hidden = name.startsWith("."),
                isSymlink = false,
                childCount = children.toDouble(),
              ),
            )
          }
        if (found) ListResult(entries.toTypedArray(), 0.0, "")
        else ListResult(emptyArray(), EACCES, "Can't read this folder")
      } catch (e: Exception) {
        // SecurityException when the grant was revoked; IllegalArgumentException for a bad URI.
        ListResult(emptyArray(), EACCES, e.message ?: "Permission denied")
      }
    }

  override fun countTree(uri: String): Promise<Double> =
    Promise.async {
      try {
        val tree = Uri.parse(uri)
        childCount(tree, documentIdOf(tree)).toDouble()
      } catch (e: Exception) {
        -1.0
      }
    }

  /** The folder's own document id: a tree root, or a document inside a granted tree. */
  private fun documentIdOf(tree: Uri): String =
    if (DocumentsContract.isDocumentUri(context, tree)) DocumentsContract.getDocumentId(tree)
    else DocumentsContract.getTreeDocumentId(tree)

  private fun childCount(tree: Uri, docId: String): Int {
    var count = -1
    queryChildren(tree, docId, ID_COLUMN) { count = it.count }
    return count
  }

  /** One query for every direct child; [onRow] sees each row (or, for counts, the cursor). */
  private inline fun queryChildren(
    tree: Uri,
    docId: String,
    projection: Array<String>,
    onRow: (android.database.Cursor) -> Unit,
  ): Boolean {
    val children = DocumentsContract.buildChildDocumentsUriUsingTree(tree, docId)
    val cursor = context.contentResolver.query(children, projection, null, null, null) ?: return false
    cursor.use { c ->
      if (projection === ID_COLUMN) onRow(c)
      else while (c.moveToNext()) onRow(c)
    }
    return true
  }

  private companion object {
    const val EACCES = 13.0
    val ID_COLUMN = arrayOf(Document.COLUMN_DOCUMENT_ID)
    val CHILD_COLUMNS =
      arrayOf(
        Document.COLUMN_DOCUMENT_ID,
        Document.COLUMN_DISPLAY_NAME,
        Document.COLUMN_MIME_TYPE,
        Document.COLUMN_SIZE,
        Document.COLUMN_LAST_MODIFIED,
      )
  }
}
