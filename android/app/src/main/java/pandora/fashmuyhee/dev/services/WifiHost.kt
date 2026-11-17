package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.net.wifi.WifiManager
import java.net.Inet4Address
import java.net.NetworkInterface
import java.security.SecureRandom

/** The one Wi-Fi transfer server, shared by the JS module and its foreground service. */
internal object WifiHost {
  private const val FIRST_PORT = 8080

  @Volatile var server: WifiServer? = null
    private set
  @Volatile var address: String = ""
    private set
  private var wifiLock: WifiManager.WifiLock? = null

  /** Starts the server on the Wi-Fi address; returns '' or why it couldn't ("noWifi", "port"). */
  @Synchronized
  fun start(context: Context): String {
    if (server != null) return ""
    val ip = localAddress() ?: return "noWifi"
    val pin = SecureRandom().nextInt(1_000_000).toString().padStart(6, '0')
    // 8080 is often taken by other apps' servers; try the next few.
    val started = (FIRST_PORT until FIRST_PORT + 10).firstNotNullOfOrNull { port ->
      runCatching { WifiServer(context.applicationContext, ip, port, pin) }.getOrNull()
    } ?: return "port"
    server = started
    address = "http://$ip:${started.port}"
    val wifi = context.applicationContext.getSystemService(WifiManager::class.java)
    @Suppress("DEPRECATION")
    wifiLock = wifi?.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "pandora:wifi-transfer")?.apply {
      setReferenceCounted(false)
      acquire()
    }
    WifiTransferService.start(context)
    return ""
  }

  @Synchronized
  fun stop() {
    server?.stop()
    server = null
    address = ""
    wifiLock?.takeIf { it.isHeld }?.release()
    wifiLock = null
  }

  /** The phone's IPv4 address on Wi-Fi (or its own hotspot), else null. */
  private fun localAddress(): String? {
    val interfaces = runCatching { NetworkInterface.getNetworkInterfaces()?.toList() }.getOrNull() ?: return null
    val candidates = interfaces.filter { it.isUp && !it.isLoopback }
      .sortedBy { if (it.name.startsWith("wlan")) 0 else if (it.name.startsWith("ap") || it.name.startsWith("swlan")) 1 else 2 }
    for (nif in candidates) {
      if (!(nif.name.startsWith("wlan") || nif.name.startsWith("ap") || nif.name.startsWith("swlan") || nif.name.startsWith("eth"))) continue
      val v4 = nif.inetAddresses.toList().filterIsInstance<Inet4Address>().firstOrNull { it.isSiteLocalAddress }
      if (v4 != null) return v4.hostAddress
    }
    return null
  }

  /** Wi-Fi name when Android shares it without location access; usually ''. */
  fun network(context: Context): String {
    val wifi = context.applicationContext.getSystemService(WifiManager::class.java) ?: return ""
    @Suppress("DEPRECATION")
    val ssid = runCatching { wifi.connectionInfo?.ssid }.getOrNull()?.trim('"') ?: return ""
    return if (ssid.isBlank() || ssid == "<unknown ssid>") "" else ssid
  }
}
