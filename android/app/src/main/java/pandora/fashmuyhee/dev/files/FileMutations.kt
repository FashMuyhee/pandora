package pandora.fashmuyhee.dev.files

import java.io.File
import java.nio.file.Files
import java.util.UUID

/** Validated mutations shared by browsing, batch rename and the transfer queue. */
internal object FileMutations {
    /** Creates one file or directory without replacing an existing entry. */
    fun create(parent: File, name: String, directory: Boolean): File {
        require(validName(name)) { "Choose a valid name" }
        val destination = File(parent, name)
        require(!destination.exists()) { "That name is already in use" }
        check(if (directory) destination.mkdir() else destination.createNewFile()) { "Couldn't create $name" }
        return destination
    }
    /** Renames a batch in two phases, permitting swaps and rolling back failed staging. */
    fun rename(pairs: List<Pair<File, File>>) {
        require(pairs.map { it.second.path.lowercase() }.distinct().size == pairs.size) { "Two items have the same name" }
        val sources = pairs.map { it.first.canonicalPath }.toSet()
        pairs.forEach { (source, destination) ->
            require(validName(destination.name)) { "Choose a valid name" }
            require(source.parentFile?.canonicalPath == destination.parentFile?.canonicalPath) { "Rename must stay in the same folder" }
            require(!destination.exists() || destination.canonicalPath in sources) { "${destination.name} already exists" }
        }
        val staged = mutableListOf<Triple<File, File, File>>()
        try {
            pairs.forEach { (source, destination) ->
                if (source.path == destination.path) return@forEach
                val temp = File(source.parentFile, ".pandora-rename-${UUID.randomUUID()}")
                check(source.renameTo(temp)) { "Couldn't rename ${source.name}" }
                staged.add(Triple(source, temp, destination))
            }
        } catch (error: Exception) {
            staged.asReversed().forEach { (source, temp, _) -> temp.renameTo(source) }
            throw error
        }
        val committed = mutableListOf<Triple<File, File, File>>()
        try {
            staged.forEach { item -> check(item.second.renameTo(item.third)) { "Couldn't rename ${item.first.name}" }; committed.add(item) }
        } catch (error: Exception) {
            committed.asReversed().forEach { (_, temp, destination) -> destination.renameTo(temp) }
            staged.asReversed().forEach { (source, temp, _) -> temp.renameTo(source) }
            throw error
        }
    }
    /** Copies through a temporary sibling; cancellation leaves no partially written destination. */
    fun copy(source: File, destination: File, replace: Boolean, progress: (Long) -> Unit, checkpoint: () -> Unit) {
        checkpoint()
        require(!Files.isSymbolicLink(source.toPath())) { "Symbolic links can't be copied" }
        require(source.canonicalPath != destination.canonicalPath) { "Source and destination are the same" }
        if (source.isDirectory) {
            require(!destination.canonicalPath.startsWith(source.canonicalPath + File.separator)) { "A folder can't be copied into itself" }
            require(!destination.exists() || destination.isDirectory) { "A file already has that name" }
            check(destination.isDirectory || destination.mkdirs()) { "Couldn't create destination folder" }
            (source.listFiles() ?: error("Couldn't read ${source.name}")).forEach { child -> copy(child, File(destination, child.name), replace, progress, checkpoint) }
        } else {
            require(source.isFile) { "${source.name} is no longer available" }
            require(!destination.exists() || replace) { "${destination.name} already exists" }
            destination.parentFile?.mkdirs()
            val part = File(destination.parentFile, ".${destination.name}.${UUID.randomUUID()}.pandora-part")
            try {
                source.inputStream().use { input -> part.outputStream().use { output ->
                    val buffer = ByteArray(1 shl 20)
                    while (true) {
                        checkpoint()
                        val count = input.read(buffer)
                        if (count < 0) break
                        output.write(buffer, 0, count); progress(count.toLong())
                    }
                    output.fd.sync()
                } }
                checkpoint()
                check(part.renameTo(destination)) { "Couldn't finish ${destination.name}" }
                destination.setLastModified(source.lastModified())
            } finally { part.delete() }
        }
    }
}
