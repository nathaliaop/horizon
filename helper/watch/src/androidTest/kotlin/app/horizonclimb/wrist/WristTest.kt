package app.horizonclimb.wrist

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeUp
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.rule.GrantPermissionRule
import java.io.File
import java.net.ServerSocket
import java.net.Socket
import java.time.LocalDate
import kotlin.concurrent.thread
import org.json.JSONArray
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/** The whole way on a simulated watch: the code, five screens, taps without internet, and a server that adds them up. */
@RunWith(AndroidJUnit4::class)
class WristTest {
    @get:Rule(order = 0) val may: GrantPermissionRule = GrantPermissionRule.grant(android.Manifest.permission.POST_NOTIFICATIONS)
    @get:Rule(order = 1) val screen = createEmptyComposeRule()
    private val device = InstrumentationRegistry.getInstrumentation()
    private val app = device.targetContext
    private val key = "hr_" + "a".repeat(43)
    private val today = LocalDate.now().toString()
    private val door = ServerSocket(0)
    @Volatile private var online = true
    private val taps = LinkedHashMap<String, JSONObject>()
    private val meds = listOf(Triple("a", "Omega-3", "08:00"), Triple("b", "Vitamin D3 with K2", "13:00"))
    private val lifts = listOf(Triple("a", "Close-Grip Pulldown", 0), Triple("b", "Dumbbell Romanian Deadlift", 0), Triple("a", "Close-Grip Pulldown", 1), Triple("b", "Dumbbell Romanian Deadlift", 1))
    private data class Bit(val name: String, val sec: Int, val fast: Boolean, val n: Int)
    private val parts = listOf(Bit("Walk", 6, false, 0), Bit("Jog", 90, true, 1), Bit("Walk", 5, false, 1), Bit("Jog", 5, true, 2), Bit("Walk", 200, false, 2))
    private fun shell(what: String) = android.os.ParcelFileDescriptor.AutoCloseInputStream(device.uiAutomation.executeShellCommand(what)).use { String(it.readBytes()) }

