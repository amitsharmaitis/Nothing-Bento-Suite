import { AndroidSourceFile } from './manifestAndGradle';

export const SHARED_DATA_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/java/com/nothingbento/suite/BentoSuiteApplication.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'Application class scheduling 30-minute WorkManager weather sync and holding shared repositories',
    content: `package com.nothingbento.suite

import android.app.Application
import com.nothingbento.suite.data.apps.InstalledAppsManager
import com.nothingbento.suite.data.repository.LauncherPreferencesRepository
import com.nothingbento.suite.data.repository.QuoteRepository
import com.nothingbento.suite.data.repository.WeatherRepository
import com.nothingbento.suite.data.worker.WeatherRefreshWorker

class BentoSuiteApplication : Application() {
    lateinit var preferencesRepository: LauncherPreferencesRepository
        private set
    lateinit var weatherRepository: WeatherRepository
        private set
    lateinit var quoteRepository: QuoteRepository
        private set
    lateinit var installedAppsManager: InstalledAppsManager
        private set

    override fun onCreate() {
        super.onCreate()
        preferencesRepository = LauncherPreferencesRepository(applicationContext)
        weatherRepository = WeatherRepository(applicationContext, preferencesRepository)
        quoteRepository = QuoteRepository(preferencesRepository)
        installedAppsManager = InstalledAppsManager(applicationContext)

        WeatherRefreshWorker.schedulePeriodic(applicationContext)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/model/WeatherModels.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'Open-Meteo API response models and UI weather snapshot state',
    content: `package com.nothingbento.suite.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class OpenMeteoResponse(
    val current: CurrentWeatherDto? = null,
    val daily: DailyWeatherDto? = null,
)

@Serializable
data class CurrentWeatherDto(
    @SerialName("temperature_2m") val temperature2m: Double = 23.0,
    @SerialName("weather_code") val weatherCode: Int = 2,
)

@Serializable
data class DailyWeatherDto(
    @SerialName("temperature_2m_max") val temperature2mMax: List<Double> = emptyList(),
    @SerialName("temperature_2m_min") val temperature2mMin: List<Double> = emptyList(),
)

enum class WeatherConditionKind {
    CLEAR,
    PARTLY_CLOUDY,
    CLOUDY,
    RAIN,
    STORM,
    FOG,
    SNOW,
}

@Serializable
data class WeatherSnapshot(
    val cityCode: String = "DEL",
    val temperatureC: Int = 23,
    val highC: Int = 31,
    val lowC: Int = 20,
    val conditionLabel: String = "Partly Cloudy",
    val conditionKind: WeatherConditionKind = WeatherConditionKind.PARTLY_CLOUDY,
    val updatedAtEpochMs: Long = 0L,
)

