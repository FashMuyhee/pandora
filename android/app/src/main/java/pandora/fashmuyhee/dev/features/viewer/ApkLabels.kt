package pandora.fashmuyhee.dev.features.viewer

/** Android release labels from the existing viewer; future unknown SDKs retain their API number. */
internal fun androidVersionLabel(api: Int): String {
    val versions = mapOf(21 to "5", 22 to "5.1", 23 to "6", 24 to "7", 25 to "7.1", 26 to "8", 27 to "8.1", 28 to "9", 29 to "10", 30 to "11", 31 to "12", 32 to "12L", 33 to "13", 34 to "14", 35 to "15", 36 to "16", 37 to "17")
    return versions[api]?.let { "Android $it+" } ?: "API $api+"
}
