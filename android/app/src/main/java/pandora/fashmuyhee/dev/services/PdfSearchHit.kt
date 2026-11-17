package pandora.fashmuyhee.dev.services

/** Native value passed between the PdfSearchHit service and its screen. */
internal data class PdfSearchHit(
  val page: Double,
  val count: Double,
  val rects: DoubleArray,
  val rectCounts: DoubleArray
)
