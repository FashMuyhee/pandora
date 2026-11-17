package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.os.Build
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyPermanentlyInvalidatedException
import android.security.keystore.KeyProperties
import com.google.crypto.tink.Aead
import com.google.crypto.tink.BinaryKeysetReader
import com.google.crypto.tink.BinaryKeysetWriter
import com.google.crypto.tink.CleartextKeysetHandle
import com.google.crypto.tink.KeyTemplates
import com.google.crypto.tink.KeysetHandle
import com.google.crypto.tink.StreamingAead
import com.google.crypto.tink.aead.AeadConfig
import com.google.crypto.tink.streamingaead.StreamingAeadConfig
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import java.security.KeyStore
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

/**
 * The vault's keys. One random master keyset (Tink: streaming AES-256-GCM for file contents, AES-256
 * GCM for names, the index and thumbnails) is wrapped three ways:
 * - passcode: PBKDF2 → AES-GCM, then sealed again with a device-bound Android Keystore key, so the
 *   6 digits can't be brute-forced off the phone (and wrong tries are rate limited);
 * - fingerprint: a Keystore key that needs a strong biometric for every use;
 * - recovery phrase (24 BIP39 words): PBKDF2 → AES-GCM, stored with the vault on shared storage,
 *   so the vault can be opened after a reinstall.
 */
internal object VaultCrypto {
  private const val KEYSTORE = "AndroidKeyStore"
  private const val DEVICE_KEY = "pandora.vault.device"
  private const val BIO_KEY = "pandora.vault.biometric"
  private const val PIN_ITERATIONS = 120_000
  private const val PHRASE_ITERATIONS = 20_000
  private val random = SecureRandom()

  init {
    AeadConfig.register()
    StreamingAeadConfig.register()
  }

  /** The unlocked key: primitives built from the master keyset bytes. */
  class Keys(val material: ByteArray) {
    val streaming: StreamingAead
    val aead: Aead

    init {
      val buf = ByteBuffer.wrap(material)
      val a = ByteArray(buf.int).also { buf.get(it) }
      val b = ByteArray(buf.int).also { buf.get(it) }
      streaming = CleartextKeysetHandle.read(BinaryKeysetReader.withBytes(a)).getPrimitive(StreamingAead::class.java)
      aead = CleartextKeysetHandle.read(BinaryKeysetReader.withBytes(b)).getPrimitive(Aead::class.java)
    }
  }

  /** A fresh master keyset, serialised: [len][streaming keyset][len][aead keyset]. */
  fun newMaterial(): ByteArray {
    fun bytes(handle: KeysetHandle) = ByteArrayOutputStream().also { CleartextKeysetHandle.write(handle, BinaryKeysetWriter.withOutputStream(it)) }.toByteArray()
    val s = bytes(KeysetHandle.generateNew(KeyTemplates.get("AES256_GCM_HKDF_1MB")))
    val a = bytes(KeysetHandle.generateNew(KeyTemplates.get("AES256_GCM")))
    return ByteBuffer.allocate(8 + s.size + a.size).putInt(s.size).put(s).putInt(a.size).put(a).array()
  }

  fun randomBytes(n: Int) = ByteArray(n).also { random.nextBytes(it) }

  // ---- AES-GCM with a raw key ------------------------------------------------------------

  fun seal(key: ByteArray, plain: ByteArray): ByteArray = seal(SecretKeySpec(key, "AES"), plain)

  fun open(key: ByteArray, sealed: ByteArray): ByteArray = open(SecretKeySpec(key, "AES"), sealed)

  private fun seal(key: SecretKey, plain: ByteArray): ByteArray {
    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
    cipher.init(Cipher.ENCRYPT_MODE, key)
    return cipher.iv + cipher.doFinal(plain)
  }

