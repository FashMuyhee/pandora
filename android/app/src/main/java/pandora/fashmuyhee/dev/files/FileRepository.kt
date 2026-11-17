package pandora.fashmuyhee.dev.files

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.net.Uri
import android.os.Environment
import android.provider.DocumentsContract
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import pandora.fashmuyhee.dev.data.SettingsStore
import pandora.fashmuyhee.dev.services.StorageAccess
import java.io.File

/** Lists storage and maintains a reusable native index for search, collections and analysis. */
internal class FileRepository(private val context: Context, private val storage: StorageAccess, private val settings: SettingsStore) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val scanMutex = Mutex()
    private val mutableEntries = MutableStateFlow<List<FileItem>>(emptyList())
    private var indexedFolders: List<FileItem> = emptyList()
    private val mutableScanning = MutableStateFlow(false)
    private val mutableError = MutableStateFlow<String?>(null)
    private val mutableRevision = MutableStateFlow(0L)
    private val mutableScannedAt = MutableStateFlow<Long?>(null)
    val entries = mutableEntries.asStateFlow()
    val scanning = mutableScanning.asStateFlow()
    val error = mutableError.asStateFlow()
    val revision = mutableRevision.asStateFlow()
    /** When the last storage walk finished, or null before the first one this session. */
    val scannedAt = mutableScannedAt.asStateFlow()
    val root: String get() = Environment.getExternalStorageDirectory().path
    private var refreshJob: Job? = null
    private val database by lazy {
        SQLiteDatabase.openOrCreateDatabase(File(context.filesDir, "files-kotlin.sqlite"), null).apply {
            execSQL("CREATE TABLE IF NOT EXISTS files(path TEXT PRIMARY KEY,name TEXT,size INTEGER,modified INTEGER)")
        }
    }
    init {
        scope.launch {
            runCatching {
                database.rawQuery("SELECT path,name,size,modified FROM files", null).use { cursor ->
                    val saved = ArrayList<FileItem>()
                    while (cursor.moveToNext()) saved.add(FileItem(cursor.getString(0), cursor.getString(1), size = cursor.getLong(2), modified = cursor.getLong(3)))
                    mutableEntries.value = saved
                }
            }
            refresh()
        }
        storage.setMediaListener { changed() }
        storage.setVolumeListener { changed() }
    }
    /** Schedules one debounced rescan after filesystem or media-library changes. */
    fun changed() {
        mutableRevision.value++
        refreshJob?.cancel()
        refreshJob = scope.launch { delay(700); refresh() }
    }
    /** Rebuilds the index off the main thread and publishes one consistent snapshot. */
    suspend fun refresh() = scanMutex.withLock {
        if (!storage.hasAllFilesAccess()) return@withLock
        mutableScanning.value = true
        mutableError.value = null
        try {
            val next = ArrayList<FileItem>()
            val folders = ArrayList<FileItem>()
            for (volume in storage.getVolumes()) {
                for (file in walkFiles(File(volume.path))) {
                    currentCoroutineContext().ensureActive()
                    if (file.isFile) next.add(fileItem(file))
                    else if (file.isDirectory && file.path != volume.path) folders.add(fileItem(file))
                }
            }
            database.beginTransaction()
            try {
                database.delete("files", null, null)
                val insert = database.compileStatement("INSERT INTO files(path,name,size,modified) VALUES(?,?,?,?)")
                insert.use { statement ->
                    next.forEach { item ->
                        statement.bindString(1, item.path); statement.bindString(2, item.name)
                        statement.bindLong(3, item.size); statement.bindLong(4, item.modified); statement.executeInsert()
                    }
                }
                database.setTransactionSuccessful()
            } finally { database.endTransaction() }
            indexedFolders = folders
            mutableEntries.value = next
            mutableScannedAt.value = System.currentTimeMillis()
            mutableRevision.value++
        } catch (e: CancellationException) { throw e }
        catch (e: Exception) { mutableError.value = e.message ?: "Couldn't scan storage" }
        finally { mutableScanning.value = false }
    }
    /** Lists one folder; revoked SAF grants and inaccessible paths return actionable errors. */
    suspend fun list(path: String): List<FileItem> = withContext(Dispatchers.IO) {
        if (path.startsWith("content://")) return@withContext listTree(path)
        val folder = File(path)
        require(folder.isDirectory) { "This folder is no longer available" }
        val children = folder.listFiles() ?: error("Allow access to read this folder")
        val items = children.map { fileItem(it, true) }
        val paths = items.filterNot { it.directory }.map { it.path }.toTypedArray()
        val added = storage.addedDates(paths).await()
        val dates = paths.zip(added.toList()).toMap()
        items.map { it.copy(created = dates[it.path]?.toLong()?.takeIf { date -> date > 0 } ?: it.modified) }
    }
    private fun listTree(path: String): List<FileItem> {
        val tree = Uri.parse(path)
        val id = if (DocumentsContract.isDocumentUri(context, tree)) DocumentsContract.getDocumentId(tree) else DocumentsContract.getTreeDocumentId(tree)
        val uri = DocumentsContract.buildChildDocumentsUriUsingTree(tree, id)
        val columns = arrayOf("document_id", "_display_name", "mime_type", "_size", "last_modified")
        val result = mutableListOf<FileItem>()
        val cursor = context.contentResolver.query(uri, columns, null, null, null) ?: error("This folder can't be read")
        cursor.use {
            while (it.moveToNext()) {
                val child = DocumentsContract.buildDocumentUriUsingTree(tree, it.getString(0))
                result.add(FileItem(child.toString(), it.getString(1) ?: "File", it.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR, it.getLong(3), it.getLong(4)))
            }
        }
        return result
    }
    /** Returns existing category, tag and clean-review collections using the indexed snapshot. */
    fun collection(kind: String, tagId: String = ""): List<FileItem> {
        val all = entries.value.filter { it.path.startsWith("$root/") }
        val now = System.currentTimeMillis()
        val result = when (kind) {
            "recent" -> all.filter { visible(it.path) }.sortedByDescending { it.modified }
            "favourites" -> settings.favourites().mapNotNull { path -> all.find { it.path == path } }
            "large" -> all.filter { it.size >= 100_000_000 }.sortedByDescending { it.size }
            "oldDownloads" -> all.filter { it.path.contains("/Download/") && it.modified < now - 90L * 86_400_000 }
            "screenshots" -> all.filter { it.path.contains("screenshots", true) && it.modified < now - 30L * 86_400_000 }
            "thumbnails" -> all.filter { !it.directory && it.path.contains("/.thumbnails/") }
            "tagged" -> {
                val tags = settings.obj("files.tags").optJSONArray("items")
                val paths = (0 until (tags?.length() ?: 0)).mapNotNull { i ->
                    val item = tags?.optJSONObject(i)
                    val ids = item?.optJSONArray("tags")
                    if ((0 until (ids?.length() ?: 0)).any { ids?.optString(it) == tagId }) item?.optString("path") else null
                }.toSet()
                all.filter { it.path in paths }
            }
            else -> all.filter { it.category == kind }.sortedByDescending { it.modified }
        }
        return result.take(5000)
    }
    /** Case-insensitive filename search within the selected root. */
    fun search(query: String, under: String = root, limit: Int = 5000) = if (query.isBlank()) emptyList() else (entries.value + indexedFolders).asSequence()
        .filter { it.path.startsWith("${under.trimEnd('/')}/") && it.name.contains(query.trim(), true) && visible(it.path) }.take(limit).toList()
    private fun visible(path: String) = !path.split('/').any { it.startsWith('.') } && !path.contains("/Android/")
}
