package pandora.fashmuyhee.dev.services

import android.content.Context
import android.os.Environment
import android.view.WindowManager
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_STRONG
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import org.json.JSONArray
import org.json.JSONObject
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.R
import java.io.File
import javax.crypto.Cipher

/** Native encrypted vault. Keys and storage retain the existing VaultCrypto / VaultStore format. */
internal class Vault(private val context: Context) {

  init {
    // The key only lives in memory: if it's gone, any decrypted copies and thumbnails on disk were
    // left by a process that died while the vault was open (killed, crashed), so wipe them now.
    if (VaultStore.keys == null) runCatching { VaultStore.wipeCaches(context) }
  }

  fun status(): VaultStatus {
    val ctx = context
    val local = VaultStore.readLocal(ctx)
    val ready = local.has("pinWrap") && runCatching { VaultCrypto.hasDeviceKey() }.getOrDefault(false)
    return VaultStatus(
      exists = VaultStore.exists(),
      ready = ready,
      unlocked = VaultStore.keys != null,
      biometricEnabled = local.optBoolean("biometric", false),
      biometricAvailable = BiometricManager.from(ctx).canAuthenticate(BIOMETRIC_STRONG) == BiometricManager.BIOMETRIC_SUCCESS,
      failedAttempts = local.optInt("failed", 0).toDouble(),
      lockedUntilMs = local.optLong("lockedUntil", 0).toDouble(),
      passcodeChangedMs = local.optLong("pinChanged", 0).toDouble(),
      phraseShownMs = local.optLong("phraseShown", 0).toDouble(),
    )
  }

  fun create(passcode: String, biometric: Boolean): NativeTask<Array<String>> {
    require(passcode.matches(Regex("\\d{6}"))) { "Enter a six-digit passcode" }
    check(!VaultStore.exists()) { "A vault already exists. Unlock or recover it instead." }
    val ctx = context
    val promise = NativeTask<Array<String>>()
    Thread {
      try {
        val material = VaultCrypto.newMaterial()
        val keys = VaultCrypto.Keys(material)
        val entropy = VaultCrypto.randomBytes(32)
        val phraseSalt = VaultCrypto.randomBytes(16)
        VaultStore.writeHeader(
          JSONObject()
            .put("v", 1)
            .put("phraseSalt", VaultStore.b64(phraseSalt))
            .put("phraseWrap", VaultStore.b64(VaultCrypto.seal(VaultCrypto.phraseKey(entropy, phraseSalt), material)))
            .put("phraseBox", VaultStore.b64(keys.aead.encrypt(entropy, PHRASE_AD)))
            .put("created", System.currentTimeMillis()),
        )
        VaultStore.writeIndex(keys, JSONArray())
        val now = System.currentTimeMillis()
        VaultStore.writeLocal(ctx, passcodeWrap(JSONObject(), passcode, material).put("pinChanged", now).put("phraseShown", now))
        VaultStore.keys = keys
        val words = VaultCrypto.toWords(ctx, entropy).toTypedArray()
        if (biometric) enableBiometric(material) { promise.resolve(words) } else promise.resolve(words)
      } catch (e: Throwable) {
        promise.reject(e)
      }
    }.start()
    return promise
  }

  fun unlockWithPasscode(passcode: String): NativeTask<UnlockResult> {
    val ctx = context
    return NativeTask.async { checkPasscode(ctx, passcode) { VaultStore.keys = VaultCrypto.Keys(it) } }
  }

  fun verifyPasscode(passcode: String): NativeTask<UnlockResult> {
    val ctx = context
    return NativeTask.async { checkPasscode(ctx, passcode) {} }
  }

  fun unlockWithBiometric(title: String): NativeTask<Boolean> {
    val ctx = context
    val promise = NativeTask<Boolean>()
    val local = VaultStore.readLocal(ctx)
    if (!local.optBoolean("biometric", false)) return promise.also { it.resolve(false) }
    val cipher = VaultCrypto.biometricDecryptCipher(VaultStore.unb64(local.getString("bioIv")))
    if (cipher == null) {
      // A new fingerprint was enrolled: the key is gone, so fingerprint unlock turns off.
      VaultStore.writeLocal(ctx, local.put("biometric", false))
      return promise.also { it.resolve(false) }
    }
    prompt(title, cipher) { done ->
      val material = done?.let { runCatching { it.doFinal(VaultStore.unb64(local.getString("bioWrap"))) }.getOrNull() }
      if (material != null) VaultStore.keys = VaultCrypto.Keys(material)
      promise.resolve(material != null)
    }
    return promise
  }

