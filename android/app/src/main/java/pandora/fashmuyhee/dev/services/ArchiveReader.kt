package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import java.io.BufferedInputStream
import java.io.File
import java.io.FileInputStream
import java.io.IOException
import java.io.InputStream
import java.io.RandomAccessFile
import net.lingala.zip4j.ZipFile
import net.lingala.zip4j.exception.ZipException
import net.lingala.zip4j.model.FileHeader
import net.lingala.zip4j.model.enums.AesKeyStrength
import net.lingala.zip4j.model.enums.CompressionMethod
import net.lingala.zip4j.model.enums.EncryptionMethod
import org.apache.commons.compress.PasswordRequiredException
import org.apache.commons.compress.archivers.sevenz.SevenZArchiveEntry
import org.apache.commons.compress.archivers.sevenz.SevenZFile
import org.apache.commons.compress.archivers.sevenz.SevenZMethod
import org.apache.commons.compress.archivers.tar.TarArchiveInputStream
import org.apache.commons.compress.compressors.bzip2.BZip2CompressorInputStream
import org.apache.commons.compress.compressors.gzip.GzipCompressorInputStream
import org.apache.commons.compress.compressors.xz.XZCompressorInputStream

/**
 * Lists archives and streams their entries (zip through zip4j, which handles AES; 7z, tar and gz
 * through Commons Compress). Every format is read the same way: `forEachEntry` hands each
 * entry's content to a callback, so extraction doesn't care about the format.
 */
internal object ArchiveReader {
  /** Formats by file name; null when the name isn't an archive Pandora can read. */
  fun formatOf(name: String): String? {
    val n = name.lowercase()
    return when {
      n.endsWith(".zip") -> "zip"
      n.endsWith(".7z") -> "7z"
      n.endsWith(".tar") -> "tar"
      n.endsWith(".tar.gz") || n.endsWith(".tgz") -> "tar.gz"
      n.endsWith(".tar.bz2") || n.endsWith(".tbz2") || n.endsWith(".tbz") -> "tar.bz2"
      n.endsWith(".tar.xz") || n.endsWith(".txz") -> "tar.xz"
      n.endsWith(".gz") -> "gz"
      else -> null
    }
  }

  /** Error code for an exception thrown while reading or writing. */
  fun errorCodeOf(e: Throwable): String =
    when {
      e is ZipException && e.type == ZipException.Type.WRONG_PASSWORD -> "wrongPassword"
      e is PasswordRequiredException -> "needsPassword"
      e.message?.contains("ENOSPC") == true || e.message?.contains("No space") == true -> "space"
      else -> "io"
    }

  fun inspect(path: String, password: String): ArchiveInfo {
    val file = File(path)
    val format = formatOf(file.name) ?: return empty(ArchiveStatus.UNSUPPORTED, "")
    if (!file.isFile) return empty(ArchiveStatus.UNREADABLE, format)
    return try {
      when (format) {
        "zip" -> inspectZip(file, password)
        "7z" -> inspectSevenZ(file, password)
        "gz" -> inspectGzip(file)
        else -> inspectTar(file, format)
      }
    } catch (e: PasswordRequiredException) {
      empty(ArchiveStatus.NEEDSPASSWORD, format).copy(namesEncrypted = true, encryption = "AES-256")
    } catch (e: Exception) {
      // A 7z with encrypted names can't even be opened with the wrong password.
      if (format == "7z" && password.isNotEmpty()) empty(ArchiveStatus.WRONGPASSWORD, format).copy(namesEncrypted = true, encryption = "AES-256")
      else empty(ArchiveStatus.UNREADABLE, format)
    }
  }

  /**
   * Calls `onEntry` for every entry in archive order. For files it gets an open stream of the
   * content; for folders the stream is null.
   */
  fun forEachEntry(path: String, password: String, onEntry: (entry: ArchiveEntry, content: InputStream?) -> Unit) {
    val file = File(path)
    when (val format = formatOf(file.name)) {
      "zip" -> openZip(file, password).use { zip ->
        for (h in zip.fileHeaders) {
          val entry = zipEntry(h)
          if (entry.isDirectory) onEntry(entry, null) else zip.getInputStream(h).use { onEntry(entry, it) }
        }
      }
      "7z" -> openSevenZ(file, password).use { sz ->
        var e = sz.nextEntry
        while (e != null) {
          val entry = sevenZEntry(e)
          if (entry.isDirectory) onEntry(entry, null)
          else onEntry(entry, object : InputStream() {
            override fun read(): Int = sz.read()
            override fun read(b: ByteArray, off: Int, len: Int): Int = sz.read(b, off, len)
          })
          e = sz.nextEntry
        }
      }
      "gz" -> GzipCompressorInputStream(BufferedInputStream(FileInputStream(file))).use { onEntry(gzipEntry(file), it) }
      null -> throw TaskFailure("unsupported")
      else -> tarStream(file, format).use { tar ->
        var e = tar.nextEntry
        while (e != null) {
          if (tar.canReadEntryData(e)) {
            val entry = ArchiveEntry(clean(e.name), e.isDirectory, e.size.toDouble(), e.size.toDouble(), e.modTime.time.toDouble())
            onEntry(entry, if (entry.isDirectory) null else tar)
          }
          e = tar.nextEntry
        }
      }
    }
  }

