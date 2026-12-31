package app.horizonclimb

import android.app.Activity
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.records.metadata.Metadata
import androidx.health.connect.client.testing.FakeHealthConnectClient
import androidx.health.connect.client.testing.FakePermissionController
import androidx.health.connect.client.units.Mass
import androidx.test.core.app.ApplicationProvider
import java.io.File
import java.time.Instant
import java.time.temporal.ChronoUnit
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowLooper

/**
 * The app without a phone or a simulator: `./gradlew :app:testDebugUnitTest`, pictures in `build/screens`.
 * What it cannot tell is how the real browser and the real Health Connect answer: that is SendTest, and a real phone.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w360dp-h740dp-xhdpi")
class AppTest {
    private val app = ApplicationProvider.getApplicationContext<android.content.Context>()
    private val home = "https://horizon.invalid"

    private fun opens(address: String?): String {
        val intent = Intent(app, OpenActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK).apply { if (address != null) { action = Intent.ACTION_VIEW; data = Uri.parse(address) } }
        val screen = Robolectric.buildActivity(OpenActivity::class.java, intent).create()
        return screen.get().getLaunchingUrl().toString().also { screen.destroy() }
    }

    @Test
    fun theIconOpensHorizonAndSaysItsVersion() {
        assertEquals("$home/#phone=${BuildConfig.PHONE}", opens(null))
        // Connecting again, and the link of the login email, keep their own address.
        assertEquals("$home/#setup", opens("$home/#setup"))
        assertEquals("$home/?code=abc", opens("$home/?code=abc"))
        // Nobody else gets to choose what is shown under the name of horizon.
        assertThrows(SecurityException::class.java) { opens("https://example.com/") }
        val launcher = app.packageManager.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setPackage(app.packageName), 0)
        assertEquals(listOf(OpenActivity::class.java.name), launcher.map { it.activityInfo.name })
    }

    /** The simulated Android lets this pass, a phone does not: the library turns this screen on at every launch and crashes when it is not in the manifest. */
    @Test
    fun theScreenTheLibraryTurnsOnIsListed() {
        val screen = ComponentName(app, com.google.androidbrowserhelper.trusted.ManageDataLauncherActivity::class.java)
        assertEquals(screen.className, app.packageManager.getActivityInfo(screen, PackageManager.MATCH_DISABLED_COMPONENTS).name)
    }

    @Test
    fun connectOpensTheHealthScreen() {
        val connect = Intent(Intent.ACTION_VIEW, Uri.parse("horizon://pair?key=x")).setPackage(app.packageName)
        assertEquals(ComponentName(app, HealthActivity::class.java), connect.resolveActivity(app.packageManager))
    }

    @Test
    fun onlySleepStepsAndWeightAreAskedFor() {
        val asked = app.packageManager.getPackageInfo(app.packageName, PackageManager.GET_PERMISSIONS).requestedPermissions!!.filter { it.startsWith("android.permission.health.") }.toSet()
        assertEquals(setOf(WatchReader.SLEEP, WatchReader.STEPS, WatchReader.WEIGHT, WatchReader.ALONE), asked)
        assertEquals(asked, WatchReader.ALL + WatchReader.ALONE)
    }

    @Test
    fun theWeightOfTheScaleIsRead() {
        val now = Instant.now().truncatedTo(ChronoUnit.MINUTES)
        val may = FakePermissionController(grantAll = false).apply { replaceGrantedPermissions(setOf(WatchReader.WEIGHT, WatchReader.SLEEP)) }
        val health = FakeHealthConnectClient(permissionController = may)
        val got = runBlocking {
            health.insertRecords(listOf(
                WeightRecord(time = now.minusSeconds(7200), zoneOffset = null, weight = Mass.kilograms(66.4), metadata = Metadata.manualEntry()),
                WeightRecord(time = now.minus(60, ChronoUnit.DAYS), zoneOffset = null, weight = Mass.kilograms(70.0), metadata = Metadata.manualEntry()),
                SleepSessionRecord(startTime = now.minusSeconds(36000), startZoneOffset = null, endTime = now.minusSeconds(10000), endZoneOffset = null, metadata = Metadata.manualEntry()),
            ))
            WatchReader(health).read(Sender.DAYS)
        }
        val weights = got.getJSONArray("weights")
        assertEquals(1, weights.length())
        assertEquals(now.minusSeconds(7200).toEpochMilli(), weights.getJSONObject(0).getLong("at"))
        assertEquals(66.4, weights.getJSONObject(0).getDouble("kg"), 0.001)
        assertEquals(1, got.getJSONArray("sleeps").length())
        // Not allowed, so not even asked for.
        assertEquals(0, got.getJSONArray("steps").length())
    }

    private fun shot(name: String, kind: Class<out Activity>) {
        val a = Robolectric.buildActivity(kind).setup().get()
        ShadowLooper.idleMainLooper()
        val view = a.window.decorView
        val picture = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
        view.draw(Canvas(picture))
        val file = File("build/screens").apply { mkdirs() }.resolve("$name.png")
        file.outputStream().use { picture.compress(Bitmap.CompressFormat.PNG, 100, it) }
        assertTrue(file.length() > 0)
    }

    @Test fun screens() { shot("health-en", HealthActivity::class.java); shot("why-en", WhyActivity::class.java) }
    @Test @Config(qualifiers = "pt-rBR-w360dp-h740dp-xhdpi") fun screensInPortuguese() { shot("health-pt", HealthActivity::class.java); shot("why-pt", WhyActivity::class.java) }
}
