package pandora.fashmuyhee.dev.services

/** Native value passed between the PdfSearchResult service and its screen. */
internal data class PdfSearchResult(
  val hits: Array<PdfSearchHit>,
  val hasText: Boolean
)
