package com.nothingbento.suite

import android.Manifest
import android.app.NotificationManager
import android.app.WallpaperManager
import android.app.role.RoleManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.provider.Settings
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import com.nothingbento.suite.ui.dashboard.DashboardScreen
import com.nothingbento.suite.ui.theme.NothingBentoTheme
import com.nothingbento.suite.widgets.AnalogClockWidgetProvider
import com.nothingbento.suite.widgets.DigitalClockWidgetReceiver
import com.nothingbento.suite.widgets.QuickRecWidgetReceiver
import com.nothingbento.suite.widgets.QuoteWidgetReceiver
import com.nothingbento.suite.widgets.WeatherWidgetReceiver
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {

    private val homeComponentName: ComponentName
        get() = ComponentName(this, BentoHomeActivity::class.java)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as BentoSuiteApplication
        val roleManager = getSystemService(RoleManager::class.java)
        val notificationManager = getSystemService(NotificationManager::class.java)
        val appWidgetManager = AppWidgetManager.getInstance(this)

        setContent {
            NothingBentoTheme {
                val scope = rememberCoroutineScope()
                val autoApplyWallpaper by app.preferencesRepository.autoApplyWallpaper.collectAsState(initial = true)
                var isBentoEnabled by remember { mutableStateOf(isBentoHomeComponentEnabled()) }
                var isDefaultHome by remember { mutableStateOf(roleManager?.isRoleHeld(RoleManager.ROLE_HOME) == true) }
                var hasLocationPerm by remember { mutableStateOf(hasLocationPermission()) }
                var hasDndPerm by remember { mutableStateOf(notificationManager.isNotificationPolicyAccessGranted) }

                val homeRoleLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.StartActivityForResult()
                ) {
                    isDefaultHome = roleManager?.isRoleHeld(RoleManager.ROLE_HOME) == true
                }

                val locationLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.RequestMultiplePermissions()
                ) {
                    hasLocationPerm = hasLocationPermission()
                    if (hasLocationPerm) {
                        scope.launch { app.weatherRepository.refreshWeather() }
                    }
                }

                DashboardScreen(
                    isBentoModeEnabled = isBentoEnabled,
                    isDefaultHomeHeld = isDefaultHome,
                    autoApplyWallpaper = autoApplyWallpaper,
                    hasLocationPermission = hasLocationPerm,
                    hasDndPolicyAccess = hasDndPerm,
                    onToggleAutoApplyWallpaper = { checked ->
                        scope.launch { app.preferencesRepository.setAutoApplyWallpaper(checked) }
                    },
                    onToggleFullBentoMode = { enabled ->
                        if (enabled) {
                            setBentoHomeComponentEnabled(true)
                            isBentoEnabled = true
                            if (autoApplyWallpaper) {
                                scope.launch { applyBentoWallpaper() }
                            }
                            if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
                                homeRoleLauncher.launch(roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME))
                            } else {
                                startActivity(Intent(Settings.ACTION_HOME_SETTINGS))
                            }
                        } else {
                            setBentoHomeComponentEnabled(false)
                            isBentoEnabled = false
                            isDefaultHome = false
                            Toast.makeText(
                                this,
                                "Bento Launcher disabled. Reverting to stock Nothing Launcher.",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    },
                    onApplyWallpaperClick = {
                        scope.launch { applyBentoWallpaper() }
                    },
                    onPinWidgetClick = { widgetClass ->
                        val provider = ComponentName(this, widgetClass)
                        if (appWidgetManager.isRequestPinAppWidgetSupported) {
                            appWidgetManager.requestPinAppWidget(provider, null, null)
                        } else {
                            Toast.makeText(
                                this,
                                "Pin widgets from the stock Nothing Launcher widget drawer.",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    },
                    onRequestLocationPermission = {
                        locationLauncher.launch(
                            arrayOf(
                                Manifest.permission.ACCESS_COARSE_LOCATION,
                                Manifest.permission.ACCESS_FINE_LOCATION,
                            )
                        )
                    },
                    onRequestDndPermission = {
                        startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                    },
                    onRefreshPermissions = {
                        hasLocationPerm = hasLocationPermission()
                        hasDndPerm = notificationManager.isNotificationPolicyAccessGranted
                        isDefaultHome = roleManager?.isRoleHeld(RoleManager.ROLE_HOME) == true
                    },
                    widgetEntries = listOf(
                        "Digital World Clock (2x1)" to DigitalClockWidgetReceiver::class.java,
                        "Analog Clock Canvas (2x2)" to AnalogClockWidgetProvider::class.java,
                        "Quick REC Shortcut (2x1)" to QuickRecWidgetReceiver::class.java,
                        "Live Weather (2x2 & 2x1)" to WeatherWidgetReceiver::class.java,
                        "Quote / Fortune (2x2)" to QuoteWidgetReceiver::class.java,
                    ),
                )
            }
        }
    }

    private fun isBentoHomeComponentEnabled(): Boolean {
        val state = packageManager.getComponentEnabledSetting(homeComponentName)
        return state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED
    }

    private fun setBentoHomeComponentEnabled(enabled: Boolean) {
        val newState = if (enabled) {
            PackageManager.COMPONENT_ENABLED_STATE_ENABLED
        } else {
            PackageManager.COMPONENT_ENABLED_STATE_DISABLED
        }
        packageManager.setComponentEnabledSetting(
            homeComponentName,
            newState,
            PackageManager.DONT_KILL_APP
        )
    }

    private suspend fun applyBentoWallpaper() = withContext(Dispatchers.IO) {
        runCatching {
            val wm = WallpaperManager.getInstance(this@MainActivity)
            wm.setResource(
                R.drawable.bento_wallpaper,
                WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK
            )
            withContext(Dispatchers.Main) {
                Toast.makeText(this@MainActivity, "Bento wallpaper applied.", Toast.LENGTH_SHORT).show()
            }
        }.onFailure {
            withContext(Dispatchers.Main) {
                Toast.makeText(this@MainActivity, "Failed to apply wallpaper.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun hasLocationPermission(): Boolean {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED
    }
}
