package com.margelo.nitro.pandora.nativecore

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

  @Synchronized
  fun render(context: Context, path: String, page: Int, width: Int): String {
    val file = File(path)
    val out = File(cacheDir(context), "${key(path, file.lastModified())}-$page-$width.jpg")
    if (out.exists()) return out.path
    return try {
      val r = rendererFor(path)
      if (page !in 0 until r.pageCount) return ""
      r.openPage(page).use { p ->
        val w = width.coerceIn(16, 2400)
        val h = (w.toLong() * p.height / p.width).toInt().coerceAtLeast(1)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        // Pages are transparent where nothing is drawn; paper is white.
        bitmap.eraseColor(Color.WHITE)
        p.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
        FileOutputStream(out).use { bitmap.compress(Bitmap.CompressFormat.JPEG, 88, it) }
        bitmap.recycle()
      }
      out.path
    } catch (e: Exception) {
      ""
    }
  }

  @Synchronized
  fun search(path: String, query: String): Array<PdfSearchHit> {
    if (Build.VERSION.SDK_INT < 35 || query.isBlank()) return emptyArray()
    return try {
      val r = rendererFor(path)
      val hits = mutableListOf<PdfSearchHit>()
      for (i in 0 until r.pageCount) {
        r.openPage(i).use { page -> hitOn(i, page, query)?.let(hits::add) }
      }
      hits.toTypedArray()
    } catch (e: Exception) {
      emptyArray()
    }
  }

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
