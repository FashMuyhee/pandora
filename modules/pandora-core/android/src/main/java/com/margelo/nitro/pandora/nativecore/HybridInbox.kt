package com.margelo.nitro.pandora.nativecore

import android.content.ContentResolver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.DocumentsContract
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.webkit.MimeTypeMap
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.margelo.nitro.NitroModules
import com.margelo.nitro.core.Promise
import java.io.File
import java.io.InputStream

/**
 * Files other apps hand to Pandora: "Open with" (ACTION_VIEW) and the share sheet (ACTION_SEND /
 * SEND_MULTIPLE, including plain shared text). JS takes the pending intent once, then either opens
 * it in a viewer or copies it into a folder.
 */
@DoNotStrip
@Keep
class HybridInbox : HybridInboxSpec() {
  private val context: ReactApplicationContext
    get() = NitroModules.applicationContext ?: throw IllegalStateException("React context is not ready")

  override fun takePending(): IncomingIntent? {
    val ctx = context
    // A new intent (app already running) wins over the one that launched the activity.
    val fresh = pending
    val intent = fresh ?: ctx.currentActivity?.intent ?: return null
    pending = null
    if (intent.getBooleanExtra(HANDLED, false)) return null
    intent.putExtra(HANDLED, true)
    if (intent.action !in HANDLED_ACTIONS || isOwnFile(ctx, intent)) return null
    // The launch intent survives process death without the HANDLED extra (e.g. Android restarts
    // Pandora after "Install unknown apps" is granted), so it would reopen the same file again.
    if (fresh == null && isReplay(ctx, intent)) return null
    remember(ctx, intent)
    return parse(ctx, intent)
  }

  override fun setListener(listener: () -> Unit) {
    Companion.listener = listener
    if (registered) return
    registered = true
    context.addActivityEventListener(
      object : BaseActivityEventListener() {
        override fun onNewIntent(intent: Intent) {
          if (intent.action !in HANDLED_ACTIONS || isOwnFile(context, intent)) return
          pending = intent
          Companion.listener?.invoke()
        }
      },
    )
  }

  override fun importItems(uris: Array<String>, names: Array<String>, folder: String): Promise<Array<String>> {
    val ctx = context
    return Promise.async {
      val dir = File(folder)
      Array(uris.size) { i ->
        try {
          val out = freeFile(dir, names.getOrNull(i)?.ifBlank { null } ?: "Shared file", false)
          copyTo(ctx, Uri.parse(uris[i]), out)
          out.path
        } catch (e: Exception) {
          ""
        }
      }
    }
  }

  override fun openablePath(uri: String, name: String): Promise<String> {
    val ctx = context
    return Promise.async {
      val parsed = Uri.parse(uri)
      realPath(ctx, parsed)?.let { return@async it }
      try {
        // A fresh folder per file, so the viewer shows the original name.
        val dir = File(ctx.cacheDir, "inbox/${System.currentTimeMillis()}").apply { mkdirs() }
        val out = File(dir, name.ifBlank { "Shared file" })
        copyTo(ctx, parsed, out)
        out.path
      } catch (e: Exception) {
        ""
      }
    }
  }

  override fun pickFiles(): Promise<Array<String>> {
    val ctx = context
    val promise = Promise<Array<String>>()
    val activity = ctx.currentActivity ?: return promise.also { it.resolve(emptyArray()) }
    val listener =
      object : BaseActivityEventListener() {
        override fun onActivityResult(activity: android.app.Activity, requestCode: Int, resultCode: Int, data: Intent?) {
          if (requestCode != PICK_REQUEST) return
          ctx.removeActivityEventListener(this)
          if (resultCode != android.app.Activity.RESULT_OK || data == null) return promise.resolve(emptyArray())
          val uris = data.clipData?.let { clip -> (0 until clip.itemCount).map { clip.getItemAt(it).uri } } ?: listOfNotNull(data.data)
          Thread {
            val paths =
              uris.mapNotNull { uri ->
                realPath(ctx, uri)
                  ?: runCatching {
                    val item = describe(ctx, uri, null)
                    val dir = File(ctx.cacheDir, "inbox/${System.currentTimeMillis()}").apply { mkdirs() }
                    File(dir, item.name).also { copyTo(ctx, uri, it) }.path
                  }.getOrNull()
              }
            promise.resolve(paths.toTypedArray())
          }.start()
        }
      }
    ctx.addActivityEventListener(listener)
    val pick =
      Intent(Intent.ACTION_OPEN_DOCUMENT)
        .addCategory(Intent.CATEGORY_OPENABLE)
        .setType("*/*")
        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
    activity.runOnUiThread {
      try {
        activity.startActivityForResult(pick, PICK_REQUEST)
      } catch (e: Exception) {
        ctx.removeActivityEventListener(listener)
        promise.resolve(emptyArray())
      }
    }
    return promise
  }

