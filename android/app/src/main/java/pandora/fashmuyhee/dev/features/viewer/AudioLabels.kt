package pandora.fashmuyhee.dev.features.viewer

import pandora.fashmuyhee.dev.services.AudioFileInfo
import java.io.File
import java.util.Locale

/** Formats the real stream format, bit depth or bitrate, and sample rate as the original player. */
internal fun audioFormat(info: AudioFileInfo?, path: String): String = buildList {
    add(File(path).extension.uppercase())
    if (info != null) {
        if (info.bitsPerSample > 0) add("${info.bitsPerSample.toInt()}-bit") else if (info.bitrate > 0) add("${(info.bitrate / 1000).toInt()} kbps")
        if (info.sampleRate > 0) add("${String.format(Locale.US, "%.1f", info.sampleRate / 1000).removeSuffix(".0")} kHz")
    }
}.joinToString(" · ")
