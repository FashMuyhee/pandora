package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** The validation tone of a name check. */
internal fun NameCheck.tone() = if (ok) HintTone.OK else if (blocked) HintTone.BAD else HintTone.MUTED

/** Live validation line under a name field with a "12/255" counter, then the characters names may not use. */
@Composable internal fun NameHint(check: NameCheck, length: Int) {
    val c = LocalPandoraColors.current
    ValidationHint(check.tone(), check.message) { Text("$length/255", style = PandoraType.code, color = c.tertiary) }
    Text(buildAnnotatedString {
        append("Not allowed: ")
        withStyle(SpanStyle(fontFamily = PandoraType.mono, color = c.secondary, letterSpacing = 2.sp)) { append(FORBIDDEN_CHARS) }
    }, Modifier.padding(horizontal = 4.dp), style = PandoraType.caption, color = c.tertiary)
}
