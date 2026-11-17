package pandora.fashmuyhee.dev

import android.app.PictureInPictureParams
import android.content.Intent
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.fragment.app.FragmentActivity
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.features.vault.LockViewModel
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.services.IncomingFiles
import java.io.File

/** Native Kotlin activity; no React host, JavaScript runtime or development server is loaded. */
class MainActivity : FragmentActivity() {
    internal val app: AppViewModel by viewModels()
    private val lock: LockViewModel by viewModels()
    private val pip = androidx.compose.runtime.mutableStateOf(false)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        AppServices.activity = this
        setContent { PandoraApp(app, lock, pip.value) }
        if (savedInstanceState == null) acceptIntent(intent)
    }
    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); setIntent(intent); acceptIntent(intent) }
    override fun onResume() { super.onResume(); AppServices.activity = this; lock.foreground(app); AppServices.files.changed() }
    override fun onStop() { super.onStop(); if (!isInPictureInPictureMode) lock.background(app.holdExternalLock) }
    override fun onDestroy() { if (AppServices.activity === this) AppServices.activity = null; super.onDestroy() }
    override fun onPictureInPictureModeChanged(isInPictureInPictureMode: Boolean, newConfig: android.content.res.Configuration) { super.onPictureInPictureModeChanged(isInPictureInPictureMode, newConfig); pip.value = isInPictureInPictureMode }
    /** Opens folders from removable-volume cards without relying on an Expo route. */
    fun openFolder(path: String) { app.navigator.open(Destination("folder", path)) }
    private fun acceptIntent(intent: Intent?) {
        intent ?: return
        if (intent.getBooleanExtra("openAudio", false)) {
            val current = pandora.fashmuyhee.dev.features.viewer.AudioPlayback.state.value.path
            if (current.isNotBlank()) app.navigator.open(Destination("viewer", current))
            return
        }
        if (intent.action == Intent.ACTION_VIEW && intent.data?.scheme == "pandora") {
            val uri = intent.data ?: return
            when (uri.host) {
                "wifi" -> app.navigator.open(Destination("wifi"))
                "folder", "archive", "viewer" -> {
                    val path = uri.getQueryParameter("path") ?: return
                    val real = runCatching { File(path).canonicalPath }.getOrNull() ?: return
                    if (AppServices.storage.getVolumes().any { real.startsWith(it.path + "/") || real == it.path }) app.navigator.open(Destination(uri.host!!, real))
                }
            }
            return
        }
        val uris = when (intent.action) {
            Intent.ACTION_VIEW -> listOfNotNull(intent.data)
            Intent.ACTION_SEND -> listOfNotNull(intent.getParcelableExtra<android.net.Uri>(Intent.EXTRA_STREAM))
            Intent.ACTION_SEND_MULTIPLE -> intent.getParcelableArrayListExtra<android.net.Uri>(Intent.EXTRA_STREAM)?.toList() ?: emptyList()
            else -> emptyList()
        }
        if (uris.isEmpty() && intent.action != Intent.ACTION_SEND) return
        lifecycleScope.launch {
            try {
                val items = withContext(Dispatchers.IO) {
                    if (uris.isNotEmpty()) uris.map { IncomingFiles.openCopy(this@MainActivity, it.toString()) }
                    else listOf(fileItem(File(cacheDir, "shared-text.txt").apply { writeText(intent.getCharSequenceExtra(Intent.EXTRA_TEXT)?.toString() ?: "") }))
                }
                if (intent.action == Intent.ACTION_VIEW && items.size == 1) app.open(items[0])
                else { app.prepareIncoming(items) }
            } catch (e: Exception) { app.message(e.message ?: "Couldn't receive files") }
        }
    }
}

/** Resolves a volume-card navigation through the active native activity. */
internal fun FragmentActivity.openFolder(path: String) { (this as? MainActivity)?.openFolder(path) }
