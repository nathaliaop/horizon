package app.horizonclimb.wrist

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import androidx.wear.ongoing.OngoingActivity
import androidx.wear.ongoing.Status
import java.time.LocalDate
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import org.json.JSONArray
import org.json.JSONObject

/** One stretch of a session. `n` of `of` is the round, or 0. A fast one is where the effort is. */
data class Part(val name: String, val sec: Int, val fast: Boolean, val n: Int, val of: Int)
data class Cardio(val slot: String, val week: Int, val on: String, val done: Boolean, val parts: List<Part>) {
    val seconds get() = parts.sumOf { it.sec }
}
/** A session under way: the part it is in, what each part took so far, and since when this one runs. Null is a pause. */
data class Running(val date: String, val cardio: Cardio, val at: Int, val spent: List<Long>, val since: Long?) {
    val part get() = cardio.parts[at]
    val next get() = cardio.parts.getOrNull(at + 1)
    fun left(now: Long) = (part.sec * 1000L - spent[at] - (since?.let { now - it } ?: 0)).coerceAtLeast(0)
    /** How much of the plan is behind, from 0 to 1. */
    fun behind(now: Long) = 1 - (left(now) + cardio.parts.drop(at + 1).sumOf { it.sec * 1000L }) / (cardio.seconds * 1000f)
    /** The clock stopped at this moment. */
    fun settled(now: Long) = copy(spent = spent.mapIndexed { i, ms -> if (i == at && since != null) minOf(part.sec * 1000L, ms + now - since) else ms }, since = null)
}

/**
 * Follows the cardio of the plan: one buzz to run, two to walk, three at the end, also with a dark screen.
 * It is written down at every step, so it goes on if the system throws the app out in between.
 */
class Run private constructor(private val context: Context) {
    private val clock = Handler(Looper.getMainLooper())
    private val file = context.getSharedPreferences("run", Context.MODE_PRIVATE)
    private val awake = context.getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "horizon:run").apply { setReferenceCounted(false) }
    private val now = MutableStateFlow(read())
    val running: StateFlow<Running?> = now
    /** Shorter than this was a mistake. */
    var least = 60
    init { if (now.value?.since != null) { hold(); follow() } }

    fun start(cardio: Cardio) {
        if (now.value != null || cardio.parts.isEmpty()) return
        keep(Running(LocalDate.now().toString(), cardio, 0, List(cardio.parts.size) { 0L }, SystemClock.elapsedRealtime()))
        hold()
        follow()
    }
    fun pause() { now.value?.let { keep(it.settled(SystemClock.elapsedRealtime())); follow() } }
    fun resume() { now.value?.let { if (it.since == null) { keep(it.copy(since = SystemClock.elapsedRealtime())); follow() } } }
    /** On to the next part. What was left of this one does not count. */
    fun skip() { now.value?.let { r ->
        val time = SystemClock.elapsedRealtime()
        if (r.next == null) finish() else { keep(r.settled(time).copy(at = r.at + 1, since = r.since?.let { time })); follow() }
    } }
    /** Writes down what was done. */
    fun finish() {
        val r = now.value?.settled(SystemClock.elapsedRealtime()) ?: return
        val secs = r.spent.map { ((it + 500) / 1000).toInt() }
        stop()
        if (secs.sum() >= least) Diary.of(context).cardio(r.date, r.cardio, secs)
    }

    private fun stop() { keep(null); follow() }
    /** Without it the session still counts, but the system may slow it down once the screen is dark. */
    private fun hold() { try { context.startForegroundService(Intent(context, RunService::class.java)) } catch (_: IllegalStateException) { } }
    /** Waits for the end of this part. Several may have ended while the app was gone. */
    private fun follow() {
        clock.removeCallbacksAndMessages(null)
        val r = now.value
        if (r == null) { context.stopService(Intent(context, RunService::class.java)); if (awake.isHeld) awake.release(); return }
        if (r.since == null) { if (awake.isHeld) awake.release(); return }
        val time = SystemClock.elapsedRealtime()
        awake.acquire(r.left(time) + 60_000)
        clock.postDelayed(::ended, r.left(time))
    }
    private fun ended() {
        var r = now.value ?: return
        val time = SystemClock.elapsedRealtime()
        while (r.since != null && r.left(time) <= 0) {
            val end = r.since + r.part.sec * 1000L - r.spent[r.at]
            r = r.settled(end)
            if (r.next == null) { keep(r); finish(); buzz(context, 3); return }
            r = r.copy(at = r.at + 1, since = end)
        }
        if (r.at != now.value?.at) { keep(r); buzz(context, if (r.part.fast) 1 else 2) }
        follow()
    }

    private fun keep(r: Running?) {
        now.value = r
        file.edit().putString("run", r?.let { JSONObject().put("date", it.date).put("cardio", json(it.cardio)).put("at", it.at).put("spent", JSONArray(it.spent)).put("since", it.since ?: -1L).toString() }).commit()
    }
    private fun read(): Running? = try {
        file.getString("run", null)?.let(::JSONObject)?.let { d ->
            val since = d.getLong("since")
            val spent = d.getJSONArray("spent")
            // The clock starts again when the watch does, so after that it waits in a pause.
            Running(d.getString("date"), cardioOf(d.getJSONObject("cardio")), d.getInt("at"), List(spent.length()) { spent.getLong(it) }, since.takeIf { it in 0..SystemClock.elapsedRealtime() })
        }
    } catch (_: Exception) { null }

    companion object {
        private var one: Run? = null
        fun of(context: Context): Run = one ?: Run(context.applicationContext).also { one = it }
        fun json(c: Cardio): JSONObject = JSONObject().put("slot", c.slot).put("week", c.week).put("on", c.on).put("done", c.done)
            .put("parts", JSONArray(c.parts.map { JSONObject().put("name", it.name).put("sec", it.sec).put("fast", it.fast).put("n", it.n).put("of", it.of) }))
        fun cardioOf(d: JSONObject): Cardio = Cardio(d.getString("slot"), d.getInt("week"), d.getString("on"), d.getBoolean("done"),
            d.getJSONArray("parts").let { all -> List(all.length()) { all.getJSONObject(it) } }.map { Part(it.getString("name"), it.getInt("sec"), it.getBoolean("fast"), it.getInt("n"), it.getInt("of")) })
    }
}

/** Tells the system that a session is under way, so it lets the app work with a dark screen. A small sign on the watch face leads back. */
class RunService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        getSystemService(NotificationManager::class.java).createNotificationChannel(NotificationChannel("run", getString(R.string.cardio), NotificationManager.IMPORTANCE_LOW))
        val back = PendingIntent.getActivity(this, 0, Intent(this, WristActivity::class.java), PendingIntent.FLAG_IMMUTABLE)
        val note = NotificationCompat.Builder(this, "run").setSmallIcon(R.drawable.ic_stat_horizon).setContentTitle(getString(R.string.cardio)).setContentIntent(back)
            .setOngoing(true).setCategory(NotificationCompat.CATEGORY_WORKOUT)
        OngoingActivity.Builder(applicationContext, 1, note).setStaticIcon(R.drawable.ic_stat_horizon).setTouchIntent(back)
            .setStatus(Status.Builder().addTemplate(getString(R.string.cardio)).build()).build().apply(applicationContext)
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(1, note.build(), ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH) else startForeground(1, note.build())
        } catch (_: IllegalStateException) { stopSelf(); return START_NOT_STICKY }
        // Back from being thrown out: this picks the session up again, or finds that there is none.
        if (Run.of(this).running.value == null) stopSelf()
        return START_STICKY
    }
}
