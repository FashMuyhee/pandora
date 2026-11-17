package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import java.io.File
import java.util.zip.ZipFile

/** Unpacks zip files (and APKs, which are zips) into a fresh folder. */
internal object ZipExtractor {
  fun extract(path: String, parent: String, folderName: String): String {
    val dest = freeFolder(File(parent), folderName.ifBlank { File(path).nameWithoutExtension })
    try {
      if (!dest.mkdirs()) return ""
      val root = dest.canonicalPath + File.separator
      var written = 0
      ZipFile(path).use { zip ->
        for (entry in zip.entries()) {
          val out = File(dest, entry.name)
          // Zip-slip: "../" or absolute entry names must never escape the folder.
          if (!out.canonicalPath.startsWith(root)) continue
          if (entry.isDirectory) {
            out.mkdirs()
            continue
          }
          out.parentFile?.mkdirs()
          zip.getInputStream(entry).use { input -> out.outputStream().buffered(IO_BUFFER_BYTES).use { input.copyTo(it, IO_BUFFER_BYTES) } }
          written++
        }
      }
      if (written == 0) {
        dest.deleteRecursively()
        return ""
      }
      return dest.path
    } catch (e: Exception) {
      dest.deleteRecursively()
      return ""
    }
  }

  /** `name`, or `name (2)`, `name (3)`… when it is taken. */
  private fun freeFolder(parent: File, name: String): File {
    var candidate = File(parent, name)
    var n = 2
    while (candidate.exists()) candidate = File(parent, "$name (${n++})")
    return candidate
  }
}
