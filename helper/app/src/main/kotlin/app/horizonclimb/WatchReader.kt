package app.horizonclimb

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.Record
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.Period
import java.time.ZoneId
import kotlin.reflect.KClass
import org.json.JSONArray
import org.json.JSONObject

/** Reads nights, steps and weight out of Health Connect. It never writes. Workouts are left alone on purpose: horizon times them itself. */
class WatchReader(private val health: HealthConnectClient) {
    suspend fun granted(): Set<String> = health.permissionController.getGrantedPermissions()

    suspend fun read(days: Long): JSONObject {
        val allowed = granted()
        val first = LocalDate.now().minusDays(days)
        val range = TimeRangeFilter.between(first.atStartOfDay(ZoneId.systemDefault()).toInstant(), Instant.now())
        val all = JSONObject().put("sleeps", JSONArray()).put("steps", JSONArray()).put("weights", JSONArray())
        if (SLEEP in allowed) for (r in records(SleepSessionRecord::class, range)) all.getJSONArray("sleeps").put(entry(r.metadata.id, r.startTime, r.endTime))
        if (WEIGHT in allowed) for (r in records(WeightRecord::class, range)) all.getJSONArray("weights").put(JSONObject().put("at", r.time.toEpochMilli()).put("kg", r.weight.inKilograms))
        if (STEPS in allowed) {
            // Health Connect itself leaves out steps that the phone and the watch both counted.
            val byDay = AggregateGroupByPeriodRequest(setOf(StepsRecord.COUNT_TOTAL), TimeRangeFilter.between(first.atStartOfDay(), LocalDateTime.now()), Period.ofDays(1))
            for (day in health.aggregateGroupByPeriod(byDay)) day.result[StepsRecord.COUNT_TOTAL]?.let {
                all.getJSONArray("steps").put(JSONObject().put("date", day.startTime.toLocalDate().toString()).put("count", it))
            }
        }
        return all
    }

    private suspend fun <T : Record> records(kind: KClass<T>, range: TimeRangeFilter): List<T> {
        val all = mutableListOf<T>()
        var page: String? = null
        do {
            val got = health.readRecords(ReadRecordsRequest(kind, range, pageToken = page))
            all += got.records
            page = got.pageToken
        } while (!page.isNullOrEmpty())
        return all
    }

    private fun entry(id: String, start: Instant, end: Instant): JSONObject =
        JSONObject().put("id", id).put("start", start.toEpochMilli()).put("end", end.toEpochMilli())

    companion object {
        val SLEEP = HealthPermission.getReadPermission(SleepSessionRecord::class)
        val STEPS = HealthPermission.getReadPermission(StepsRecord::class)
        val WEIGHT = HealthPermission.getReadPermission(WeightRecord::class)
        val ALL = setOf(SLEEP, STEPS, WEIGHT)
        const val ALONE = HealthPermission.PERMISSION_READ_HEALTH_DATA_IN_BACKGROUND
    }
}
