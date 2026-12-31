package app.horizonclimb.wrist

import android.Manifest
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.lifecycleScope
import androidx.wear.ambient.AmbientLifecycleObserver
import androidx.wear.compose.foundation.pager.VerticalPager
import androidx.wear.compose.foundation.pager.rememberPagerState
import java.text.NumberFormat
import java.time.LocalDate
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** Five screens above each other: water, caffeine, weights with their rest, cardio and meds. The bezel or a swipe goes from one to the next. */
class WristActivity : ComponentActivity() {
    private val dim = mutableStateOf(false)
    private val tick = mutableIntStateOf(0)
    private val diary by lazy { Diary.of(this) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // While resting or running it stays on the wrist with the screen dimmed, instead of going back to the watch face.
        lifecycle.addObserver(AmbientLifecycleObserver(this, object : AmbientLifecycleObserver.AmbientLifecycleCallback {
            override fun onEnterAmbient(ambientDetails: AmbientLifecycleObserver.AmbientDetails) { dim.value = true }
            override fun onUpdateAmbient() { tick.intValue++ }
            override fun onExitAmbient() { dim.value = false }
        }))
        setContent {
            val connected by diary.connected.collectAsState()
            if (connected) Pages(diary, Rest.of(this), Run.of(this), dim.value, tick.intValue) else Code(diary)
        }
    }
    override fun onResume() {
        super.onResume()
        diary.refresh()
        lifecycleScope.launch { diary.send() }
    }
}

private val YESEVA = FontFamily(Font(R.font.yeseva))
private val MULISH = FontFamily(Font(R.font.mulish, FontWeight.Bold))
private fun num(n: Int): String = NumberFormat.getIntegerInstance().format(n)
private fun clock(seconds: Long): String = "${seconds / 60}:${(seconds % 60).toString().padStart(2, '0')}"

/** The colours of one screen: sky, two hills, the ring, and the small print. */
private class Scene(val sky: Color, val far: Color, val near: Color, val ring: Color, val soft: Color)
private val WATER = Scene(Color(0xFF0F3A5F), Color(0xFF1D5F94), Color(0xFF3D92CD), Color(0xFF9CCBE8), Color(0xFFA9D8F2))
private val CAFFEINE = Scene(Color(0xFF3B2416), Color(0xFF5A3720), Color(0xFF80522F), Color(0xFFF2B872), Color(0xFFF6CD9B))
private val REST = Scene(Color(0xFF541B22), Color(0xFF6E2529), Color(0xFF6A2327), Color(0xFFFF9A3C), Color(0xFFFFB9A3))
private val CARDIO = Scene(Color(0xFF17452F), Color(0xFF22603F), Color(0xFF26653F), Color(0xFFFFD468), Color(0xFFBDE5C4))
private val MEDS = Scene(Color(0xFF2E2560), Color(0xFF41357A), Color(0xFF332862), Color(0xFFA78BFA), Color(0xFFC9BAFA))

private fun DrawScope.hill(top: Float, rise: Float, color: Color) {
    val (w, h) = size
    drawPath(Path().apply {
        moveTo(0f, h * top)
        cubicTo(w * .25f, h * (top - rise), w * .35f, h * (top + rise), w * .6f, h * (top - rise * .4f))
        cubicTo(w * .8f, h * (top - rise), w * .9f, h * (top - rise * .2f), w, h * top)
        lineTo(w, h); lineTo(0f, h); close()
    }, color)
}

