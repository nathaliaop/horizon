package app.horizonclimb.wrist

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.ui.test.assertHasNoClickAction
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
import androidx.test.core.app.ApplicationProvider
import androidx.work.Configuration
import androidx.work.WorkManager
import java.io.File
import java.util.concurrent.TimeUnit
import java.time.LocalDate
import kotlinx.coroutines.flow.MutableStateFlow
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowLooper

/**
 * The five screens on the smallest round watch, without a watch or a simulator: `./gradlew :watch:testDebugUnitTest`.
 * The pictures go to `build/screens`. What it cannot tell is how a real watch sends, sleeps and buzzes: that is WristTest.
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w192dp-h192dp-round-watch-xhdpi")
class ScreensTest(private val lang: String) {
    companion object { @JvmStatic @ParameterizedRobolectricTestRunner.Parameters(name = "{0}") fun langs() = listOf("en-rUS", "pt-rBR") }

    @get:Rule val screen = createEmptyComposeRule()
    private val app: Context by lazy { RuntimeEnvironment.setQualifiers("+$lang"); ApplicationProvider.getApplicationContext() }
    private lateinit var on: ActivityScenario<WristActivity>

    private fun say(id: Int, vararg with: Any) = app.getString(id, *with)
    /** Time only goes by here when it is told to. */
    private fun pass(ms: Long) { repeat((ms / 100).toInt()) { ShadowLooper.idleMainLooper(100, TimeUnit.MILLISECONDS); screen.mainClock.advanceTimeBy(100) }; screen.waitForIdle() }
    /** Some buttons are a drawn sign, with their name only for a screen reader. */
    private fun named(text: String) = hasText(text) or hasContentDescription(text)
    private fun sees(text: String) = screen.onAllNodes(named(text)).fetchSemanticsNodes().isNotEmpty()
    private fun until(text: String) { repeat(20) { if (sees(text)) return; pass(100) }; throw AssertionError("not on the screen: $text") }
    private fun press(text: String) { until(text); screen.onNode(named(text) and hasClickAction()).performClick(); pass(200) }
    private fun next(expect: String) { screen.onRoot().performTouchInput { swipeUp(durationMillis = 300) }; pass(600); until(expect) }
    /** What the glass shows, as a picture. */
    private fun shot(name: String) {
        screen.waitForIdle()
        on.onActivity { a ->
            val view = a.window.decorView
            val picture = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
            view.draw(Canvas(picture))
            File("build/screens/$lang").apply { mkdirs() }.resolve("$name.png").outputStream().use { picture.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }
    private fun set(ex: String, name: String, n: Int) = JSONObject().put("ex", ex).put("name", name).put("n", n).put("of", 2).put("kg", 30.0).put("reps", 12).put("done", false)
    private fun part(name: String, sec: Int, fast: Boolean, n: Int) = JSONObject().put("name", name).put("sec", sec).put("fast", fast).put("n", n).put("of", if (n > 0) 2 else 0)
    private fun med(id: String, name: String, time: String) = JSONObject().put("id", id).put("name", name).put("time", time).put("taken", false)
    private val today = JSONObject().put("water", 500).put("goal", 2750).put("cans", 0).put("mostCans", 5).put("canMg", 80).put("rest", 20).put("split", "upper")
        .put("meds", JSONArray(listOf(med("a", "Omega-3", "08:00"), med("b", "Vitamin D3 with K2", "13:00"))))
        .put("sets", JSONArray(listOf(set("a", "Close-Grip Pulldown", 0), set("b", "Dumbbell Romanian Deadlift", 0), set("a", "Close-Grip Pulldown", 1), set("b", "Dumbbell Romanian Deadlift", 1))))
        .put("cardio", JSONObject().put("slot", "day2").put("week", 1).put("on", "Treadmill").put("done", false)
            .put("parts", JSONArray(listOf(part("Walk", 6, false, 0), part("Jog", 90, true, 1), part("Walk", 5, false, 1), part("Jog", 5, true, 2), part("Walk", 200, false, 2)))))

    private fun open(): Diary {
        app.getSharedPreferences("diary", Context.MODE_PRIVATE).edit().putString("days", JSONObject().put(LocalDate.now().toString(), today).toString()).commit()
        // Nothing is ever sent from here.
        if (!WorkManager.isInitialized()) WorkManager.initialize(app, Configuration.Builder().setExecutor { }.setTaskExecutor { }.build())
        // Each language starts from nothing, and connected: the safe that holds the key only exists on a real watch.
        for (c in listOf(Diary::class.java, Rest::class.java, Run::class.java)) c.getDeclaredField("one").apply { isAccessible = true }.set(null, null)
        val diary = Diary.of(app)
        @Suppress("UNCHECKED_CAST")
        (Diary::class.java.getDeclaredField("on").apply { isAccessible = true }.get(diary) as MutableStateFlow<Boolean>).value = true
        on = ActivityScenario.launch(Intent(app, WristActivity::class.java))
        until("500")
        return diary
    }

    /** The machine is taken: a tap on the name leaves the exercise for later. */
    @Test
    fun forLater() {
        val diary = open()
        next("+80 mg"); next("Close-Grip Pulldown")
        // Both put off: it goes around.
        press("Close-Grip Pulldown"); until("Dumbbell Romanian Deadlift"); shot("18-put-off")
        press("Dumbbell Romanian Deadlift"); until("Close-Grip Pulldown")
        press("Close-Grip Pulldown")
        for (n in 1..2) { until("Dumbbell Romanian Deadlift"); press(say(R.string.set_done, n)); press(say(R.string.skip)) }
        // The one put off waited for the end. Alone now, it has nowhere to go.
        until("Close-Grip Pulldown")
        screen.onNode(hasText("Close-Grip Pulldown")).assertHasNoClickAction()
        for (n in 1..2) { press(say(R.string.set_done, n)); if (n == 1) press(say(R.string.skip)) }
        until(say(R.string.all_done))
        assertTrue(diary.day.value.sets.all { it.done })
    }

    @Test
    fun fiveScreens() {
        val diary = open()
        press("+250")
        until("750"); shot("3-water-undo")
        press(say(R.string.undo))
        until("500")
        press("+750"); press("+250")
        pass(6000)
        until(say(R.string.of_ml, java.text.NumberFormat.getIntegerInstance().format(2750))); shot("3-water")
        assertEquals(1500, diary.day.value.water)

        next("+80 mg"); press("+80 mg"); until("80"); pass(1500); shot("4-caffeine")

        next("Close-Grip Pulldown"); pass(1500); shot("5-set")
        val other = diary.day.value.sets.first { it.ex == "b" }
        diary.set(other, other.kg, other.reps, true)
        until("Dumbbell Romanian Deadlift")
        until(say(R.string.set_done, 2))
        diary.set(other, other.kg, other.reps, false)
        until("Close-Grip Pulldown")
        press("30 kg × 12")
        screen.onNodeWithContentDescription(say(R.string.heavier)).performClick()
        screen.onNodeWithContentDescription(say(R.string.fewer)).performClick()
        until("× 11"); shot("6-change")
        press(say(R.string.ok))
        press(say(R.string.set_done, 1))
        shot("7-resting-undo")
        press(say(R.string.undo))
        press(say(R.string.set_done, 1))
        pass(5500)
        press(say(R.string.more)); shot("7-resting")
        press(say(R.string.skip))
        until("Dumbbell Romanian Deadlift"); shot("8-long-set")
        press(say(R.string.set_done, 1))
        // By itself the rest ends after its twenty seconds, and the weight changed before is still there.
        pass(21_000)
        assertEquals(null, Rest.of(app).resting.value)
        press(say(R.string.set_done, 2)); press(say(R.string.skip))
        press(say(R.string.set_done, 2))
        until(say(R.string.all_done)); shot("9-sets-done")
        assertTrue(diary.day.value.sets.all { it.done && (it.ex == "b" || (it.kg == 32.5 && it.reps == 11)) })

        val run = Run.of(app).apply { least = 5 }
        next(say(R.string.start)); pass(1500); shot("10-cardio")
        press(say(R.string.start))
        pass(7000)
        assertEquals(1, run.running.value?.at)
        shot("11-running")
        press(say(R.string.pause)); shot("12-paused")
        val held = run.running.value!!.spent
        pass(2000)
        assertEquals(held, run.running.value!!.spent)
        press(say(R.string.resume)); press(say(R.string.skip))
        pass(11_000)
        assertEquals(4, run.running.value!!.at)
        press(say(R.string.pause)); press(say(R.string.finish))
        until(say(R.string.all_done)); shot("13-cardio-done")

        next("Omega-3"); pass(1500); shot("14-med")
        press(say(R.string.later))
        until("Vitamin D3 with K2"); shot("15-long-name")
        press(say(R.string.taken)); until("Omega-3"); shot("16-undo")
        press(say(R.string.taken)); until(say(R.string.all)); shot("17-all-taken")
        assertTrue(diary.day.value.meds.all { it.taken })
    }
}
