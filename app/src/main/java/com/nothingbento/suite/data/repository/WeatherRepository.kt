package com.nothingbento.suite.data.repository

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
                    "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon" +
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