/** One thing to read and one row to tap, three rows at most: a round screen has no room for more. */
@Composable
private fun Screen(scene: Scene, part: Float?, dim: Boolean = false, content: @Composable () -> Unit) = Box(Modifier.fillMaxSize().background(Color.Black), Alignment.Center) {
    Canvas(Modifier.fillMaxSize()) {
        if (!dim) {
            drawRect(scene.sky)
            hill(.74f, .04f, scene.far); hill(.87f, .03f, scene.near)
        }
        if (part != null) {
            val thick = (if (dim) 2.dp else 5.dp).toPx()
            val inset = thick / 2 + 3.dp.toPx()
            val box = Size(size.width - inset * 2, size.height - inset * 2)
            if (!dim) drawArc(Color.White.copy(alpha = .18f), 0f, 360f, false, Offset(inset, inset), box, style = Stroke(thick))
            if (part > 0f) drawArc(scene.ring, -90f, 360f * part.coerceAtMost(1f), false, Offset(inset, inset), box, style = Stroke(thick, cap = StrokeCap.Round))
        }
    }
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp), Arrangement.Center, Alignment.CenterHorizontally) { content() }
}
@Composable
private fun Big(text: String, size: TextUnit = 40.sp, lines: Int = 1) = BasicText(text, style = TextStyle(Color.White, size, fontFamily = YESEVA, textAlign = TextAlign.Center, lineHeight = size * 1.1f), maxLines = lines, overflow = TextOverflow.Ellipsis)
@Composable
private fun Small(text: String, color: Color = Color.White, modifier: Modifier = Modifier) = BasicText(text, modifier, TextStyle(color, 14.sp, FontWeight.Bold, fontFamily = MULISH, textAlign = TextAlign.Center, lineHeight = 17.sp), maxLines = 2, overflow = TextOverflow.Ellipsis)
@Composable
private fun Pill(text: String, says: String = text, fill: Color = Color.White, ink: Color = Color(0xFF16213A), wide: Dp = 62.dp, tall: Dp = 48.dp, tap: () -> Unit) = Box(
    Modifier.clip(CircleShape).background(fill).clickable(role = Role.Button, onClick = tap).semantics { contentDescription = says }.defaultMinSize(wide, tall).padding(horizontal = 10.dp), Alignment.Center,
) { BasicText(text, style = TextStyle(ink, 15.sp, FontWeight.Bold, fontFamily = MULISH), maxLines = 1) }

private enum class Sign { Play, Pause, Skip, Done }
/** A round button with a drawn sign, which no language can make too long. */
@Composable
private fun Key(sign: Sign, says: String, fill: Color, ink: Color, tap: () -> Unit) = Box(
    Modifier.size(58.dp, 46.dp).clip(CircleShape).background(fill).clickable(role = Role.Button, onClick = tap).semantics { contentDescription = says }, Alignment.Center,
) {
    androidx.compose.foundation.Canvas(Modifier.size(22.dp)) {
        val u = size.width / 22
        val pen = androidx.compose.ui.graphics.drawscope.Stroke(3 * u, cap = androidx.compose.ui.graphics.StrokeCap.Round, join = StrokeJoin.Round)
        fun path(vararg at: Float) = androidx.compose.ui.graphics.Path().apply { moveTo(at[0] * u, at[1] * u); for (i in 2 until at.size step 2) lineTo(at[i] * u, at[i + 1] * u) }
        fun solid(vararg at: Float) = path(*at).apply { close() }.let { drawPath(it, ink); drawPath(it, ink, style = pen) }
        fun line(vararg at: Float) = drawPath(path(*at), ink, style = pen)
        when (sign) {
            Sign.Play -> solid(7f, 5f, 17f, 11f, 7f, 17f)
            Sign.Pause -> { line(7f, 4f, 7f, 18f); line(15f, 4f, 15f, 18f) }
            Sign.Skip -> { solid(4f, 5f, 13f, 11f, 4f, 17f); line(18f, 4f, 18f, 18f) }
            Sign.Done -> line(3f, 12f, 8.5f, 17f, 19f, 5f)
        }
    }
}

