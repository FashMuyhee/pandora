package pandora.fashmuyhee.dev.services

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.core.net.toUri
import android.provider.DocumentsContract
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import pandora.fashmuyhee.dev.AppServices

/** Picker-granted (SAF) folders stored under the existing `access.folders` key as `{uri, name}`. */
internal object GrantedFolders {
    private const val EXTERNAL = "com.android.externalstorage.documents"

    /** @return Where the system picker should open for a suggested shared folder such as "Documents". */
    fun initialUri(folder: String): Uri = DocumentsContract.buildDocumentUri(EXTERNAL, "primary:$folder")

    /** Keeps read/write access to a picked tree across restarts and records it once. */
    fun add(context: Context, uri: Uri) {
        context.contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
        val folders = AppServices.settings.array("access.folders")
        if ((0 until folders.length()).any { folders.optJSONObject(it)?.optString("uri") == uri.toString() }) return
        val name = runCatching { DocumentsContract.getTreeDocumentId(uri).substringAfterLast(':').substringAfterLast('/') }.getOrDefault("").ifBlank { "Folder" }
        AppServices.settings.put("access.folders", folders.put(JSONObject().put("uri", uri.toString()).put("name", name)))
    }

    /** Releases a granted tree and removes its record. */
    fun remove(context: Context, uri: String) {
        runCatching { context.contentResolver.releasePersistableUriPermission(uri.toUri(), Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION) }
        val folders = AppServices.settings.array("access.folders")
        val kept = JSONArray().apply { (0 until folders.length()).mapNotNull { folders.optJSONObject(it) }.filter { it.optString("uri") != uri }.forEach { put(it) } }
        AppServices.settings.put("access.folders", kept)
    }

    /** @return Direct children in a granted tree, or -1 when it can't be read. */
    suspend fun count(context: Context, uri: String): Int = withContext(Dispatchers.IO) {
        runCatching {
            val tree = uri.toUri()
            val children = DocumentsContract.buildChildDocumentsUriUsingTree(tree, DocumentsContract.getTreeDocumentId(tree))
            context.contentResolver.query(children, arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID), null, null, null)?.use { it.count } ?: -1
        }.getOrDefault(-1)
    }
}
