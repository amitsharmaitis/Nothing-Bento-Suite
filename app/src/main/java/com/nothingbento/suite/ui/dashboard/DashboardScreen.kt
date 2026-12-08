package com.nothingbento.suite.ui.dashboard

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
