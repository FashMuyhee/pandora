package pandora.fashmuyhee.dev.services

import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import android.provider.DocumentsContract
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import java.io.File
import java.util.UUID

/** Imports provider content using safe basenames; untrusted names never become directory paths. */
internal object IncomingFiles {
    /** Resolves a file on shared storage or makes an app-private copy while the read grant exists. */
    fun openCopy(context: Context, uri: String): FileItem {
        val parsed = Uri.parse(uri)
        if (parsed.scheme == "file") {
            val file = File(requireNotNull(parsed.path)).canonicalFile
            require(AppServices.storage.getVolumes().any { file.path.startsWith(it.path + "/") }) { "This file isn't on shared storage" }
            return fileItem(file)
        }
        require(parsed.scheme == "content") { "Unsupported file link" }
        if (parsed.authority == "com.android.externalstorage.documents" && DocumentsContract.isDocumentUri(context, parsed)) {
            val id = DocumentsContract.getDocumentId(parsed)
            val volumeId = id.substringBefore(':')
            val volume = AppServices.storage.getVolumes().firstOrNull { if (volumeId.equals("primary", true)) it.isPrimary else File(it.path).name.equals(volumeId, true) }
            if (volume != null) {
                val real = File(volume.path, id.substringAfter(':', "")).canonicalFile
                if (real.isFile && real.path.startsWith(File(volume.path).canonicalPath + "/")) return fileItem(real)
            }
        }
        var name = "Shared file"
        context.contentResolver.query(parsed, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
            if (it.moveToFirst()) name = it.getString(0)?.substringAfterLast('/')?.substringAfterLast('\\') ?: name
        }
        if (!validName(name)) name = "Shared file"
        val folder = File(context.cacheDir, "incoming/${UUID.randomUUID()}").apply { mkdirs() }
        val output = File(folder, name)
        val input = context.contentResolver.openInputStream(parsed) ?: error("The sending app no longer allows access")
        input.use { source -> output.outputStream().use { source.copyTo(it, IO_BUFFER_BYTES) } }
        return fileItem(output)
    }
}
