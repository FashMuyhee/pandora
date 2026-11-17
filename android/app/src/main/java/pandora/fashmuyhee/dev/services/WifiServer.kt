package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.ThumbnailUtils
import android.os.Build
import android.util.Size
import android.media.MediaScannerConnection
import android.os.Environment
import android.os.storage.StorageManager
import android.webkit.MimeTypeMap
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.File
import java.io.InputStream
import java.io.OutputStream
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.Socket
import java.net.URLDecoder
import java.net.URLEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicLong
import java.util.zip.Deflater
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

/**
 * A small HTTP/1.1 server for Wi-Fi transfer. A browser on the same network opens the page, enters
 * the 6-digit PIN once (it gets a session cookie), then lists folders, downloads files (with Range,
 * so videos seek) and uploads files. Uploads stream straight to disk; nothing is buffered whole.
 *
 * Only shared-storage volumes are reachable, minus Android/data, Android/obb and Pandora's own
 * vault and trash. Every response closes its connection, which keeps the parser simple.
 */
internal class WifiServer(private val context: Context, host: String, val port: Int, val pin: String) {
  /** A browser that has talked to the server. */
  class Client(val ip: String, var agent: String, val since: Long, var lastSeen: Long)

  /** One upload or download, for the activity log. */
  class LogItem(val id: String, @Volatile var name: String, @Volatile var path: String, val upload: Boolean, val total: Long) {
    val bytes = AtomicLong(0)
    @Volatile var state = "active"
    val at = System.currentTimeMillis()
  }

  private val random = SecureRandom()
  private val sessions = ConcurrentHashMap.newKeySet<String>()
  private val failures = ConcurrentHashMap<String, Pair<Int, Long>>()
  val clients = ConcurrentHashMap<String, Client>()
  val log = java.util.concurrent.ConcurrentLinkedDeque<LogItem>()
  private val pool = Executors.newFixedThreadPool(MAX_CONNECTIONS)
  private val socket = ServerSocket().apply {
    reuseAddress = true
    // Only the Wi-Fi / hotspot address: binding every interface would also listen on mobile data,
    // where carriers can hand out a public IPv6 address.
    bind(InetSocketAddress(host, port))
  }
  @Volatile private var running = true

  init {
    Thread({ acceptLoop() }, "pandora-wifi").apply { isDaemon = true }.start()
  }

  fun stop() {
    running = false
    runCatching { socket.close() }
    pool.shutdownNow()
    sessions.clear()
  }

  private fun acceptLoop() {
    while (running) {
      val client = try {
        socket.accept()
      } catch (e: Exception) {
        break
      }
      // After stop() the pool refuses work; an uncaught throw here would take the whole app down.
      try {
        pool.execute { client.use { handle(it) } }
      } catch (e: Exception) {
        runCatching { client.close() }
      }
    }
  }

  // ---- Request handling ------------------------------------------------------------------

  private class Request(val method: String, val path: String, val query: Map<String, String>, val headers: Map<String, String>, val body: InputStream)

  private fun handle(s: Socket) {
    s.soTimeout = 60_000
    val input = BufferedInputStream(s.getInputStream(), 64 * 1024)
    val out = s.getOutputStream()
    val req = try {
      parse(input)
    } catch (e: Exception) {
      return
    } ?: return
    val ip = s.inetAddress.hostAddress ?: "?"
    val now = System.currentTimeMillis()
    clients.getOrPut(ip) { Client(ip, "", now, now) }.apply {
      lastSeen = now
      req.headers["user-agent"]?.let { agent = it }
    }
    try {
      route(req, ip, out)
    } catch (e: Exception) {
      runCatching { json(out, 500, JSONObject().put("error", "server")) }
    }
  }

  private fun parse(input: InputStream): Request? {
    val head = StringBuilder()
    // Headers end at a blank line; cap them so a client can't make us buffer forever.
    while (head.length < 16 * 1024) {
      val b = input.read()
      if (b < 0) return null
      head.append(b.toChar())
      if (head.endsWith("\r\n\r\n")) break
    }
    val lines = head.split("\r\n")
    val parts = lines.first().split(' ')
    if (parts.size < 2) return null
    val headers = lines.drop(1).filter { ':' in it }.associate { it.substringBefore(':').trim().lowercase() to it.substringAfter(':').trim() }
    val target = parts[1]
    val query = target.substringAfter('?', "").split('&').filter { '=' in it }.associate {
      decode(it.substringBefore('=')) to decode(it.substringAfter('='))
    }
    return Request(parts[0].uppercase(), target.substringBefore('?'), query, headers, input)
  }

