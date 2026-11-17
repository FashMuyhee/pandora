package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.services.*

/** Native PDF document metadata, cancellable text search and matching page state. */
internal class PdfViewModel(val path: String) : ViewModel() {
    val info = MutableStateFlow<PdfDocumentInfo?>(null)
    val query = MutableStateFlow("")
    val result = MutableStateFlow<PdfSearchResult?>(null)
    val searching = MutableStateFlow(false)
    val error = MutableStateFlow("")
    val bytes = MutableStateFlow(0L)
    private var searchJob: Job? = null
    init { viewModelScope.launch { try { bytes.value = withContext(Dispatchers.IO) { java.io.File(path).length() }; info.value = AppServices.storage.pdfInfo(path).await() } catch (e: CancellationException) { throw e } catch (e: Exception) { error.value = e.message ?: "Couldn't open PDF" } } }
    fun search(text: String) {
        query.value = text; searchJob?.cancel(); AppServices.storage.cancelPdfSearch()
        result.value = null
        searching.value = text.isNotBlank()
        searchJob = viewModelScope.launch {
            delay(250)
            if (text.isBlank()) { result.value = null; return@launch }
            searching.value = true
            try { result.value = AppServices.storage.searchPdf(path, text).await() }
            catch (e: CancellationException) { throw e }
            catch (e: Exception) { error.value = e.message ?: "Couldn't search this PDF" }
            finally { searching.value = false }
        }
    }
    override fun onCleared() { AppServices.storage.cancelPdfSearch() }
}
