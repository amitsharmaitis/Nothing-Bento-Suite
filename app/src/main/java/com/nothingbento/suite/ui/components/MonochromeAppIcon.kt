package com.nothingbento.suite.ui.components

import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.drawable.Drawable
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.graphics.drawable.toBitmap
import com.nothingbento.suite.data.model.InstalledAppInfo
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.PureWhite

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun MonochromeAppBadge(
    app: InstalledAppInfo?,
    fallbackIcon: ImageVector? = null,
    badgeSize: Dp = 46.dp,
    badgeBackground: Color = MatteDark,
    onClick: () -> Unit,
    onLongClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val grayscaleBitmap = remember(app?.packageName, app?.icon != null) {
        app?.icon?.let { drawable -> drawableToMonochromeBitmap(drawable) }
    }

    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(badgeSize)
            .clip(CircleShape)
            .background(badgeBackground)
            .border(1.dp, PureWhite.copy(alpha = 0.08f), CircleShape)
            .combinedClickable(
                onClick = onClick,
                onLongClick = onLongClick,
            )
    ) {
        when {
            grayscaleBitmap != null -> {
                Image(
                    bitmap = grayscaleBitmap.asImageBitmap(),
                    contentDescription = app?.label ?: "App Shortcut",
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(10.dp)
                )
            }
            fallbackIcon != null -> {
                Icon(
                    imageVector = fallbackIcon,
                    contentDescription = app?.label ?: "Shortcut",
                    tint = PureWhite,
                    modifier = Modifier.size(badgeSize * 0.46f),
                )
            }
            else -> {
                Icon(
                    imageVector = Icons.Rounded.Add,
                    contentDescription = "Assign App",
                    tint = PureWhite.copy(alpha = 0.65f),
                    modifier = Modifier.size(badgeSize * 0.44f),
                )
            }
        }
    }
}

private fun drawableToMonochromeBitmap(drawable: Drawable): android.graphics.Bitmap? {
    return runCatching {
        val bitmap = drawable.toBitmap(width = 96, height = 96)
        val output = android.graphics.Bitmap.createBitmap(96, 96, android.graphics.Bitmap.Config.ARGB_8888)
        val canvas = android.graphics.Canvas(output)
        val matrix = ColorMatrix().apply { setSaturation(0f) }
        val paint = android.graphics.Paint().apply {
            colorFilter = ColorMatrixColorFilter(matrix)
            isAntiAlias = true
        }
        canvas.drawBitmap(bitmap, 0f, 0f, paint)
        output
    }.getOrNull()
}