  private fun decode(s: String) = URLDecoder.decode(s, "UTF-8")

  private fun route(req: Request, ip: String, out: OutputStream) {
    if (req.method == "GET" && (req.path == "/" || req.path == "/index.html")) return page(out)
    if (req.path == "/api/login" && req.method == "POST") return login(req, ip, out)
    if (!authorised(req)) return json(out, 401, JSONObject().put("error", "login"))
    when {
      req.path == "/api/roots" && req.method == "GET" -> roots(out)
      req.path == "/api/list" && req.method == "GET" -> list(req, out)
      req.path == "/api/file" && req.method == "GET" -> download(req, out)
      req.path == "/api/zip" && req.method == "POST" -> zip(req, out)
      req.path == "/api/thumb" && req.method == "GET" -> thumb(req, out)
      req.path == "/api/upload" && (req.method == "PUT" || req.method == "POST") -> upload(req, out)
      req.path == "/api/mkdir" && req.method == "POST" -> mkdir(req, out)
      else -> json(out, 404, JSONObject().put("error", "notFound"))
    }
  }

  private fun page(out: OutputStream) {
    val html = context.resources.openRawResource(R.raw.pandora_wifi).use { it.readBytes() }
    respond(out, 200, "text/html; charset=utf-8", html.size.toLong(), mapOf("Cache-Control" to "no-store")) { it.write(html) }
  }

  // ---- Session ---------------------------------------------------------------------------

  private fun authorised(req: Request): Boolean {
    val cookie = req.headers["cookie"] ?: return false
    return cookie.split(';').map { it.trim() }.any { it.startsWith("$COOKIE=") && it.substringAfter('=') in sessions }
  }

  private fun login(req: Request, ip: String, out: OutputStream) {
    val length = req.headers["content-length"]?.toIntOrNull() ?: 0
    if (length !in 0..1024) return json(out, 413, JSONObject().put("error", "tooLarge"))
    val body = String(readExactly(req.body, length))
    val typed = body.substringAfter("pin=", body).filter { it.isDigit() }
    // Checked and counted under one lock so parallel requests can't all slip in before a pause.
    // A count across all addresses as well as per address: a client can switch addresses at will
    // (many IPv6 addresses per device), which would otherwise give it unlimited free tries.
    val waitMs = synchronized(failures) {
      val now = System.currentTimeMillis()
      val until = maxOf(failures[ip]?.second ?: 0L, failures[ANY_IP]?.second ?: 0L)
      if (until > now) return@synchronized until - now
      if (MessageDigest.isEqual(typed.toByteArray(), pin.toByteArray())) {
        failures.remove(ip)
        return@synchronized 0L
      }
      fail(ip, IP_FREE_TRIES, now)
      fail(ANY_IP, ALL_FREE_TRIES, now)
      -1L
    }
    if (waitMs > 0) return json(out, 429, JSONObject().put("error", "wait").put("retryMs", waitMs))
    if (waitMs < 0) return json(out, 403, JSONObject().put("error", "wrong"))
    val token = ByteArray(24).also { random.nextBytes(it) }.joinToString("") { "%02x".format(it) }
    sessions.add(token)
    json(out, 200, JSONObject().put("ok", true), mapOf("Set-Cookie" to "$COOKIE=$token; Path=/; HttpOnly; SameSite=Strict"))
  }

  /** Counts a wrong PIN for `key`: free tries first, then a pause that doubles (30 s, 1 min, 2 min…). */
  private fun fail(key: String, free: Int, now: Long) {
    val n = (failures[key]?.first ?: 0) + 1
    val wait = if (n >= free) 30_000L shl minOf(n - free, 6) else 0L
    failures[key] = n to (now + wait)
  }

  // ---- Files -----------------------------------------------------------------------------

