package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.os.Environment
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
import java.nio.file.Files
import java.nio.file.StandardCopyOption

/**
 * Where the vault lives and what's in it. On shared storage (survives a reinstall):
 * `.Pandora/Vault/vault.json` (phrase-wrapped key), `index.pvi` (encrypted list of files) and one
 * `<id>.pv` per file (streaming AES-GCM) plus `<id>.pt` (encrypted thumbnail). In app storage:
 * `pandora-vault.json` with the passcode / fingerprint wraps (only usable on this phone).
 */
internal object VaultStore {
  /** Wrong passcodes allowed before entry is paused. */
  const val FREE_ATTEMPTS = 5

  @Volatile var keys: VaultCrypto.Keys? = null

  val dir: File get() = File(Environment.getExternalStorageDirectory(), ".Pandora/Vault")
  private val header: File get() = File(dir, "vault.json")
  private val indexFile: File get() = File(dir, "index.pvi")
  private fun local(ctx: Context) = File(ctx.filesDir, "pandora-vault.json")

  /** Removes this phone's passcode / fingerprint wraps, used only when the whole vault is deleted. */
  fun deleteLocal(ctx: Context) { local(ctx).delete() }
  fun openDir(ctx: Context) = File(ctx.cacheDir, "vault-open")
  fun thumbDir(ctx: Context) = File(ctx.cacheDir, "vault-thumbs")

  fun exists() = header.isFile

  fun readHeader(): JSONObject = JSONObject(header.readText())

  fun writeHeader(json: JSONObject) {
    dir.mkdirs()
    // Keeps the gallery and media scanner out.
    File(dir, ".nomedia").takeIf { !it.exists() }?.createNewFile()
    atomicWrite(header, json.toString().toByteArray())
  }

  fun readLocal(ctx: Context): JSONObject = local(ctx).takeIf { it.isFile }?.let { JSONObject(it.readText()) } ?: JSONObject()

  fun writeLocal(ctx: Context, json: JSONObject) = atomicWrite(local(ctx), json.toString().toByteArray())

  private fun atomicWrite(file: File, bytes: ByteArray) {
    val tmp = File(file.path + ".tmp")
    tmp.writeBytes(bytes)
    if (!tmp.renameTo(file)) {
      file.delete()
      tmp.renameTo(file)
    }
  }

  fun b64(bytes: ByteArray): String = Base64.encodeToString(bytes, Base64.NO_WRAP)

  fun unb64(s: String): ByteArray = Base64.decode(s, Base64.NO_WRAP)

  // ---- Index -------------------------------------------------------------------------------

  fun readIndex(k: VaultCrypto.Keys): JSONArray =
    if (!indexFile.isFile) JSONArray() else JSONArray(String(k.aead.decrypt(indexFile.readBytes(), INDEX_AD)))

  fun writeIndex(k: VaultCrypto.Keys, items: JSONArray) = atomicWrite(indexFile, k.aead.encrypt(items.toString().toByteArray(), INDEX_AD))

  private val INDEX_AD = "pandora-vault-index".toByteArray()

  fun itemFile(id: String) = File(dir, "$id.pv")

  fun thumbFile(id: String) = File(dir, "$id.pt")

  // ---- Files ---------------------------------------------------------------------------------

  /** Encrypts one file into the vault; returns its index entry. The original is left alone. */
  fun encrypt(k: VaultCrypto.Keys, source: File, task: ArchiveProgress): JSONObject {
    val id = VaultCrypto.randomBytes(12).joinToString("") { "%02x".format(it) }
    val out = itemFile(id)
    val part = File(out.path + ".pandora-part")
    try {
      part.outputStream().use { raw ->
        k.streaming.newEncryptingStream(raw, id.toByteArray()).use { enc -> source.inputStream().buffered(64 * 1024).use { task.copy(it, enc) } }
      }
      if (!part.renameTo(out)) throw IllegalStateException("rename")
    } catch (e: Throwable) {
      part.delete()
      throw e
    }
    thumbnail(source)?.let { thumbFile(id).writeBytes(k.aead.encrypt(it, id.toByteArray())) }
    return JSONObject()
      .put("id", id)
      .put("name", source.name)
      .put("size", source.length())
      .put("modified", source.lastModified())
      .put("added", System.currentTimeMillis())
      .put("from", source.parent ?: "")
  }

  /** Decrypts through a temporary file. Shared exports set [replaceExisting] to false. */
  fun decrypt(k: VaultCrypto.Keys, id: String, out: File, task: ArchiveProgress?, replaceExisting: Boolean = true) {
    out.parentFile?.mkdirs()
    val part = File.createTempFile(".pandora-", ".part", out.parentFile)
    try {
      itemFile(id).inputStream().use { raw ->
        k.streaming.newDecryptingStream(raw, id.toByteArray()).use { dec ->
          part.outputStream().buffered(IO_BUFFER_BYTES).use { if (task != null) task.copy(dec, it) else dec.copyTo(it, IO_BUFFER_BYTES) }
        }
      }
      if (replaceExisting) Files.move(part.toPath(), out.toPath(), StandardCopyOption.REPLACE_EXISTING)
      else Files.move(part.toPath(), out.toPath())
    } catch (e: Throwable) {
      part.delete()
      throw e
    }
  }

  /** Decrypted thumbnail in the cache (made once per unlock); '' when the item has none. */
  fun thumbPath(ctx: Context, k: VaultCrypto.Keys, id: String): String {
    val enc = thumbFile(id)
    if (!enc.isFile) return ""
    val out = File(thumbDir(ctx), "$id.jpg")
    if (!out.isFile) {
      out.parentFile?.mkdirs()
      out.writeBytes(k.aead.decrypt(enc.readBytes(), id.toByteArray()))
    }
    return out.path
  }

  /** A small JPEG of a picture or a video frame; null for anything else. */
  private fun thumbnail(file: File): ByteArray? {
    val ext = file.extension.lowercase()
    val bitmap: Bitmap? =
      try {
        when (ext) {
          in setOf("jpg", "jpeg", "png", "webp", "gif", "heic", "heif", "bmp") -> {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeFile(file.path, bounds)
            var sample = 1
            while (bounds.outWidth / (sample * 2) >= 320 && bounds.outHeight / (sample * 2) >= 320) sample *= 2
            BitmapFactory.decodeFile(file.path, BitmapFactory.Options().apply { inSampleSize = sample })
          }
          in setOf("mp4", "mkv", "mov", "webm", "3gp", "m4v") -> {
            val r = MediaMetadataRetriever()
            try {
              r.setDataSource(file.path)
              if (android.os.Build.VERSION.SDK_INT >= 27) r.getScaledFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, 320, 320)
              else r.getFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
            } finally {
              r.release()
            }
          }
          else -> null
        }
      } catch (e: Throwable) {
        null
      }
    bitmap ?: return null
    return ByteArrayOutputStream().use {
      bitmap.compress(Bitmap.CompressFormat.JPEG, 80, it)
      bitmap.recycle()
      it.toByteArray()
    }
  }

  /** Deletes decrypted copies and thumbnails (on lock). */
  fun wipeCaches(ctx: Context) {
    openDir(ctx).deleteRecursively()
    thumbDir(ctx).deleteRecursively()
  }
}
