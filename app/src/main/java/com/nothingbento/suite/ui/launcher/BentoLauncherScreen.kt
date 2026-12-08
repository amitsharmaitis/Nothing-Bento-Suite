package com.nothingbento.suite.ui.launcher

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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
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
                    if (dragAmount < -35f) {
                        showAppDrawer = true
                    }
                }
            }
    ) {
        val w = maxWidth
        val h = maxHeight

        // Full-screen Bento Wallpaper with pre-baked curved panels & red pill
        Image(
            painter = painterResource(id = R.drawable.bento_wallpaper),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize(),
        )

        // 1. Top-Left: Dot-matrix Digital Clock (hh:mm + stacked DEL / AM-PM)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.05f, y = h * 0.115f)
                .width(w * 0.44f)
                .height(h * 0.085f),
        ) {
            Text(
                text = hhmm,
                fontFamily = DotMatrixFontFamily,
                fontSize = 40.sp,
                color = PureWhite,
            )
            Spacer(modifier = Modifier.width(8.dp))
            Column {
                Text(
                    text = weather.cityCode,
                    fontFamily = DotMatrixFontFamily,
                    fontSize = 13.sp,
                    color = PureWhite,
                )
                Text(
                    text = ampm,
                    fontFamily = DotMatrixFontFamily,
                    fontSize = 13.sp,
                    color = MutedGray,
                )
            }
        }

        // 2. Upper-Left: Custom Canvas Analog Clock
        AnalogClockCanvas(
            modifier = Modifier
                .offset(x = w * 0.05f, y = h * 0.21f)
                .size(w * 0.34f)
        )

        // 3. Middle-Left Pill: Red dot + REC dot-matrix label
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
            modifier = Modifier
                .offset(x = w * 0.05f, y = h * 0.378f)
                .width(w * 0.40f)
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
            )
        }

        // 4. Top-Right Stacked: Live Weather (Upper band + Lower band)
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.54f, y = h * 0.195f)
                .width(w * 0.42f)
                .height(h * 0.068f),
        ) {
            DotMatrixWeatherGlyph(
                kind = weather.conditionKind,
                modifier = Modifier.size(28.dp),
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = weather.conditionLabel,
                fontFamily = WeatherSansFontFamily,
                fontSize = 14.sp,
                color = PureWhite,
                fontWeight = FontWeight.Medium,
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
                text = "${weather.temperatureC}°",
                fontFamily = WeatherSansFontFamily,
                fontSize = 32.sp,
                fontWeight = FontWeight.SemiBold,
                color = PureWhite,
            )
            Spacer(modifier = Modifier.width(14.dp))
            Column {
                Text(
                    text = "^ ${weather.highC}°",
                    fontFamily = WeatherSansFontFamily,
                    fontSize = 12.sp,
                    color = PureWhite,
                )
                Text(
                    text = "v ${weather.lowC}°",
                    fontFamily = WeatherSansFontFamily,
                    fontSize = 12.sp,
                    color = MutedGray,
                )
            }
        }

        // 5. Middle-Right Card: Quote Widget (Tap to cycle)
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier
                .offset(x = w * 0.51f, y = h * 0.395f)
                .width(w * 0.45f)
                .height(h * 0.15f)
                .clip(RoundedCornerShape(22.dp))
                .background(MatteDark.copy(alpha = 0.88f))
                .clickable { onCycleQuote() }
                .padding(12.dp),
        ) {
            DotMatrixHeartLinkGlyph(modifier = Modifier.size(width = 30.dp, height = 22.dp))
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = quote.text,
                fontFamily = QuoteSerifFontFamily,
                fontSize = 11.sp,
                lineHeight = 14.sp,
                color = PureWhite,
                textAlign = TextAlign.Center,
                maxLines = 3,
            )
        }

        // 6. Lower-Left Rounded Zone: Enlarged 6-Icon App Folder around 4 center dots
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

        // 7. Lower-Center Red Pill: 2 Large Monochrome Shortcuts (Firefox, WhatsApp)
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

        // 8. Lower-Right Vertical Pill: 3 Quick Toggles (Wi-Fi, Mobile Data, DND)
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceEvenly,
            modifier = Modifier
                .offset(x = w * 0.72f, y = h * 0.575f)
                .width(w * 0.18f)
                .height(h * 0.255f),
        ) {
            // Wi-Fi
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

            // Mobile Data (Red Circle Highlight)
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

            // Do Not Disturb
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

        // 9. Pre-Dock Row (3 icons: Notes/Reader, Claude AI, ChatGPT)
        Row(
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .offset(x = w * 0.04f, y = h * 0.746f)
                .width(w * 0.63f)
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

        // 10. Bottom Dock (4 icons: Phone, Messages, Camera, Custom)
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
