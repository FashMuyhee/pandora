package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import java.io.File
import java.nio.charset.Charset

/** Text/code content, original encoding/endings and a cancellable search result. */
internal data class TextUi(val text: String = "", val lines: List<String> = emptyList(), val loading: Boolean = true, val error: String = "", val tooLarge: Boolean = false, val editing: Boolean = false, val wrap: Boolean = true, val query: String = "", val hits: List<Int> = emptyList(), val hit: Int = 0, val encoding: String = "UTF-8", val endings: String = "LF", val dirty: Boolean = false, val bytes: Long = 0, val editable: Boolean = true, val saving: Boolean = false, val blocks: List<MarkdownBlock> = emptyList())

/** Handles bounded text reading, searching and atomic saves without losing original line endings. */
internal class TextViewModel(private val path: String) : ViewModel() {
    val state = MutableStateFlow(TextUi())
    private var charset: Charset = Charsets.UTF_8
    private var bom = byteArrayOf()
    private var separator = "\n"
    private var stamp = 0L
    private var searchJob: Job? = null
    init { load() }
    /** Re-reads a reopened route instead of retaining an activity-scoped ViewModel's stale file contents. */
    fun refresh() {
        if (state.value.loading) return
        searchJob?.cancel()
        charset = Charsets.UTF_8; bom = byteArrayOf(); separator = "\n"
        state.value = TextUi()
        load()
    }
    private fun load() = viewModelScope.launch(Dispatchers.IO) {
        try {
            val file = File(path)
            if (file.length() > 2 * 1024 * 1024) { state.value = TextUi(loading = false, tooLarge = true); return@launch }
            val bytes = file.inputStream().use { input ->
                val buffer = ByteArray(2 * 1024 * 1024 + 1)
                var count = 0
                while (count < buffer.size) { val read = input.read(buffer, count, buffer.size - count); if (read < 0) break; count += read }
                buffer.copyOf(count)
            }
            if (bytes.size > 2 * 1024 * 1024) { state.value = TextUi(loading = false, tooLarge = true); return@launch }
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
            state.value = TextUi(normalized, normalized.split('\n'), loading = false, encoding = charset.name(), endings = if (separator == "\r\n") "CRLF" else if (separator == "\r") "CR" else "LF", bytes = bytes.size.toLong(), editable = !normalized.contains('\uFFFD'), blocks = if (textLanguage(file.name) == "Markdown") markdownBlocks(normalized) else emptyList())
        } catch (e: CancellationException) { throw e }
        catch (e: Exception) { state.value = TextUi(loading = false, error = e.message ?: "Couldn't read this file") }
    }
    fun search(query: String) {
        searchJob?.cancel()
        state.value = state.value.copy(query = query, hits = emptyList(), hit = 0)
        val lines = state.value.lines
        searchJob = viewModelScope.launch {
            val hits = withContext(Dispatchers.Default) { textMatchLines(lines, query) }
            state.update { it.copy(hits = hits) }
        }
    }
    fun next(delta: Int) { val total = state.value.hits.size; if (total > 0) state.value = state.value.copy(hit = (state.value.hit + delta + total) % total) }
    fun wrap() { state.value = state.value.copy(wrap = !state.value.wrap) }
    fun edit() { if (state.value.editable) state.value = state.value.copy(editing = true) }
    fun update(text: String) { state.value = state.value.copy(text = text, dirty = text != state.value.lines.joinToString("\n")) }
    /** Drops the draft, re-reading the file when it changed on disk so the viewer never shows stale contents. */
    fun discard() {
        if (File(path).lastModified() != stamp) { state.value = state.value.copy(editing = false, dirty = false); refresh(); return }
        state.value = state.value.copy(text = state.value.lines.joinToString("\n"), editing = false, dirty = false, error = "")
    }

    /** Refuses to overwrite an externally modified file and cleans up temporary files on every exit. */
    fun save(onSaved: () -> Unit) = viewModelScope.launch {
        if (state.value.saving || !state.value.editable) return@launch
        if (!state.value.dirty) { state.value = state.value.copy(editing = false); return@launch }
        state.value = state.value.copy(saving = true)
        val draft = state.value.text
        var part: File? = null
        try {
            val saved = withContext(Dispatchers.IO) {
                val file = File(path)
                check(file.lastModified() == stamp) { "This file changed outside Pandora. Reopen it before saving." }
                val temporary = File.createTempFile(".pandora-", ".part", file.parentFile).also { part = it }
                temporary.outputStream().use { output -> output.write(bom); output.write(draft.replace("\n", separator).toByteArray(charset)); output.fd.sync() }
                check(file.lastModified() == stamp) { "This file changed outside Pandora. Reopen it before saving." }
                check(temporary.renameTo(file)) { "Couldn't save this file" }
                stamp = file.lastModified()
                state.value.copy(lines = draft.split('\n'), editing = false, dirty = false, error = "", bytes = file.length(), blocks = if (textLanguage(file.name) == "Markdown") markdownBlocks(draft) else emptyList())
            }
            state.value = saved
            onSaved()
        } catch (e: CancellationException) { throw e }
        catch (e: Exception) { state.value = state.value.copy(error = e.message ?: "Couldn't save this file") }
        finally {
            withContext(NonCancellable + Dispatchers.IO) { part?.delete() }
            state.value = state.value.copy(saving = false)
        }
    }
}
