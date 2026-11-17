package pandora.fashmuyhee.dev.features.viewer

private val languages = mapOf(
    "kt" to "Kotlin", "kts" to "Kotlin", "java" to "Java", "js" to "JavaScript", "mjs" to "JavaScript", "cjs" to "JavaScript", "jsx" to "JavaScript",
    "ts" to "TypeScript", "tsx" to "TypeScript", "py" to "Python", "rb" to "Ruby", "go" to "Go", "rs" to "Rust", "swift" to "Swift", "c" to "C", "h" to "C",
    "cpp" to "C++", "cc" to "C++", "hpp" to "C++", "cs" to "C#", "php" to "PHP", "sh" to "Shell", "bash" to "Shell", "zsh" to "Shell", "sql" to "SQL",
    "json" to "JSON", "xml" to "XML", "html" to "HTML", "htm" to "HTML", "css" to "CSS", "scss" to "SCSS", "yml" to "YAML", "yaml" to "YAML",
    "toml" to "TOML", "ini" to "INI", "md" to "Markdown", "markdown" to "Markdown", "mdown" to "Markdown", "mkd" to "Markdown",
    "gradle" to "Gradle", "properties" to "Properties", "csv" to "CSV", "log" to "Log", "txt" to "Plain text", "srt" to "Subtitles",
)

/** Original viewer language label, falling back to plain text for unknown extensions. */
internal fun textLanguage(name: String): String = languages[name.substringAfterLast('.').lowercase()] ?: "Plain text"

/** Recognizes the same source, config and Markdown extensions as the reference viewer. */
internal fun isViewerText(name: String): Boolean = name.substringAfterLast('.').lowercase() in languages || name.substringAfterLast('.').lowercase() in setOf("conf", "cfg", "env", "gitignore", "lock", "nfo", "vtt", "tsv")

/** Returns one line index per non-overlapping occurrence, including repeated matches on one line. */
internal fun textMatchLines(lines: List<String>, query: String): List<Int> = buildList {
    if (query.isBlank()) return@buildList
    lines.forEachIndexed { index, line ->
        var from = 0
        while (from <= line.length - query.length) {
            val at = line.indexOf(query, from, ignoreCase = true)
            if (at < 0) break
            add(index)
            from = at + query.length
        }
    }
}