  // ---- zip -------------------------------------------------------------------------------

  private fun openZip(file: File, password: String) = ZipFile(file, password.takeIf { it.isNotEmpty() }?.toCharArray())

  private fun inspectZip(file: File, password: String): ArchiveInfo = openZip(file, password).use { zip ->
    if (!zip.isValidZipFile) return empty(ArchiveStatus.UNREADABLE, "zip")
    val headers = zip.fileHeaders
    val encrypted = headers.filter { it.isEncrypted }
    val encryption =
      when {
        encrypted.isEmpty() -> ""
        encrypted.any { it.encryptionMethod == EncryptionMethod.AES } -> {
          val strength = encrypted.firstNotNullOfOrNull { it.aesExtraDataRecord?.aesKeyStrength }
          if (strength == AesKeyStrength.KEY_STRENGTH_128) "AES-128" else if (strength == AesKeyStrength.KEY_STRENGTH_192) "AES-192" else "AES-256"
        }
        else -> "ZipCrypto"
      }
    val status =
      when {
        encrypted.isEmpty() -> ArchiveStatus.OK
        password.isEmpty() -> ArchiveStatus.NEEDSPASSWORD
        zipPasswordWorks(zip, encrypted) -> ArchiveStatus.OK
        else -> ArchiveStatus.WRONGPASSWORD
      }
    val entries = headers.map(::zipEntry)
    val first = headers.firstOrNull { !it.isDirectory }
    val method = first?.let { methodName(if (it.compressionMethod == CompressionMethod.AES_INTERNAL_ONLY) it.aesExtraDataRecord?.compressionMethod else it.compressionMethod) } ?: ""
    ArchiveInfo(status, "zip", method, encryption, false, entries.toTypedArray(), entries.sumOf { it.size })
  }

  /** zip4j checks the password when a stream opens (AES verifier, ZipCrypto header byte). */
  private fun zipPasswordWorks(zip: ZipFile, encrypted: List<FileHeader>): Boolean {
    val probe = encrypted.filter { !it.isDirectory }.minByOrNull { it.compressedSize } ?: return true
    return try {
      zip.getInputStream(probe).use { it.read(ByteArray(256)) }
      true
    } catch (e: ZipException) {
      if (e.type == ZipException.Type.WRONG_PASSWORD) false else throw e
    }
  }

  private fun zipEntry(h: FileHeader) =
    ArchiveEntry(clean(h.fileName), h.isDirectory, h.uncompressedSize.toDouble(), h.compressedSize.toDouble(), h.lastModifiedTimeEpoch.toDouble())

  private fun methodName(m: CompressionMethod?) =
    when (m) {
      CompressionMethod.DEFLATE -> "Deflate"
      CompressionMethod.STORE -> "Store"
      null -> ""
      else -> m.name.lowercase().replaceFirstChar { it.uppercase() }
    }

  // ---- 7z --------------------------------------------------------------------------------

  private fun openSevenZ(file: File, password: String): SevenZFile {
    val builder = SevenZFile.builder().setFile(file)
    if (password.isNotEmpty()) builder.setPassword(password.toCharArray())
    return builder.get()
  }