  private fun volumeDirectory(volume: android.os.storage.StorageVolume): File? =
    if (Build.VERSION.SDK_INT >= 30) volume.directory
    else if (volume.isPrimary) Environment.getExternalStorageDirectory()
    else volume.uuid?.let { File("/storage/$it") }

  private fun volumes(): List<File> {
    val sm = context.getSystemService(StorageManager::class.java)
    val dirs = sm.storageVolumes.mapNotNull(::volumeDirectory).filter { it.canRead() }
    return dirs.ifEmpty { listOf(Environment.getExternalStorageDirectory()) }
  }

  /** The file for a requested path, or null when it's outside what the browser may see. */
  private fun allowed(path: String?): File? {
    if (path.isNullOrBlank()) return null
    val file = File(path).canonicalFile
    val root = rootOf(file) ?: return null
    return if (blocked(relative(root, file))) null else file
  }

  private fun rootOf(file: File) = volumes().firstOrNull { file.path == it.path || file.path.startsWith(it.path + "/") }

  private fun relative(root: File, file: File) = file.path.removePrefix(root.path).trimStart('/')

  // Shared storage ignores case ("/sdcard/.pandora" opens ".Pandora"), so compare without it.
  private fun blocked(rel: String) = rel.lowercase().let { r -> BLOCKED.any { r == it || r.startsWith("$it/") } }

  private fun roots(out: OutputStream) {
    val sm = context.getSystemService(StorageManager::class.java)
    val arr = JSONArray()
    for (v in sm.storageVolumes) {
      val dir = volumeDirectory(v) ?: continue
      if (!dir.canRead()) continue
      arr.put(JSONObject().put("name", v.getDescription(context)).put("path", dir.path))
    }
    json(out, 200, JSONObject().put("roots", arr))
  }

  private fun list(req: Request, out: OutputStream) {
    val dir = allowed(req.query["path"])?.takeIf { it.isDirectory } ?: return json(out, 404, JSONObject().put("error", "notFound"))
    val root = rootOf(dir)!!
    val rel = relative(root, dir).let { if (it.isEmpty()) "" else "$it/" }
    val entries = (dir.listFiles() ?: emptyArray())
      .filter { !it.name.startsWith(".") && !blocked(rel + it.name) }
      .sortedWith(compareBy<File>({ !it.isDirectory }, { it.name.lowercase() }))
    val arr = JSONArray()
    for (f in entries) {
      val item = JSONObject().put("name", f.name).put("dir", f.isDirectory).put("size", if (f.isFile) f.length() else 0).put("modified", f.lastModified())
      if (f.isDirectory) item.put("items", f.list()?.count { !it.startsWith(".") } ?: 0)
      arr.put(item)
    }
    json(out, 200, JSONObject().put("path", dir.path).put("root", root.path).put("entries", arr))
  }

  private fun download(req: Request, out: OutputStream) {
    val file = allowed(req.query["path"])?.takeIf { it.isFile } ?: return json(out, 404, JSONObject().put("error", "notFound"))
    val size = file.length()
    var start = 0L
    var end = size - 1
    val range = req.headers["range"]
    if (range != null && range.startsWith("bytes=")) {
      val (a, b) = range.removePrefix("bytes=").substringBefore(',').split('-').let { it[0] to it.getOrElse(1) { "" } }
      if (a.isNotEmpty()) {
        start = a.toLongOrNull() ?: 0
        end = b.toLongOrNull()?.coerceAtMost(size - 1) ?: (size - 1)
      } else {
        // "bytes=-500": the last 500 bytes.
        start = (size - (b.toLongOrNull() ?: 0)).coerceAtLeast(0)
      }
      if (start > end || start >= size) {
        return respond(out, 416, "text/plain", 0, mapOf("Content-Range" to "bytes */$size")) {}
      }
    }
    val partial = range != null
    val length = if (size == 0L) 0 else end - start + 1
    // Files that can run script (HTML, SVG, XML…) are never shown in the browser: an uploaded page
    // would run on this origin with the PIN session. They always download, as plain bytes.
    val active = mime(file) in ACTIVE_TYPES
    val inline = req.query["inline"] == "1" && !active
    val headers = mutableMapOf(
      "Accept-Ranges" to "bytes",
      "Content-Disposition" to "${if (inline) "inline" else "attachment"}; filename*=UTF-8''${URLEncoder.encode(file.name, "UTF-8").replace("+", "%20")}",
    )
    if (partial) headers["Content-Range"] = "bytes $start-$end/$size"
    // Anything shown in the browser gets no script and its own opaque origin. PDFs are left out:
    // Chrome's PDF viewer won't open inside a sandboxed document (and runs apart from the page).
    if (mime(file) != "application/pdf") {
      headers["Content-Security-Policy"] = "sandbox; default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'"
    }
    // Only whole-file downloads go in the activity log; a video seeking would flood it.
    val item = if (!partial && !inline) LogItem(newId(), file.name, file.path, false, size).also(::addLog) else null
    try {
      respond(out, if (partial) 206 else 200, if (active) "application/octet-stream" else mime(file), length, headers) { o ->
        file.inputStream().use { input ->
          input.skip(start)
          copy(input, o, length, item)
        }
      }
      item?.state = "done"
    } catch (e: Exception) {
      item?.state = "failed"
    }
  }

