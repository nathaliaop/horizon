package app.horizonclimb

import java.net.HttpURLConnection
import java.net.URL

/** One request to horizon. Gives back the status, and the answer when it went well. */
fun ask(method: String, address: String, key: String?, body: ByteArray): Pair<Int, String> {
    val to = URL(address).openConnection() as HttpURLConnection
    try {
        to.requestMethod = method
        to.connectTimeout = 15_000
        to.readTimeout = 30_000
        to.instanceFollowRedirects = false
        to.doOutput = true
        if (key != null) to.setRequestProperty("authorization", "Bearer $key")
        to.setRequestProperty("content-type", "application/json")
        to.setFixedLengthStreamingMode(body.size)
        to.outputStream.use { it.write(body) }
        val status = to.responseCode
        return status to if (status == 200) to.inputStream.use { String(it.readBytes()) } else ""
    } finally { to.disconnect() }
}