    private fun say(id: Int, vararg with: Any) = app.getString(id, *with)
    private fun shot(name: String) {
        screen.waitForIdle()
        // The picture is of the glass, which is a little behind.
        Thread.sleep(800)
        val to = File(app.getExternalFilesDir(null), "$name.png")
        to.outputStream().use { device.uiAutomation.takeScreenshot().compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
    private fun day(date: String): JSONObject {
        val mine = taps.values.filter { it.getString("date") == date }
        val taken = mine.filter { it.getString("what") == "med" }.associate { it.getString("med") to it.getBoolean("on") }
        return JSONObject().put("water", 500 + mine.filter { it.getString("what") == "water" }.sumOf { it.getInt("ml") }).put("goal", 2750).put("cans", mine.count { it.getString("what") == "can" })
            .put("mostCans", 5).put("canMg", 80).put("rest", 8).put("lift", "").put("split", "upper")
            .put("sets", JSONArray(lifts.map { (ex, name, n) -> val s = mine.lastOrNull { it.getString("what") == "set" && it.getString("ex") == ex && it.getInt("n") == n }
                JSONObject().put("ex", ex).put("name", name).put("n", n).put("of", 2).put("kg", s?.getDouble("kg") ?: 30.0).put("reps", s?.getInt("reps") ?: 12).put("done", s?.getBoolean("on") == true) }))
            .put("cardio", JSONObject().put("slot", "day2").put("week", 1).put("on", "Treadmill").put("done", mine.any { it.getString("what") == "cardio" }).put("parts", JSONArray(parts.map { (name, sec, fast, n) ->
                JSONObject().put("name", name).put("sec", sec).put("fast", fast).put("n", n).put("of", if (n > 0) 2 else 0) })))
            .put("meds", JSONArray(meds.map { (id, name, time) -> JSONObject().put("id", id).put("name", name).put("time", time).put("taken", taken[id] == true) }))
    }
    private fun serve(s: Socket) = s.use {
        val from = s.getInputStream()
        var head = ""
        while (!head.endsWith("\r\n\r\n")) { val c = from.read(); if (c < 0) return@use; head += c.toChar() }
        val bytes = ByteArray(Regex("(?i)content-length: (\\d+)").find(head)!!.groupValues[1].toInt())
        var at = 0
        while (at < bytes.size) at += from.read(bytes, at, bytes.size - at)
        val body = JSONObject(String(bytes))
        val (status, answer) = when {
            !online -> 503 to "{}"
            head.startsWith("POST") -> if (body.getString("code") == "042917") 200 to JSONObject().put("key", key).toString() else 401 to "{}"
            !head.contains("Bearer $key") -> 401 to "{}"
            else -> synchronized(taps) {
                val said = body.getJSONArray("said")
                for (i in 0 until said.length()) said.getJSONObject(i).let { taps[it.getString("id")] = it }
                200 to JSONObject().put("days", JSONObject().put(today, day(today))).toString()
            }
        }
        s.getOutputStream().write("HTTP/1.1 $status X\r\ncontent-length: ${answer.toByteArray().size}\r\nconnection: close\r\n\r\n$answer".toByteArray())
    }
    /** Some buttons are a drawn sign, with their name only for a screen reader. */
    private fun named(text: String) = hasText(text) or hasContentDescription(text)
    private fun until(text: String) = screen.waitUntil(10_000) { screen.onAllNodes(named(text)).fetchSemanticsNodes().isNotEmpty() }
    private fun press(text: String) = screen.onNode(named(text) and hasClickAction()).performClick()
    private fun next(expect: String) { screen.onRoot().performTouchInput { swipeUp(durationMillis = 300) }; until(expect); screen.waitForIdle() }

    @After fun close() = door.close()

    @Test
    fun fromTheCodeToTheLastMed() {
        for (f in listOf("diary", "horizon", "run")) app.getSharedPreferences(f, Context.MODE_PRIVATE).edit().clear().commit()
        thread(isDaemon = true) { try { while (true) serve(door.accept()) } catch (_: Exception) { } }
        val diary = Diary.of(app).apply { server = "http://127.0.0.1:${door.localPort}" }
        ActivityScenario.launch<WristActivity>(Intent(app, WristActivity::class.java)).use {
            shot("1-code")
            for (n in "111111") press(n.toString())
            until(say(R.string.wrong))
            press("0"); press("4")
            shot("2-typing")
            screen.onNodeWithContentDescription(say(R.string.erase)).performClick()
            for (n in "42917") press(n.toString())
            until("500")
            press("+250")
            until("750")
            shot("3-water")
            screen.waitUntil(30_000) { taps.size == 1 }

            // Without internet it goes on counting, and tells horizon later, once.
            online = false
            press("+750")
            until("%,d".format(1500))
            press(say(R.string.undo))
            until("750")
            Thread.sleep(1500)
            assertEquals(1, taps.size)
            online = true
            kotlinx.coroutines.runBlocking { assertEquals(Outcome.SENT, diary.send()); assertEquals(Outcome.SENT, diary.send()) }
            assertEquals(listOf(250, 750, -750), taps.values.map { it.getInt("ml") })
            assertEquals(750, diary.day.value.water)

            next("+80 mg")
            press("+80 mg")
            until("80")
            shot("4-caffeine")
            next("Close-Grip Pulldown")
            shot("5-set")
            // The machine is taken, and the other exercise was started on the phone.
            val other = diary.day.value.sets.first { it.ex != "a" }
            diary.set(other, other.kg, other.reps, true)
            until("Dumbbell Romanian Deadlift")
            screen.onNodeWithContentDescription(say(R.string.set_done, 2)).assertExists()
            diary.set(other, other.kg, other.reps, false)
            until("Close-Grip Pulldown")
            press("30 kg × 12")
            until("30 kg")
            screen.onNodeWithContentDescription(say(R.string.heavier)).performClick()
            screen.onNodeWithContentDescription(say(R.string.fewer)).performClick()
            until("× 11")
            shot("6-change")
            press(say(R.string.ok))
            press(say(R.string.set_done, 1))
            until(say(R.string.skip))
            press(say(R.string.undo))
            until("Close-Grip Pulldown")
            press(say(R.string.set_done, 1))
            // After the first seconds the same place gives more rest.
            until(say(R.string.more))
            press(say(R.string.more))
            Thread.sleep(1500)
            shot("7-resting")
            press(say(R.string.skip))
            until("Dumbbell Romanian Deadlift")
            shot("8-long-set")
            press(say(R.string.set_done, 1))
            // By itself the rest ends after its eight seconds.
            Thread.sleep(9500)
            assertEquals(null, Rest.of(app).resting.value)
            // The weight changed before is still there.
            until("Close-Grip Pulldown")
            press(say(R.string.set_done, 2))
            until(say(R.string.skip))
            press(say(R.string.skip))
            until("Dumbbell Romanian Deadlift")
            press(say(R.string.set_done, 2))
            until(say(R.string.all_done))
            shot("9-sets-done")
            screen.waitUntil(10_000) { taps.values.count { it.getString("what") == "set" } == 8 }
            assertTrue(taps.values.filter { it.getString("what") == "set" && it.getString("ex") == "a" }.all { it.getDouble("kg") == 32.5 && it.getInt("reps") == 11 })
            assertTrue(diary.day.value.sets.all { it.done })

            val run = Run.of(app).apply { least = 5 }
            next(say(R.string.start))
            shot("10-cardio")
            press(say(R.string.start))
            until(say(R.string.pause))
            val services = { shell("dumpsys activity services app.horizonclimb") }
            try { screen.waitUntil(10_000) { services().let { it.contains("RunService") && it.contains("isForeground=true") } } } catch (e: Throwable) { throw AssertionError("not in the foreground: ${services()}", e) }
            screen.waitUntil(10_000) { run.running.value?.at == 1 }
            shot("11-running")
            press(say(R.string.pause))
            until(say(R.string.finish))
            val held = run.running.value!!.spent
            shot("12-paused")
            Thread.sleep(1500)
            assertEquals(held, run.running.value!!.spent)
            press(say(R.string.resume))
            until(say(R.string.skip))
            press(say(R.string.skip))
            // With a dark screen it goes from one part to the next all the same.
            shell("input keyevent KEYCODE_SLEEP")
            Thread.sleep(11_500)
            assertEquals(4, run.running.value!!.at)
            shell("input keyevent KEYCODE_WAKEUP")
            Thread.sleep(2000)
            until(say(R.string.pause))
            press(say(R.string.pause))
            press(say(R.string.finish))
            until(say(R.string.all_done))
            shot("13-cardio-done")
            screen.waitUntil(10_000) { taps.values.any { it.getString("what") == "cardio" } }
            val secs = taps.values.first { it.getString("what") == "cardio" }.getJSONArray("secs")
            assertEquals(listOf(6, 5, 5), listOf(0, 2, 3).map { secs.getInt(it) })
            assertTrue(secs.getInt(1) in 1..30)

            next("Omega-3")
            shot("14-med")
            press(say(R.string.later))
            until("Vitamin D3 with K2")
            shot("15-long-name")
            press(say(R.string.taken))
            until("Omega-3")
            screen.onNodeWithContentDescription(say(R.string.undo_what, "Vitamin D3 with K2")).assertIsDisplayed()
            shot("16-undo")
            press(say(R.string.taken))
            until(say(R.string.all))
            shot("17-all-taken")
            screen.waitUntil(10_000) { taps.values.count { it.getString("what") == "med" } == 2 }
            assertTrue(diary.day.value.meds.all { it.taken })
        }
    }
}
