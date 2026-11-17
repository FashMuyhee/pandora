package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import java.io.File
import java.io.FileOutputStream
import java.io.OutputStream
import java.util.zip.Deflater
import net.lingala.zip4j.io.outputstream.ZipOutputStream
import net.lingala.zip4j.model.ZipParameters
import net.lingala.zip4j.model.enums.AesKeyStrength
import net.lingala.zip4j.model.enums.CompressionLevel
import net.lingala.zip4j.model.enums.CompressionMethod
import net.lingala.zip4j.model.enums.EncryptionMethod
import org.apache.commons.compress.archivers.sevenz.SevenZMethod
import org.apache.commons.compress.archivers.sevenz.SevenZMethodConfiguration
import org.apache.commons.compress.archivers.sevenz.SevenZOutputFile
import org.apache.commons.compress.archivers.tar.TarArchiveEntry
import org.apache.commons.compress.archivers.tar.TarArchiveOutputStream
import org.apache.commons.compress.compressors.gzip.GzipCompressorOutputStream
import org.apache.commons.compress.compressors.gzip.GzipParameters
import org.tukaani.xz.LZMA2Options

/** Creates zip (optionally AES-256), 7z and tar.gz archives from files and folders. */
internal object ArchiveWriter {
  private const val PART = ".pandora-part"

  /** A file or folder to pack and its path inside the archive. */
  private class Item(val file: File, val name: String)

  fun run(spec: CompressSpec, task: ArchiveProgress): String {
    val dest = File(spec.destination)
    if (dest.exists()) throw TaskFailure("exists")
    val items = collect(spec.sources.map(::File))
    val files = items.filter { it.file.isFile }
    task.totals(files.size.toLong(), files.sumOf { it.file.length() })

    val part = File(dest.path + PART)
    try {
      when (spec.format) {
        ArchiveFormat.ZIP -> writeZip(part, items, spec.level.toInt(), spec.password, task)
        ArchiveFormat._7Z -> write7z(part, items, spec.level.toInt(), task)
        ArchiveFormat.TAR_GZ -> writeTarGz(part, items, spec.level.toInt(), task)
      }
      if (dest.exists() || !part.renameTo(dest)) throw TaskFailure("exists")
    } catch (e: Throwable) {
      part.delete()
      throw e
    }
    return dest.path
  }

  /** Everything under the sources, named relative to each source's parent ("Trip/IMG_1.jpg"). */
  private fun collect(sources: List<File>): List<Item> {
    val out = mutableListOf<Item>()
    for (source in sources) {
      if (!source.exists()) continue
      val base = source.parentFile ?: continue
      source.walkTopDown().forEach { f ->
        // Never pack an archive being written right now (compressing a folder into itself).
        if (f.name.endsWith(PART)) return@forEach
        if (f.isFile || f.isDirectory) out.add(Item(f, f.relativeTo(base).invariantSeparatorsPath))
      }
    }
    return out
  }

  private fun copyFile(file: File, out: OutputStream, task: ArchiveProgress) {
    task.startEntry(file.name)
    file.inputStream().buffered(64 * 1024).use { task.copy(it, out) }
  }

  private fun writeZip(part: File, items: List<Item>, level: Int, password: String, task: ArchiveProgress) {
    val encrypt = password.isNotEmpty()
    ZipOutputStream(FileOutputStream(part).buffered(IO_BUFFER_BYTES), if (encrypt) password.toCharArray() else null).use { zip ->
      for (item in items) {
        val isDir = item.file.isDirectory
        val params =
          ZipParameters().apply {
            fileNameInZip = if (isDir) "${item.name}/" else item.name
            lastModifiedFileTime = item.file.lastModified()
            compressionMethod = if (level == 0 || isDir) CompressionMethod.STORE else CompressionMethod.DEFLATE
            compressionLevel = when (level) { 1 -> CompressionLevel.FASTEST; 3 -> CompressionLevel.MAXIMUM; else -> CompressionLevel.NORMAL }
            // zip4j needs the size up front for stored entries.
            entrySize = if (isDir) 0 else item.file.length()
            if (encrypt && !isDir) {
              isEncryptFiles = true
              encryptionMethod = EncryptionMethod.AES
              aesKeyStrength = AesKeyStrength.KEY_STRENGTH_256
            }
          }
        zip.putNextEntry(params)
        if (!isDir) copyFile(item.file, zip, task)
        zip.closeEntry()
        if (!isDir) task.entryDone()
      }
    }
  }

  private fun write7z(part: File, items: List<Item>, level: Int, task: ArchiveProgress) {
    SevenZOutputFile(part).use { sz ->
      // Max stays at preset 6 (8 MB dictionary): higher presets need hundreds of MB of RAM.
      val method =
        if (level == 0) SevenZMethodConfiguration(SevenZMethod.COPY)
        else SevenZMethodConfiguration(SevenZMethod.LZMA2, LZMA2Options(when (level) { 1 -> 1; 3 -> 6; else -> 4 }))
      sz.setContentMethods(listOf(method))
      val out =
        object : OutputStream() {
          override fun write(b: Int) = sz.write(b)
          override fun write(b: ByteArray, off: Int, len: Int) = sz.write(b, off, len)
        }
      for (item in items) {
        sz.putArchiveEntry(sz.createArchiveEntry(item.file, item.name))
        if (item.file.isFile) copyFile(item.file, out, task)
        sz.closeArchiveEntry()
        if (item.file.isFile) task.entryDone()
      }
    }
  }

  private fun writeTarGz(part: File, items: List<Item>, level: Int, task: ArchiveProgress) {
    val gzip = GzipParameters().apply {
      compressionLevel = when (level) { 0 -> Deflater.NO_COMPRESSION; 1 -> Deflater.BEST_SPEED; 3 -> Deflater.BEST_COMPRESSION; else -> Deflater.DEFAULT_COMPRESSION }
    }
    TarArchiveOutputStream(GzipCompressorOutputStream(FileOutputStream(part).buffered(IO_BUFFER_BYTES), gzip)).use { tar ->
      tar.setLongFileMode(TarArchiveOutputStream.LONGFILE_POSIX)
      tar.setBigNumberMode(TarArchiveOutputStream.BIGNUMBER_POSIX)
      for (item in items) {
        tar.putArchiveEntry(TarArchiveEntry(item.file, item.name))
        if (item.file.isFile) copyFile(item.file, tar, task)
        tar.closeArchiveEntry()
        if (item.file.isFile) task.entryDone()
      }
    }
  }
}
