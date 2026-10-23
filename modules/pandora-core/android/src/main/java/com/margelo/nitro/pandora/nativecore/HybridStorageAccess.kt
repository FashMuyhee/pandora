package com.margelo.nitro.pandora.nativecore

import android.content.BroadcastReceiver
import android.database.ContentObserver
import android.content.ClipData
import android.content.ContentUris
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.HandlerThread
import android.os.StatFs
import android.os.storage.StorageManager
import android.provider.DocumentsContract
import android.provider.DocumentsContract.Document
import android.provider.MediaStore
import android.provider.Settings
import android.util.Size
import android.webkit.MimeTypeMap
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.LinkedBlockingDeque
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit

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

  override fun openWith(path: String): Boolean {
    val (uri, mime) = shareableUri(path) ?: return false
    val view =
      Intent(Intent.ACTION_VIEW).setDataAndType(uri, mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    // No resolveActivity() check: without <queries> it can't see other apps on Android 11+; the
    // chooser itself says when nothing can open the file.
    return startChooser(Intent.createChooser(view, "Open with"))
  }

  override fun shareFile(path: String): Boolean {
    val (uri, mime) = shareableUri(path) ?: return false
    val send =
      Intent(Intent.ACTION_SEND)
        .setType(mime)
        .putExtra(Intent.EXTRA_STREAM, uri)
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    // The chooser only passes the read grant on to the picked app through ClipData.
    send.clipData = ClipData.newRawUri(File(path).name, uri)
    return startChooser(Intent.createChooser(send, "Share").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
  }

  override fun shareFiles(paths: Array<String>): Boolean {
    val shared = paths.mapNotNull { p -> shareableUri(p)?.let { File(p).name to it } }
    if (shared.isEmpty()) return false
    if (shared.size == 1) return shareFile(paths.first { File(it).name == shared[0].first })
    val types = shared.map { it.second.second }.toSet()
    // One type for all ("image/jpeg"), else the shared family ("image/*"), else anything.
    val type = types.singleOrNull() ?: types.map { it.substringBefore('/') }.toSet().singleOrNull()?.let { "$it/*" } ?: "*/*"
    val uris = ArrayList(shared.map { it.second.first })
    val send =
      Intent(Intent.ACTION_SEND_MULTIPLE)
        .setType(type)
        .putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris)
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    // ClipData carries the read grant to whichever app is picked.
    val clip = ClipData.newRawUri(shared[0].first, uris[0])
    uris.drop(1).forEach { clip.addItem(ClipData.Item(it)) }
    send.clipData = clip
    return startChooser(Intent.createChooser(send, "Share").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
  }

  private val previewCaches = listOf("video-thumbs", "apk-icons", "app-icons", "audio-art", "pdf-pages", "wifi-thumbs")

  override fun thumbnailCache(): Promise<CacheUsage> =
    Promise.async {
      var bytes = 0L
      var files = 0L
      for (name in previewCaches) File(context.cacheDir, name).walkTopDown().filter { it.isFile }.forEach {
        bytes += it.length()
        files++
      }
      CacheUsage(bytes.toDouble(), files.toDouble())
    }

  override fun clearThumbnailCache(): Promise<Double> =
    Promise.async {
      var freed = 0L
      for (name in previewCaches) File(context.cacheDir, name).walkBottomUp().forEach {
        val size = if (it.isFile) it.length() else 0L
        if (it.delete()) freed += size
      }
      freed.toDouble()
    }

  override fun addedDates(paths: Array<String>): Promise<DoubleArray> =
    Promise.async {
      val found = HashMap<String, Long>(paths.size)
      val uri = MediaStore.Files.getContentUri("external")
      // Batches keep each query under SQLite's bound-argument limit.
      for (chunk in paths.toList().chunked(500)) {
        val selection = "${MediaStore.MediaColumns.DATA} IN (${chunk.joinToString(",") { "?" }})"
        try {
          context.contentResolver.query(uri, arrayOf(MediaStore.MediaColumns.DATA, MediaStore.MediaColumns.DATE_ADDED), selection, chunk.toTypedArray(), null)?.use { c ->
            while (c.moveToNext()) found[c.getString(0)] = c.getLong(1) * 1000
          }
        } catch (e: Exception) {
          // Unreadable media library: everything falls back to its modified time.
        }
      }
      DoubleArray(paths.size) { (found[paths[it]] ?: 0L).toDouble() }
    }

  override fun writeTextFile(path: String, text: String): Promise<Boolean> =
    Promise.async {
      try {
        val out = File(path)
        out.parentFile?.mkdirs()
        val part = File(out.path + ".pandora-part")
        part.writeText(text)
        if (out.exists()) out.delete()
        if (!part.renameTo(out)) throw IllegalStateException("rename")
        MediaScannerConnection.scanFile(context, arrayOf(out.path), null, null)
        true
      } catch (e: Exception) {
        false
      }
    }

  override fun exportLogs(path: String): Promise<Double> =
    Promise.async {
      try {
        val pid = android.os.Process.myPid().toString()
        val proc = ProcessBuilder("logcat", "-d", "-v", "time", "--pid", pid).redirectErrorStream(true).start()
        val out = File(path)
        out.parentFile?.mkdirs()
        val header = "Pandora logs · ${Build.MANUFACTURER} ${Build.MODEL} · Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})\n\n"
        out.outputStream().use { o ->
          o.write(header.toByteArray())
          proc.inputStream.use { it.copyTo(o) }
        }
        proc.waitFor()
        MediaScannerConnection.scanFile(context, arrayOf(out.path), null, null)
        out.length().toDouble()
      } catch (e: Exception) {
        -1.0
      }
    }

  /** A read-only content:// URI and MIME type for a file on shared storage; null when it isn't one. */
  private fun shareableUri(path: String): Pair<Uri, String>? {
    val file = File(path)
    if (!file.isFile) return null
    val uri =
      try {
        FileProvider.getUriForFile(context, "${context.packageName}.pandora.files", file)
      } catch (e: IllegalArgumentException) {
        return null
      }
    return uri to (MimeTypeMap.getSingleton().getMimeTypeFromExtension(file.extension.lowercase()) ?: "*/*")
  }

  private fun startChooser(chooser: Intent): Boolean =
    try {
      context.startActivity(chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
      true
    } catch (e: Exception) {
      false
    }


  override fun setVolumeListener(listener: () -> Unit) {
    volumeListener = listener
    if (volumeReceiver != null) return
    val receiver =
      object : BroadcastReceiver() {
        override fun onReceive(c: Context, intent: Intent) {
          volumeListener?.invoke()
        }
      }
    val filter =
      IntentFilter().apply {
        addAction(Intent.ACTION_MEDIA_MOUNTED)
        addAction(Intent.ACTION_MEDIA_UNMOUNTED)
        addAction(Intent.ACTION_MEDIA_REMOVED)
        addAction(Intent.ACTION_MEDIA_EJECT)
        addAction(Intent.ACTION_MEDIA_BAD_REMOVAL)
        // Media broadcasts carry the mount point as a file:// URI and only match with this scheme.
        addDataScheme("file")
      }
    // System broadcasts still reach a not-exported receiver.
    ContextCompat.registerReceiver(context, receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED)
    volumeReceiver = receiver
  }

  override fun setMediaListener(listener: () -> Unit) {
    mediaListener = listener
    if (mediaObserver != null) return
    val thread = HandlerThread("pandora-media-observer").apply { start() }
    val handler = Handler(thread.looper)
    val fire = Runnable { mediaListener?.invoke() }
    val observer =
      object : ContentObserver(handler) {
        override fun onChange(selfChange: Boolean) {
          // A download or a camera burst sends a change per file; wait for a quiet moment.
          handler.removeCallbacks(fire)
          handler.postDelayed(fire, MEDIA_DEBOUNCE_MS)
        }
      }
    context.contentResolver.registerContentObserver(MediaStore.Files.getContentUri("external"), true, observer)
    mediaObserver = observer
  }

  override fun openStorageSettings() {
    val intent = Intent(Settings.ACTION_INTERNAL_STORAGE_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
      context.startActivity(intent)
    } catch (e: Exception) {
      context.startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    }
  }

  override fun pdfInfo(path: String): Promise<PdfDocumentInfo> = Promise.async { PdfPages.info(path) }

  override fun renderPdfPage(path: String, page: Double, width: Double): Promise<String> {
    val ctx = context
    return Promise.async { PdfPages.render(ctx, path, page.toInt(), width.toInt()) }
  }

  override fun searchPdf(path: String, query: String): Promise<PdfSearchResult> = Promise.async { PdfPages.search(path, query) }

  override fun cancelPdfSearch() = PdfPages.cancelSearch()

  override fun audioInfo(path: String): Promise<AudioFileInfo> {
    val ctx = context
    return Promise.async { AudioInfoReader.read(ctx, path) }
  }

  override fun apkInfo(path: String): Promise<ApkInfo> {
    val ctx = context
    return Promise.async { ApkInspector.read(ctx, path) }
  }

  override fun apkIcon(path: String): Promise<String> {
    val ctx = context
    return Promise.async { ApkInspector.icon(ctx, path) }
  }

  override fun installApk(path: String): ApkInstallResult = ApkInspector.install(context, path)

  override fun launchApp(packageName: String): Boolean = ApkInspector.launch(context, packageName)

  override fun extractZip(path: String, parent: String, folderName: String): Promise<String> =
    Promise.async { ZipExtractor.extract(path, parent, folderName) }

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

  override fun scanPaths(paths: Array<String>) {
    if (paths.isEmpty()) return
    MediaScannerConnection.scanFile(context, paths, null, null)
  }

  override fun videoThumbnail(path: String, maxSize: Double): Promise<String> {
    val promise = Promise<String>()
    thumbnailer.execute {
      val result =
        try {
          videoThumbnailSync(path, maxSize.toInt().coerceIn(64, 1024))
        } catch (e: Throwable) {
          ""
        }
      promise.resolve(result)
    }
    return promise
  }

  private fun videoThumbnailSync(path: String, maxSize: Int): String {
    val source = File(path)
    if (!source.isFile) return ""
    // Keyed by path, size and mtime, so an edited or replaced video gets a fresh preview.
    val key = "${path}|${source.length()}|${source.lastModified()}|$maxSize".hashCode().toUInt().toString(16)
    val dir = File(context.cacheDir, "video-thumbs").apply { mkdirs() }
    val out = File(dir, "$key.jpg")
    if (out.length() > 0) return out.path

    val bitmap = mediaStoreThumbnail(path, maxSize) ?: firstFrame(path, maxSize) ?: return ""
    val tmp = File(dir, "$key.tmp")
    FileOutputStream(tmp).use { bitmap.compress(Bitmap.CompressFormat.JPEG, 82, it) }
    bitmap.recycle()
    return if (tmp.renameTo(out)) out.path else ""
  }

  /** The media library usually has this cached already (the gallery made it). */
  private fun mediaStoreThumbnail(path: String, maxSize: Int): Bitmap? {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return null
    val resolver = context.contentResolver
    val table = MediaStore.Video.Media.EXTERNAL_CONTENT_URI
    @Suppress("DEPRECATION")
    val id =
      resolver.query(table, arrayOf(MediaStore.Video.Media._ID), "${MediaStore.Video.Media.DATA} = ?", arrayOf(path), null)
        ?.use { c -> if (c.moveToFirst()) c.getLong(0) else null } ?: return null
    return try {
      resolver.loadThumbnail(ContentUris.withAppendedId(table, id), Size(maxSize, maxSize), null)
    } catch (e: Exception) {
      null
    }
  }

  /** First sync frame, scaled while decoding; cheap even for long screen recordings. */
  private fun firstFrame(path: String, maxSize: Int): Bitmap? {
    val retriever = MediaMetadataRetriever()
    return try {
      retriever.setDataSource(path)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
        retriever.getScaledFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, maxSize, maxSize)
      } else {
        retriever.getFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
      }
    } catch (e: Exception) {
      null
    } finally {
      retriever.release()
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

    // Process-wide: one receiver, whichever HybridStorageAccess instance set the listener last.
    @Volatile var volumeListener: (() -> Unit)? = null
    var volumeReceiver: BroadcastReceiver? = null

    /** Quiet time after the last media change before the listener runs. */
    const val MEDIA_DEBOUNCE_MS = 1200L

    /** Most changed files `mediaChangedSince` returns; a bigger batch is left to the full walk. */
    const val MEDIA_CHANGES_LIMIT = 500
    @Volatile var mediaListener: (() -> Unit)? = null
    var mediaObserver: ContentObserver? = null

    /**
     * Two workers taking the newest request first: after a fling, the tiles now on screen are
     * decoded before the ones scrolled past.
     */
    val thumbnailer =
      ThreadPoolExecutor(2, 2, 30, TimeUnit.SECONDS, object : LinkedBlockingDeque<Runnable>() {
        override fun offer(e: Runnable): Boolean = offerFirst(e)
      }).apply { allowCoreThreadTimeOut(true) }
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

  override fun startTransferService() {
    TransferService.start(context)
  }

  override fun mediaChangedSince(generation: Double): Promise<Array<String>> =
    Promise.async {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return@async emptyArray<String>()
      val paths = ArrayList<String>()
      try {
        val uri = MediaStore.Files.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        val selection = "${MediaStore.MediaColumns.GENERATION_MODIFIED} > ?"
        val order = "${MediaStore.MediaColumns.GENERATION_MODIFIED} DESC"
        context.contentResolver.query(uri, arrayOf(MediaStore.MediaColumns.DATA), selection, arrayOf(generation.toLong().toString()), order)?.use { c ->
          while (c.moveToNext() && paths.size < MEDIA_CHANGES_LIMIT) {
            if (!c.isNull(0)) paths.add(c.getString(0))
          }
        }
      } catch (e: Exception) {
        // Unreadable media library: the full walk still catches up.
      }
      paths.toTypedArray()
    }

  override fun mediaGeneration(): Double =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      MediaStore.getGeneration(context, MediaStore.VOLUME_EXTERNAL_PRIMARY).toDouble()
    } else {
      -1.0
    }
}
