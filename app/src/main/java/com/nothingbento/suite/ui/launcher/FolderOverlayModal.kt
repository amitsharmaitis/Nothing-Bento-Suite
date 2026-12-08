package com.nothingbento.suite.ui.launcher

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
