package pandora.fashmuyhee.dev.features.settings

/** One line under the app name. */
internal const val ABOUT_TAGLINE = "A calm, private file manager for Android"

/** What's new in this version, newest first. */
internal val whatsNew = listOf(
    "Pandora now runs as a native Kotlin app: faster to open, smaller to install, same features and design.",
    "Vault: private, encrypted files with fingerprint, passcode and a 24-word recovery phrase.",
    "App lock, screenshot blocking and lock-after-leaving in Security & vault.",
    "Wi-Fi transfer: open your files in a computer's browser on the same Wi-Fi.",
    "Archives, Clean, Storage analyzer, App manager, Share to Pandora and Open with.",
)

/** What Pandora does and does not do with your data. */
internal val privacyPoints = listOf(
    "No account, no ads, no analytics. Pandora never sends your files or usage anywhere.",
    "Settings, tags, pins and favourites stay on this phone.",
    "Wi-Fi transfer only runs while you have it on, on your own network, behind a PIN.",
    "Logs leave the phone only when you export them yourself.",
)

/** A bundled library and the licence it ships under. */
internal data class License(val name: String, val id: String)

/** Libraries bundled in the native APK. */
internal val licenses = listOf(
    License("Pandora", "MIT"), License("AndroidX and Jetpack Compose", "Apache-2.0"), License("Kotlin and kotlinx.coroutines", "Apache-2.0"),
    License("Media3", "Apache-2.0"), License("Coil", "Apache-2.0"), License("MMKV", "BSD-3-Clause"), License("Tink", "Apache-2.0"),
    License("zip4j", "Apache-2.0"), License("Apache Commons Compress", "Apache-2.0"), License("ZXing", "Apache-2.0"),
    License("XZ for Java", "0BSD"), License("Geist and Geist Mono", "OFL-1.1"),
)

/** Plain-language summary of each licence. */
internal val licenseTerms = mapOf(
    "MIT" to "Permission is granted, free of charge, to use, copy, modify, merge, publish and distribute the software, provided the copyright notice and this permission notice are kept.",
    "Apache-2.0" to "Licensed under the Apache License 2.0. You may use, modify and distribute the software under its terms; it comes without warranties or conditions of any kind.",
    "OFL-1.1" to "SIL Open Font License 1.1. The fonts may be used, bundled and redistributed with software; they may not be sold on their own.",
    "0BSD" to "Permission to use, copy, modify and distribute the software for any purpose, with or without fee, is granted.",
    "BSD-3-Clause" to "Redistribution and use in source and binary forms are permitted provided the copyright notice, conditions and disclaimer are kept.",
)
