package com.nothingbento.suite.data.model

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