  private fun open(key: SecretKey, sealed: ByteArray): ByteArray {
    val cipher = Cipher.getInstance("AES/GCM/NoPadding")
    cipher.init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, sealed, 0, 12))
    return cipher.doFinal(sealed, 12, sealed.size - 12)
  }

  fun derive(secret: String, salt: ByteArray, iterations: Int): ByteArray {
    val spec = PBEKeySpec(secret.toCharArray(), salt, iterations, 256)
    return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded
  }

  // ---- Passcode ---------------------------------------------------------------------------

  /** Wraps the master with the passcode, then with the device key. */
  fun wrapWithPasscode(passcode: String, salt: ByteArray, material: ByteArray): ByteArray =
    seal(deviceKey(), seal(derive(passcode, salt, PIN_ITERATIONS), material))

  /** The master, or null when the passcode is wrong. Throws if the device key is gone. */
  fun unwrapWithPasscode(passcode: String, salt: ByteArray, wrapped: ByteArray): ByteArray? {
    val inner = open(deviceKey(), wrapped)
    return try {
      open(derive(passcode, salt, PIN_ITERATIONS), inner)
    } catch (e: javax.crypto.AEADBadTagException) {
      null
    }
  }

  private fun keyStore() = KeyStore.getInstance(KEYSTORE).apply { load(null) }

  private fun deviceKey(): SecretKey {
    (keyStore().getKey(DEVICE_KEY, null) as? SecretKey)?.let { return it }
    val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
    gen.init(
      KeyGenParameterSpec.Builder(DEVICE_KEY, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .build(),
    )
    return gen.generateKey()
  }

  fun hasDeviceKey(): Boolean = keyStore().containsAlias(DEVICE_KEY)

  // ---- Fingerprint ------------------------------------------------------------------------

  /** A fresh biometric-bound key (any old one is replaced). */
  fun newBiometricKey(): SecretKey {
    keyStore().deleteEntry(BIO_KEY)
    val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
    val spec =
      KeyGenParameterSpec.Builder(BIO_KEY, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
        .setKeySize(256)
        .setUserAuthenticationRequired(true)
        // A new fingerprint enrolled on the phone turns this key off; the passcode still works.
        .setInvalidatedByBiometricEnrollment(true)
    if (Build.VERSION.SDK_INT >= 30) spec.setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG)
    gen.init(spec.build())
    return gen.generateKey()
  }

  fun deleteBiometricKey() = keyStore().deleteEntry(BIO_KEY)

  /** A cipher ready to encrypt with the biometric key (authenticated by the prompt). */
  fun biometricEncryptCipher(): Cipher =
    Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, newBiometricKey()) }

  /** A cipher ready to decrypt with the biometric key; null when the key was invalidated. */
  fun biometricDecryptCipher(iv: ByteArray): Cipher? {
    val key = keyStore().getKey(BIO_KEY, null) as? SecretKey ?: return null
    return try {
      Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, iv)) }
    } catch (e: KeyPermanentlyInvalidatedException) {
      null
    }
  }

  // ---- Recovery phrase (BIP39, 24 words) ---------------------------------------------------

  private var wordList: List<String>? = null

  private fun words(context: Context): List<String> =
    wordList ?: context.resources.openRawResource(R.raw.pandora_bip39_english).bufferedReader().readLines().filter { it.isNotBlank() }.also {
      wordList = it
    }

  /** 32 random bytes as 24 words (11 bits each, last 8 bits are a SHA-256 checksum). */
  fun toWords(context: Context, entropy: ByteArray): List<String> {
    val list = words(context)
    val check = MessageDigest.getInstance("SHA-256").digest(entropy)[0]
    val bits = StringBuilder()
    for (b in entropy + check) bits.append(String.format("%8s", Integer.toBinaryString(b.toInt() and 0xff)).replace(' ', '0'))
    return (0 until 24).map { list[bits.substring(it * 11, it * 11 + 11).toInt(2)] }
  }

  /** Words back to the 32 bytes; null when a word is unknown or the checksum doesn't match. */
  fun fromWords(context: Context, phrase: List<String>): ByteArray? {
    if (phrase.size != 24) return null
    val list = words(context)
    val bits = StringBuilder()
    for (w in phrase) {
      val i = list.indexOf(w.trim().lowercase())
      if (i < 0) return null
      bits.append(String.format("%11s", Integer.toBinaryString(i)).replace(' ', '0'))
    }
    val bytes = ByteArray(33) { bits.substring(it * 8, it * 8 + 8).toInt(2).toByte() }
    val entropy = bytes.copyOf(32)
    return if (MessageDigest.getInstance("SHA-256").digest(entropy)[0] == bytes[32]) entropy else null
  }

  fun phraseKey(entropy: ByteArray, salt: ByteArray): ByteArray =
    derive(entropy.joinToString("") { "%02x".format(it) }, salt, PHRASE_ITERATIONS)
}
