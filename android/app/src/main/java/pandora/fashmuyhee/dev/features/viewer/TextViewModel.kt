package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import java.io.File
import java.nio.charset.Charset

/** Text/code content, original encoding/endings and a cancellable search result. */
internal data class TextUi(val text: String = "", val lines: List<String> = emptyList(), val loading: Boolean = true, val error: String = "", val tooLarge: Boolean = false, val editing: Boolean = false, val wrap: Boolean = true, val query: String = "", val hits: List<Int> = emptyList(), val hit: Int = 0, val encoding: String = "UTF-8", val endings: String = "LF", val dirty: Boolean = false)
/** Handles bounded text reading, searching and atomic saves without losing original line endings. */
internal class TextViewModel(private val path: String) : ViewModel() {
    val state = MutableStateFlow(TextUi())
    private var charset: Charset = Charsets.UTF_8
    private var bom = byteArrayOf()
    private var separator = "\n"
    private var stamp = 0L
    init { load() }
    private fun load() = viewModelScope.launch(Dispatchers.IO) {
        try {
            val file = File(path)
            if (file.length() > 2 * 1024 * 1024) { state.value = TextUi(loading = false, tooLarge = true); return@launch }
            val bytes = file.readBytes()
            val offset = when {
                bytes.size >= 3 && bytes.take(3) == listOf(0xef.toByte(), 0xbb.toByte(), 0xbf.toByte()) -> { bom = bytes.copyOf(3); 3 }
                bytes.size >= 2 && bytes[0] == 0xff.toByte() && bytes[1] == 0xfe.toByte() -> { charset = Charsets.UTF_16LE; bom = bytes.copyOf(2); 2 }
                bytes.size >= 2 && bytes[0] == 0xfe.toByte() && bytes[1] == 0xff.toByte() -> { charset = Charsets.UTF_16BE; bom = bytes.copyOf(2); 2 }
                else -> 0
            }
            val raw = String(bytes, offset, bytes.size - offset, charset)
            separator = if (raw.contains("\r\n")) "\r\n" else if (raw.contains('\r')) "\r" else "\n"
            val normalized = raw.replace("\r\n", "\n").replace('\r', '\n')
            stamp = file.lastModified()
            state.value = TextUi(normalized, normalized.split('\n'), loading = false, encoding = charset.name(), endings = if (separator == "\r\n") "CRLF" else if (separator == "\r") "CR" else "LF")
        } catch (e: Exception) { state.value = TextUi(loading = false, error = e.message ?: "Couldn't read this file") }
    }
    fun search(query: String) { state.value = state.value.copy(query = query, hits = if (query.isBlank()) emptyList() else state.value.lines.mapIndexedNotNull { index, line -> if (line.contains(query, true)) index else null }, hit = 0) }
    fun next(delta: Int) { val total = state.value.hits.size; if (total > 0) state.value = state.value.copy(hit = (state.value.hit + delta + total) % total) }
    fun wrap() { state.value = state.value.copy(wrap = !state.value.wrap) }
    fun edit() { state.value = state.value.copy(editing = true) }
    fun update(text: String) { state.value = state.value.copy(text = text, dirty = true) }
    fun discard() { state.value = state.value.copy(text = state.value.lines.joinToString("\n"), editing = false, dirty = false) }
    /** Refuses to overwrite a file changed externally while it was being edited. */
    fun save(onSaved: () -> Unit) = viewModelScope.launch(Dispatchers.IO) {
        val file = File(path)
        val part = File(file.parentFile, ".${file.name}.pandora-part")
        try {
            check(file.lastModified() == stamp) { "This file changed outside Pandora. Reopen it before saving." }
            part.outputStream().use { output -> output.write(bom); output.write(state.value.text.replace("\n", separator).toByteArray(charset)); output.fd.sync() }
            check(part.renameTo(file)) { "Couldn't save this file" }
            stamp = file.lastModified()
            state.value = state.value.copy(lines = state.value.text.split('\n'), editing = false, dirty = false, error = "")
            withContext(Dispatchers.Main) { onSaved() }
        } catch (e: Exception) { state.value = state.value.copy(error = e.message ?: "Couldn't save this file") }
        finally { part.delete() }
    }
}