  fun authenticate(title: String): NativeTask<Boolean> {
    val ctx = context
    val promise = NativeTask<Boolean>()
    // Checked with the vault's fingerprint key, not a bare prompt: a fingerprint enrolled after
    // fingerprint unlock was turned on (by anyone who knows the phone's PIN) invalidates that key,
    // so it can't open the app lock either.
    val local = VaultStore.readLocal(ctx)
    val iv = local.optString("bioIv")
    if (!local.optBoolean("biometric", false) || iv.isEmpty()) return promise.also { it.resolve(false) }
    val cipher = VaultCrypto.biometricDecryptCipher(VaultStore.unb64(iv))
    if (cipher == null) {
      VaultStore.writeLocal(ctx, local.put("biometric", false))
      return promise.also { it.resolve(false) }
    }
    prompt(title, cipher) { done ->
      promise.resolve(done != null && runCatching { done.doFinal(VaultStore.unb64(local.getString("bioWrap"))) }.isSuccess)
    }
    return promise
  }

  fun recover(words: Array<String>, newPasscode: String): NativeTask<Boolean> {
    require(newPasscode.matches(Regex("\\d{6}"))) { "Enter a six-digit passcode" }
    val ctx = context
    return NativeTask.async {
      val entropy = VaultCrypto.fromWords(ctx, words.toList()) ?: return@async false
      val header = VaultStore.readHeader()
      val material =
        runCatching {
          VaultCrypto.open(VaultCrypto.phraseKey(entropy, VaultStore.unb64(header.getString("phraseSalt"))), VaultStore.unb64(header.getString("phraseWrap")))
        }.getOrNull() ?: return@async false
      VaultCrypto.deleteBiometricKey()
      val now = System.currentTimeMillis()
      VaultStore.writeLocal(ctx, passcodeWrap(JSONObject(), newPasscode, material).put("pinChanged", now).put("phraseShown", now))
      VaultStore.keys = VaultCrypto.Keys(material)
      true
    }
  }

  /**
   * Deletes the whole vault: header, index, encrypted files and this phone's key wraps. Refuses
   * unless the vault is unlocked and empty, so callers restore or remove every file first.
   */
  fun destroy(): NativeTask<Boolean> {
    val ctx = context
    return NativeTask.async {
      synchronized(VaultStore) {
        val k = VaultStore.keys ?: throw TaskFailure("locked")
        check(VaultStore.readIndex(k).length() == 0) { "Restore or remove every file before deleting the vault" }
        lock()
        check(!VaultStore.dir.exists() || VaultStore.dir.deleteRecursively()) { "Couldn't delete the vault folder" }
        VaultStore.deleteLocal(ctx)
        runCatching { VaultCrypto.deleteBiometricKey() }
      }
      true
    }
  }

  fun lock() {
    VaultStore.keys = null
    VaultStore.wipeCaches(context)
  }

  fun list(): NativeTask<Array<VaultItem>> {
    val ctx = context
    return NativeTask.async {
      val k = VaultStore.keys ?: return@async emptyArray()
      val index = VaultStore.readIndex(k)
      (0 until index.length())
        .map { index.getJSONObject(it) }
        .sortedByDescending { it.optLong("added") }
        .map {
          val id = it.getString("id")
          VaultItem(
            id = id,
            name = it.getString("name"),
            size = it.optLong("size").toDouble(),
            modifiedMs = it.optLong("modified").toDouble(),
            addedMs = it.optLong("added").toDouble(),
            fromFolder = it.optString("from"),
            thumbPath = runCatching { VaultStore.thumbPath(ctx, k, id) }.getOrDefault(""),
          )
        }
        .toTypedArray()
    }
  }

  fun startImport(paths: Array<String>): String {
    val files = paths.map(::File).filter { it.isFile }
    return ArchiveTasks.start(context, "v-", "Moving ${files.size} ${if (files.size == 1) "file" else "files"} into the vault") { task ->
      val k = VaultStore.keys ?: throw TaskFailure("locked")
      task.totals(files.size.toLong(), files.sumOf { it.length() })
      for (f in files) {
        task.startEntry(f.name)
        val entry = VaultStore.encrypt(k, f, task)
        // Saved after every file, so a cancel or crash never loses one that was already moved. Read
        // fresh under the lock: another import or a removal may have changed the index meanwhile,
        // and writing back a stale copy would drop their entries (files that are already deleted).
        synchronized(VaultStore) {
          val index = VaultStore.readIndex(k)
          index.put(entry)
          VaultStore.writeIndex(k, index)
        }
        f.delete()
        task.entryDone()
      }
      ""
    }
  }

