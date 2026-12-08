package com.nothingbento.suite.data.repository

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
        private fun slotKey(slot: BentoSlot) = stringPreferencesKey("slot_pkg_${slot.storageKey}")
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
