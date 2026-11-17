package pandora.fashmuyhee.dev

import android.os.Environment
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import kotlinx.coroutines.runBlocking
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith
import org.json.JSONObject
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.*
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipOutputStream

/** Regression tests against real Android storage, the legacy trash format and encrypted vault. */
@RunWith(AndroidJUnit4::class)
class NativeDataTest {
    private lateinit var folder: File
    @Before fun setup() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        instrumentation.uiAutomation.executeShellCommand("appops set pandora.fashmuyhee.dev MANAGE_EXTERNAL_STORAGE allow").close()
        folder = File(Environment.getExternalStorageDirectory(), "Download/PandoraNativeTests").apply { mkdirs() }
    }
    @After fun cleanup() { folder.deleteRecursively() }

    @Test fun legacyPreferencesAndBackupRetainTheSameKeys() {
        val store = AppServices.settings
        val before = store.exportBackup()
        try {
            val backup = JSONObject().put("format", "pandora-settings").put("version", 1).put("values", JSONObject()
                .put("settings.theme", "{\"theme\":\"amoled\",\"accent\":\"mint\",\"density\":\"compact\",\"motion\":\"reduced\"}")
                .put("files.favourites", "[{\"path\":\"/storage/emulated/0/Download/keep.txt\",\"addedMs\":1000}]")
                .put("files.tags", "{\"tags\":[],\"items\":[]}")
                .put("access.folders", "[\"must-not-import\"]"))
            assertEquals(3, store.restoreBackup(backup.toString()))
            assertEquals("amoled", store.obj("settings.theme").getString("theme"))
            assertTrue(store.isFavourite("/storage/emulated/0/Download/keep.txt"))
            assertFalse(store.exportBackup().contains("must-not-import"))
            assertEquals("pandora-settings", JSONObject(store.exportBackup()).getString("format"))
        } finally { store.restoreBackup(before) }
    }

    @Test fun readsAndRestoresAnExistingCppTrashRecordWithoutOverwrite() {
        val original = File(folder, "legacy.txt").apply { writeText("existing file") }
        val root = File(Environment.getExternalStorageDirectory(), ".Pandora/Trash")
        val id = "native-compatibility-${System.currentTimeMillis()}"
        File(root, "files").mkdirs(); File(root, "info").mkdirs()
        val stored = File(root, "files/$id").apply { writeText("restorable content") }
        val info = File(root, "info/$id").apply { writeText("path=${original.path}\ndeleted=${System.currentTimeMillis()}\nsize=${stored.length()}\nkind=0\n") }
        try {
            val item = AppServices.trash.list().single { it.id == id }
            val restored = File(AppServices.trash.restore(item))
            assertEquals("legacy (1).txt", restored.name)
            assertEquals("restorable content", restored.readText())
            assertEquals("existing file", original.readText())
            assertFalse(info.exists()); assertFalse(stored.exists())
        } finally { stored.delete(); info.delete() }
    }

    @Test fun trashUndoRestoresNestedTagAssignments() {
        val file = File(folder, "tagged.txt").apply { writeText("keep me") }
        val store = AppServices.settings
        val before = store.exportBackup()
        try {
            store.put("files.tags", JSONObject("{\"tags\":[{\"id\":\"t\",\"name\":\"Keep\",\"color\":\"#6FE0CF\"}],\"items\":[{\"path\":\"${file.path}\",\"tags\":[\"t\"]}]}"))
            val item = AppServices.trash.move(listOf(file.path)).single()
            assertFalse(file.exists())
            assertEquals(0, store.obj("files.tags").getJSONArray("items").length())
            val path = AppServices.trash.restore(item)
            assertEquals(file.path, path)
            assertEquals("t", store.obj("files.tags").getJSONArray("items").getJSONObject(0).getJSONArray("tags").getString(0))
            assertEquals("keep me", file.readText())
        } finally { store.restoreBackup(before) }
    }

    @Test fun archiveExtractionRejectsTraversalButPreservesSafeFiles() {
        val archive = File(folder, "unsafe.zip")
        ZipOutputStream(archive.outputStream()).use { zip ->
            zip.putNextEntry(ZipEntry("../escaped.txt")); zip.write("escape".toByteArray()); zip.closeEntry()
            zip.putNextEntry(ZipEntry("safe/keep.txt")); zip.write("safe".toByteArray()); zip.closeEntry()
        }
        val task = ArchiveProgress("Test extraction")
        val output = ArchiveExtractor.run(ExtractSpec(archive.path, "", folder.path, "extracted", emptyArray(), ConflictPolicy.KEEPBOTH), task)
        assertEquals("safe", File(output, "safe/keep.txt").readText())
        assertFalse(File(folder, "escaped.txt").exists())
    }

    @Test fun vaultRoundTripAndRecoveryKeepTheExistingEncryptedFormat() = runBlocking {
        Assume.assumeFalse("Don't alter a vault already present on the emulator", VaultStore.exists())
        val vault = AppServices.vault
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val source = File(folder, "private.txt").apply { writeText("Private content ".repeat(10000)) }
        val expected = source.readBytes()
        try {
            val words = vault.create("123456", false).await()
            assertEquals(24, words.size)
            assertEquals(1, VaultStore.readHeader().getInt("v"))
            val import = vault.startImport(arrayOf(source.path))
            waitTask(import)
            assertFalse(source.exists())
            val item = vault.list().await().single()
            assertFalse(VaultStore.itemFile(item.id).readBytes().contentEquals(expected))
            assertArrayEquals(expected, File(vault.openCopy(item.id).await()).readBytes())
            vault.lock()
            assertFalse(VaultStore.openDir(context).exists())
            assertEquals(UnlockResult.WRONG, vault.unlockWithPasscode("000000").await())
            assertEquals(UnlockResult.OK, vault.unlockWithPasscode("123456").await())
            vault.lock()
            assertTrue(vault.recover(words, "654321").await())
            assertArrayEquals(expected, File(vault.openCopy(item.id).await()).readBytes())
            vault.lock()
            assertEquals(UnlockResult.OK, vault.unlockWithPasscode("654321").await())
        } finally {
            vault.lock()
            VaultStore.dir.deleteRecursively()
            File(context.filesDir, "pandora-vault.json").delete()
            VaultCrypto.deleteBiometricKey()
        }
    }
    private suspend fun waitTask(id: String) {
        repeat(200) {
            val task = requireNotNull(AppServices.archives.getTask(id))
            if (task.state == TaskState.DONE) return
            check(task.state == TaskState.RUNNING) { task.error }
            kotlinx.coroutines.delay(50)
        }
        error("Timed out waiting for native task")
    }
}