@Composable
private fun Pages(diary: Diary, rest: Rest, run: Run, dim: Boolean, tick: Int) {
    val day by diary.day.collectAsState()
    val resting by rest.resting.collectAsState()
    val running by run.running.collectAsState()
    // It opens where something is going on.
    val pages = rememberPagerState(if (running != null) 3 else if (resting != null) 2 else 0) { 5 }
    val now = resting
    val date = LocalDate.now()
    var last by remember(date) { mutableStateOf<LiftSet?>(null) }
    // Kept out here, because the sets leave the screen while she rests.
    val lifting = remember(date) { Lifting() }
    // A dimmed screen shows only what is running.
    if (dim && now != null) return Resting(now, rest, true, tick)
    running?.let { if (dim) return Following(it, run, true, tick) }
    Box(Modifier.fillMaxSize()) {
        VerticalPager(pages, Modifier.fillMaxSize()) { page ->
            when (page) {
                0 -> Water(day, diary, dim)
                1 -> Caffeine(day, diary, dim)
                2 -> if (now != null) Resting(now, rest, dim, tick, last?.let { q -> { diary.set(q, q.kg, q.reps, false); rest.stop(); last = null } }, lifting.at)
                    else if (day.sets.isEmpty()) Ready(day, rest, dim) else Sets(day, diary, rest, lifting, dim, last) { last = it }
                3 -> running?.let { Following(it, run, dim, tick) } ?: Cardio(day.cardio, run, dim)
                else -> Meds(day, diary, dim)
            }
        }
        // The dots only show while she goes from one page to another.
        var moving by remember { mutableStateOf(true) }
        LaunchedEffect(pages.isScrollInProgress) { if (pages.isScrollInProgress) moving = true else { delay(900); moving = false } }
        val dots by animateFloatAsState(if (moving) 1f else 0f, label = "dots")
        if (!dim) Column(Modifier.align(Alignment.CenterEnd).padding(end = 13.dp).alpha(dots), Arrangement.spacedBy(4.dp)) {
            repeat(5) { Box(Modifier.size(5.dp).clip(CircleShape).background(Color.White.copy(alpha = if (it == pages.currentPage) 1f else .4f))) }
        }
    }
}

/** How long a tap can be taken back, in milliseconds. */
private const val UNDO = 5_000L

/** What was chosen during the weights of a day: exercises put off, and a changed weight, which holds for the sets after it. */
private class Lifting {
    /** The one put off last comes last. */
    var later by mutableStateOf(emptyList<String>())
    var changed by mutableStateOf(emptyMap<String, Pair<Double, Int>>())
    /** When the last set ended, on the clock that never jumps. */
    var at = 0L
}

