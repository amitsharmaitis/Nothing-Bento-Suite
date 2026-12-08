import { AndroidSourceFile } from './manifestAndGradle';

export const MODE_A_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/java/com/nothingbento/suite/MainActivity.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Clean 1-Click Full Bento Mode control activity with ON_RESUME state sync, WallpaperManager fallback, and RoleManager',
    content: `package com.nothingbento.suite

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
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/dashboard/DashboardScreen.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Ultra-clean single-screen 1-Click Full Bento Mode setup UI without Mode B clutter',
    content: `package com.nothingbento.suite.ui.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nothingbento.suite.ui.theme.DeepBlack
import com.nothingbento.suite.ui.theme.DotMatrixFontFamily
import com.nothingbento.suite.ui.theme.HairlineBorder
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.NothingRed
import com.nothingbento.suite.ui.theme.PureWhite

@Composable
fun DashboardScreen(
    isBentoModeEnabled: Boolean,
    isDefaultHomeHeld: Boolean,
    hasLocationPermission: Boolean,
    hasDndPolicyAccess: Boolean,
    onToggleFullBentoMode: (Boolean) -> Unit,
    onOpenBentoHome: () -> Unit,
    onRequestLocationPermission: () -> Unit,
    onRequestDndPermission: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DeepBlack)
            .safeDrawingPadding()
            .padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        Column {
            Text(
                text = "NOTHING BENTO SUITE",
                fontFamily = DotMatrixFontFamily,
                fontSize = 24.sp,
                color = PureWhite,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Turn on 1-Click Full Bento Mode to apply wallpaper and launch your home screen.",
                fontSize = 13.sp,
                color = MutedGray,
            )
        }

        // Primary 1-Click Card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(24.dp))
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "1-Click Full Bento Mode",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = PureWhite,
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = when {
                            isBentoModeEnabled && isDefaultHomeHeld -> "Active · Bento Launcher & Wallpaper applied"
                            isBentoModeEnabled -> "Enabled · Tap below or set as Default Home"
                            else -> "Off · Using stock launcher"
                        },
                        fontSize = 12.sp,
                        color = if (isBentoModeEnabled && isDefaultHomeHeld) PureWhite else MutedGray,
                    )
                }
                Switch(
                    checked = isBentoModeEnabled,
                    onCheckedChange = onToggleFullBentoMode,
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = PureWhite,
                        checkedTrackColor = NothingRed,
                    ),
                )
            }

            if (isBentoModeEnabled) {
                Button(
                    onClick = onOpenBentoHome,
                    colors = ButtonDefaults.buttonColors(containerColor = NothingRed),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Text("Open Bento Home", color = PureWhite)
                }
            }
        }

        // Minimal Permissions Card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(24.dp))
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(
                text = "Permissions",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = PureWhite,
            )

            PermissionRow(
                title = "Location (Live Weather)",
                granted = hasLocationPermission,
                onAction = onRequestLocationPermission,
            )
            PermissionRow(
                title = "Do Not Disturb Toggle Access",
                granted = hasDndPolicyAccess,
                onAction = onRequestDndPermission,
            )
        }
    }
}

