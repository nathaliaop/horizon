package app.horizonclimb

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

enum class Outcome { SENT, OFFLINE, REFUSED, NOT_READY }

fun healthOf(context: Context): HealthConnectClient? =
    if (HealthConnectClient.getSdkStatus(context) == HealthConnectClient.SDK_AVAILABLE) HealthConnectClient.getOrCreate(context) else null

/** Whether this phone lets an app read health data while it is closed. */
fun canReadAlone(health: HealthConnectClient): Boolean =
    health.features.getFeatureStatus(HealthConnectFeatures.FEATURE_READ_HEALTH_DATA_IN_BACKGROUND) == HealthConnectFeatures.FEATURE_STATUS_AVAILABLE

/** Hands the last month to horizon. Everything goes each time, so a day that arrived late is never missed. */
class Sender(private val context: Context, private val server: String = BuildConfig.SERVER) {
    private val memory = Memory(context)

    suspend fun send(): Outcome {
        val key = memory.key ?: return Outcome.NOT_READY
        val reader = WatchReader(healthOf(context) ?: return Outcome.NOT_READY)
        if (reader.granted().none { it in WatchReader.ALL }) return Outcome.NOT_READY
        val body = reader.read(DAYS).put("phone", BuildConfig.PHONE).toString().toByteArray()
        val status = try { withContext(Dispatchers.IO) { ask("PUT", "$server/api/watch", key, body).first } } catch (_: IOException) { return Outcome.OFFLINE }
        return when (status) {
            200 -> { memory.sentAt = System.currentTimeMillis(); Outcome.SENT }
            // A newer connection may have replaced this key while it was on the way.
            401 -> { if (memory.key == key) memory.key = null; Outcome.REFUSED }
            else -> Outcome.OFFLINE
        }
    }

    companion object { const val DAYS = 29L }
}

/** About every fifteen minutes, the most often Android allows, whenever there is internet. A saving phone makes it wait longer. */
class Regular(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result = try {
        val health = healthOf(applicationContext)
        if (health != null && WatchReader.ALONE in WatchReader(health).granted() && Sender(applicationContext).send() == Outcome.OFFLINE) Result.retry() else Result.success()
    } catch (_: Exception) { Result.success() }

    companion object {
        private val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()

        /** Once, as horizon opens, so that it does not have to wait for the next quarter of an hour. */
        fun now(context: Context) {
            if (Memory(context).key != null) WorkManager.getInstance(context).enqueueUniqueWork("now", ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<Regular>().setConstraints(online).build())
        }

        fun start(context: Context) {
            WorkManager.getInstance(context).enqueueUniquePeriodicWork("regular", ExistingPeriodicWorkPolicy.UPDATE, PeriodicWorkRequestBuilder<Regular>(15, TimeUnit.MINUTES).setConstraints(online).build())
        }
    }
}