  /**
   * Bundles the files selected in the browser into one ZIP and streams it as a download. The POST
   * body is `name=<file>&name=<file>…` (the files, all in `dir`); `zip` is the download's file name.
   * Only plain files inside an allowed folder are added; the ZIP's size isn't known ahead of time,
   * so the connection closes to mark its end.
   */
  private fun zip(req: Request, out: OutputStream) {
    val dir = allowed(req.query["dir"])?.takeIf { it.isDirectory } ?: return json(out, 404, JSONObject().put("error", "notFound"))
    val length = req.headers["content-length"]?.toIntOrNull() ?: return json(out, 411, JSONObject().put("error", "length"))
    if (length !in 1..MAX_ZIP_BODY) return json(out, 413, JSONObject().put("error", "tooLarge"))
    val body = String(readExactly(req.body, length))
    val files = body.split('&')
      .filter { it.substringBefore('=') == "name" }
      .mapNotNull { safeName(decode(it.substringAfter('='))) }
      .mapNotNull { allowed(File(dir, it).path)?.takeIf(File::isFile) }
    if (files.isEmpty()) return json(out, 404, JSONObject().put("error", "notFound"))
    val base = req.query["zip"]?.let(::safeName) ?: dir.name.ifBlank { "files" }
    val zipName = if (base.endsWith(".zip", true)) base else "$base.zip"
    streamZip(out, dir, zipName, files)
  }

  /** Writes a ZIP of `files` to `out`, deflating at the fastest level (most media won't shrink). */
  private fun streamZip(out: OutputStream, dir: File, zipName: String, files: List<File>) {
    val item = LogItem(newId(), zipName, dir.path, false, files.sumOf { it.length() }).also(::addLog)
    val head = StringBuilder()
      .append("HTTP/1.1 200 OK\r\n")
      .append("Content-Type: application/zip\r\n")
      .append("Connection: close\r\n")
      .append("X-Content-Type-Options: nosniff\r\n")
      .append("X-Frame-Options: DENY\r\n")
      .append("Cache-Control: no-store\r\n")
      .append("Content-Disposition: attachment; filename*=UTF-8''${URLEncoder.encode(zipName, "UTF-8").replace("+", "%20")}\r\n")
      .append("\r\n")
    try {
      out.write(head.toString().toByteArray())
      ZipOutputStream(out).use { zos ->
        zos.setLevel(Deflater.BEST_SPEED)
        for (file in files) {
          zos.putNextEntry(ZipEntry(file.name).apply { time = file.lastModified() })
          file.inputStream().use { input -> copyAll(input, zos, item) }
          zos.closeEntry()
        }
      }
      item.state = "done"
    } catch (e: Exception) {
      item.state = "failed"
    }
  }

