package pandora.fashmuyhee.dev.features.viewer

import android.content.Intent
import androidx.core.net.toUri
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.text.*
import androidx.compose.ui.text.font.*
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*

/** Virtualized Markdown prose using native text; only web and mail links can leave the viewer. */
@Composable internal fun MarkdownPreview(blocks: List<MarkdownBlock>) {
    val c = LocalPandoraColors.current
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(blocks) { block ->
            if (block.kind == "rule") HorizontalDivider(color = c.separator)
            else {
                val text = remember(block.text, c) { markdownInline(block.text, c) }
                val style = when (block.kind) {
                    "heading" -> PandoraType.title.copy(fontSize = listOf(26, 21, 18, 16, 14, 13)[(block.level - 1).coerceIn(0, 5)].sp)
                    "code" -> PandoraType.code
                    else -> PandoraType.bodyRegular.copy(lineHeight = 23.sp)
                }
                val modifier = when (block.kind) {
                    "code" -> Modifier.fillMaxWidth().background(c.raised, RoundedCornerShape(12.dp)).padding(14.dp).horizontalScroll(rememberScrollState())
                    "quote" -> Modifier.fillMaxWidth().drawBehind { drawRect(c.accent, size = Size(3.dp.toPx(), size.height)) }.padding(start = 12.dp, top = 2.dp, bottom = 2.dp)
                    "list" -> Modifier.padding(start = (block.indent * 18).dp)
                    else -> Modifier
                }
                Row(modifier) {
                    if (block.kind == "list") Text(block.marker, Modifier.width(24.dp), color = c.secondary)
                    Text(if (block.kind == "code") AnnotatedString(block.text) else text, style = style, color = if (block.kind == "quote") c.secondary else c.text)
                }
            }
        }
        item { Spacer(Modifier.height(104.dp)) }
    }
}

private fun markdownInline(source: String, c: PandoraColors): AnnotatedString = buildAnnotatedString {
    val token = Regex("`([^`]+)`|!?\\[([^]]*)]\\(([^)\\s]+)[^)]*\\)|(\\*\\*\\*|___|\\*\\*|__|~~|\\*|_)(\\S(?:.*?\\S)?)\\4")
    var from = 0
    token.findAll(source).forEach { match ->
        append(source.substring(from, match.range.first))
        val g = match.groupValues
        when {
            g[1].isNotEmpty() -> withStyle(SpanStyle(fontFamily = PandoraType.mono, background = c.raised, color = c.accent)) { append(g[1]) }
            g[3].isNotEmpty() -> {
                val href = g[3]
                if (Regex("^(https?://|mailto:)", RegexOption.IGNORE_CASE).containsMatchIn(href)) {
                    withLink(LinkAnnotation.Url(href, TextLinkStyles(style = SpanStyle(color = c.accent, textDecoration = TextDecoration.Underline))) {
                        AppServices.activity?.let { activity -> runCatching { activity.startActivity(Intent(Intent.ACTION_VIEW, href.toUri())) } }
                    }) { append(g[2].ifEmpty { href }) }
                } else append(g[2].ifEmpty { href })
            }
            else -> withStyle(SpanStyle(fontWeight = if (g[4].length >= 2 && g[4] != "~~") FontWeight.SemiBold else null, fontStyle = if (g[4].length == 1 || g[4].length == 3) FontStyle.Italic else null, textDecoration = if (g[4] == "~~") TextDecoration.LineThrough else null)) { append(g[5]) }
        }
        from = match.range.last + 1
    }
    append(source.substring(from))
}
