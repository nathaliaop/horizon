package app.horizonclimb.wrist

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/** `end` counts on the clock that never jumps. */
data class Resting(val end: Long, val whole: Long)

/** The pause between two sets. It keeps the watch awake until it is over, so it also buzzes with a dark screen. */
class Rest private constructor(private val context: Context) {
    private val clock = Handler(Looper.getMainLooper())
    private val awake = context.getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "horizon:rest").apply { setReferenceCounted(false) }
    private val now = MutableStateFlow<Resting?>(null)
    val resting: StateFlow<Resting?> = now

    fun start(seconds: Int) = until(SystemClock.elapsedRealtime() + seconds * 1000L, seconds * 1000L)
    fun more(seconds: Int) { now.value?.let { until(it.end + seconds * 1000L, it.whole + seconds * 1000L) } }
    fun stop() { clock.removeCallbacksAndMessages(null); now.value = null; if (awake.isHeld) awake.release() }

    private fun until(end: Long, whole: Long) {
        clock.removeCallbacksAndMessages(null)
        val left = end - SystemClock.elapsedRealtime()
        awake.acquire(left + 5_000)
        now.value = Resting(end, whole)
        clock.postDelayed({ buzz(context, 2); stop() }, left)
    }
    companion object {
        private var one: Rest? = null
        fun of(context: Context): Rest = one ?: Rest(context.applicationContext).also { one = it }
    }
}
