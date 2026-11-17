package pandora.fashmuyhee.dev.features.vault

/** Words in a recovery phrase. */
internal const val PHRASE_LENGTH = 24

/** Splits typed or pasted recovery text into lowercase words, ignoring spacing, line breaks and numbering like "1." or "12)". */
internal fun parsePhrase(text: String): List<String> =
    text.lowercase().split(Regex("\\s+")).map { it.trim() }.filter { it.isNotEmpty() && !it.matches(Regex("\\d+[.)]?")) }

/** Step prompts for changing the passcode, keyed by the vault stage. */
internal fun changePrompt(stage: String): String = when (stage) {
    "newPin" -> "Choose a new 6-digit passcode"
    "newConfirm" -> "Enter the new passcode again"
    else -> "Enter your current passcode"
}