@Composable
private fun Water(day: Day, diary: Diary, dim: Boolean) {
    var last by remember { mutableIntStateOf(0) }
    // Each tap can be taken back for a few seconds, in the place of the goal.
    LaunchedEffect(last, day.water) { delay(UNDO); last = 0 }
    fun drink(ml: Int) { last = ml; diary.water(ml) }
    Screen(WATER, day.water / day.goal.coerceAtLeast(1).toFloat(), dim) {
        Big(num(day.water), 46.sp)
        if (last > 0 && !dim) Pill(stringResource(R.string.undo), fill = Color.Transparent, ink = WATER.soft, tall = 24.dp) { diary.water(-last); last = 0 }
        else Box(Modifier.height(24.dp), Alignment.Center) { Small(stringResource(R.string.of_ml, num(day.goal)), WATER.soft) }
        if (!dim) {
            Spacer(Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { Pill("+250") { drink(250) }; Pill("+750") { drink(750) } }
        }
    }
}
@Composable
private fun Caffeine(day: Day, diary: Diary, dim: Boolean) = Screen(CAFFEINE, day.cans / day.mostCans.coerceAtLeast(1).toFloat(), dim) {
    Big(num(day.cans * day.canMg), 46.sp)
    Small(stringResource(if (day.cans < day.mostCans) R.string.of_mg else R.string.full, num(day.mostCans * day.canMg)), CAFFEINE.soft)
    if (!dim && day.cans < day.mostCans) {
        Spacer(Modifier.height(14.dp))
        Pill("+${day.canMg} mg", wide = 96.dp) { diary.can() }
    }
}
@Composable
private fun Ready(day: Day, rest: Rest, dim: Boolean) = Screen(REST, null, dim) {
    Small(stringResource(R.string.rest), REST.soft)
    Big(clock(day.rest.toLong()), 50.sp)
    if (!dim) {
        Spacer(Modifier.height(10.dp))
        Pill(stringResource(R.string.start), fill = REST.ring, ink = Color(0xFF3B1016), wide = 104.dp) { rest.start(day.rest) }
    }
}
@Composable
private fun Resting(at: Resting, rest: Rest, dim: Boolean, tick: Int, undo: (() -> Unit)? = null, since: Long = 0) {
    var left by remember(at) { mutableLongStateOf(at.end - SystemClock.elapsedRealtime()) }
    LaunchedEffect(at, tick) { while (left > 0) { left = at.end - SystemClock.elapsedRealtime(); delay(200) } }
    Screen(REST, left.coerceAtLeast(0) / at.whole.toFloat(), dim) {
        Big(clock((left.coerceAtLeast(0) + 999) / 1000), 54.sp)
        if (!dim) {
            Spacer(Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                // Nobody asks for more rest in the first seconds, so that is when the set can be taken back.
                if (undo != null && SystemClock.elapsedRealtime() - since < UNDO) Pill(stringResource(R.string.undo), fill = Color(0xFF93393A), ink = Color.White, tap = undo)
                else Pill(stringResource(R.string.more), fill = Color(0xFF93393A), ink = Color.White) { rest.more(15) }
                Key(Sign.Skip, stringResource(R.string.skip), Color.White, Color(0xFF16213A)) { rest.stop() }
            }
        }
    }
}
private fun kilos(kg: Double): String = NumberFormat.getNumberInstance().apply { maximumFractionDigits = 2 }.format(kg)
/** The next set of the workout. "Done" writes it down and starts the rest. */
@Composable
private fun Sets(day: Day, diary: Diary, rest: Rest, at: Lifting, dim: Boolean, last: LiftSet?, onDone: (LiftSet?) -> Unit) {
    var editing by remember { mutableStateOf(false) }
    val left = day.sets.filter { !it.done }
    // A set ticked on the phone passes over what comes before it, for a machine that is taken. That waits for the end.
    val passed = day.sets.take(day.sets.indexOfLast { it.done } + 1).filter { !it.done }.map { it.ex }
    // So does a tap on the name. When all were put off, they come around in the order they were.
    val q = left.firstOrNull { it.ex !in passed && it.ex !in at.later } ?: left.firstOrNull { it.ex !in at.later } ?: left.minByOrNull { at.later.indexOf(it.ex) }
    val (kg, reps) = q?.let { at.changed[it.ex] ?: (it.kg to it.reps) } ?: (0.0 to 0)
    fun change(to: Double, times: Int) { if (q != null) at.changed += (q.ex to (to.coerceIn(0.0, 500.0) to times.coerceIn(1, 100))) }
    if (editing && q != null && !dim) return Screen(REST, null) {
        val step = if (kg < 10) 1.0 else 2.5
        Dial("${kilos(kg)} kg", stringResource(R.string.lighter), stringResource(R.string.heavier), { change(kg - if (kg <= 10) 1.0 else 2.5, reps) }) { change(kg + step, reps) }
        Spacer(Modifier.height(4.dp))
        Dial("× $reps", stringResource(R.string.fewer), stringResource(R.string.more_reps), { change(kg, reps - 1) }) { change(kg, reps + 1) }
        Spacer(Modifier.height(6.dp))
        Pill(stringResource(R.string.ok), fill = REST.ring, ink = Color(0xFF3B1016), wide = 88.dp, tall = 40.dp) { editing = false }
    }
    Screen(REST, (day.sets.size - left.size) / day.sets.size.toFloat(), dim) {
        if (q == null) {
            Big(stringResource(R.string.all_done), 28.sp, 2)
            if (!dim && last != null) Pill(stringResource(R.string.undo), fill = Color.Transparent, ink = REST.soft, tall = 40.dp) { diary.set(last, last.kg, last.reps, false); onDone(null) }
        } else {
            // The button says which set it is.
            if (dim) Small(stringResource(R.string.set_of, q.n + 1, q.of), REST.soft)
            Name(q.name, if (dim || left.all { it.ex == q.ex }) null else ({ at.later = at.later - q.ex + q.ex }))
            if (dim) Small("${kilos(kg)} kg × $reps") else {
                Spacer(Modifier.height(4.dp))
                Pill("${kilos(kg)} kg × $reps", stringResource(R.string.change, "${kilos(kg)} kg × $reps"), Color.White.copy(alpha = .1f), Color.White, 96.dp, 36.dp) { editing = true }
                Spacer(Modifier.height(12.dp))
                Pill(stringResource(R.string.set_done, q.n + 1), fill = REST.ring, ink = Color(0xFF3B1016), wide = 120.dp, tall = 44.dp) {
                    diary.set(q, kg, reps, true)
                    at.at = SystemClock.elapsedRealtime()
                    onDone(q.copy(kg = kg, reps = reps))
                    if (left.size > 1) rest.start(day.rest)
                }
            }
        }
    }
}
/** The exercise, in two lines at most. A tap leaves it for later. One that does not fit is left out rather than cut. */
@Composable
private fun Name(text: String, later: (() -> Unit)?) {
    var fits by remember(text) { mutableStateOf(true) }
    val put = stringResource(R.string.later)
    Box((if (later == null) Modifier else Modifier.clip(CircleShape).clickable(onClickLabel = put, onClick = later)).padding(vertical = 6.dp), Alignment.Center) {
        if (fits) BasicText(text, Modifier.width(146.dp), TextStyle(Color.White, 15.sp, fontFamily = YESEVA, textAlign = TextAlign.Center, lineHeight = 17.sp), maxLines = 2, onTextLayout = { if (it.hasVisualOverflow) fits = false })
        else if (later != null) Small(put, REST.soft)
    }
}
/** A number between a minus and a plus. */
@Composable
private fun Dial(text: String, less: String, more: String, down: () -> Unit, up: () -> Unit) = Row(verticalAlignment = Alignment.CenterVertically) {
    Pill("−", less, Color(0xFF93393A), Color.White, 40.dp, 42.dp, down)
    Box(Modifier.width(72.dp), Alignment.Center) { Big(text, 18.sp) }
    Pill("+", more, Color(0xFF93393A), Color.White, 40.dp, 42.dp, up)
}
@Composable
private fun Cardio(cardio: Cardio?, run: Run, dim: Boolean) = Screen(CARDIO, if (cardio?.done == true) 1f else null, dim) {
    // The sign on the watch face that leads back here needs a yes, asked for at the first start. The session goes on either way.
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { }
    Small(cardio?.on ?: stringResource(R.string.cardio), CARDIO.soft)
    if (cardio == null || cardio.done) Big(stringResource(if (cardio == null) R.string.none else R.string.all_done), 26.sp, 2)
    else {
        Big(stringResource(R.string.minutes, cardio.seconds / 60), 36.sp)
        if (!dim) {
            Spacer(Modifier.height(10.dp))
            Pill(stringResource(R.string.start), fill = CARDIO.ring, ink = Color(0xFF12331F), wide = 104.dp) { run.start(cardio); if (Build.VERSION.SDK_INT >= 33) ask.launch(Manifest.permission.POST_NOTIFICATIONS) }
        }
    }
}
/** What to do now, and for how long. The wrist buzzes when it changes. */
@Composable
private fun Following(at: Running, run: Run, dim: Boolean, tick: Int) {
    var time by remember(at) { mutableLongStateOf(SystemClock.elapsedRealtime()) }
    LaunchedEffect(at, tick) { while (true) { time = SystemClock.elapsedRealtime(); if (at.since == null) break; delay(200) } }
    Screen(CARDIO, at.behind(time), dim) {
        // The ring already tells how far along it is, so the round only shows on the dimmed screen.
        if (dim) Small(if (at.part.of > 0) stringResource(R.string.round_of, at.part.n, at.part.of) else at.cardio.on, CARDIO.soft)
        Big(at.part.name, 20.sp)
        Big(clock((at.left(time) + 999) / 1000), 48.sp)
        if (!dim) {
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (at.since != null) {
                    Key(Sign.Pause, stringResource(R.string.pause), Color(0xFF3C7F55), Color.White) { run.pause() }
                    Key(Sign.Skip, stringResource(R.string.skip), Color.White, Color(0xFF16213A)) { run.skip() }
                } else {
                    Key(Sign.Play, stringResource(R.string.resume), Color.White, Color(0xFF16213A)) { run.resume() }
                    Key(Sign.Done, stringResource(R.string.finish), Color(0xFF3C7F55), Color.White) { run.finish() }
                }
            }
        }
    }
}
@Composable
private fun Meds(day: Day, diary: Diary, dim: Boolean) {
    var skipped by remember { mutableStateOf(emptySet<String>()) }
    var last by remember { mutableStateOf<Med?>(null) }
    val left = day.meds.filter { !it.taken }
    // "Later" sends one to the end of the line. When all were sent there, they come around again.
    val med = left.firstOrNull { it.id !in skipped } ?: left.firstOrNull()
    Screen(MEDS, if (day.meds.isEmpty()) null else (day.meds.size - left.size) / day.meds.size.toFloat(), dim) {
        if (med == null) {
            Small(stringResource(R.string.meds), MEDS.soft)
            Big(stringResource(if (day.meds.isEmpty()) R.string.none else R.string.all), 26.sp, 2)
        } else {
            Box(Modifier.widthIn(max = 124.dp)) { Big(med.name, if (med.name.length > 12) 18.sp else 24.sp, 2) }
        }
        if (!dim) {
            Spacer(Modifier.height(14.dp))
            if (med != null) Pill(stringResource(R.string.taken), fill = MEDS.ring, ink = Color(0xFF1C1440), wide = 104.dp) { last = med; diary.med(med.id, true) }
            val back = last?.takeIf { l -> day.meds.any { it.id == l.id && it.taken } }
            if (back != null) Pill(stringResource(R.string.undo), stringResource(R.string.undo_what, back.name), Color.Transparent, MEDS.soft, tall = 40.dp) { last = null; diary.med(back.id, false) }
            else if (left.size > 1 && med != null) Pill(stringResource(R.string.later), fill = Color.Transparent, ink = MEDS.soft, tall = 40.dp) { skipped = if (skipped.containsAll(left.map { it.id } - med.id)) emptySet() else skipped + med.id }
        }
    }
}

