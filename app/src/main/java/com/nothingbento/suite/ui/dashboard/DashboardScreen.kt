package com.nothingbento.suite.ui.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.HorizontalDivider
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
    autoApplyWallpaper: Boolean,
    hasLocationPermission: Boolean,
    hasDndPolicyAccess: Boolean,
    onToggleAutoApplyWallpaper: (Boolean) -> Unit,
    onToggleFullBentoMode: (Boolean) -> Unit,
    onApplyWallpaperClick: () -> Unit,
    onPinWidgetClick: (Class<*>) -> Unit,
    onRequestLocationPermission: () -> Unit,
    onRequestDndPermission: () -> Unit,
    onRefreshPermissions: () -> Unit,
    widgetEntries: List<Pair<String, Class<*>>>,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DeepBlack)
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Column {
            Text(
                text = "NOTHING BENTO SUITE",
                fontFamily = DotMatrixFontFamily,
                fontSize = 24.sp,
                color = PureWhite,
            )
            Text(
                text = "Hybrid Custom Launcher & Stock Nothing Widget Pack",
                fontSize = 13.sp,
                color = MutedGray,
            )
        }

        // Mode A: 1-Click Full Bento Mode Card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(22.dp))
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "1-Click Full Bento Mode",
                        fontSize = 17.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = PureWhite,
                    )
                    Text(
                        text = if (isBentoModeEnabled && isDefaultHomeHeld) "Active as Default Home"
                        else if (isBentoModeEnabled) "Enabled — select as Default Home"
                        else "Off — using stock Nothing Launcher",
                        fontSize = 12.sp,
                        color = if (isBentoModeEnabled) PureWhite else MutedGray,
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

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    checked = autoApplyWallpaper,
                    onCheckedChange = onToggleAutoApplyWallpaper,
                )
                Text(
                    text = "Auto-apply Bento wallpaper when enabling Mode A",
                    fontSize = 13.sp,
                    color = MutedGray,
                )
            }
        }

        // Mode B: Stock Nothing Launcher Mode
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(22.dp))
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "Stock Nothing Launcher Mode",
                fontSize = 17.sp,
                fontWeight = FontWeight.SemiBold,
                color = PureWhite,
            )
            Button(
                onClick = onApplyWallpaperClick,
                colors = ButtonDefaults.buttonColors(containerColor = NothingRed),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Apply Bento Wallpaper (1-Click)", color = PureWhite)
            }

            HorizontalDivider(color = HairlineBorder)

            widgetEntries.forEach { (title, clazz) ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(text = title, fontSize = 14.sp, color = PureWhite)
                    OutlinedButton(onClick = { onPinWidgetClick(clazz) }) {
                        Text("Pin Widget", fontSize = 12.sp, color = PureWhite)
                    }
                }
            }

            Spacer(modifier = Modifier.height(4.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(DeepBlack)
                    .padding(14.dp)
            ) {
                Text(
                    text = "Nothing 4x5 Grid Placement Guide: Row 1 (Clock 2x1 Left, Weather 2x1 Right) · Row 2 (Analog 2x2 Left, Weather 2x1 Right) · Row 3 (REC 2x1 Left, Quote 2x2 Right).",
                    fontSize = 12.sp,
                    color = MutedGray,
                )
            }
        }

        // Permissions Card
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(22.dp))
                .padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Permissions", fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = PureWhite)
                OutlinedButton(onClick = onRefreshPermissions) {
                    Text("Refresh", fontSize = 12.sp, color = PureWhite)
                }
            }

            PermissionRow(
                title = "Location (Live Open-Meteo Weather)",
                granted = hasLocationPermission,
                onAction = onRequestLocationPermission,
            )
            PermissionRow(
                title = "Do Not Disturb Policy Access",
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
                text = if (granted) "Granted" else "Action required",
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
