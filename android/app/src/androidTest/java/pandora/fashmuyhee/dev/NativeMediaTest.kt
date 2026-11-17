package pandora.fashmuyhee.dev

import android.Manifest
import android.graphics.*
import android.graphics.pdf.PdfDocument
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Build
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import kotlinx.coroutines.runBlocking
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import pandora.fashmuyhee.dev.services.*
import java.io.File
import java.net.HttpURLConnection
import java.net.Inet4Address
import java.net.Proxy
import java.net.ServerSocket
import java.net.URL
import java.net.URLEncoder

/** Real renderer, APK and authenticated local-server checks on Android. */
@RunWith(AndroidJUnit4::class)
class NativeMediaTest {
    private val context get() = InstrumentationRegistry.getInstrumentation().targetContext
    private lateinit var folder: File
    @Before fun setup() {
        InstrumentationRegistry.getInstrumentation().uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        folder = File(AppServices.files.root, "Download/PandoraMediaTests").apply { mkdirs() }
    }
    @After fun cleanup() { folder.deleteRecursively() }
    @Test fun pdfPagesRenderAndSearchRealText() = runBlocking {
        val pdf = File(folder, "sample.pdf")
        val document = PdfDocument()
        try {
            val page = document.startPage(PdfDocument.PageInfo.Builder(300, 400, 1).create())
            page.canvas.drawText("Pandora searchable PDF", 20f, 60f, Paint().apply { textSize = 18f })
            document.finishPage(page)
            pdf.outputStream().use { document.writeTo(it) }
        } finally { document.close() }
        val info = AppServices.storage.pdfInfo(pdf.path).await()
        assertEquals("", info.error); assertEquals(1.0, info.pageCount, 0.0)
        val rendered = AppServices.storage.renderPdfPage(pdf.path, 0.0, 600.0).await()
        assertTrue(File(rendered).length() > 0)
        val result = AppServices.storage.searchPdf(pdf.path, "Pandora").await()
        assertTrue(result.hasText); assertEquals(1, result.hits.size)
    }
    @Test fun apkInspectorReadsTheRunningNativeApp() = runBlocking {
        val apk = AppServices.storage.apkInfo(context.applicationInfo.sourceDir).await()
        assertEquals("", apk.error)
        assertEquals("pandora.fashmuyhee.dev", apk.packageName)
        assertEquals(BuildConfig.VERSION_NAME, apk.versionName)
        assertTrue(apk.sameSigner)
        assertEquals(64, apk.certSha256.length)
        assertTrue(File(apk.iconPath).isFile)
    }
    @Test fun searchIncludesFoldersAndFiles() = runBlocking {
        val child = File(folder, "FolderToFind").apply { mkdir() }
        File(folder, "FileToFind.txt").writeText("indexed")
        AppServices.files.refresh()
        assertTrue(AppServices.files.search("FolderToFind").any { it.path == child.path && it.directory })
        assertTrue(AppServices.files.search("FileToFind").any { it.name == "FileToFind.txt" })
    }
    @Test fun wifiHostRequiresLanPermissionAndServesItsPublishedAddress() {
        val network = requireNotNull(context.getSystemService(ConnectivityManager::class.java))
        val active = network.activeNetwork
        Assume.assumeNotNull(active)
        val wifi = network.getNetworkCapabilities(active!!)?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true
        val address = network.getLinkProperties(active)?.linkAddresses?.map { it.address }
            ?.filterIsInstance<Inet4Address>()?.firstOrNull { it.isSiteLocalAddress }?.hostAddress
        Assume.assumeTrue("Requires a connected Wi-Fi network with a private IPv4 address", wifi && address != null)

        try {
            if (Build.VERSION.SDK_INT >= 37 && !WifiHost.hasLocalNetworkAccess(context)) {
                assertEquals("localNetwork", WifiHost.start(context))
                assertNull(WifiHost.server)
                InstrumentationRegistry.getInstrumentation().uiAutomation
                    .grantRuntimePermission(context.packageName, Manifest.permission.ACCESS_LOCAL_NETWORK)
            }
            assertEquals("", WifiHost.start(context))
            val endpoint = URL(WifiHost.address)
            assertEquals(address, endpoint.host)
            val request = endpoint.openConnection(Proxy.NO_PROXY) as HttpURLConnection
            try {
                request.connectTimeout = 5000
                request.readTimeout = 5000
                assertEquals(200, request.responseCode)
                assertTrue(request.inputStream.bufferedReader().use { "Pandora" in it.readText() })
            } finally {
                request.disconnect()
            }
        } finally {
            WifiTransferService.stop(context)
        }
    }

    @Test fun wifiServerRequiresPinAndBlocksVaultPaths() {
        val port = ServerSocket(0).use { it.localPort }
        val server = WifiServer(context, "127.0.0.1", port, "123456")
        fun request(path: String, cookie: String? = null, body: String? = null): Triple<Int, String, String?> {
            val connection = URL("http://127.0.0.1:$port$path").openConnection() as HttpURLConnection
            connection.connectTimeout = 3000; connection.readTimeout = 3000
            if (cookie != null) connection.setRequestProperty("Cookie", cookie)
            if (body != null) { connection.requestMethod = "POST"; connection.doOutput = true; connection.outputStream.use { it.write(body.toByteArray()) } }
            val code = connection.responseCode
            val text = (if (code >= 400) connection.errorStream else connection.inputStream)?.bufferedReader()?.use { it.readText() } ?: ""
            val result = Triple(code, text, connection.getHeaderField("Set-Cookie"))
            connection.disconnect(); return result
        }
        try {
            assertEquals(401, request("/api/roots").first)
            assertEquals(403, request("/api/login", body = "pin=000000").first)
            val login = request("/api/login", body = "pin=123456")
            assertEquals(200, login.first)
            val cookie = requireNotNull(login.third).substringBefore(';')
            assertEquals(200, request("/api/roots", cookie).first)
            val forbidden = URLEncoder.encode("${AppServices.files.root}/.Pandora/Vault", "UTF-8")
            assertEquals(404, request("/api/list?path=$forbidden", cookie).first)
            val outside = URLEncoder.encode(context.filesDir.path, "UTF-8")
            assertEquals(404, request("/api/list?path=$outside", cookie).first)
        } finally { server.stop() }
    }
}
