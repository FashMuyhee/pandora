package pandora.fashmuyhee.dev.navigation

import androidx.lifecycle.SavedStateHandle
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONObject

/** A native destination with the same screen identity and parameters as its original route. */
internal data class Destination(val screen: String, val path: String = "", val extra: String = "") {
    fun encode() = JSONObject().put("screen", screen).put("path", path).put("extra", extra).toString()
    companion object {
        fun decode(raw: String) = JSONObject(raw).let { Destination(it.getString("screen"), it.optString("path"), it.optString("extra")) }
    }
}

/** Saved native navigation stack; each dock tab retains its own folder stack. */
internal class Navigator(private val saved: SavedStateHandle) {
    private val stacks = mutableMapOf<String, List<Destination>>()
    private var tab = saved.get<String>("tab") ?: "home"
    private val mutableStack = MutableStateFlow(saved.get<ArrayList<String>>("stack")?.mapNotNull { runCatching { Destination.decode(it) }.getOrNull() }?.takeIf { it.isNotEmpty() } ?: listOf(Destination(tab)))
    val stack = mutableStack.asStateFlow()
    val current get() = stack.value.last()
    val selectedTab get() = tab
    val canGoBack get() = stack.value.size > 1
    /** Opens a screen, keeping Back tied to the place it was opened from. */
    fun open(destination: Destination) { if (destination != current) set(stack.value + destination) }
    /** Pops a screen or returns from a non-Home tab to Home. */
    fun back(): Boolean = when {
        canGoBack -> { set(stack.value.dropLast(1)); true }
        tab != "home" -> { selectTab("home"); true }
        else -> false
    }
    /** Selects a dock tab and restores the tab's previous file location. */
    fun selectTab(name: String) {
        if (name == tab) { set(listOf(Destination(name))); return }
        stacks[tab] = stack.value
        tab = name; saved["tab"] = tab
        set(stacks[name] ?: listOf(Destination(name)))
    }
    private fun set(value: List<Destination>) { mutableStack.value = value; saved["stack"] = ArrayList(value.map { it.encode() }) }
}