  override fun returnToCaller() {
    val activity = context.currentActivity ?: return
    // Not Back's default: on Android 12+ that finishes any task whose root isn't the launcher entry.
    activity.runOnUiThread { activity.moveTaskToBack(true) }
  }

  private companion object {
    const val PICK_REQUEST = 4211
    const val HANDLED = "dev.pandora.inbox.HANDLED"
    const val PREFS = "pandora.inbox"
    const val LAST_KEY = "lastIntent"
    const val LAST_AT = "lastIntentAt"

    /** How long a handled launch intent counts as a replay when the activity comes back with it. */
    const val REPLAY_WINDOW_MS = 10 * 60 * 1000L
    val HANDLED_ACTIONS = setOf(Intent.ACTION_VIEW, Intent.ACTION_SEND, Intent.ACTION_SEND_MULTIPLE)

    @Volatile var pending: Intent? = null
    @Volatile var listener: (() -> Unit)? = null
    @Volatile var registered = false

    /** Pandora's own FileProvider URI (an installer or "Open with" hand-off coming back to Pandora). */
    fun isOwnFile(ctx: Context, intent: Intent): Boolean =
      intent.action == Intent.ACTION_VIEW && intent.data?.authority == "${ctx.packageName}.pandora.files"

    /** What makes two intents the same hand-off: action and the files it carries. */
    fun signature(intent: Intent): String =
      listOf(intent.action, intent.dataString, stream(intent)?.toString(), streams(intent).joinToString(",")).joinToString("|")

    /** True for a launch intent Pandora already handled: relaunched from Recents, or redelivered after a restart. */
    fun isReplay(ctx: Context, intent: Intent): Boolean {
      if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return true
      val prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
      val at = prefs.getLong(LAST_AT, 0L)
      return prefs.getString(LAST_KEY, null) == signature(intent) && System.currentTimeMillis() - at < REPLAY_WINDOW_MS
    }

    fun remember(ctx: Context, intent: Intent) {
      ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        .edit()
        .putString(LAST_KEY, signature(intent))
        .putLong(LAST_AT, System.currentTimeMillis())
        .apply()
    }

    fun parse(ctx: Context, intent: Intent): IncomingIntent? {
      val uris: List<Uri> =
        when (intent.action) {
          Intent.ACTION_VIEW -> listOfNotNull(intent.data)
          Intent.ACTION_SEND -> listOfNotNull(stream(intent)).ifEmpty { listOfNotNull(textFile(ctx, intent)) }
          Intent.ACTION_SEND_MULTIPLE -> streams(intent)
          else -> emptyList()
        }
      if (uris.isEmpty()) return null
      val kind = if (intent.action == Intent.ACTION_VIEW) IncomingKind.VIEW else IncomingKind.SEND
      return IncomingIntent(kind, uris.map { describe(ctx, it, intent.type) }.toTypedArray())
    }

    @Suppress("DEPRECATION")
    fun stream(intent: Intent): Uri? =
      if (Build.VERSION.SDK_INT >= 33) intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
      else intent.getParcelableExtra(Intent.EXTRA_STREAM)

    @Suppress("DEPRECATION")
    fun streams(intent: Intent): List<Uri> {
      val list =
        if (Build.VERSION.SDK_INT >= 33) intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM, Uri::class.java)
        else intent.getParcelableArrayListExtra<Uri>(Intent.EXTRA_STREAM)
      if (!list.isNullOrEmpty()) return list
      // Some apps only fill ClipData.
      val clip = intent.clipData ?: return emptyList()
      return (0 until clip.itemCount).mapNotNull { clip.getItemAt(it).uri }
    }

    /** Plain shared text (a link, a note) becomes a small .txt file. */
    fun textFile(ctx: Context, intent: Intent): Uri? {
      val text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString() ?: return null
      val subject = intent.getStringExtra(Intent.EXTRA_SUBJECT)?.take(60)?.replace(Regex("[\\\\/:*?\"<>|\\n]"), " ")?.trim()
      val dir = File(ctx.cacheDir, "inbox/${System.currentTimeMillis()}").apply { mkdirs() }
      val file = File(dir, "${subject?.ifBlank { null } ?: "Shared text"}.txt")
      file.writeText(text)
      return Uri.fromFile(file)
    }

