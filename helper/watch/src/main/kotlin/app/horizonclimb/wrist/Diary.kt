package app.horizonclimb.wrist

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import app.horizonclimb.Memory
import app.horizonclimb.ask
import java.io.IOException
import java.time.LocalDate
import java.time.LocalTime
import java.util.UUID
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

data class Med(val id: String, val name: String, val time: String, val taken: Boolean)
/** One set, in the order they are done. */
data class LiftSet(val ex: String, val name: String, val n: Int, val of: Int, val kg: Double, val reps: Int, val done: Boolean)
data class Day(val water: Int = 0, val goal: Int = 2000, val cans: Int = 0, val mostCans: Int = 5, val canMg: Int = 80, val rest: Int = 90, val meds: List<Med> = emptyList(),
    val split: String = "", val sets: List<LiftSet> = emptyList(), val cardio: Cardio? = null)
enum class Outcome { SENT, OFFLINE, REFUSED }

/**
 * The day as horizon last told it, plus what was tapped here since. A tap is written to disk first and sent after,
 * with a number of its own, so without internet nothing is lost and nothing counts twice.
 */
class Diary private constructor(private val context: Context) {
    private val file = context.getSharedPreferences("diary", Context.MODE_PRIVATE)
    private val memory = Memory(context)
    private val sending = Mutex()
    private val shown = MutableStateFlow(read())
    val day: StateFlow<Day> = shown
    private val on = MutableStateFlow(memory.key != null)
    val connected: StateFlow<Boolean> = on
    var server = BuildConfig.SERVER

    private fun waiting() = JSONArray(file.getString("said", "[]"))
    private fun today() = LocalDate.now().toString()
    fun refresh() { shown.value = read() }

    @Synchronized
    private fun tap(what: String, date: String = today(), fill: JSONObject.() -> Unit) {
        val tap = JSONObject().put("id", UUID.randomUUID().toString()).put("date", date).put("at", System.currentTimeMillis()).put("what", what).apply(fill)
        file.edit().putString("said", waiting().put(tap).toString()).commit()
        refresh()
        Sending.start(context)
    }
    /** Never below nothing, so what is taken off here is what horizon takes off too. */
    fun water(ml: Int) { val change = maxOf(ml, -day.value.water); if (change != 0) tap("water") { put("ml", change) } }
    fun can() { if (day.value.cans < day.value.mostCans) tap("can") { put("clock", LocalTime.now().toString().take(5)) } }
    fun med(id: String, taken: Boolean) = tap("med") { put("med", id); put("on", taken) }
    fun set(q: LiftSet, kg: Double, reps: Int, done: Boolean) { val split = day.value.split; tap("set") { put("split", split); put("ex", q.ex); put("n", q.n); put("kg", kg); put("reps", reps); put("on", done) } }
    /** Goes on the day it began, also when it ends after midnight. */
    fun cardio(date: String, c: Cardio, secs: List<Int>) = tap("cardio", date) { put("slot", c.slot); put("week", c.week); put("secs", JSONArray(secs)) }

    private fun read(): Day {
        val days = JSONObject(file.getString("days", "{}")!!)
        val date = today()
        var day = days.optJSONObject(date)?.let(::dayOf) ?: days.keys().asSequence().maxOrNull()?.let { dayOf(days.getJSONObject(it)).copy(water = 0, cans = 0, meds = emptyList(), split = "", sets = emptyList(), cardio = null) } ?: Day()
        val said = waiting()
        for (i in 0 until said.length()) {
            val s = said.getJSONObject(i)
            if (s.getString("date") != date) continue
            day = when (s.getString("what")) {
                "water" -> day.copy(water = (day.water + s.getInt("ml")).coerceIn(0, 6000))
                "can" -> day.copy(cans = minOf(day.mostCans, day.cans + 1))
                "set" -> if (s.getString("split") != day.split) day else day.copy(sets = day.sets.map { if (it.ex == s.getString("ex") && it.n == s.getInt("n")) it.copy(kg = s.getDouble("kg"), reps = s.getInt("reps"), done = s.getBoolean("on")) else it })
                "cardio" -> day.copy(cardio = day.cardio?.let { if (it.slot == s.getString("slot")) it.copy(done = true) else it })
                else -> day.copy(meds = day.meds.map { if (it.id == s.getString("med")) it.copy(taken = s.getBoolean("on")) else it })
            }
        }
        return day
    }
    private fun dayOf(d: JSONObject) = Day(d.getInt("water"), d.getInt("goal"), d.getInt("cans"), d.getInt("mostCans"), d.getInt("canMg"), d.getInt("rest"),
        d.getJSONArray("meds").let { all -> List(all.length()) { all.getJSONObject(it) } }.map { Med(it.getString("id"), it.getString("name"), it.getString("time"), it.getBoolean("taken")) },
        d.optString("split"), d.optJSONArray("sets")?.let { all -> List(all.length()) { all.getJSONObject(it) } }.orEmpty().map { LiftSet(it.getString("ex"), it.getString("name"), it.getInt("n"), it.getInt("of"), it.getDouble("kg"), it.getInt("reps"), it.getBoolean("done")) },
        d.optJSONObject("cardio")?.let(Run::cardioOf))

    /** Trades the code from horizon for a key. */
    suspend fun pair(code: String): Outcome = withContext(Dispatchers.IO) {
        val (status, answer) = try { ask("POST", "$server/api/wrist", null, JSONObject().put("code", code).toString().toByteArray()) } catch (_: IOException) { return@withContext Outcome.OFFLINE }
        if (status == 401) return@withContext Outcome.REFUSED
        if (status != 200) return@withContext Outcome.OFFLINE
        memory.key = JSONObject(answer).getString("key")
        on.value = true
        send()
    }

    /** Sends what waits, and takes in the days as they now stand. */
    suspend fun send(): Outcome = withContext(Dispatchers.IO) {
        sending.withLock {
            val key = memory.key ?: return@withLock Outcome.REFUSED
            val said = waiting()
            val sent = minOf(said.length(), MOST)
            val body = JSONObject().put("date", today()).put("said", JSONArray(List(sent) { said.getJSONObject(it) }))
            val (status, answer) = try { ask("PUT", "$server/api/wrist", key, body.toString().toByteArray()) } catch (_: IOException) { return@withLock Outcome.OFFLINE }
            if (status == 401) { memory.key = null; on.value = false; return@withLock Outcome.REFUSED }
            if (status != 200) return@withLock Outcome.OFFLINE
            taken(sent, JSONObject(answer).getJSONObject("days").toString())
            if (waiting().length() > 0) Sending.start(context)
            Outcome.SENT
        }
    }
    @Synchronized
    private fun taken(sent: Int, days: String) {
        val said = waiting()
        val left = JSONArray((sent until said.length()).map { said.getJSONObject(it) })
        file.edit().putString("said", left.toString()).putString("days", days).commit()
        refresh()
    }

    companion object {
        private const val MOST = 150
        private var one: Diary? = null
        @Synchronized fun of(context: Context): Diary = one ?: Diary(context.applicationContext).also { one = it }
    }
}

/** Sends as soon as there is internet, also with the app closed. */
class Sending(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result = if (Diary.of(applicationContext).send() == Outcome.OFFLINE) Result.retry() else Result.success()
    companion object {
        fun start(context: Context) {
            // A new tap does not wait for the long pause after a failed try. Sending something twice does no harm.
            val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()
            WorkManager.getInstance(context).enqueueUniqueWork("send", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<Sending>().setConstraints(online).build())
        }
    }
}
