package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.os.Build
import android.os.ParcelFileDescriptor
import androidx.annotation.RequiresApi
import java.io.File
import java.io.FileOutputStream
import java.security.MessageDigest
import kotlin.math.sqrt

/**
 * PDF pages for the viewer, via the platform PdfRenderer. One document stays open between calls
 * (the viewer asks for many pages of the same file); PdfRenderer isn't thread-safe, so every call
 * is synchronized.
 */
internal object PdfPages {
  private var openPath: String? = null
  private var openStamp = 0L
  private var fd: ParcelFileDescriptor? = null
  private var renderer: PdfRenderer? = null

  /** Most pixels in one page bitmap (~64 MB at 4 bytes each). */
  private const val MAX_PIXELS = 16_000_000.0

  /** Longest bitmap side Android can draw. */
  private const val MAX_SIDE = 16_384

  @Synchronized
  fun info(path: String): PdfDocumentInfo =
    try {
      val r = rendererFor(path)
      val widths = DoubleArray(r.pageCount)
      val heights = DoubleArray(r.pageCount)
      for (i in 0 until r.pageCount) {
        r.openPage(i).use {
          widths[i] = it.width.toDouble()
          heights[i] = it.height.toDouble()
        }
      }
      PdfDocumentInfo(r.pageCount.toDouble(), widths, heights, Build.VERSION.SDK_INT >= 35, "")
    } catch (e: SecurityException) {
      close()
      PdfDocumentInfo(0.0, DoubleArray(0), DoubleArray(0), false, "password")
    } catch (e: Exception) {
      close()
      PdfDocumentInfo(0.0, DoubleArray(0), DoubleArray(0), false, "damaged")
    }

  /**
   * Draws a page to a cached JPEG. Only the drawing holds the renderer lock; the JPEG encode and
   * write run outside it, so the next page (or a thumbnail) is drawn meanwhile.
   */
  fun render(context: Context, path: String, page: Int, width: Int): String {
    val file = File(path)
    val out = File(cacheDir(context), "${key(path, file.lastModified())}-$page-$width.jpg")
    if (out.exists()) return out.path
    val bitmap = draw(path, page, width) ?: return ""
    // Written aside and renamed, so a failed write never leaves a broken page in the cache. The
    // name is per thread: two requests for the same page can now encode at once.
    val part = File("${out.path}.${Thread.currentThread().id}.part")
    return try {
      FileOutputStream(part).use { bitmap.compress(Bitmap.CompressFormat.JPEG, 88, it) }
      if (!part.renameTo(out)) throw java.io.IOException("rename failed")
      out.path
    } catch (e: Exception) {
      ""
    } finally {
      part.delete()
      bitmap.recycle()
    }
  }

  @Synchronized
  private fun draw(path: String, page: Int, width: Int): Bitmap? =
    try {
      val r = rendererFor(path)
      if (page !in 0 until r.pageCount) null
      else r.openPage(page).use { p ->
        val ratio = p.height.toDouble() / p.width.coerceAtLeast(1)
        var w = width.coerceIn(16, 2400)
        // Very tall pages (receipts, long web exports) would need a bitmap of hundreds of MB at full
        // width; cap the pixel count and draw them narrower instead (the view scales the image).
        if (w * w * ratio > MAX_PIXELS) w = sqrt(MAX_PIXELS / ratio).toInt().coerceIn(16, 2400)
        val h = (w * ratio).toInt().coerceIn(1, MAX_SIDE)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        // Pages are transparent where nothing is drawn; paper is white.
        bitmap.eraseColor(Color.WHITE)
        p.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
        bitmap
      }
    } catch (e: Exception) {
      null
    }

  /** Bumped by every search and by `cancelSearch`; a scan stops once it no longer owns the latest value. */
  @Volatile private var searchGeneration = 0L

  /** Stops the running search at its next page. */
  fun cancelSearch() {
    synchronized(this) { searchGeneration++ }
  }

  /**
   * Searches every page for `query`. The lock is taken per page, not for the whole scan, so page
   * renders interleave with a long search instead of leaving the viewer blank until it ends; a newer
   * search (or `cancelSearch`) stops this one. Pages without a match are checked for a text layer
   * until one is found, to tell "no match" from "nothing to search" (scanned PDFs).
   */
  fun search(path: String, query: String): PdfSearchResult {
    val generation = synchronized(this) { ++searchGeneration }
    if (Build.VERSION.SDK_INT < 35 || query.isBlank()) return PdfSearchResult(emptyArray(), true)
    val hits = mutableListOf<PdfSearchHit>()
    var hasText = false
    return try {
      val pageCount = synchronized(this) { rendererFor(path).pageCount }
      for (i in 0 until pageCount) {
        if (searchGeneration != generation) return PdfSearchResult(emptyArray(), true)
        synchronized(this) {
          rendererFor(path).openPage(i).use { page ->
            val hit = hitOn(i, page, query)
            if (hit != null) {
              hits.add(hit)
              hasText = true
            } else if (!hasText) {
              hasText = hasTextLayer(page)
            }
          }
        }
      }
      PdfSearchResult(hits.toTypedArray(), hasText)
    } catch (e: Exception) {
      PdfSearchResult(emptyArray(), true)
    }
  }

  @RequiresApi(35)
  private fun hasTextLayer(page: PdfRenderer.Page): Boolean = page.textContents.any { it.text.isNotBlank() }

  /** Matches on one page with their boxes as fractions of the page size (the viewer scales them to the drawn page). */
  @RequiresApi(35)
  private fun hitOn(index: Int, page: PdfRenderer.Page, query: String): PdfSearchHit? {
    val matches = page.searchText(query)
    if (matches.isEmpty()) return null
    val w = page.width.toDouble().coerceAtLeast(1.0)
    val h = page.height.toDouble().coerceAtLeast(1.0)
    val rects = ArrayList<Double>()
    val counts = DoubleArray(matches.size)
    matches.forEachIndexed { m, match ->
      counts[m] = match.bounds.size.toDouble()
      for (b in match.bounds) {
        rects.add(b.left / w)
        rects.add(b.top / h)
        rects.add(b.width() / w)
        rects.add(b.height() / h)
      }
    }
    return PdfSearchHit(index.toDouble(), matches.size.toDouble(), rects.toDoubleArray(), counts)
  }

  @Synchronized
  private fun rendererFor(path: String): PdfRenderer {
    val stamp = File(path).lastModified()
    renderer?.let { if (openPath == path && openStamp == stamp) return it }
    close()
    val descriptor = ParcelFileDescriptor.open(File(path), ParcelFileDescriptor.MODE_READ_ONLY)
    val r =
      try {
        PdfRenderer(descriptor)
      } catch (e: Exception) {
        descriptor.close()
        throw e
      }
    fd = descriptor
    renderer = r
    openPath = path
    openStamp = stamp
    return r
  }

  private fun close() {
    try { renderer?.close() } catch (_: Exception) {}
    try { fd?.close() } catch (_: Exception) {}
    renderer = null
    fd = null
    openPath = null
  }

  private fun cacheDir(context: Context): File = File(context.cacheDir, "pdf-pages").apply { mkdirs() }

  private fun key(path: String, stamp: Long): String =
    MessageDigest.getInstance("SHA-1").digest("$path:$stamp".toByteArray()).joinToString("") { "%02x".format(it) }.take(16)
}
