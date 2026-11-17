package pandora.fashmuyhee.dev.features.wifi

import android.graphics.Bitmap
import androidx.lifecycle.*
import com.google.zxing.BarcodeFormat
import com.google.zxing.qrcode.QRCodeWriter
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.services.*

/** Polls the preserved PIN-authenticated local server and generates its real address QR code. */
internal class WifiViewModel : ViewModel() {
    val state = MutableStateFlow(snapshot(""))
    val qr = MutableStateFlow<Bitmap?>(null)
    init { viewModelScope.launch { while (true) { state.value = snapshot(state.value.error); delay(700) } } }
    fun start() = viewModelScope.launch(Dispatchers.IO) {
        val context = AppServices.activity?.applicationContext ?: return@launch
        val error = WifiHost.start(context)
        state.value = snapshot(error)
        if (state.value.running) {
            val matrix = QRCodeWriter().encode(state.value.url, BarcodeFormat.QR_CODE, 360, 360)
            qr.value = Bitmap.createBitmap(matrix.width, matrix.height, Bitmap.Config.ARGB_8888).apply {
                for (y in 0 until height) for (x in 0 until width) setPixel(x, y, if (matrix.get(x, y)) android.graphics.Color.BLACK else android.graphics.Color.WHITE)
            }
        }
    }
    /** Reports a denied Local network request without starting a server. */
    fun localNetworkDenied() { state.value = snapshot("localNetwork") }

    /** Stops the server and removes the active QR code. */
    fun stop() {
        val activity = AppServices.activity
        if (activity == null) WifiHost.stop() else WifiTransferService.stop(activity)
        state.value = snapshot("")
        qr.value = null
        AppServices.files.changed()
    }
    private fun snapshot(error: String): WifiTransferStatus {
        val server = WifiHost.server
        return WifiTransferStatus(server != null, WifiHost.address, server?.pin ?: "", AppServices.activity?.let { WifiHost.network(it) } ?: "",
            server?.clients?.values?.sortedByDescending { it.lastSeen }?.map { WifiClient(it.ip, it.agent, it.since.toDouble(), it.lastSeen.toDouble()) }?.toTypedArray() ?: emptyArray(),
            server?.log?.map { WifiLogItem(it.id, it.name, it.path, it.upload, it.bytes.get().toDouble(), it.total.toDouble(), it.state, it.at.toDouble()) }?.toTypedArray() ?: emptyArray(), error)
    }
}
