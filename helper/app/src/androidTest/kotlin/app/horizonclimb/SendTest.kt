package app.horizonclimb

import android.content.Intent
import android.net.Uri
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.units.Mass
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import java.net.ServerSocket
import java.time.Instant
import java.time.LocalTime
import java.time.temporal.ChronoUnit
import kotlin.concurrent.thread
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Test
import org.junit.runner.RunWith

/** A night, a run and steps go into the real Health Connect, and have to reach a server the way horizon reads them. */
@RunWith(AndroidJUnit4::class)
class SendTest {
    private val device = InstrumentationRegistry.getInstrumentation()
    private val app = device.targetContext
    private val key = "hw_" + "a".repeat(43)

    /** Answers one request, and gives back what was sent. */
    private fun once(status: String, work: (String) -> Unit): Pair<String, String> {
        val door = ServerSocket(0)
        var head = ""
        var body = ""
        val server = thread {
            door.accept().use { s ->
                val from = s.getInputStream()
                while (!head.endsWith("\r\n\r\n")) head += from.read().toChar()
                val length = Regex("(?i)content-length: (\\d+)").find(head)!!.groupValues[1].toInt()
                val bytes = ByteArray(length)
                var at = 0
                while (at < length) at += from.read(bytes, at, length - at)
                body = String(bytes)
                s.getOutputStream().write("HTTP/1.1 $status\r\ncontent-length: 2\r\nconnection: close\r\n\r\n{}".toByteArray())
            }
        }
        work("http://127.0.0.1:${door.localPort}")
        server.join(10_000)
        door.close()
        return head to body
    }

    @Test
    fun pairsAndSends() {
        assumeTrue("the run has to be from today", LocalTime.now().hour >= 1)
        val writes = WatchReader.ALL.map { it.replace("READ_", "WRITE_") }
        for (p in WatchReader.ALL + writes) device.uiAutomation.grantRuntimePermission(app.packageName, p)
        val pair = Intent(Intent.ACTION_VIEW, Uri.parse("horizon://pair?key=$key")).setPackage(app.packageName)
        ActivityScenario.launch<HealthActivity>(pair).use { assertEquals(key, Memory(app).key) }

        val now = Instant.now().truncatedTo(ChronoUnit.MINUTES)
        val woke = now.minus(50, ChronoUnit.MINUTES)
        val run = now.minus(40, ChronoUnit.MINUTES)
        val ran = now.minus(13, ChronoUnit.MINUTES)
        val made = Metadata.manualEntry()
        runBlocking {
            HealthConnectClient.getOrCreate(app).insertRecords(
                listOf<Record>(
                    SleepSessionRecord(startTime = woke.minus(450, ChronoUnit.MINUTES), startZoneOffset = null, endTime = woke, endZoneOffset = null, metadata = made),
                    StepsRecord(startTime = run, startZoneOffset = null, endTime = ran, endZoneOffset = null, count = 3456, metadata = made),
                    WeightRecord(time = woke, zoneOffset = null, weight = Mass.kilograms(66.4), metadata = made),
                ),
            )
        }
        val (head, body) = once("200 OK") { assertEquals(Outcome.SENT, runBlocking { Sender(app, it).send() }) }
        assertTrue(head, head.startsWith("PUT /api/watch ") && head.contains("Bearer $key"))
        val sent = JSONObject(body)
        assertEquals(1, sent.getJSONArray("sleeps").length())
        assertFalse(sent.has("workouts"))
        assertEquals(66.4, sent.getJSONArray("weights").getJSONObject(0).getDouble("kg"), 0.01)
        assertEquals(BuildConfig.PHONE, sent.getInt("phone"))
        val steps = sent.getJSONArray("steps")
        assertEquals(3456, (0 until steps.length()).sumOf { steps.getJSONObject(it).getInt("count") })

        assertEquals(Outcome.OFFLINE, runBlocking { Sender(app, "http://127.0.0.1:1").send() })
        assertEquals(key, Memory(app).key)
        once("401 Unauthorized") { assertEquals(Outcome.REFUSED, runBlocking { Sender(app, it).send() }) }
        assertNull(Memory(app).key)
    }
}
