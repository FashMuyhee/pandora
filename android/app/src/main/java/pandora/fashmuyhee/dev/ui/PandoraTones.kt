package pandora.fashmuyhee.dev.ui

import androidx.compose.ui.graphics.Color

/** Icon colour and tinted well behind it for one file kind, from the original Browser artboard. */
internal data class KindTone(val fg: Color, val bg: Color)

private val darkKinds = mapOf(
    "folder" to KindTone(Color(0xFFF5C04A), Color(0xFF1F1A10)), "pdf" to KindTone(Color(0xFFFF8F87), Color(0xFF231314)),
    "sheet" to KindTone(Color(0xFF7EDC9A), Color(0xFF12201A)), "apk" to KindTone(Color(0xFFA8E07A), Color(0xFF172012)),
    "archive" to KindTone(Color(0xFFE0C98F), Color(0xFF1F1C12)), "audio" to KindTone(Color(0xFFD5A6F0), Color(0xFF1D1623)),
    "doc" to KindTone(Color(0xFF8AB8FF), Color(0xFF14203A)), "image" to KindTone(Color(0xFF6FD39B), Color(0xFF12201A)),
    "video" to KindTone(Color(0xFFFF8A9C), Color(0xFF231314)), "other" to KindTone(Color(0xFFA1A1AA), Color(0xFF1F1F24)),
)
private val lightKinds = mapOf(
    "folder" to KindTone(Color(0xFF9E6A00), Color(0xFFFBF3E0)), "pdf" to KindTone(Color(0xFFC2410C), Color(0xFFFDECEA)),
    "sheet" to KindTone(Color(0xFF15803D), Color(0xFFE8F8EE)), "apk" to KindTone(Color(0xFF4D7C0F), Color(0xFFEEF7E2)),
    "archive" to KindTone(Color(0xFF8A6A1F), Color(0xFFF7F0DF)), "audio" to KindTone(Color(0xFF8B3FB8), Color(0xFFF5ECFA)),
    "doc" to KindTone(Color(0xFF2563EB), Color(0xFFE8F0FE)), "image" to KindTone(Color(0xFF15803D), Color(0xFFE8F8EE)),
    "video" to KindTone(Color(0xFFBE123C), Color(0xFFFDECEF)), "other" to KindTone(Color(0xFF52525B), Color(0xFFF1F1F3)),
)

/** Tint for a file kind ("folder", "image", "pdf"…), falling back to the neutral "other" tone. */
internal fun PandoraColors.kind(name: String): KindTone = (if (dark) darkKinds else lightKinds)[name] ?: (if (dark) darkKinds else lightKinds).getValue("other")

/** Overlay drawn on rows and tiles while pressed. */
internal val PandoraColors.pressed get() = if (!dark) Color(0x0D0A0A0C) else if (amoled) Color(0x12FFFFFF) else Color(0x0FFFFFFF)
/** Positive status (storage access granted, task finished). */
internal val PandoraColors.success get() = if (dark) Color(0xFF4ADE80) else Color(0xFF15803D)
/** Tinted fill behind success content. */
internal val PandoraColors.successSoft get() = if (!dark) Color(0xFFE8F8EE) else if (amoled) Color(0xFF0B1A12) else Color(0xFF12201A)
/** Caution status. */
internal val PandoraColors.warning get() = if (dark) Color(0xFFFBBF24) else Color(0xFFB45309)
/** Tinted fill behind destructive content. */
internal val PandoraColors.dangerSoft get() = if (dark) Color(0xFF2A1416) else Color(0xFFFDECEC)
/** Filled heart of a favourite. */
internal val PandoraColors.favourite get() = if (dark) Color(0xFFFF8A9C) else Color(0xFFE11D48)
/** Free-space slice of storage bars and empty meter tracks. */
internal val PandoraColors.free get() = if (dark) Color(0xFF1F1F24) else Color(0xFFE9E9EC)
/** "Other" slice of storage bars. */
internal val PandoraColors.other get() = Color(0xFF5A5A64)
/** Folder icon colour in pinned rows and folder tiles. */
internal val PandoraColors.folder get() = Color(0xFFF5C04A)
