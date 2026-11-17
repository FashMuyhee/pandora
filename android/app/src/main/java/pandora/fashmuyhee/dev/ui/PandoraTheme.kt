package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.*
import androidx.compose.ui.unit.sp
import pandora.fashmuyhee.dev.R
import org.json.JSONObject

/** Pandora's original colour roles, including the true-black AMOLED scheme. */
internal data class PandoraColors(
    val ground: Color, val surface: Color, val raised: Color, val control: Color,
    val border: Color, val separator: Color, val text: Color, val secondary: Color,
    val tertiary: Color, val accent: Color, val accentSoft: Color, val onAccent: Color,
    val danger: Color, val dark: Boolean, val amoled: Boolean = false,
) {
    val sheet get() = if (!dark) Color.White else if (amoled) surface else Color(0xFF141417)
    val sheetBorder get() = if (!dark || amoled) border else Color(0xFF222228)
    val grabber get() = if (!dark) Color(0xFFC9C9CF) else if (amoled) Color(0xFF2A2A30) else Color(0xFF3A3A42)
    val switchOff get() = if (!dark) Color(0xFFE4E4E8) else raised
    val switchBorder get() = if (!dark) Color(0xFFD4D4D8) else if (amoled) Color(0xFF2A2A30) else Color(0xFF2E2E35)
}
/** Shared tokens from the existing design canvas. */
internal object PandoraType {
    val sans = FontFamily(Font(R.font.geist_regular), Font(R.font.geist_medium, FontWeight.Medium), Font(R.font.geist_semibold, FontWeight.SemiBold), Font(R.font.geist_bold, FontWeight.Bold))
    val mono = FontFamily(Font(R.font.geist_mono))
    val large = TextStyle(fontFamily = sans, fontWeight = FontWeight.SemiBold, fontSize = 34.sp, lineHeight = 40.sp, letterSpacing = (-1.2).sp)
    val title = TextStyle(fontFamily = sans, fontWeight = FontWeight.SemiBold, fontSize = 20.sp, lineHeight = 26.sp, letterSpacing = (-0.4).sp)
    val headline = TextStyle(fontFamily = sans, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, lineHeight = 22.sp)
    val body = TextStyle(fontFamily = sans, fontWeight = FontWeight.Medium, fontSize = 15.sp, lineHeight = 20.sp)
    val caption = TextStyle(fontFamily = sans, fontWeight = FontWeight.Normal, fontSize = 12.sp, lineHeight = 16.sp)
    val callout = TextStyle(fontFamily = sans, fontWeight = FontWeight.Medium, fontSize = 13.sp, lineHeight = 18.sp)
    val subhead = callout.copy(fontWeight = FontWeight.Normal)
    val micro = TextStyle(fontFamily = sans, fontWeight = FontWeight.Medium, fontSize = 11.sp, lineHeight = 14.sp)
    val label = TextStyle(fontFamily = sans, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, lineHeight = 18.sp)
    val sheetTitle = title.copy(fontSize = 22.sp, letterSpacing = (-.5).sp)
    val bodyRegular = body.copy(fontWeight = FontWeight.Normal)
    val display = large.copy(fontSize = 56.sp, lineHeight = 56.sp, letterSpacing = (-2.4).sp)
    /** Monospace figures: sizes, versions and addresses. */
    val code = TextStyle(fontFamily = mono, fontSize = 12.sp, lineHeight = 16.sp)
}
/** Six existing accents, with separate light-ground inks for legibility. */
internal val accentSwatches = linkedMapOf(
    "mint" to (Color(0xFF6FE0CF) to Color(0xFF0F766E)), "iris" to (Color(0xFF8E8CFF) to Color(0xFF5B55F0)),
    "sky" to (Color(0xFF8AB8FF) to Color(0xFF2563EB)), "lime" to (Color(0xFFA8E07A) to Color(0xFF4D7C0F)),
    "amber" to (Color(0xFFF5C04A) to Color(0xFFB45309)), "coral" to (Color(0xFFFF8F87) to Color(0xFFC2410C)),
)
/** Composition-local colour roles used by Pandora components. */
internal val LocalPandoraColors = staticCompositionLocalOf<PandoraColors> { error("PandoraTheme is missing") }
/** Comfortable and compact list density, persisted using the existing theme preference. */
internal val LocalCompact = staticCompositionLocalOf { false }
/** Nonessential transitions respect both the saved preference and Android's animator setting. */
internal val LocalReducedMotion = staticCompositionLocalOf { false }