  /** Exports encrypted items to [folder], or their original shared folders when blank. */
  fun startExport(ids: Array<String>, folder: String): String =
    ArchiveTasks.start(context, "v-", "Moving ${ids.size} ${if (ids.size == 1) "file" else "files"} out of the vault") { task ->
      val k = VaultStore.keys ?: throw TaskFailure("locked")
      val index = VaultStore.readIndex(k)
      val wanted = (0 until index.length()).map { index.getJSONObject(it) }.filter { it.getString("id") in ids }
      task.totals(wanted.size.toLong(), wanted.sumOf { it.optLong("size") })
      val downloads = File(Environment.getExternalStorageDirectory(), "Download")
      val sharedRoots = if (folder.isBlank()) AppServices.storage.getVolumes().map { File(it.path).canonicalPath } else emptyList()
      var last = folder
      for (item in wanted) {
        val id = item.getString("id")
        task.startEntry(item.getString("name"))
        val dest = if (folder.isNotBlank()) {
          File(folder).takeIf { it.isDirectory || it.mkdirs() } ?: downloads
        } else {
          val original = item.optString("from").takeIf(String::isNotBlank)?.let { path ->
            runCatching { File(path).canonicalFile }.getOrNull()
          }
          original?.takeIf { candidate ->
            candidate.isDirectory && candidate.canWrite() && sharedRoots.any { candidate.path == it || candidate.path.startsWith("$it/") }
          } ?: downloads
        }
        check(dest.isDirectory || dest.mkdirs()) { "Couldn't open the destination folder" }
        val out = freeFile(dest, item.getString("name"), false)
        VaultStore.decrypt(k, id, out, task, replaceExisting = false)
        out.setLastModified(item.optLong("modified"))
        removeFromIndex(k, listOf(id))
        last = dest.path
        task.entryDone()
      }
      last
    }

  fun openCopy(id: String): NativeTask<String> {
    val ctx = context
    return NativeTask.async {
      val k = VaultStore.keys ?: return@async ""
      val index = VaultStore.readIndex(k)
      val item = (0 until index.length()).map { index.getJSONObject(it) }.firstOrNull { it.getString("id") == id } ?: return@async ""
      val out = File(VaultStore.openDir(ctx), "$id/${item.getString("name")}")
      if (!out.isFile) runCatching { VaultStore.decrypt(k, id, out, null) }.onFailure { return@async "" }
      out.path
    }
  }

  fun remove(ids: Array<String>): NativeTask<Double> =
    NativeTask.async {
      val k = VaultStore.keys ?: return@async 0.0
      removeFromIndex(k, ids.toList()).toDouble()
    }

  fun changePasscode(oldPasscode: String, newPasscode: String): NativeTask<UnlockResult> {
    require(newPasscode.matches(Regex("\\d{6}"))) { "Enter a six-digit passcode" }
    val ctx = context
    return NativeTask.async {
      var material: ByteArray? = null
      val result = checkPasscode(ctx, oldPasscode) { material = it }
      material?.let { VaultStore.writeLocal(ctx, passcodeWrap(VaultStore.readLocal(ctx), newPasscode, it).put("pinChanged", System.currentTimeMillis())) }
      result
    }
  }

  fun setBiometric(enabled: Boolean): NativeTask<Boolean> {
    val ctx = context
    val promise = NativeTask<Boolean>()
    if (!enabled) {
      VaultCrypto.deleteBiometricKey()
      val local = VaultStore.readLocal(ctx)
      local.remove("bioWrap")
      local.remove("bioIv")
      VaultStore.writeLocal(ctx, local.put("biometric", false))
      return promise.also { it.resolve(true) }
    }
    val material = VaultStore.keys?.material ?: return promise.also { it.resolve(false) }
    enableBiometric(material) { promise.resolve(it) }
    return promise
  }

  fun recoveryPhrase(): NativeTask<Array<String>> {
    val ctx = context
    return NativeTask.async {
      val k = VaultStore.keys ?: return@async emptyArray()
      val entropy = k.aead.decrypt(VaultStore.unb64(VaultStore.readHeader().getString("phraseBox")), PHRASE_AD)
      VaultStore.writeLocal(ctx, VaultStore.readLocal(ctx).put("phraseShown", System.currentTimeMillis()))
      VaultCrypto.toWords(ctx, entropy).toTypedArray()
    }
  }

  fun setSecureWindow(secure: Boolean) {
    val activity = AppServices.activity ?: return
    activity.runOnUiThread {
      if (secure) activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
      else activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }
  }

  // ---- helpers -----------------------------------------------------------------------------

