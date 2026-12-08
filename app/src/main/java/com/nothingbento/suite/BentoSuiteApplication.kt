package com.nothingbento.suite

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
