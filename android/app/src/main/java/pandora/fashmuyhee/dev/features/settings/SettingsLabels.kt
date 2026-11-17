package pandora.fashmuyhee.dev.features.settings

import org.json.JSONObject

/** Display names of the saved theme values. */
internal val themeNames = mapOf("system" to "System", "light" to "Light", "dark" to "Dark", "amoled" to "AMOLED")

/**
 * Subtitle of the Appearance row.
 *
 * @return For example "System · Mint accent · Comfortable".
 */
internal fun appearanceSummary(theme: JSONObject): String {
    val name = themeNames[theme.optString("theme", "system")] ?: "System"
    return "$name · ${theme.optString("accent", "mint").replaceFirstChar { it.uppercase() }} accent · ${theme.optString("density", "comfortable").replaceFirstChar { it.uppercase() }}"
}
