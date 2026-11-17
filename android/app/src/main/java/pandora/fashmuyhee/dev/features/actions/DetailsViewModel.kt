package pandora.fashmuyhee.dev.features.actions

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.files.*
import java.io.File
import java.security.MessageDigest

/** Details and cancellable single-read checksums for the selected real files. */
internal class DetailsViewModel(private val targets: List<FileItem>) : ViewModel() {
    val total = MutableStateFlow(targets.sumOf { it.size })
    val hashes = MutableStateFlow<Map<String, String>>(emptyMap())
    val progress = MutableStateFlow(0f)
    val error = MutableStateFlow("")
    val running = MutableStateFlow(false)
    private var job: Job? = null
    init { viewModelScope.launch(Dispatchers.IO) { total.value = targets.sumOf { if (it.directory) walkFiles(File(it.path), false).filter { file -> file.isFile }.sumOf { file -> file.length() } else it.size } } }
    /** Computes MD5, SHA-1 and SHA-256 in one pass, yielding between disk reads. */
    fun checksum() {
        if (targets.size != 1 || targets[0].directory) return
        job?.cancel()
        job = viewModelScope.launch(Dispatchers.IO) {
            running.value = true; error.value = ""
            try {
                val digests = listOf("MD5", "SHA-1", "SHA-256").associateWith { MessageDigest.getInstance(it) }
                var read = 0L
                File(targets[0].path).inputStream().use { input ->
                    val buffer = ByteArray(1 shl 20)
                    while (true) {
                        ensureActive()
                        val count = input.read(buffer)
                        if (count < 0) break
                        digests.values.forEach { it.update(buffer, 0, count) }
                        read += count; progress.value = read.toFloat() / targets[0].size.coerceAtLeast(1)
                    }
                }
                hashes.value = digests.mapValues { it.value.digest().joinToString("") { byte -> "%02x".format(byte) } }
            } catch (e: CancellationException) { throw e }
            catch (e: Exception) { error.value = e.message ?: "Couldn't read the file" }
            finally { running.value = false }
        }
    }
    fun cancel() { job?.cancel() }
}
