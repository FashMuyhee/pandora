package com.margelo.nitro.pandora.nativecore

import android.content.Context
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.QRCodeWriter
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel
import com.margelo.nitro.NitroModules

/** Wi-Fi transfer for JS: start / stop the server, read its status, draw its QR code. */
@Keep
@DoNotStrip
class HybridWifiTransfer : HybridWifiTransferSpec() {
  private val context: Context
    get() = NitroModules.applicationContext ?: throw IllegalStateException("React context is not ready")

  override fun start(): WifiTransferStatus {
    val error = WifiHost.start(context)
    return snapshot(error)
  }

  override fun stop() {
    WifiHost.stop()
    WifiTransferService.stop(context)
  }

  override fun status(): WifiTransferStatus = snapshot("")

  override fun qrRows(text: String): Array<String> {
    val hints = mapOf(EncodeHintType.ERROR_CORRECTION to ErrorCorrectionLevel.M, EncodeHintType.MARGIN to 0)
    val m = QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, hints)
    return Array(m.height) { y -> buildString(m.width) { for (x in 0 until m.width) append(if (m.get(x, y)) '1' else '0') } }
  }

  private fun snapshot(error: String): WifiTransferStatus {
    val server = WifiHost.server
    val clients = server?.clients?.values?.sortedByDescending { it.lastSeen }?.map {
      WifiClient(it.ip, it.agent, it.since.toDouble(), it.lastSeen.toDouble())
    } ?: emptyList()
    val log = server?.log?.map {
      WifiLogItem(it.id, it.name, it.path, it.upload, it.bytes.get().toDouble(), it.total.toDouble(), it.state, it.at.toDouble())
    } ?: emptyList()
    return WifiTransferStatus(
      server != null,
      WifiHost.address,
      server?.pin ?: "",
      if (server != null) WifiHost.network(context) else "",
      clients.toTypedArray(),
      log.toTypedArray(),
      error,
    )
  }
}
