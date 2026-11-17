package pandora.fashmuyhee.dev.files

import pandora.fashmuyhee.dev.data.SettingsStore
import pandora.fashmuyhee.dev.data.objects
import pandora.fashmuyhee.dev.services.StorageAccess
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/** Existing freedesktop-style trash record, including the owning volume. */
internal data class TrashItem(val root: String, val id: String, val original: String, val deleted: Long, val size: Long, val directory: Boolean) {
    val key get() = "$root/$id"
    val name get() = File(original).name
    val stored get() = File(root, "files/$id")
}

/** Keeps trash on the source volume and reads records created by the C++ implementation. */
internal class TrashRepository(private val storage: StorageAccess, private val settings: SettingsStore) {
    /** Lists intact records on every currently mounted volume, newest first. */
    fun list(): List<TrashItem> = storage.getVolumes().flatMap { volume ->
        val root = File(volume.path, ".Pandora/Trash")
        File(root, "info").listFiles()?.mapNotNull { info -> read(root, info) } ?: emptyList()
    }.sortedByDescending { it.deleted }
    /** Moves whole items by rename, saving their restorable record before the move. */
    fun move(paths: List<String>): List<TrashItem> = paths.map { path ->
        val source = File(path)
        require(source.exists()) { "${source.name} is no longer available" }
        val volume = storage.getVolumes().filter { path.startsWith(it.path + "/") }.maxByOrNull { it.path.length } ?: error("This item isn't on shared storage")
        require(!path.startsWith("${volume.path}/.Pandora/")) { "Pandora's private storage can't be trashed" }
        val root = File(volume.path, ".Pandora/Trash")
        File(root, "files").mkdirs(); File(root, "info").mkdirs(); File(root.parentFile, ".nomedia").createNewFile()
        val item = TrashItem(root.path, "${System.currentTimeMillis()}-${UUID.randomUUID()}", path, System.currentTimeMillis(), if (source.isDirectory) walkFiles(source).filter { it.isFile }.sumOf { it.length() } else source.length(), source.isDirectory)
        val info = File(root, "info/${item.id}")
        info.writeText("path=${escape(path)}\ndeleted=${item.deleted}\nsize=${item.size}\nkind=${if (item.directory) 1 else 0}\n")
        if (!source.renameTo(item.stored)) { info.delete(); error("Couldn't move ${item.name} to Trash") }
        parkTags(item)
        settings.remap(path, null)
        storage.scanPaths(arrayOf(path))
        item
    }
    /** Restores to the original folder using a free name if that name is already occupied. */
    fun restore(item: TrashItem): String {
        val volume = File(item.root).parentFile?.parentFile ?: error("Invalid trash record")
        val original = File(item.original).canonicalFile
        require(original.path.startsWith(volume.canonicalPath + "/") && !original.path.startsWith(File(volume, ".Pandora").canonicalPath + "/")) { "Invalid original location" }
        val parent = requireNotNull(original.parentFile)
        check(parent.isDirectory || parent.mkdirs()) { "Couldn't open the original folder" }
        val out = availableFile(parent, original.name, item.directory)
        check(item.stored.renameTo(out)) { "Couldn't restore ${item.name}" }
        File(item.root, "info/${item.id}").delete()
        restoreTags(item, out.path)
        storage.scanPaths(arrayOf(out.path))
        return out.path
    }
    /** Permanently removes selected trash records and their parked tags after confirmation. */
    fun delete(items: List<TrashItem>) {
        items.forEach { item ->
            check(!item.stored.exists() || item.stored.deleteRecursively()) { "Couldn't delete ${item.name}" }
            check(File(item.root, "info/${item.id}").delete()) { "Couldn't remove trash record" }
        }
        val data = settings.obj("files.tags")
        data.put("parked", JSONArray((data.optJSONArray("parked") ?: JSONArray()).objects().filterNot { tag -> items.any { it.key == tag.optString("key") } }))
        settings.put("files.tags", data)
    }
    /** Applies the existing retention preference; zero means retain until manually emptied. */
    fun purge() {
        val days = settings.number("trash.retentionDays", 30)
        if (days > 0) delete(list().filter { it.deleted < System.currentTimeMillis() - days * 86_400_000L })
    }
    private fun read(root: File, info: File): TrashItem? = runCatching {
        val values = info.readLines().mapNotNull { if ('=' in it) it.substringBefore('=') to it.substringAfter('=') else null }.toMap()
        val original = unescape(values["path"] ?: return null)
        if (original.isBlank() || !File(root, "files/${info.name}").exists()) return null
        TrashItem(root.path, info.name, original, values["deleted"]?.toLongOrNull() ?: 0, values["size"]?.toLongOrNull() ?: 0, values["kind"] == "1")
    }.getOrNull()
    private fun parkTags(item: TrashItem) {
        val data = settings.obj("files.tags")
        val tags = (data.optJSONArray("items") ?: JSONArray()).objects().filter { it.optString("path") == item.original || it.optString("path").startsWith(item.original + "/") }
        val parked = data.optJSONArray("parked") ?: JSONArray()
        parked.put(JSONObject().put("key", item.key).put("items", JSONArray(tags.map { JSONObject().put("suffix", it.optString("path").removePrefix(item.original)).put("tags", it.optJSONArray("tags") ?: JSONArray()) })))
        settings.put("files.tags", data.put("parked", parked))
    }
    private fun restoreTags(item: TrashItem, path: String) {
        val data = settings.obj("files.tags")
        val parked = (data.optJSONArray("parked") ?: JSONArray()).objects()
        val items = data.optJSONArray("items") ?: JSONArray()
        parked.firstOrNull { it.optString("key") == item.key }?.optJSONArray("items")?.objects()?.forEach {
            items.put(JSONObject().put("path", path + it.optString("suffix")).put("tags", it.optJSONArray("tags")))
        }
        settings.put("files.tags", data.put("items", items).put("parked", JSONArray(parked.filterNot { it.optString("key") == item.key })))
    }
    private fun escape(value: String) = value.replace("%", "%25").replace("\n", "%0A")
    private fun unescape(value: String) = value.replace("%0A", "\n").replace("%25", "%")
}
