package pandora.fashmuyhee.dev.features.viewer

/** A bounded Markdown preview block; links stay text until the renderer validates their scheme. */
internal data class MarkdownBlock(val kind: String, val text: String = "", val level: Int = 0, val marker: String = "", val indent: Int = 0)

/** Parses the reference viewer's headings, paragraphs, fenced code, quotes, lists and rules. */
internal fun markdownBlocks(source: String): List<MarkdownBlock> = buildList {
    val lines = source.replace("\r\n", "\n").split('\n')
    val paragraph = mutableListOf<String>()
    fun flush() { if (paragraph.isNotEmpty()) { add(MarkdownBlock("paragraph", paragraph.joinToString(" "))); paragraph.clear() } }
    var i = 0
    while (i < lines.size) {
        val line = lines[i]
        val trim = line.trim()
        val heading = Regex("^(#{1,6})\\s+(.*)$").find(line)
        val list = Regex("^(\\s*)([-*+]|\\d+[.)])\\s+(.*)$").find(line)
        when {
            trim.startsWith("```") || trim.startsWith("~~~") -> {
                flush()
                val fence = trim.take(3)
                val body = mutableListOf<String>()
                i++
                while (i < lines.size && !lines[i].trimStart().startsWith(fence)) { body.add(lines[i]); i++ }
                add(MarkdownBlock("code", body.joinToString("\n")))
            }
            trim.isEmpty() -> flush()
            Regex("^([-*_])\\s*(\\1\\s*){2,}$").matches(trim) -> { flush(); add(MarkdownBlock("rule")) }
            heading != null -> { flush(); add(MarkdownBlock("heading", heading.groupValues[2].replace(Regex("\\s+#+\\s*$"), ""), heading.groupValues[1].length)) }
            trim.startsWith('>') -> { flush(); add(MarkdownBlock("quote", trim.removePrefix(">").trimStart())) }
            list != null -> { flush(); add(MarkdownBlock("list", list.groupValues[3], marker = if (list.groupValues[2].first().isDigit()) list.groupValues[2] else "•", indent = (list.groupValues[1].replace("\t", "  ").length / 2).coerceAtMost(4))) }
            else -> paragraph.add(trim)
        }
        i++
    }
    flush()
}
