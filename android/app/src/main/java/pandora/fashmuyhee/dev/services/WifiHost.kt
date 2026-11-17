package pandora.fashmuyhee.dev.services

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.wifi.WifiManager
import android.os.Build
import java.net.Inet4Address
import java.net.NetworkInterface
import java.security.SecureRandom

/** The one Wi-Fi transfer server, shared by the native screen and foreground service. */
internal object WifiHost {
  private const val FIRST_PORT = 8080

  @Volatile var server: WifiServer? = null
    private set
  @Volatile var address: String = ""
    private set
  private var wifiLock: WifiManager.WifiLock? = null

  /** Whether Android allows the app to accept connections from other devices on the LAN. */
  fun hasLocalNetworkAccess(context: Context): Boolean =
    Build.VERSION.SDK_INT < 37 ||
      context.checkSelfPermission(Manifest.permission.ACCESS_LOCAL_NETWORK) == PackageManager.PERMISSION_GRANTED

  /** Starts the server on Wi-Fi, returning an error code or an empty string on success. */
  @Synchronized
  fun start(context: Context): String {
    if (!hasLocalNetworkAccess(context)) return "localNetwork"
    if (server != null) return ""
    val ip = connectedWifiAddress(context) ?: interfaceAddress() ?: return "noWifi"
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

  /** Prefers Android's connected Wi-Fi link, even if mobile data or a VPN is the default. */
  @Suppress("DEPRECATION")
  private fun connectedWifiAddress(context: Context): String? {
    val manager = context.getSystemService(ConnectivityManager::class.java) ?: return null
    val active = manager.activeNetwork
    val candidates = (listOfNotNull(active) + manager.allNetworks).distinct()
    return candidates.firstNotNullOfOrNull { network ->
      val capabilities = manager.getNetworkCapabilities(network) ?: return@firstNotNullOfOrNull null
      if (!capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
          !capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN)) return@firstNotNullOfOrNull null
      manager.getLinkProperties(network)?.linkAddresses
        ?.map { it.address }?.filterIsInstance<Inet4Address>()
        ?.firstOrNull { it.isSiteLocalAddress }?.hostAddress
    }
  }

  /** Fallback for device hotspots and Ethernet, which may have no Wi-Fi network agent. */
  private fun interfaceAddress(): String? {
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