  /** A small JPEG of a picture or a video frame, made once and kept in the cache. */
  private fun thumb(req: Request, out: OutputStream) {
    val file = allowed(req.query["path"])?.takeIf { it.isFile } ?: return json(out, 404, JSONObject().put("error", "notFound"))
    val key = "${file.path}|${file.length()}|${file.lastModified()}".hashCode().toUInt().toString(16)
    val dir = File(context.cacheDir, "wifi-thumbs").apply { mkdirs() }
    val cached = File(dir, "$key.jpg")
    if (!cached.isFile || cached.length() == 0L) {
      val bitmap = makeThumb(file) ?: return json(out, 415, JSONObject().put("error", "noPreview"))
      val tmp = File(dir, "$key.tmp")
      tmp.outputStream().use { bitmap.compress(Bitmap.CompressFormat.JPEG, 78, it) }
      bitmap.recycle()
      if (!tmp.renameTo(cached)) return json(out, 500, JSONObject().put("error", "write"))
    }
    val bytes = cached.readBytes()
    respond(out, 200, "image/jpeg", bytes.size.toLong(), mapOf("Cache-Control" to "private, max-age=86400")) { it.write(bytes) }
  }

  private fun makeThumb(file: File): Bitmap? {
    val ext = file.extension.lowercase()
    return try {
      when {
        ext in VIDEO_EXT && Build.VERSION.SDK_INT >= 29 -> ThumbnailUtils.createVideoThumbnail(file, Size(THUMB, THUMB), null)
        ext in IMAGE_EXT && Build.VERSION.SDK_INT >= 29 -> ThumbnailUtils.createImageThumbnail(file, Size(THUMB, THUMB), null)
        ext in IMAGE_EXT -> {
          val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
          BitmapFactory.decodeFile(file.path, bounds)
          var sample = 1
          while (bounds.outWidth / (sample * 2) >= THUMB && bounds.outHeight / (sample * 2) >= THUMB) sample *= 2
          BitmapFactory.decodeFile(file.path, BitmapFactory.Options().apply { inSampleSize = sample })
        }
        else -> null
      }
    } catch (e: Exception) {
      null
    }
  }

  private fun upload(req: Request, out: OutputStream) {
    val dir = allowed(req.query["dir"])?.takeIf { it.isDirectory && it.canWrite() } ?: return json(out, 403, JSONObject().put("error", "folder"))
    val name = req.query["name"]?.let(::safeName) ?: return json(out, 400, JSONObject().put("error", "name"))
    val length = req.headers["content-length"]?.toLongOrNull() ?: return json(out, 411, JSONObject().put("error", "length"))
    if (dir.usableSpace in 0 until length) return json(out, 507, JSONObject().put("error", "space"))
    // Each upload streams to its own hidden part file; the final name is picked and taken under a
    // lock, so two uploads of the same name can't share a part file or replace each other.
    val part = try {
      File.createTempFile(".pandora-", ".pandora-part", dir)
    } catch (e: Exception) {
      return json(out, 500, JSONObject().put("error", "write"))
    }
    val item = LogItem(newId(), name, File(dir, name).path, true, length).also(::addLog)
    try {
      part.outputStream().buffered(256 * 1024).use { copy(req.body, it, length, item) }
      if (part.length() != length) throw IllegalStateException("short")
      val target = synchronized(this) {
        freeFile(dir, name, false).also { if (!part.renameTo(it)) throw IllegalStateException("rename") }
      }
      item.name = target.name
      item.path = target.path
      item.state = "done"
      MediaScannerConnection.scanFile(context, arrayOf(target.path), null, null)
      json(out, 200, JSONObject().put("name", target.name))
    } catch (e: Exception) {
      part.delete()
      item.state = "failed"
      runCatching { json(out, 500, JSONObject().put("error", "write")) }
    }
  }

  private fun mkdir(req: Request, out: OutputStream) {
    val parent = allowed(req.query["dir"])?.takeIf { it.isDirectory && it.canWrite() } ?: return json(out, 403, JSONObject().put("error", "folder"))
    val name = req.query["name"]?.let(::safeName) ?: return json(out, 400, JSONObject().put("error", "name"))
    val dir = File(parent, name)
    if (dir.exists()) return json(out, 409, JSONObject().put("error", "exists"))
    if (!dir.mkdir()) return json(out, 500, JSONObject().put("error", "write"))
    json(out, 200, JSONObject().put("path", dir.path))
  }

  /** A plain file name (no folders, no dot-dot), or null. */
  private fun safeName(raw: String): String? {
    val name = raw.substringAfterLast('/').substringAfterLast('\\').trim()
    return name.takeIf { it.isNotEmpty() && it != "." && it != ".." && it.length <= 255 && !name.startsWith(".") }
  }

