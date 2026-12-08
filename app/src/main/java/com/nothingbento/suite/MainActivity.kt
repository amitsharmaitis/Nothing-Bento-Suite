package com.nothingbento.suite

import android.Manifest
import android.app.NotificationManager
import android.app.WallpaperManager
import android.app.role.RoleManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.graphics.Color
import android.os.Bundle
import android.provider.Settings
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.nothingbento.suite.ui.dashboard.DashboardScreen
import com.nothingbento.suite.ui.theme.NothingBentoTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {

    private val homeComponentName: ComponentName
        get() = ComponentName(this, BentoHomeActivity::class.java)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
        )

        val app = application as BentoSuiteApplication
        val roleManager = getSystemService(RoleManager::class.java)
        val notificationManager = getSystemService(NotificationManager::class.java)

        setContent {
            NothingBentoTheme {
                val scope = rememberCoroutineScope()
                val lifecycleOwner = LocalLifecycleOwner.current

                var isBentoEnabled by remember { mutableStateOf(isBentoHomeComponentEnabled()) }
                var isDefaultHome by remember { mutableStateOf(roleManager?.isRoleHeld(RoleManager.ROLE_HOME) == true) }
                var hasLocationPerm by remember { mutableStateOf(hasLocationPermission()) }
                var hasDndPerm by remember { mutableStateOf(notificationManager?.isNotificationPolicyAccessGranted == true) }

                fun syncAllStates() {
                    isBentoEnabled = isBentoHomeComponentEnabled()
                    isDefaultHome = roleManager?.isRoleHeld(RoleManager.ROLE_HOME) == true
                    hasLocationPerm = hasLocationPermission()
                    hasDndPerm = notificationManager?.isNotificationPolicyAccessGranted == true
                }

                DisposableEffect(lifecycleOwner) {
                    val observer = LifecycleEventObserver { _, event ->
                        if (event == Lifecycle.Event.ON_RESUME) {
                            syncAllStates()
                        }
                    }
                    lifecycleOwner.lifecycle.addObserver(observer)
                    onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
                }

                val homeRoleLauncher = rememberLauncherForActivityResult(
                    ActivityResultContracts.StartActivityForResult()
                ) {
                    syncAllStates()
                    if (isDefaultHome) {
                        openBentoHomeScreen()
                    }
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
                    hasLocationPermission = hasLocationPerm,
                    hasDndPolicyAccess = hasDndPerm,
                    onToggleFullBentoMode = { enabled ->
                        if (enabled) {
                            setBentoHomeComponentEnabled(true)
                            isBentoEnabled = true
                            scope.launch { applyBentoWallpaper() }

                            if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
                                if (roleManager.isRoleHeld(RoleManager.ROLE_HOME)) {
                                    isDefaultHome = true
                                    openBentoHomeScreen()
                                } else {
                                    runCatching {
                                        homeRoleLauncher.launch(roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME))
                                    }.onFailure {
                                        runCatching { startActivity(Intent(Settings.ACTION_HOME_SETTINGS)) }
                                    }
                                }
                            } else {
                                runCatching { startActivity(Intent(Settings.ACTION_HOME_SETTINGS)) }
                            }
                        } else {
                            setBentoHomeComponentEnabled(false)
                            isBentoEnabled = false
                            isDefaultHome = false
                            Toast.makeText(
                                this,
                                "Bento Mode disabled. Reverted to stock launcher.",
                                Toast.LENGTH_SHORT
                            ).show()
                        }
                    },
                    onOpenBentoHome = {
                        openBentoHomeScreen()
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
                        runCatching {
                            startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                        }.onFailure {
                            Toast.makeText(this, "Open Settings > Apps > Special app access > Do Not Disturb", Toast.LENGTH_LONG).show()
                        }
                    },
                )
            }
        }
    }

    private fun openBentoHomeScreen() {
        val homeIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_HOME)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        runCatching { startActivity(homeIntent) }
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
        val applied = runCatching {
            val wm = WallpaperManager.getInstance(this@MainActivity)
            wm.setResource(
                R.drawable.bento_wallpaper,
                WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK
            )
            true
        }.getOrElse {
            runCatching {
                val wm = WallpaperManager.getInstance(this@MainActivity)
                val bitmap = BitmapFactory.decodeResource(resources, R.drawable.bento_wallpaper)
                if (bitmap != null) {
                    wm.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM or WallpaperManager.FLAG_LOCK)
                    true
                } else {
                    false
                }
            }.getOrDefault(false)
        }

        withContext(Dispatchers.Main) {
            if (applied) {
                Toast.makeText(this@MainActivity, "Bento wallpaper applied.", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(this@MainActivity, "Could not set wallpaper automatically.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun hasLocationPermission(): Boolean {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) ==
            PackageManager.PERMISSION_GRANTED
    }
}
