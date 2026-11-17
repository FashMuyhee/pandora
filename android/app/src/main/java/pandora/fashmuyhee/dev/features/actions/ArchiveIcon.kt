package pandora.fashmuyhee.dev.features.actions

import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.ui.*

/** The archive glyph in its tinted well, at the top of the archive sheets. */
@Composable internal fun ArchiveIcon(size: Dp = 48.dp) {
    val tone = LocalPandoraColors.current.kind("archive")
    IconWell("archive", size, size * .29f, tone.bg, tone.fg, iconSize = size * .46f)
}