@Composable
private fun PermissionRow(
    title: String,
    granted: Boolean,
    onAction: () -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(text = title, fontSize = 14.sp, color = PureWhite)
            Text(
                text = if (granted) "Ready" else "Tap Grant to enable",
                fontSize = 12.sp,
                color = if (granted) MutedGray else NothingRed,
            )
        }
        if (!granted) {
            OutlinedButton(onClick = onAction) {
                Text("Grant", fontSize = 12.sp, color = PureWhite)
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/BentoHomeActivity.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Full-screen Custom Bento Launcher Activity with ON_RESUME state sync, safe Settings fallbacks, and transparent system bars',
    content: `package com.nothingbento.suite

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
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/launcher/BentoLauncherScreen.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Responsive 20:9 BoxWithConstraints Bento home layout matching bento_wallpaper.png curved panels',
    content: `package com.nothingbento.suite.ui.launcher

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DoNotDisturbOn
import androidx.compose.material.icons.rounded.SwapVert
import androidx.compose.material.icons.rounded.Wifi
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nothingbento.suite.R
import com.nothingbento.suite.data.model.BentoSlot
import com.nothingbento.suite.data.model.InstalledAppInfo
import com.nothingbento.suite.data.model.Quote
import com.nothingbento.suite.data.model.WeatherSnapshot
import com.nothingbento.suite.ui.components.AnalogClockCanvas
import com.nothingbento.suite.ui.components.AppPickerDialog
import com.nothingbento.suite.ui.components.DotMatrixHeartLinkGlyph
import com.nothingbento.suite.ui.components.DotMatrixWeatherGlyph
import com.nothingbento.suite.ui.components.MonochromeAppBadge
import com.nothingbento.suite.ui.theme.DeepBlack
import com.nothingbento.suite.ui.theme.DotMatrixFontFamily
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.NothingRed
import com.nothingbento.suite.ui.theme.PureWhite
import com.nothingbento.suite.ui.theme.QuoteSerifFontFamily
import com.nothingbento.suite.ui.theme.WeatherSansFontFamily
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun BentoLauncherScreen(
    weather: WeatherSnapshot,
    quote: Quote,
    installedApps: List<InstalledAppInfo>,
    slotOverrides: Map<BentoSlot, String>,
    isDndActive: Boolean,
    onCycleQuote: () -> Unit,
    onLaunchOrAssignSlot: (BentoSlot, (BentoSlot) -> Unit) -> Unit,
    onLaunchPackage: (String) -> Unit,
    onRemapSlot: (BentoSlot, InstalledAppInfo) -> Unit,
    onOpenInternetPanel: () -> Unit,
    onToggleDnd: () -> Unit,
    onOpenSystemRecorder: () -> Boolean,
) {
    var now by remember { mutableStateOf(Date()) }
    var showAppDrawer by remember { mutableStateOf(false) }
    var showFolderModal by remember { mutableStateOf(false) }
    var showRecorderModal by remember { mutableStateOf(false) }
    var remappingSlot by remember { mutableStateOf<BentoSlot?>(null) }

    LaunchedEffect(Unit) {
        while (true) {
            now = Date()
            delay(1000L)
        }
    }

    val hhmm = remember(now) { SimpleDateFormat("hh:mm", Locale.US).format(now) }
    val ampm = remember(now) { SimpleDateFormat("a", Locale.US).format(now).uppercase(Locale.US) }

    fun resolveApp(slot: BentoSlot): InstalledAppInfo? {
        val overridePkg = slotOverrides[slot]
        if (overridePkg != null) {
            installedApps.firstOrNull { it.packageName == overridePkg }?.let { return it }
        }
        for (candidate in slot.defaultPackages) {
            installedApps.firstOrNull { it.packageName == candidate }?.let { return it }
        }
        return null
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectVerticalDragGestures { _, dragAmount ->
                    if (!showAppDrawer && dragAmount < -35f) {
                        showAppDrawer = true
                    }
                }
            }
    ) {
        val w = maxWidth
        val h = maxHeight

        // Full-screen Bento Wallpaper
        Image(
            painter = painterResource(id = R.drawable.bento_wallpaper),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
        )

        // 1. Top-Left: Dot-matrix Digital Clock
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.035f, y = h * 0.115f)
                .width(w * 0.43f)
                .height(h * 0.085f),
        ) {
            Text(
                text = hhmm,
                fontFamily = DotMatrixFontFamily,
                fontSize = 36.sp,
                color = PureWhite,
                maxLines = 1,
                softWrap = false,
            )
            Spacer(modifier = Modifier.width(8.dp))
            Column {
                Text(
                    text = weather.cityCode,
                    fontFamily = DotMatrixFontFamily,
                    fontSize = 12.sp,
                    color = PureWhite,
                    maxLines = 1,
                )
                Text(
                    text = ampm,
                    fontFamily = DotMatrixFontFamily,
                    fontSize = 12.sp,
                    color = MutedGray,
                    maxLines = 1,
                )
            }
        }

        // 2. Upper-Left: Custom Canvas Analog Clock
        AnalogClockCanvas(
            modifier = Modifier
                .offset(x = w * 0.05f, y = h * 0.21f)
                .size(w * 0.34f)
        )

        // 3. Middle-Left Pill: Red dot + REC
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .offset(x = w * 0.04f, y = h * 0.378f)
                .width(w * 0.41f)
                .height(h * 0.068f)
                .clip(RoundedCornerShape(28.dp))
                .clickable {
                    if (!onOpenSystemRecorder()) {
                        showRecorderModal = true
                    }
                },
        ) {
            Box(
                modifier = Modifier
                    .size(12.dp)
                    .clip(CircleShape)
                    .background(NothingRed)
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = "REC",
                fontFamily = DotMatrixFontFamily,
                fontSize = 22.sp,
                color = PureWhite,
                letterSpacing = 3.sp,
                maxLines = 1,
            )
        }

        // 4. Top-Right Stacked: Live Weather
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.54f, y = h * 0.195f)
                .width(w * 0.42f)
                .height(h * 0.068f),
        ) {
            DotMatrixWeatherGlyph(
                kind = weather.conditionKind,
                modifier = Modifier.size(26.dp),
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = weather.conditionLabel,
                fontFamily = WeatherSansFontFamily,
                fontSize = 14.sp,
                color = PureWhite,
                fontWeight = FontWeight.Medium,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.54f, y = h * 0.295f)
                .width(w * 0.42f)
                .height(h * 0.072f),
        ) {
            Text(
                text = "\${weather.temperatureC}°",
                fontFamily = WeatherSansFontFamily,
                fontSize = 30.sp,
                fontWeight = FontWeight.SemiBold,
                color = PureWhite,
                maxLines = 1,
            )
            Spacer(modifier = Modifier.width(12.dp))
            Column {
                Text(
                    text = "^ \${weather.highC}°",
                    fontFamily = WeatherSansFontFamily,
                    fontSize = 12.sp,
                    color = PureWhite,
                )
                Text(
                    text = "v \${weather.lowC}°",
                    fontFamily = WeatherSansFontFamily,
                    fontSize = 12.sp,
                    color = MutedGray,
                )
            }
        }

        // 5. Middle-Right Card: Quote Widget
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .offset(x = w * 0.505f, y = h * 0.395f)
                .width(w * 0.455f)
                .height(h * 0.15f)
                .clip(RoundedCornerShape(22.dp))
                .background(MatteDark.copy(alpha = 0.88f))
                .clickable { onCycleQuote() }
                .padding(10.dp),
        ) {
            DotMatrixHeartLinkGlyph(modifier = Modifier.size(width = 26.dp, height = 18.dp))
            Spacer(modifier = Modifier.height(5.dp))
            Text(
                text = quote.text,
                fontFamily = QuoteSerifFontFamily,
                fontSize = 10.sp,
                lineHeight = 13.sp,
                color = PureWhite,
                textAlign = TextAlign.Center,
                maxLines = 4,
                overflow = TextOverflow.Ellipsis,
            )
        }

        // 6. Lower-Left Rounded Zone: Enlarged 6-Icon App Folder
        val folderSlots = listOf(
            BentoSlot.FOLDER_0, BentoSlot.FOLDER_1, BentoSlot.FOLDER_2,
            BentoSlot.FOLDER_3, BentoSlot.FOLDER_4, BentoSlot.FOLDER_5,
        )
        Box(
            modifier = Modifier
                .offset(x = w * 0.02f, y = h * 0.568f)
                .width(w * 0.45f)
                .height(h * 0.162f)
                .clip(RoundedCornerShape(28.dp))
                .clickable { showFolderModal = true }
                .padding(horizontal = 10.dp, vertical = 10.dp),
        ) {
            Column(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    folderSlots.take(3).forEach { slot ->
                        MonochromeAppBadge(
                            app = resolveApp(slot),
                            badgeSize = 38.dp,
                            badgeBackground = DeepBlack,
                            onClick = { onLaunchOrAssignSlot(slot) { remappingSlot = it } },
                            onLongClick = { remappingSlot = slot },
                        )
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                ) {
                    repeat(4) {
                        Box(
                            modifier = Modifier
                                .padding(horizontal = 2.dp)
                                .size(4.dp)
                                .clip(CircleShape)
                                .background(PureWhite.copy(alpha = 0.7f))
                        )
                    }
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    folderSlots.drop(3).forEach { slot ->
                        MonochromeAppBadge(
                            app = resolveApp(slot),
                            badgeSize = 38.dp,
                            badgeBackground = DeepBlack,
                            onClick = { onLaunchOrAssignSlot(slot) { remappingSlot = it } },
                            onLongClick = { remappingSlot = slot },
                        )
                    }
                }
            }
        }

        // 7. Lower-Center Red Pill: 2 Large Monochrome Shortcuts
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceEvenly,
            modifier = Modifier
                .offset(x = w * 0.515f, y = h * 0.57f)
                .width(w * 0.17f)
                .height(h * 0.165f),
        ) {
            listOf(BentoSlot.RED_0, BentoSlot.RED_1).forEach { slot ->
                MonochromeAppBadge(
                    app = resolveApp(slot),
                    badgeSize = 48.dp,
                    badgeBackground = DeepBlack,
                    onClick = { onLaunchOrAssignSlot(slot) { remappingSlot = it } },
                    onLongClick = { remappingSlot = slot },
                )
            }
        }

        // 8. Lower-Right Vertical Pill: 3 Quick Toggles
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceEvenly,
            modifier = Modifier
                .offset(x = w * 0.72f, y = h * 0.575f)
                .width(w * 0.18f)
                .height(h * 0.255f),
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(MatteDark)
                    .clickable { onOpenInternetPanel() },
            ) {
                Icon(Icons.Rounded.Wifi, contentDescription = "Wi-Fi", tint = PureWhite)
            }

            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(46.dp)
                    .clip(CircleShape)
                    .background(NothingRed)
                    .clickable { onOpenInternetPanel() },
            ) {
                Icon(Icons.Rounded.SwapVert, contentDescription = "Mobile Data", tint = PureWhite)
            }

            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(if (isDndActive) PureWhite else MatteDark)
                    .clickable { onToggleDnd() },
            ) {
                Icon(
                    Icons.Rounded.DoNotDisturbOn,
                    contentDescription = "Do Not Disturb",
                    tint = if (isDndActive) DeepBlack else PureWhite,
                )
            }
        }

        // 9. Pre-Dock Row (3 icons)
        Row(
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.03f, y = h * 0.746f)
                .width(w * 0.62f)
                .height(h * 0.08f),
        ) {
            listOf(BentoSlot.PREDOCK_0, BentoSlot.PREDOCK_1, BentoSlot.PREDOCK_2).forEach { slot ->
                MonochromeAppBadge(
                    app = resolveApp(slot),
                    badgeSize = 44.dp,
                    badgeBackground = DeepBlack,
                    onClick = { onLaunchOrAssignSlot(slot) { remappingSlot = it } },
                    onLongClick = { remappingSlot = slot },
                )
            }
        }

        // 10. Bottom Dock (4 icons)
        Row(
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.09f, y = h * 0.836f)
                .width(w * 0.84f)
                .height(h * 0.084f),
        ) {
            listOf(BentoSlot.DOCK_0, BentoSlot.DOCK_1, BentoSlot.DOCK_2, BentoSlot.DOCK_3).forEach { slot ->
                MonochromeAppBadge(
                    app = resolveApp(slot),
                    badgeSize = 48.dp,
                    badgeBackground = DeepBlack,
                    onClick = { onLaunchOrAssignSlot(slot) { remappingSlot = it } },
                    onLongClick = { remappingSlot = slot },
                )
            }
        }
    }

    if (showFolderModal) {
        FolderOverlayModal(
            slots = listOf(
                BentoSlot.FOLDER_0, BentoSlot.FOLDER_1, BentoSlot.FOLDER_2,
                BentoSlot.FOLDER_3, BentoSlot.FOLDER_4, BentoSlot.FOLDER_5,
            ),
            resolveApp = ::resolveApp,
            onLaunchSlot = { slot ->
                showFolderModal = false
                onLaunchOrAssignSlot(slot) { remappingSlot = it }
            },
            onRemapSlot = { slot ->
                showFolderModal = false
                remappingSlot = slot
            },
            onDismiss = { showFolderModal = false },
        )
    }

    if (showAppDrawer) {
        AppDrawerSheet(
            apps = installedApps,
            onLaunchApp = { app ->
                showAppDrawer = false
                onLaunchPackage(app.packageName)
            },
            onDismiss = { showAppDrawer = false },
        )
    }

    if (showRecorderModal) {
        QuickRecorderModal(onDismiss = { showRecorderModal = false })
    }

    remappingSlot?.let { slot ->
        AppPickerDialog(
            targetSlot = slot,
            apps = installedApps,
            onSelectApp = { selected ->
                onRemapSlot(slot, selected)
                remappingSlot = null
            },
            onDismiss = { remappingSlot = null },
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/launcher/AppDrawerSheet.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Swipe-up searchable monochrome app drawer overlay',
    content: `package com.nothingbento.suite.ui.launcher

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.nothingbento.suite.data.model.InstalledAppInfo
import com.nothingbento.suite.ui.components.MonochromeAppBadge
import com.nothingbento.suite.ui.theme.DeepBlack
import com.nothingbento.suite.ui.theme.DotMatrixFontFamily
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.PureWhite

@Composable
fun AppDrawerSheet(
    apps: List<InstalledAppInfo>,
    onLaunchApp: (InstalledAppInfo) -> Unit,
    onDismiss: () -> Unit,
) {
    var searchQuery by remember { mutableStateOf("") }
    val filtered = remember(searchQuery, apps) {
        val q = searchQuery.trim().lowercase()
        if (q.isEmpty()) apps else apps.filter { it.label.lowercase().contains(q) }
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(DeepBlack.copy(alpha = 0.96f))
                .safeDrawingPadding()
                .padding(20.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "ALL APPS",
                    fontFamily = DotMatrixFontFamily,
                    fontSize = 20.sp,
                    color = PureWhite,
                )
                TextButton(onClick = onDismiss) {
                    Text("Close", color = MutedGray)
                }
            }
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text("Search installed apps") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(modifier = Modifier.height(16.dp))
            LazyVerticalGrid(
                columns = GridCells.Fixed(4),
                verticalArrangement = Arrangement.spacedBy(18.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                items(filtered, key = { it.packageName }) { app ->
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { onLaunchApp(app) }
                            .padding(6.dp),
                    ) {
                        MonochromeAppBadge(
                            app = app,
                            badgeSize = 52.dp,
                            badgeBackground = MatteDark,
                            onClick = { onLaunchApp(app) },
                            onLongClick = { onLaunchApp(app) },
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = app.label,
                            fontSize = 11.sp,
                            color = PureWhite,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center,
                        )
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/launcher/FolderOverlayModal.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Expanded App Folder dialog showing all 6 monochrome shortcuts with labels and long-press remap',
    content: `package com.nothingbento.suite.ui.launcher

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.nothingbento.suite.data.model.BentoSlot
import com.nothingbento.suite.data.model.InstalledAppInfo
import com.nothingbento.suite.ui.components.MonochromeAppBadge
import com.nothingbento.suite.ui.theme.DeepBlack
import com.nothingbento.suite.ui.theme.DotMatrixFontFamily
import com.nothingbento.suite.ui.theme.HairlineBorder
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.PureWhite

@Composable
fun FolderOverlayModal(
    slots: List<BentoSlot>,
    resolveApp: (BentoSlot) -> InstalledAppInfo?,
    onLaunchSlot: (BentoSlot) -> Unit,
    onRemapSlot: (BentoSlot) -> Unit,
    onDismiss: () -> Unit,
) {
    Dialog(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(28.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(28.dp))
                .padding(22.dp)
        ) {
            Text(
                text = "ESSENTIALS",
                fontFamily = DotMatrixFontFamily,
                fontSize = 18.sp,
                color = PureWhite,
            )
            Spacer(modifier = Modifier.height(18.dp))
            slots.chunked(3).forEach { rowSlots ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                ) {
                    rowSlots.forEach { slot ->
                        val app = resolveApp(slot)
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            MonochromeAppBadge(
                                app = app,
                                badgeSize = 54.dp,
                                badgeBackground = DeepBlack,
                                onClick = { onLaunchSlot(slot) },
                                onLongClick = { onRemapSlot(slot) },
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = app?.label ?: "Assign",
                                fontSize = 11.sp,
                                color = MutedGray,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(16.dp))
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onDismiss) {
                    Text("Close", color = MutedGray)
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/launcher/QuickRecorderModal.kt',
    category: 'Launcher & Setup',
    language: 'kotlin',
    summary: 'Built-in MediaRecorder modal with RECORD_AUDIO runtime permission guard so recording never throws SecurityException',
    content: `package com.nothingbento.suite.ui.launcher

import android.Manifest
import android.content.pm.PackageManager
import android.media.MediaRecorder
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.core.content.ContextCompat
import com.nothingbento.suite.ui.theme.DotMatrixFontFamily
import com.nothingbento.suite.ui.theme.HairlineBorder
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.NothingRed
import com.nothingbento.suite.ui.theme.PureWhite
import kotlinx.coroutines.delay
import java.io.File

@Composable
fun QuickRecorderModal(onDismiss: () -> Unit) {
    val context = LocalContext.current
    var isRecording by remember { mutableStateOf(false) }
    var elapsedSec by remember { mutableIntStateOf(0) }
    var recorder by remember { mutableStateOf<MediaRecorder?>(null) }
    var permissionMessage by remember { mutableStateOf<String?>(null) }

    fun beginRecording() {
        val outDir = context.getExternalFilesDir("recordings") ?: context.cacheDir
        val outFile = File(outDir, "bento_memo_\${System.currentTimeMillis()}.m4a")
        val mr = MediaRecorder(context).apply {
            setAudioSource(MediaRecorder.AudioSource.MIC)
            setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            setOutputFile(outFile.absolutePath)
        }
        runCatching {
            mr.prepare()
            mr.start()
            recorder = mr
            elapsedSec = 0
            permissionMessage = null
            isRecording = true
        }.onFailure {
            runCatching { mr.release() }
            permissionMessage = "Unable to start microphone recording."
        }
    }

    val micPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            beginRecording()
        } else {
            permissionMessage = "Microphone permission is required to record memos."
        }
    }

    LaunchedEffect(isRecording) {
        if (isRecording) {
            while (isRecording) {
                delay(1000L)
                elapsedSec++
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            runCatching { recorder?.stop() }
            runCatching { recorder?.release() }
        }
    }

    Dialog(onDismissRequest = onDismiss) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(24.dp))
                .padding(24.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(NothingRed)
                )
                Spacer(modifier = Modifier.size(8.dp))
                Text("QUICK REC", fontFamily = DotMatrixFontFamily, fontSize = 18.sp, color = PureWhite)
            }
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "%02d:%02d".format(elapsedSec / 60, elapsedSec % 60),
                fontFamily = DotMatrixFontFamily,
                fontSize = 36.sp,
                color = PureWhite,
            )
            permissionMessage?.let { msg ->
                Spacer(modifier = Modifier.height(8.dp))
                Text(text = msg, fontSize = 12.sp, color = MutedGray)
            }
            Spacer(modifier = Modifier.height(18.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Button(
                    onClick = {
                        if (!isRecording) {
                            val hasMic = ContextCompat.checkSelfPermission(
                                context,
                                Manifest.permission.RECORD_AUDIO
                            ) == PackageManager.PERMISSION_GRANTED
                            if (hasMic) {
                                beginRecording()
                            } else {
                                micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                            }
                        } else {
                            runCatching { recorder?.stop() }
                            runCatching { recorder?.release() }
                            recorder = null
                            isRecording = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = NothingRed),
                ) {
                    Text(if (isRecording) "Stop" else "Start Recording", color = PureWhite)
                }
                TextButton(onClick = onDismiss) {
                    Text("Close", color = MutedGray)
                }
            }
        }
    }
}
`,
  },
];