  private fun inspectSevenZ(file: File, password: String): ArchiveInfo = openSevenZ(file, password).use { sz ->
    val all = sz.entries.toList()
    val isAes = { e: SevenZArchiveEntry -> e.hasStream() && e.contentMethods?.any { it.method == SevenZMethod.AES256SHA256 } == true }
    val encrypted = all.filter(isAes)
    val status =
      when {
        encrypted.isEmpty() -> ArchiveStatus.OK
        password.isEmpty() -> ArchiveStatus.NEEDSPASSWORD
        sevenZPasswordWorks(sz, encrypted) -> ArchiveStatus.OK
        else -> ArchiveStatus.WRONGPASSWORD
      }
    val entries = all.map(::sevenZEntry)
    val method = all.firstOrNull { it.hasStream() }?.contentMethods?.map { it.method }?.lastOrNull { it != SevenZMethod.AES256SHA256 }
    val methodLabel = when (method) { null -> ""; SevenZMethod.COPY -> "Store"; else -> method.name.replace('_', ' ') }
    ArchiveInfo(status, "7z", methodLabel, if (encrypted.isEmpty()) "" else "AES-256", false, entries.toTypedArray(), entries.sumOf { it.size })
  }

  /** A wrong key only shows once the decoder chokes on garbage, so read the first bit of a file. */
  private fun sevenZPasswordWorks(sz: SevenZFile, encrypted: List<SevenZArchiveEntry>): Boolean {
    val probe = encrypted.minByOrNull { it.size } ?: return true
    return try {
      sz.getInputStream(probe).use { input ->
        val buffer = ByteArray(64 * 1024)
        var left = minOf(probe.size, 1L shl 20)
        while (left > 0) {
          val n = input.read(buffer, 0, minOf(buffer.size.toLong(), left).toInt())
          if (n < 0) break
          left -= n
        }
      }
      true
    } catch (e: IOException) {
      false
    }
  }

  private fun sevenZEntry(e: SevenZArchiveEntry) =
    ArchiveEntry(clean(e.name), e.isDirectory, e.size.toDouble(), e.size.toDouble(), if (e.hasLastModifiedDate) e.lastModifiedDate.time.toDouble() else 0.0)

  // ---- tar and gz -------------------------------------------------------------------------

  private fun tarStream(file: File, format: String): TarArchiveInputStream {
    val raw = BufferedInputStream(FileInputStream(file), 64 * 1024)
    val inner: InputStream =
      when (format) {
        "tar.gz" -> GzipCompressorInputStream(raw, true)
        "tar.bz2" -> BZip2CompressorInputStream(raw, true)
        "tar.xz" -> XZCompressorInputStream(raw, true)
        else -> raw
      }
    return TarArchiveInputStream(inner)
  }

  // Tar has no index, so listing reads the whole (decompressed) stream once.
  private fun inspectTar(file: File, format: String): ArchiveInfo = tarStream(file, format).use { tar ->
    val entries = mutableListOf<ArchiveEntry>()
    var e = tar.nextEntry
    while (e != null) {
      entries.add(ArchiveEntry(clean(e.name), e.isDirectory, e.size.toDouble(), e.size.toDouble(), e.modTime.time.toDouble()))
      e = tar.nextEntry
    }
    val method = when (format) { "tar.gz" -> "Gzip"; "tar.bz2" -> "Bzip2"; "tar.xz" -> "XZ"; else -> "Store" }
    ArchiveInfo(ArchiveStatus.OK, format, method, "", false, entries.toTypedArray(), entries.sumOf { it.size })
  }

  private fun inspectGzip(file: File): ArchiveInfo {
    val entry = gzipEntry(file)
    return ArchiveInfo(ArchiveStatus.OK, "gz", "Gzip", "", false, arrayOf(entry), entry.size)
  }

  /** A plain .gz holds one file; its size (mod 4 GB) is the trailer's last four bytes. */
  private fun gzipEntry(file: File): ArchiveEntry {
    val size =
      try {
        RandomAccessFile(file, "r").use { raf ->
          raf.seek(raf.length() - 4)
          val b = ByteArray(4)
          raf.readFully(b)
          (b[0].toLong() and 0xff) or ((b[1].toLong() and 0xff) shl 8) or ((b[2].toLong() and 0xff) shl 16) or ((b[3].toLong() and 0xff) shl 24)
        }
      } catch (e: Exception) {
        0L
      }
    return ArchiveEntry(file.name.dropLast(3), false, size.toDouble(), file.length().toDouble(), file.lastModified().toDouble())
  }

  // ---- shared ----------------------------------------------------------------------------

  /** "./a\\b/" → "a/b": forward slashes, no leading "./" or "/", no trailing slash. */
  private fun clean(name: String): String = name.replace('\\', '/').trimStart('/').removePrefix("./").trimEnd('/')

  private fun empty(status: ArchiveStatus, format: String) = ArchiveInfo(status, format, "", "", false, emptyArray(), 0.0)
}