object WeatherCodeMapper {
    fun map(wmoCode: Int): Pair<String, WeatherConditionKind> = when (wmoCode) {
        0 -> "Clear Sky" to WeatherConditionKind.CLEAR
        1, 2 -> "Partly Cloudy" to WeatherConditionKind.PARTLY_CLOUDY
        3 -> "Overcast" to WeatherConditionKind.CLOUDY
        45, 48 -> "Foggy" to WeatherConditionKind.FOG
        in 51..67, in 80..82 -> "Light Rain" to WeatherConditionKind.RAIN
        in 71..77, 85, 86 -> "Snow" to WeatherConditionKind.SNOW
        in 95..99 -> "Thunderstorm" to WeatherConditionKind.STORM
        else -> "Partly Cloudy" to WeatherConditionKind.PARTLY_CLOUDY
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/model/Quote.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'Quote domain model and launcher slot identifiers',
    content: `package com.nothingbento.suite.data.model

data class Quote(
    val id: String,
    val text: String,
    val attribution: String,
)

enum class BentoSlot(val storageKey: String, val defaultPackages: List<String>, val displayTitle: String) {
    FOLDER_0("folder_0", listOf("com.google.android.apps.bard", "com.google.android.googlequicksearchbox"), "Folder 1 (Gemini)"),
    FOLDER_1("folder_1", listOf("com.google.android.youtube"), "Folder 2 (YouTube)"),
    FOLDER_2("folder_2", listOf("com.google.android.apps.photos"), "Folder 3 (Photos)"),
    FOLDER_3("folder_3", listOf("com.nothing.soundrecorder", "com.google.android.apps.recorder"), "Folder 4 (Recorder)"),
    FOLDER_4("folder_4", listOf("com.google.android.gm"), "Folder 5 (Gmail)"),
    FOLDER_5("folder_5", listOf("com.spotify.music"), "Folder 6 (Spotify)"),
    RED_0("red_0", listOf("org.mozilla.firefox", "com.android.chrome"), "Red Pill Top (Firefox)"),
    RED_1("red_1", listOf("com.whatsapp"), "Red Pill Bottom (WhatsApp)"),
    PREDOCK_0("predock_0", listOf("com.nothing.notes", "com.google.android.keep"), "Pre-Dock 1 (Notes)"),
    PREDOCK_1("predock_1", listOf("com.anthropic.claude"), "Pre-Dock 2 (Claude AI)"),
    PREDOCK_2("predock_2", listOf("com.openai.chatgpt"), "Pre-Dock 3 (ChatGPT)"),
    DOCK_0("dock_0", listOf("com.google.android.dialer", "com.android.dialer"), "Dock 1 (Phone)"),
    DOCK_1("dock_1", listOf("com.google.android.apps.messaging", "com.android.mms"), "Dock 2 (Messages)"),
    DOCK_2("dock_2", listOf("com.nothing.camera", "com.android.camera2"), "Dock 3 (Camera)"),
    DOCK_3("dock_3", listOf("com.nothing.smartcenter", "com.android.settings"), "Dock 4 (Custom)"),
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/model/AppShortcut.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'Installed app metadata model used by launcher slots and monochrome app drawer',
    content: `package com.nothingbento.suite.data.model

import android.graphics.drawable.Drawable

data class InstalledAppInfo(
    val packageName: String,
    val label: String,
    val icon: Drawable?,
)
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/repository/LauncherPreferencesRepository.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'DataStore persistence for mode state, cached weather, quote index, city code, and slot remappings',
    content: `package com.nothingbento.suite.data.repository

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.nothingbento.suite.data.model.BentoSlot
import com.nothingbento.suite.data.model.WeatherSnapshot
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

private val Context.bentoDataStore: DataStore<Preferences> by preferencesDataStore(name = "nothing_bento_prefs")

class LauncherPreferencesRepository(private val context: Context) {

    private val json = Json { ignoreUnknownKeys = true }

    companion object {
        private val KEY_AUTO_APPLY_WALLPAPER = booleanPreferencesKey("auto_apply_wallpaper")
        private val KEY_QUOTE_INDEX = intPreferencesKey("quote_index")
        private val KEY_WEATHER_JSON = stringPreferencesKey("weather_snapshot_json")
        private val KEY_CLOCK_CITY = stringPreferencesKey("world_clock_city_code")
        private fun slotKey(slot: BentoSlot) = stringPreferencesKey("slot_pkg_\${slot.storageKey}")
    }

    val autoApplyWallpaper: Flow<Boolean> = context.bentoDataStore.data.map { prefs ->
        prefs[KEY_AUTO_APPLY_WALLPAPER] ?: true
    }

    val quoteIndex: Flow<Int> = context.bentoDataStore.data.map { prefs ->
        prefs[KEY_QUOTE_INDEX] ?: 0
    }

    val clockCityCode: Flow<String> = context.bentoDataStore.data.map { prefs ->
        prefs[KEY_CLOCK_CITY] ?: "DEL"
    }

    val weatherSnapshot: Flow<WeatherSnapshot> = context.bentoDataStore.data.map { prefs ->
        val raw = prefs[KEY_WEATHER_JSON]
        if (raw.isNullOrBlank()) {
            WeatherSnapshot()
        } else {
            runCatching { json.decodeFromString<WeatherSnapshot>(raw) }.getOrDefault(WeatherSnapshot())
        }
    }

    val slotOverrides: Flow<Map<BentoSlot, String>> = context.bentoDataStore.data.map { prefs ->
        BentoSlot.entries.mapNotNull { slot ->
            prefs[slotKey(slot)]?.let { pkg -> slot to pkg }
        }.toMap()
    }

    suspend fun setAutoApplyWallpaper(enabled: Boolean) {
        context.bentoDataStore.edit { it[KEY_AUTO_APPLY_WALLPAPER] = enabled }
    }

    suspend fun setQuoteIndex(index: Int) {
        context.bentoDataStore.edit { it[KEY_QUOTE_INDEX] = index }
    }

    suspend fun setClockCityCode(code: String) {
        context.bentoDataStore.edit { it[KEY_CLOCK_CITY] = code }
    }

    suspend fun saveWeatherSnapshot(snapshot: WeatherSnapshot) {
        context.bentoDataStore.edit { prefs ->
            prefs[KEY_WEATHER_JSON] = json.encodeToString(snapshot)
        }
    }

    suspend fun setSlotPackage(slot: BentoSlot, packageName: String) {
        context.bentoDataStore.edit { prefs ->
            prefs[slotKey(slot)] = packageName
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/repository/WeatherRepository.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'Open-Meteo weather fetcher using FusedLocationProviderClient with DataStore cache fallback',
    content: `package com.nothingbento.suite.data.repository

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Geocoder
import androidx.core.content.ContextCompat
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.nothingbento.suite.data.model.OpenMeteoResponse
import com.nothingbento.suite.data.model.WeatherCodeMapper
import com.nothingbento.suite.data.model.WeatherSnapshot
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import kotlin.math.roundToInt

class WeatherRepository(
    private val context: Context,
    private val preferencesRepository: LauncherPreferencesRepository,
) {
    private val json = Json { ignoreUnknownKeys = true }
    private val fusedLocationClient = LocationServices.getFusedLocationProviderClient(context)

    val weatherFlow: Flow<WeatherSnapshot> = preferencesRepository.weatherSnapshot

    suspend fun refreshWeather(): WeatherSnapshot {
        val (lat, lon, cityCode) = resolveCoordinates()
        val fetched = fetchOpenMeteo(lat, lon, cityCode)
        return if (fetched != null) {
            preferencesRepository.saveWeatherSnapshot(fetched)
            fetched
        } else {
            preferencesRepository.weatherSnapshot.first()
        }
    }

    @SuppressLint("MissingPermission")
    private suspend fun resolveCoordinates(): Triple<Double, Double, String> {
        val hasCoarse = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasFine = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED

        if (!hasCoarse && !hasFine) {
            return Triple(28.6139, 77.2090, "DEL")
        }

        return runCatching {
            val location = fusedLocationClient.getCurrentLocation(
                Priority.PRIORITY_BALANCED_POWER_ACCURACY,
                null
            ).await() ?: fusedLocationClient.lastLocation.await()

            if (location != null) {
                val cityCode = resolveCityCode(location.latitude, location.longitude)
                Triple(location.latitude, location.longitude, cityCode)
            } else {
                Triple(28.6139, 77.2090, "DEL")
            }
        }.getOrDefault(Triple(28.6139, 77.2090, "DEL"))
    }

    @Suppress("DEPRECATION")
    private fun resolveCityCode(lat: Double, lon: Double): String {
        return runCatching {
            val geocoder = Geocoder(context, Locale.getDefault())
            val addresses = geocoder.getFromLocation(lat, lon, 1)
            val locality = addresses?.firstOrNull()?.locality ?: "DEL"
            locality.take(3).uppercase(Locale.US)
        }.getOrDefault("DEL")
    }

    private suspend fun fetchOpenMeteo(lat: Double, lon: Double, cityCode: String): WeatherSnapshot? =
        withContext(Dispatchers.IO) {
            runCatching {
                val endpoint =
                    "https://api.open-meteo.com/v1/forecast?latitude=\$lat&longitude=\$lon" +
                        "&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min" +
                        "&timezone=auto&forecast_days=1"
                val connection = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 5000
                    readTimeout = 5000
                    requestMethod = "GET"
                }
                val body = connection.inputStream.bufferedReader().use { it.readText() }
                connection.disconnect()

                val parsed = json.decodeFromString<OpenMeteoResponse>(body)
                val current = parsed.current ?: return@runCatching null
                val mapped = WeatherCodeMapper.map(current.weatherCode)
                val high = parsed.daily?.temperature2mMax?.firstOrNull()?.roundToInt()
                    ?: (current.temperature2m.roundToInt() + 6)
                val low = parsed.daily?.temperature2mMin?.firstOrNull()?.roundToInt()
                    ?: (current.temperature2m.roundToInt() - 4)

                WeatherSnapshot(
                    cityCode = cityCode,
                    temperatureC = current.temperature2m.roundToInt(),
                    highC = high,
                    lowC = low,
                    conditionLabel = mapped.first,
                    conditionKind = mapped.second,
                    updatedAtEpochMs = System.currentTimeMillis(),
                )
            }.getOrNull()
        }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/repository/QuoteRepository.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'Shared curated tech/binary quote repository with tap-to-cycle persistence',
    content: `package com.nothingbento.suite.data.repository

import com.nothingbento.suite.data.model.Quote
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

class QuoteRepository(private val preferencesRepository: LauncherPreferencesRepository) {

    val quotes: List<Quote> = listOf(
        Quote("binary", "There are 10 kinds of people. Those who know binary and those who don’t.", "Folk CS"),
        Quote("simplicity", "Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra"),
        Quote("design", "Good design is as little design as possible.", "Dieter Rams"),
        Quote("code", "Talk is cheap. Show me the code.", "Linus Torvalds"),
        Quote("read", "Programs must be written for people to read, and only incidentally for machines to execute.", "Harold Abelson"),
        Quote("hardware", "People who are really serious about software should make their own hardware.", "Alan Kay"),
        Quote("perfection", "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.", "Antoine de Saint-Exupery"),
    )

    val currentQuote: Flow<Quote> = preferencesRepository.quoteIndex.map { index ->
        quotes[index.mod(quotes.size)]
    }

    suspend fun cycleNextQuote(): Quote {
        val current = preferencesRepository.quoteIndex.first()
        val next = (current + 1) % quotes.size
        preferencesRepository.setQuoteIndex(next)
        return quotes[next]
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/worker/WeatherRefreshWorker.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'WorkManager periodic worker refreshing weather every 30 minutes and updating Glance widgets',
    content: `package com.nothingbento.suite.data.worker

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.nothingbento.suite.BentoSuiteApplication
import com.nothingbento.suite.widgets.WidgetUpdateHelper
import java.util.concurrent.TimeUnit

class WeatherRefreshWorker(
    appContext: Context,
    workerParams: WorkerParameters,
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        val app = applicationContext as BentoSuiteApplication
        return runCatching {
            app.weatherRepository.refreshWeather()
            WidgetUpdateHelper.refreshAllWidgets(applicationContext)
            Result.success()
        }.getOrElse {
            Result.retry()
        }
    }

    companion object {
        private const val WORK_NAME = "nothing_bento_weather_sync"

        fun schedulePeriodic(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val request = PeriodicWorkRequestBuilder<WeatherRefreshWorker>(30, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                request
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/data/apps/InstalledAppsManager.kt',
    category: 'Shared Data',
    language: 'kotlin',
    summary: 'PackageManager app discovery, slot resolution, and safe launch with fallback app-picker trigger',
    content: `package com.nothingbento.suite.data.apps

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.provider.MediaStore
import com.nothingbento.suite.data.model.BentoSlot
import com.nothingbento.suite.data.model.InstalledAppInfo
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class InstalledAppsManager(private val context: Context) {

    private val pm: PackageManager = context.packageManager

    suspend fun loadLaunchableApps(): List<InstalledAppInfo> = withContext(Dispatchers.IO) {
        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolved: List<ResolveInfo> = pm.queryIntentActivities(
            mainIntent,
            PackageManager.ResolveInfoFlags.of(0L)
        )
        resolved
            .distinctBy { it.activityInfo.packageName }
            .filter { it.activityInfo.packageName != context.packageName }
            .map { info ->
                InstalledAppInfo(
                    packageName = info.activityInfo.packageName,
                    label = info.loadLabel(pm).toString(),
                    icon = runCatching { info.loadIcon(pm) }.getOrNull(),
                )
            }
            .sortedBy { it.label.lowercase() }
    }

    fun resolveSlotApp(
        slot: BentoSlot,
        overrides: Map<BentoSlot, String>,
        installedApps: List<InstalledAppInfo>,
    ): InstalledAppInfo? {
        val overridePkg = overrides[slot]
        if (overridePkg != null) {
            installedApps.firstOrNull { it.packageName == overridePkg }?.let { return it }
        }
        for (candidate in slot.defaultPackages) {
            installedApps.firstOrNull { it.packageName == candidate }?.let { return it }
        }
        return null
    }

    fun launchPackage(packageName: String): Boolean {
        val intent = pm.getLaunchIntentForPackage(packageName) ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching {
            context.startActivity(intent)
            true
        }.getOrDefault(false)
    }

    fun launchSystemVoiceRecorder(): Boolean {
        val recorderIntent = Intent(MediaStore.Audio.Media.RECORD_SOUND_ACTION).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (recorderIntent.resolveActivity(pm) != null) {
            return runCatching {
                context.startActivity(recorderIntent)
                true
            }.getOrDefault(false)
        }
        return false
    }
}
`,
  },
];
