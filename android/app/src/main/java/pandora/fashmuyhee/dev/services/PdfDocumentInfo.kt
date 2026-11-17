package pandora.fashmuyhee.dev.services

/** Native value passed between the PdfDocumentInfo service and its screen. */
internal data class PdfDocumentInfo(
  val pageCount: Double,
  val pageWidths: DoubleArray,
  val pageHeights: DoubleArray,
  val searchable: Boolean,
  val error: String
)
