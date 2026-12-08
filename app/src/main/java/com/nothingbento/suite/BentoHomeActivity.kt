package com.nothingbento.suite

import android.app.NotificationManager
import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.provider.Settings
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.nothingbento.suite.data.model.InstalledAppInfo
import com.nothingbento.suite.data.model.WeatherSnapshot
import com.nothingbento.suite.ui.launcher.BentoLauncherScreen
import com.nothingbento.suite.ui.theme.NothingBentoTheme
import kotlinx.coroutines.launch

class BentoHomeActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
        )

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                // Default home screen swallows back key
            }
        })

        val app = application as BentoSuiteApplication
        val notificationManager = getSystemService(NotificationManager::class.java)

        setContent {
            NothingBentoTheme {
                val scope = rememberCoroutineScope()
                val lifecycleOwner = LocalLifecycleOwner.current

                val weather by app.weatherRepository.weatherFlow.collectAsState(initial = WeatherSnapshot())
                val quote by app.quoteRepository.currentQuote.collectAsState(initial = app.quoteRepository.quotes.first())
                val slotOverrides by app.preferencesRepository.slotOverrides.collectAsState(initial = emptyMap())
                var installedApps by remember { mutableStateOf<List<InstalledAppInfo>>(emptyList()) }
                var isDndActive by remember {
                    mutableStateOf(
                        (notificationManager?.currentInterruptionFilter
                            ?: NotificationManager.INTERRUPTION_FILTER_ALL) != NotificationManager.INTERRUPTION_FILTER_ALL
                    )
                }

                DisposableEffect(lifecycleOwner) {
                    val observer = LifecycleEventObserver { _, event ->
                        if (event == Lifecycle.Event.ON_RESUME) {
                            isDndActive =
                                (notificationManager?.currentInterruptionFilter
                                    ?: NotificationManager.INTERRUPTION_FILTER_ALL) != NotificationManager.INTERRUPTION_FILTER_ALL
                            scope.launch {
                                installedApps = app.installedAppsManager.loadLaunchableApps()
                                app.weatherRepository.refreshWeather()
                            }
                        }
                    }
                    lifecycleOwner.lifecycle.addObserver(observer)
                    onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
                }

                BentoLauncherScreen(
                    weather = weather,
                    quote = quote,
                    installedApps = installedApps,
                    slotOverrides = slotOverrides,
                    isDndActive = isDndActive,
                    onCycleQuote = {
                        scope.launch { app.quoteRepository.cycleNextQuote() }
                    },
                    onLaunchOrAssignSlot = { slot, fallbackOpenPicker ->
                        val resolved = app.installedAppsManager.resolveSlotApp(slot, slotOverrides, installedApps)
                        if (resolved == null || !app.installedAppsManager.launchPackage(resolved.packageName)) {
                            fallbackOpenPicker(slot)
                        }
                    },
                    onLaunchPackage = { pkg ->
                        if (!app.installedAppsManager.launchPackage(pkg)) {
                            Toast.makeText(this, "Unable to launch app", Toast.LENGTH_SHORT).show()
                        }
                    },
                    onRemapSlot = { slot, appInfo ->
                        scope.launch {
                            app.preferencesRepository.setSlotPackage(slot, appInfo.packageName)
                        }
                    },
                    onOpenInternetPanel = {
                        runCatching {
                            startActivity(Intent(Settings.Panel.ACTION_INTERNET_CONNECTIVITY))
                        }.onFailure {
                            runCatching { startActivity(Intent(Settings.ACTION_WIFI_SETTINGS)) }
                        }
                    },
                    onToggleDnd = {
                        if (notificationManager?.isNotificationPolicyAccessGranted == true) {
                            val nextFilter = if (isDndActive) {
                                NotificationManager.INTERRUPTION_FILTER_ALL
                            } else {
                                NotificationManager.INTERRUPTION_FILTER_PRIORITY
                            }
                            notificationManager.setInterruptionFilter(nextFilter)
                            isDndActive = nextFilter != NotificationManager.INTERRUPTION_FILTER_ALL
                        } else {
                            Toast.makeText(
                                this,
                                "Grant Notification Policy Access to toggle DND.",
                                Toast.LENGTH_SHORT
                            ).show()
                            runCatching {
                                startActivity(Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS))
                            }
                        }
                    },
                    onOpenSystemRecorder = {
                        app.installedAppsManager.launchSystemVoiceRecorder()
                    },
                )
            }
        }
    }
}
