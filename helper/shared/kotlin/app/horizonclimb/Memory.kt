package app.horizonclimb

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** The key from horizon, encrypted with one that lives in the device's own key store and cannot be copied out of it. */
class Memory(context: Context) {
    private val file = context.getSharedPreferences("horizon", Context.MODE_PRIVATE)

    var sentAt: Long
        get() = file.getLong("sentAt", 0)
        set(value) { file.edit().putLong("sentAt", value).apply() }

    var key: String?
        get() = try {
            file.getString("key", null)?.split(":")?.map { Base64.decode(it, Base64.NO_WRAP) }?.let { (iv, body) -> String(cipher(Cipher.DECRYPT_MODE, iv).doFinal(body)) }
        } catch (_: Exception) { null }
        set(value) {
            if (value == null) { file.edit().remove("key").commit(); return }
            val c = cipher(Cipher.ENCRYPT_MODE, null)
            val body = c.doFinal(value.toByteArray())
            file.edit().putString("key", Base64.encodeToString(c.iv, Base64.NO_WRAP) + ":" + Base64.encodeToString(body, Base64.NO_WRAP)).commit()
        }

    private fun cipher(mode: Int, iv: ByteArray?): Cipher = Cipher.getInstance("AES/GCM/NoPadding").apply {
        if (iv == null) init(mode, secret()) else init(mode, secret(), GCMParameterSpec(128, iv))
    }

    private fun secret(): SecretKey {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (store.getKey("horizon", null) as? SecretKey)?.let { return it }
        val spec = KeyGenParameterSpec.Builder("horizon", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build()
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply { init(spec) }.generateKey()
    }
}
