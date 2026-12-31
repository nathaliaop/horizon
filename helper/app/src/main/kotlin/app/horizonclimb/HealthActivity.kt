package app.horizonclimb

import android.content.Context
import android.content.Intent
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.text.format.DateFormat
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.lifecycle.lifecycleScope
import java.util.Date
import kotlinx.coroutines.launch

/** Opened by Connect in horizon. One screen: what is missing, one button for it, and then back to horizon. */
class HealthActivity : ComponentActivity() {
    private val words by lazy { line(18f) }
    private val small by lazy { line(15f) }
    private val button by lazy { pill() }
    private var asked = false
    private val ask = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { asked = true }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        title = getString(R.string.app_name)
        val name = line(30f).apply { text = getString(R.string.app_name); typeface = Typeface.create(Typeface.SERIF, Typeface.NORMAL) }
        setContentView(page(this, name, words, button, small))
        if (savedInstanceState == null) take(intent)
    }

    override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); take(intent) }

    override fun onResume() { super.onResume(); look() }

    private fun take(intent: Intent?) {
        val key = intent?.data?.takeIf { it.scheme == "horizon" && it.host == "pair" }?.getQueryParameter("key") ?: return
        if (KEY.matches(key)) Memory(this).key = key
        // Kept out of the list of recent apps.
        intent.data = null
    }

    private fun look() = lifecycleScope.launch {
        val memory = Memory(this@HealthActivity)
        val health = healthOf(this@HealthActivity)
        if (health == null) return@launch show(R.string.missing, R.string.get) { open("market://details?id=com.google.android.apps.healthdata") }
        if (memory.key == null) return@launch show(R.string.connect, R.string.open_horizon) { settings() }
        val granted = try { WatchReader(health).granted() } catch (_: Exception) { emptySet() }
        if (granted.none { it in WatchReader.ALL }) return@launch show(R.string.allow, R.string.allow_button) { allow(health) }
        Regular.start(this@HealthActivity)
        send(WatchReader.ALONE in granted)
    }

    /** Android stops showing its window after two refusals, and then only Health Connect's own screen helps. */
    private fun allow(health: HealthConnectClient) {
        if (asked) startActivity(HealthConnectClient.getHealthConnectManageDataIntent(this))
        else ask.launch(if (canReadAlone(health)) WatchReader.ALL + WatchReader.ALONE else WatchReader.ALL)
    }

    private suspend fun send(alone: Boolean) {
        show(R.string.working, null) {}
        val outcome = try { Sender(this).send() } catch (_: Exception) { Outcome.OFFLINE }
        when (outcome) {
            Outcome.REFUSED -> show(R.string.refused, R.string.open_horizon) { settings() }
            Outcome.SENT -> {
                show(R.string.done, R.string.back) { back() }
                words.text = getString(R.string.done, DateFormat.getTimeFormat(this).format(Date(Memory(this).sentAt)))
                small.text = getString(if (alone) R.string.alone else R.string.by_hand)
            }
            else -> show(R.string.offline, R.string.again) { look() }
        }
    }

    private fun show(say: Int, does: Int?, act: () -> Unit) {
        words.text = getString(say)
        small.text = ""
        button.visibility = if (does == null) Button.INVISIBLE else Button.VISIBLE
        if (does != null) button.text = getString(does)
        button.setOnClickListener { act() }
    }

    private fun settings() = startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("${BuildConfig.SERVER}/#setup"), this, OpenActivity::class.java))

    /** Horizon is usually right under this screen. */
    private fun back() { if (isTaskRoot) startActivity(Intent(this, OpenActivity::class.java)); finish() }

    private fun open(address: String) { try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(address))) } catch (_: Exception) { } }

    private fun line(size: Float) = TextView(this).apply { textSize = size; setTextColor(getColor(R.color.ink)); setLineSpacing(0f, 1.2f) }

    private fun pill() = Button(this).apply {
        isAllCaps = false; textSize = 17f; setTextColor(getColor(android.R.color.white)); stateListAnimator = null
        background = GradientDrawable().apply { cornerRadius = 999f; setColor(getColor(R.color.violet)) }
        minimumHeight = dp(this@HealthActivity, 52); setPadding(dp(this@HealthActivity, 28), 0, dp(this@HealthActivity, 28), 0)
    }

    companion object { val KEY = Regex("hw_[A-Za-z0-9_-]{43}") }
}

fun dp(context: Context, n: Int): Int = (n * context.resources.displayMetrics.density).toInt()

/** Things under each other, clear of the bars of the phone. */
fun page(context: Context, vararg parts: TextView): ScrollView {
    val column = LinearLayout(context).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.START }
    for (part in parts) column.addView(part, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(context, 20) })
    fun room(top: Int, bottom: Int) = column.setPadding(dp(context, 24), top + dp(context, 48), dp(context, 24), bottom + dp(context, 24))
    room(0, 0)
    return ScrollView(context).apply {
        addView(column)
        setOnApplyWindowInsetsListener { _, insets ->
            @Suppress("DEPRECATION") room(insets.systemWindowInsetTop, insets.systemWindowInsetBottom)
            insets
        }
    }
}