  /** Adds the passcode wrap (fresh salt) to the local state and resets wrong-try counters. */
  private fun passcodeWrap(local: JSONObject, passcode: String, material: ByteArray): JSONObject {
    val salt = VaultCrypto.randomBytes(16)
    return local
      .put("pinSalt", VaultStore.b64(salt))
      .put("pinWrap", VaultStore.b64(VaultCrypto.wrapWithPasscode(passcode, salt, material)))
      .put("failed", 0)
      .put("lockedUntil", 0)
  }

  /** Checks a passcode with rate limiting; on success hands the master material to `onOk`. */
  private fun checkPasscode(ctx: android.content.Context, passcode: String, onOk: (ByteArray) -> Unit): UnlockResult {
    val local = VaultStore.readLocal(ctx)
    if (!local.has("pinWrap")) return UnlockResult.NOTREADY
    if (local.optLong("lockedUntil") > System.currentTimeMillis()) return UnlockResult.BLOCKED
    val material =
      try {
        VaultCrypto.unwrapWithPasscode(passcode, VaultStore.unb64(local.getString("pinSalt")), VaultStore.unb64(local.getString("pinWrap")))
      } catch (e: Exception) {
        // The device key is gone (restored backup, reset Keystore): only the phrase can open it.
        return UnlockResult.NOTREADY
      }
    if (material == null) {
      val failed = local.optInt("failed") + 1
      // Free tries first, then waits that double: 30 s, 1 min, 2 min… up to an hour.
      val wait = if (failed < VaultStore.FREE_ATTEMPTS) 0L else minOf(30_000L shl (failed - VaultStore.FREE_ATTEMPTS).coerceIn(0, 7), 3_600_000L)
      VaultStore.writeLocal(ctx, local.put("failed", failed).put("lockedUntil", if (wait > 0) System.currentTimeMillis() + wait else 0))
      return if (wait > 0) UnlockResult.BLOCKED else UnlockResult.WRONG
    }
    VaultStore.writeLocal(ctx, local.put("failed", 0).put("lockedUntil", 0))
    onOk(material)
    return UnlockResult.OK
  }

  /** Shows the prompt to seal the master with a new fingerprint-bound key. */
  private fun enableBiometric(material: ByteArray, done: (Boolean) -> Unit) {
    val ctx = context
    val cipher =
      try {
        VaultCrypto.biometricEncryptCipher()
      } catch (e: Exception) {
        return done(false)
      }
    prompt("Turn on fingerprint unlock", cipher) { authed ->
      val wrap = authed?.let { runCatching { it.doFinal(material) }.getOrNull() }
      if (wrap != null) {
        VaultStore.writeLocal(ctx, VaultStore.readLocal(ctx).put("biometric", true).put("bioWrap", VaultStore.b64(wrap)).put("bioIv", VaultStore.b64(authed.iv)))
      }
      done(wrap != null)
    }
  }

  /** BiometricPrompt on the main thread; `done` gets the authenticated cipher (or a dummy for plain checks), or null. */
  private fun prompt(title: String, cipher: Cipher?, done: (Cipher?) -> Unit) {
    val activity = AppServices.activity as? FragmentActivity ?: return done(null)
    activity.runOnUiThread {
      try {
        val callback =
          object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
              done(result.cryptoObject?.cipher ?: cipher ?: PLAIN_OK)
            }

            override fun onAuthenticationError(errorCode: Int, errString: CharSequence) = done(null)
          }
        val p = BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), callback)
        val info =
          BiometricPrompt.PromptInfo.Builder()
            .setTitle(title)
            .setNegativeButtonText("Use passcode")
            .setAllowedAuthenticators(BIOMETRIC_STRONG)
            .build()
        if (cipher != null) p.authenticate(info, BiometricPrompt.CryptoObject(cipher)) else p.authenticate(info)
      } catch (e: Exception) {
        done(null)
      }
    }
  }

  /** Removes items (files, thumbnails, index entries); returns how many were in the index. */
  private fun removeFromIndex(k: VaultCrypto.Keys, ids: List<String>): Int {
    synchronized(VaultStore) {
      val index = VaultStore.readIndex(k)
      val keep = JSONArray()
      var removed = 0
      for (i in 0 until index.length()) {
        val item = index.getJSONObject(i)
        val id = item.getString("id")
        if (id in ids) {
          VaultStore.itemFile(id).delete()
          VaultStore.thumbFile(id).delete()
          removed++
        } else {
          keep.put(item)
        }
      }
      VaultStore.writeIndex(k, keep)
      return removed
    }
  }

  private companion object {
    val PHRASE_AD = "pandora-vault-phrase".toByteArray()
    /** Stand-in "cipher" for prompts without a crypto object (app lock). */
    val PLAIN_OK: Cipher by lazy { Cipher.getInstance("AES/GCM/NoPadding") }
  }
}