/** Applies the existing Geist typography, colour palettes and appearance preferences. */
@Composable internal fun PandoraTheme(settings: JSONObject, content: @Composable () -> Unit) {
    val systemDark = isSystemInDarkTheme()
    val preference = settings.optString("theme", "system")
    val dark = if (preference == "system") systemDark else preference != "light"
    val amoled = preference == "amoled"
    val accents = accentSwatches[settings.optString("accent", "mint")] ?: accentSwatches.getValue("mint")
    val accent = if (dark) accents.first else accents.second
    val soft = mapOf("mint" to (0xFF10221F to 0xFFD5F5F0), "iris" to (0xFF1D1D33 to 0xFFD9D8FF),
        "sky" to (0xFF14203A to 0xFFDBE8FF), "lime" to (0xFF172012 to 0xFFE5F5D3),
        "amber" to (0xFF1F1A10 to 0xFFFCEFD2), "coral" to (0xFF231314 to 0xFFFFE1DE))[settings.optString("accent", "mint")] ?: (0xFF10221F to 0xFFD5F5F0)
    val accentSoft = Color(if (dark) soft.first else soft.second)
    val colors = if (dark) PandoraColors(
        if (amoled) Color.Black else Color(0xFF0A0A0C), if (amoled) Color(0xFF0B0B0D) else Color(0xFF111114),
        if (amoled) Color(0xFF17171B) else Color(0xFF1F1F24), if (amoled) Color(0xFF0B0B0D) else Color(0xFF17171B), if (amoled) Color(0xFF1E1E23) else Color(0xFF26262C), if (amoled) Color(0xFF141417) else Color(0xFF1B1B20),
        Color(0xFFF5F5F7), Color(0xFFA1A1AA), Color(0xFF7E7E89), accent, accentSoft, if (amoled) Color.Black else Color(0xFF0A0A0C), Color(0xFFFF6B6B), true, amoled,
    ) else PandoraColors(Color(0xFFF7F7F8), Color.White, Color(0xFFF1F1F3), Color.White, Color(0xFFE4E4E8), Color(0xFFEFEFF2),
        Color(0xFF0A0A0C), Color(0xFF52525B), Color(0xFF6B6B75), accent, accentSoft, Color.White, Color(0xFFDC2626), false)
    val scheme = if (dark) darkColorScheme() else lightColorScheme()
    val typography = Typography(bodyLarge = PandoraType.body, bodyMedium = PandoraType.body, bodySmall = PandoraType.caption,
        titleLarge = PandoraType.title, titleMedium = PandoraType.headline, headlineLarge = PandoraType.large,
        labelLarge = PandoraType.body, labelMedium = PandoraType.caption)
    CompositionLocalProvider(LocalPandoraColors provides colors, LocalCompact provides (settings.optString("density") == "compact"),
        LocalReducedMotion provides (settings.optString("motion") == "reduced")) {
        MaterialTheme(colorScheme = scheme.copy(primary = accent, onPrimary = colors.onAccent, background = colors.ground, onBackground = colors.text,
            surface = colors.surface, onSurface = colors.text, surfaceVariant = colors.raised, onSurfaceVariant = colors.secondary,
            outline = colors.border, error = colors.danger, secondary = accent, surfaceContainerHigh = colors.surface), typography = typography, content = content)
    }
}