    fun describe(ctx: Context, uri: Uri, fallbackType: String?): IncomingItem {
      var name: String? = null
      var size = -1L
      if (uri.scheme == ContentResolver.SCHEME_CONTENT) {
        try {
          ctx.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)?.use { c ->
            if (c.moveToFirst()) {
              if (!c.isNull(0)) name = c.getString(0)
              if (!c.isNull(1)) size = c.getLong(1)
            }
          }
        } catch (e: Exception) {
          // Some providers refuse queries; the name falls back below.
        }
      } else if (uri.scheme == ContentResolver.SCHEME_FILE) {
        uri.path?.let { File(it) }?.let {
          name = it.name
          size = it.length()
        }
      }
      val mime = (if (uri.scheme == ContentResolver.SCHEME_CONTENT) ctx.contentResolver.getType(uri) else null)
        ?: fallbackType?.takeIf { !it.contains('*') }
        ?: MimeTypeMap.getSingleton().getMimeTypeFromExtension(name?.substringAfterLast('.', "")?.lowercase() ?: "")
        ?: "application/octet-stream"
      // Name without an extension (some apps send "IMG-123"): add one from the type.
      var finalName = name ?: uri.lastPathSegment?.substringAfterLast('/') ?: "Shared file"
      if (!finalName.contains('.')) {
        MimeTypeMap.getSingleton().getExtensionFromMimeType(mime)?.let { finalName = "$finalName.$it" }
      }
      return IncomingItem(uri.toString(), finalName, size.toDouble(), mime, realPath(ctx, uri) ?: "")
    }

    /** The file's real path when the URI points at storage Pandora reads directly. */
    fun realPath(ctx: Context, uri: Uri): String? {
      val path: String? =
        try {
          when {
            uri.scheme == ContentResolver.SCHEME_FILE -> uri.path
            uri.authority == "${ctx.packageName}.pandora.files" -> providerPath(uri)
            uri.authority == "com.android.externalstorage.documents" && DocumentsContract.isDocumentUri(ctx, uri) ->
              storagePath(DocumentsContract.getDocumentId(uri))
            uri.authority == "com.android.providers.downloads.documents" && DocumentsContract.isDocumentUri(ctx, uri) ->
              DocumentsContract.getDocumentId(uri).takeIf { it.startsWith("raw:") }?.removePrefix("raw:")
            uri.authority == MediaStore.AUTHORITY -> dataColumn(ctx, uri)
            else -> null
          }
        } catch (e: Exception) {
          null
        }
      return path?.takeIf { File(it).let { f -> f.isFile && f.canRead() } }
    }

    /** "primary:Download/a.pdf" → /storage/emulated/0/Download/a.pdf; "1A2B-3C4D:x" → /storage/1A2B-3C4D/x. */
    fun storagePath(docId: String): String? {
      val (volume, rel) = docId.split(':', limit = 2).let { if (it.size == 2) it[0] to it[1] else return null }
      val root = if (volume == "primary") Environment.getExternalStorageDirectory().path else "/storage/$volume"
      return "$root/$rel"
    }

    /** Pandora's own FileProvider paths (see pandora_file_paths.xml). */
    fun providerPath(uri: Uri): String? {
      val segments = uri.pathSegments
      val rest = segments.drop(1).joinToString("/")
      return when (segments.firstOrNull()) {
        "internal" -> "${Environment.getExternalStorageDirectory().path}/$rest"
        "volumes" -> "/storage/$rest"
        else -> null
      }
    }

    @Suppress("DEPRECATION")
    fun dataColumn(ctx: Context, uri: Uri): String? =
      ctx.contentResolver.query(uri, arrayOf(MediaStore.MediaColumns.DATA), null, null, null)?.use { c ->
        if (c.moveToFirst() && !c.isNull(0)) c.getString(0) else null
      }

    fun open(ctx: Context, uri: Uri): InputStream =
      if (uri.scheme == ContentResolver.SCHEME_FILE) File(uri.path!!).inputStream()
      else ctx.contentResolver.openInputStream(uri) ?: throw IllegalStateException("unreadable")

    /** Copies through a ".pandora-part" file, so a failed copy never leaves a half file. */
    fun copyTo(ctx: Context, uri: Uri, out: File) {
      out.parentFile?.mkdirs()
      val part = File(out.path + ".pandora-part")
      try {
        open(ctx, uri).use { input -> part.outputStream().buffered(IO_BUFFER_BYTES).use { input.copyTo(it, IO_BUFFER_BYTES) } }
        if (!part.renameTo(out)) throw IllegalStateException("rename")
      } catch (e: Exception) {
        part.delete()
        throw e
      }
    }
  }
}
