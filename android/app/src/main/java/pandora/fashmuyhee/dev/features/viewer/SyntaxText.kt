package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.*

/**
 * Lightweight lexical colours and search highlighting, applied one visible line at a time.
 * @param code Whether to apply lexical colours; prose still receives search highlighting.
 */
internal fun syntaxText(line: String, dark: Boolean, query: String, code: Boolean = true): AnnotatedString = buildAnnotatedString {
    append(line)
    val pattern = Regex("(//.*|#.*|\"(?:[^\"\\\\]|\\\\.)*\"|'[^']*'|\\b(?:fun|val|var|class|import|export|const|let|return|if|else|true|false|null|def|public|private|void|new|async|await|function)\\b|\\b\\d+(?:\\.\\d+)?\\b)")
    if (code) pattern.findAll(line).forEach { match ->
        val color = when { match.value.startsWith("//") || match.value.startsWith('#') -> if (dark) Color(0xFFA1A1AA) else Color(0xFF52525B); match.value.startsWith('"') || match.value.startsWith('\'') -> if (dark) Color(0xFF6FD39B) else Color(0xFF15803D); match.value.firstOrNull()?.isDigit() == true -> if (dark) Color(0xFFF5C04A) else Color(0xFF9E6A00); else -> if (dark) Color(0xFFD5A6F0) else Color(0xFF8B3FB8) }
        addStyle(SpanStyle(color = color), match.range.first, match.range.last + 1)
    }
    if (query.isNotBlank()) {
        var from = 0
        while (from < line.length) { val index = line.indexOf(query, from, true); if (index < 0) break; addStyle(SpanStyle(background = Color(0xFFFFD36F), color = Color.Black), index, index + query.length); from = index + query.length }
    }
}