/** Six digits from horizon, because typing anything longer here is no fun. */
@Composable
private fun Code(diary: Diary) {
    var code by remember { mutableStateOf("") }
    var says by remember { mutableIntStateOf(R.string.code) }
    val scope = rememberCoroutineScope()
    fun type(n: String) {
        if (code.length >= 6) return
        code += n
        says = R.string.code
        if (code.length == 6) scope.launch {
            says = R.string.checking
            val outcome = diary.pair(code)
            code = ""
            if (outcome != Outcome.SENT) says = if (outcome == Outcome.REFUSED) R.string.wrong else R.string.offline
        }
    }
    Box(Modifier.fillMaxSize().background(MEDS.sky)) {
        Column(Modifier.fillMaxSize().padding(top = 12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.height(32.dp).fillMaxWidth(.62f), Alignment.Center) { if (code.isEmpty() || says == R.string.checking) BasicText(stringResource(says), style = TextStyle(MEDS.soft, 12.sp, FontWeight.Bold, fontFamily = MULISH, textAlign = TextAlign.Center, lineHeight = 14.sp), maxLines = 2) else Big(code, 24.sp) }
            for (row in listOf("123", "456", "789", "⌫0")) Row {
                for (key in row) {
                    val erase = stringResource(R.string.erase)
                    Box(Modifier.size(if (row.length == 2) 44.dp else 50.dp, 35.dp).clip(CircleShape).clickable(role = Role.Button) { if (key == '⌫') code = code.dropLast(1) else type(key.toString()) }.then(if (key == '⌫') Modifier.semantics { contentDescription = erase } else Modifier), Alignment.Center) {
                        if (key == '⌫') Canvas(Modifier.size(18.dp, 14.dp)) {
                            val line = Stroke(2.dp.toPx(), cap = StrokeCap.Round)
                            drawPath(Path().apply { moveTo(size.width * .35f, 0f); lineTo(0f, size.height / 2); lineTo(size.width * .35f, size.height); moveTo(0f, size.height / 2); lineTo(size.width, size.height / 2) }, MEDS.soft, style = line)
                        } else Big(key.toString(), 22.sp)
                    }
                }
            }
        }
    }
}