  private fun mime(file: File) = MimeTypeMap.getSingleton().getMimeTypeFromExtension(file.extension.lowercase()) ?: "application/octet-stream"

  private fun addLog(item: LogItem) {
    log.addFirst(item)
    while (log.size > LOG_SIZE) log.pollLast()
  }

  private fun newId() = ByteArray(6).also { random.nextBytes(it) }.joinToString("") { "%02x".format(it) }

  // ---- Wire helpers ----------------------------------------------------------------------

  private fun readExactly(input: InputStream, n: Int): ByteArray {
    val buf = ByteArray(n)
    var read = 0
    while (read < n) {
      val r = input.read(buf, read, n - read)
      if (r < 0) break
      read += r
    }
    return buf.copyOf(read)
  }

  private fun copy(input: InputStream, output: OutputStream, length: Long, item: LogItem?) {
    val buf = ByteArray(128 * 1024)
    var left = length
    while (left > 0) {
      val r = input.read(buf, 0, minOf(buf.size.toLong(), left).toInt())
      if (r < 0) break
      output.write(buf, 0, r)
      left -= r
      item?.bytes?.addAndGet(r.toLong())
    }
    output.flush()
  }

  /** Copies a whole file into `output` (the ZIP stream), counting bytes for the activity log. */
  private fun copyAll(input: InputStream, output: OutputStream, item: LogItem?) {
    val buf = ByteArray(128 * 1024)
    while (true) {
      val r = input.read(buf)
      if (r < 0) break
      output.write(buf, 0, r)
      item?.bytes?.addAndGet(r.toLong())
    }
  }

  private fun json(out: OutputStream, status: Int, body: JSONObject, extra: Map<String, String> = emptyMap()) {
    val bytes = body.toString().toByteArray()
    respond(out, status, "application/json", bytes.size.toLong(), extra + ("Cache-Control" to "no-store")) { it.write(bytes) }
  }

  private fun respond(out: OutputStream, status: Int, type: String, length: Long, headers: Map<String, String>, body: (OutputStream) -> Unit) {
    val head = StringBuilder()
      .append("HTTP/1.1 $status ${REASONS[status] ?: "OK"}\r\n")
      .append("Content-Type: $type\r\n")
      .append("Content-Length: $length\r\n")
      .append("Connection: close\r\n")
      .append("X-Content-Type-Options: nosniff\r\n")
      .append("X-Frame-Options: DENY\r\n")
    headers.forEach { (k, v) -> head.append("$k: $v\r\n") }
    head.append("\r\n")
    out.write(head.toString().toByteArray())
    body(out)
    out.flush()
  }

  companion object {
    private const val COOKIE = "pandora"
    private const val MAX_CONNECTIONS = 16
    private const val LOG_SIZE = 40
    /** Cap on the ZIP request body (the list of selected file names). */
    private const val MAX_ZIP_BODY = 512 * 1024
    /** MIME types that can run script when a browser renders them. */
    private val ACTIVE_TYPES = setOf(
      "text/html", "application/xhtml+xml", "image/svg+xml", "application/xml", "text/xml",
      "application/javascript", "text/javascript", "application/x-javascript", "text/x-component",
    )
    private const val THUMB = 320
    private val IMAGE_EXT = setOf("jpg", "jpeg", "png", "webp", "gif", "heic", "heif", "bmp")
    private val VIDEO_EXT = setOf("mp4", "mkv", "mov", "webm", "3gp", "m4v", "avi")
    /** Folders the browser never sees (relative to a volume root). */
    private val BLOCKED = listOf("android/data", "android/obb", ".pandora")
    /** Failure key that counts wrong PINs from every address together. */
    private const val ANY_IP = "*"
    private const val IP_FREE_TRIES = 5
    private const val ALL_FREE_TRIES = 20
    private val REASONS = mapOf(
      200 to "OK", 206 to "Partial Content", 400 to "Bad Request", 401 to "Unauthorized", 403 to "Forbidden",
      404 to "Not Found", 409 to "Conflict", 411 to "Length Required", 413 to "Payload Too Large",
      416 to "Range Not Satisfiable", 429 to "Too Many Requests", 500 to "Internal Server Error", 507 to "Insufficient Storage",
    )
  }
}
