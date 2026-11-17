package pandora.fashmuyhee.dev.data

import android.content.Context
import com.tencent.mmkv.MMKV
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener
import java.io.File

/** Reads the same MMKV id and JSON keys as Pandora's previous installation. */
internal class SettingsStore(context: Context) {
    private val store: MMKV
    private val changes = MutableStateFlow(0L)
    val revision = changes.asStateFlow()
    init {
        MMKV.initialize(context, File(context.filesDir, "mmkv").path)
        store = requireNotNull(MMKV.mmkvWithID("pandora"))
    }
    /** Returns a decoded JSON value, or the supplied default for absent or damaged values. */
    fun value(key: String, fallback: Any): Any = runCatching {
        store.decodeString(key)?.let { JSONTokener(it).nextValue() } ?: fallback
    }.getOrDefault(fallback)
    fun obj(key: String) = value(key, JSONObject()) as? JSONObject ?: JSONObject()
    fun array(key: String) = value(key, JSONArray()) as? JSONArray ?: JSONArray()
    fun bool(key: String, fallback: Boolean = false) = value(key, fallback) as? Boolean ?: fallback
    fun string(key: String, fallback: String) = value(key, fallback) as? String ?: fallback
    fun number(key: String, fallback: Int) = (value(key, fallback) as? Number)?.toInt() ?: fallback
    /** Saves JSON and notifies screens after the native store has accepted it. */
    @Synchronized fun put(key: String, value: Any) {
        val encoded = if (value is String) JSONObject.quote(value) else value.toString()
        check(store.encode(key, encoded)) { "Couldn't save settings" }
        changes.value++
    }
    fun update(key: String, field: String, value: Any) { put(key, obj(key).put(field, value)) }
    fun isFavourite(path: String) = array("files.favourites").objects().any { it.optString("path") == path }
    fun isPinned(path: String) = array("home.pins").objects().any { it.optString("path") == path }
    fun favourites() = array("files.favourites").objects().sortedByDescending { it.optLong("addedMs") }.map { it.optString("path") }
    fun pins() = array("home.pins").objects().map { it.optString("path") }
    fun toggleFavourite(path: String) = togglePath("files.favourites", path, JSONObject().put("path", path).put("addedMs", System.currentTimeMillis()))
    fun togglePin(path: String) = togglePath("home.pins", path, JSONObject().put("path", path).put("folder", File(path).isDirectory))
    private fun togglePath(key: String, path: String, item: JSONObject) {
        val old = array(key).objects()
        put(key, JSONArray(if (old.any { it.optString("path") == path }) old.filterNot { it.optString("path") == path } else old + item))
    }
    /** Follows renamed folders and all descendants in pins, favourites, tags and folder views. */
    @Synchronized fun remap(from: String, to: String?) {
        remapMany(listOf(from to to))
    }
    /** Applies batch renames from one original snapshot so swapped names keep their own metadata. */
    @Synchronized fun remapMany(changes: List<Pair<String, String?>>) {
        val ordered = changes.sortedByDescending { it.first.length }
        fun mapped(path: String): String? {
            val change = ordered.firstOrNull { (from, _) -> path == from || path.startsWith("$from/") } ?: return path
            return change.second?.plus(path.removePrefix(change.first))
        }
        for (key in listOf("home.pins", "files.favourites")) {
            put(key, JSONArray(array(key).objects().mapNotNull { item -> mapped(item.optString("path"))?.let { item.put("path", it) } }))
        }
        val tags = obj("files.tags")
        val items = tags.optJSONArray("items") ?: JSONArray()
        tags.put("items", JSONArray(items.objects().mapNotNull { item -> mapped(item.optString("path"))?.let { item.put("path", it) } }))
        put("files.tags", tags)
        val views = obj("view.folders")
        val next = JSONObject()
        views.keys().forEach { key -> mapped(key)?.let { next.put(it, views.get(key)) } }
        put("view.folders", next)
    }
    /** Exports the existing version-1 settings backup format. */
    fun exportBackup(): String {
        val values = JSONObject()
        store.allKeys()?.filter(::backupKey)?.forEach { key -> store.decodeString(key)?.let { values.put(key, it) } }
        return JSONObject().put("format", "pandora-settings").put("version", 1)
            .put("createdMs", System.currentTimeMillis()).put("values", values).toString(2)
    }
    /** Validates all accepted values before applying a backup, preserving unknown current settings. */
    fun restoreBackup(text: String): Int {
        val backup = JSONObject(text)
        require(backup.optString("format") == "pandora-settings") { "This isn't a Pandora settings backup" }
        val values = backup.getJSONObject("values")
        val accepted = values.keys().asSequence().filter(::backupKey).mapNotNull { key ->
            val raw = values.opt(key) as? String ?: return@mapNotNull null
            val value = runCatching { JSONTokener(raw).nextValue() }.getOrNull() ?: return@mapNotNull null
            val valid = when (key) {
                "home.pins", "files.favourites", "transfer.recentDestinations" -> value is JSONArray
                "view.default.tools", "view.analyzer" -> value is String
                "trash.retentionDays" -> value is Number
                else -> value is JSONObject
            }
            if (valid) key to raw else null
        }.toList()
        accepted.forEach { (key, raw) -> check(store.encode(key, raw)) }
        changes.value++
        return accepted.size
    }
    private fun backupKey(key: String) = key in setOf("settings.theme", "view.default", "view.folders", "view.default.tools", "view.analyzer", "trash.retentionDays", "transfer.recentDestinations", "home.pins", "files.favourites", "files.tags", "settings.security", "settings.files") || key.startsWith("view.category.")
}

/** Returns only object entries, tolerating malformed older settings. */
internal fun JSONArray.objects(): List<JSONObject> = (0 until length()).mapNotNull { optJSONObject(it) }
