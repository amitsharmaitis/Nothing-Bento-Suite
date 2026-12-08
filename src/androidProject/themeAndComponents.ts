import { AndroidSourceFile } from './manifestAndGradle';

export const THEME_AND_COMPONENTS_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/theme/Color.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Nothing Bento color palette tokens (Matte Dark, Deep Black, Pure White, Nothing Red)',
    content: `package com.nothingbento.suite.ui.theme

import androidx.compose.ui.graphics.Color

val MatteDark = Color(0xFF1B1C1E)
val MatteSlate = Color(0xFF2B2E33)
val DeepBlack = Color(0xFF0F0F10)
val PureWhite = Color(0xFFFFFFFF)
val MutedGray = Color(0xFFA1A1AA)
val HairlineBorder = Color(0xFF2A2C30)
val NothingRed = Color(0xFFD71921)
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/theme/Type.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Typography pairing: DotGothic16 dot-matrix display, Serif quotes, SansSerif weather',
    content: `package com.nothingbento.suite.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.nothingbento.suite.R

// Place dotgothic16_regular.ttf inside app/src/main/res/font/
val DotMatrixFontFamily = FontFamily(
    Font(R.font.dotgothic16_regular, FontWeight.Normal)
)

val QuoteSerifFontFamily = FontFamily.Serif
val WeatherSansFontFamily = FontFamily.SansSerif

val BentoTypography = Typography(
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        color = PureWhite,
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        color = MutedGray,
    ),
)
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/theme/Theme.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Material 3 dark hardware theme for MainActivity and BentoHomeActivity',
    content: `package com.nothingbento.suite.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val BentoDarkColorScheme = darkColorScheme(
    primary = NothingRed,
    onPrimary = PureWhite,
    background = DeepBlack,
    onBackground = PureWhite,
    surface = MatteDark,
    onSurface = PureWhite,
    surfaceVariant = MatteSlate,
    onSurfaceVariant = MutedGray,
    outline = HairlineBorder,
)

@Composable
fun NothingBentoTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = BentoDarkColorScheme,
        typography = BentoTypography,
        content = content,
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/components/DotMatrixIcons.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Custom Canvas dot-matrix weather cloud/sun/rain and intertwined heart/link icons',
    content: `package com.nothingbento.suite.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import com.nothingbento.suite.data.model.WeatherConditionKind
import com.nothingbento.suite.ui.theme.NothingRed
import com.nothingbento.suite.ui.theme.PureWhite

@Composable
fun DotMatrixWeatherGlyph(
    kind: WeatherConditionKind,
    modifier: Modifier = Modifier,
) {
    Canvas(modifier = modifier) {
        val pattern: List<String> = when (kind) {
            WeatherConditionKind.CLEAR -> listOf(
                "..1..1..",
                ".1.11.1.",
                "..1111..",
                "11111111",
                "..1111..",
                ".1.11.1.",
                "..1..1..",
            )
            WeatherConditionKind.RAIN, WeatherConditionKind.STORM -> listOf(
                "...111..",
                "..11111.",
                ".1111111",
                "11111111",
                ".1.1.1.1",
                "1.1.1.1.",
            )
            else -> listOf(
                "...111..",
                "..11111.",
                ".1111111",
                "11111111",
                ".111111.",
            )
        }
        val rows = pattern.size
        val cols = pattern.first().length
        val cellW = size.width / cols
        val cellH = size.height / rows
        val radius = minOf(cellW, cellH) * 0.34f

        for (r in 0 until rows) {
            for (c in 0 until cols) {
                if (pattern[r][c] == '1') {
                    val color = if (kind == WeatherConditionKind.STORM && r >= rows - 2 && c % 2 == 0) {
                        NothingRed
                    } else {
                        PureWhite
                    }
                    drawCircle(
                        color = color,
                        radius = radius,
                        center = Offset((c + 0.5f) * cellW, (r + 0.5f) * cellH),
                    )
                }
            }
        }
    }
}

@Composable
fun DotMatrixHeartLinkGlyph(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        // Intertwined heart/link motif: '1' = white dot, 'R' = Nothing Red accent dot
        val matrix = listOf(
            ".11..11.",
            "1..11..1",
            "1..RR..1",
            ".1R..R1.",
            "..1111..",
            "...11...",
        )
        val rows = matrix.size
        val cols = matrix.first().length
        val cellW = size.width / cols
        val cellH = size.height / rows
        val radius = minOf(cellW, cellH) * 0.36f

        for (r in 0 until rows) {
            for (c in 0 until cols) {
                val ch = matrix[r][c]
                if (ch == '1' || ch == 'R') {
                    drawCircle(
                        color = if (ch == 'R') NothingRed else Color.White,
                        radius = radius,
                        center = Offset((c + 0.5f) * cellW, (r + 0.5f) * cellH),
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/components/AnalogClockCanvas.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Custom Compose Canvas analog clock with 60 white ticks, white hands, and red second hand with tip dot',
    content: `package com.nothingbento.suite.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import com.nothingbento.suite.ui.theme.NothingRed
import com.nothingbento.suite.ui.theme.PureWhite
import kotlinx.coroutines.delay
import java.util.Calendar
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun AnalogClockCanvas(modifier: Modifier = Modifier) {
    var nowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    LaunchedEffect(Unit) {
        while (true) {
            nowMs = System.currentTimeMillis()
            delay(50L)
        }
    }

    Canvas(modifier = modifier) {
        val center = Offset(size.width / 2f, size.height / 2f)
        val radius = minOf(size.width, size.height) / 2f

        // 1. Matte translucent dial disc
        drawCircle(
            color = Color(0xCC1B1C1E),
            radius = radius,
            center = center,
        )

        // 2. 60 white minute/hour ticks
        for (tick in 0 until 60) {
            val angleRad = (tick * 6.0 - 90.0) * (PI / 180.0)
            val isMajor = tick % 5 == 0
            val outerR = radius * 0.90f
            val innerR = radius * (if (isMajor) 0.78f else 0.84f)
            drawLine(
                color = PureWhite.copy(alpha = if (isMajor) 0.95f else 0.42f),
                start = Offset(
                    center.x + (cos(angleRad) * innerR).toFloat(),
                    center.y + (sin(angleRad) * innerR).toFloat()
                ),
                end = Offset(
                    center.x + (cos(angleRad) * outerR).toFloat(),
                    center.y + (sin(angleRad) * outerR).toFloat()
                ),
                strokeWidth = if (isMajor) 2.6f else 1.4f,
                cap = StrokeCap.Round,
            )
        }

        val cal = Calendar.getInstance().apply { timeInMillis = nowMs }
        val seconds = cal.get(Calendar.SECOND) + cal.get(Calendar.MILLISECOND) / 1000f
        val minutes = cal.get(Calendar.MINUTE) + seconds / 60f
        val hours = (cal.get(Calendar.HOUR) % 12) + minutes / 60f

        // Hour hand
        val hourAngle = (hours * 30.0 - 90.0) * (PI / 180.0)
        drawLine(
            color = PureWhite,
            start = center,
            end = Offset(
                center.x + (cos(hourAngle) * radius * 0.48f).toFloat(),
                center.y + (sin(hourAngle) * radius * 0.48f).toFloat()
            ),
            strokeWidth = radius * 0.085f,
            cap = StrokeCap.Round,
        )

        // Minute hand
        val minAngle = (minutes * 6.0 - 90.0) * (PI / 180.0)
        drawLine(
            color = PureWhite,
            start = center,
            end = Offset(
                center.x + (cos(minAngle) * radius * 0.68f).toFloat(),
                center.y + (sin(minAngle) * radius * 0.68f).toFloat()
            ),
            strokeWidth = radius * 0.055f,
            cap = StrokeCap.Round,
        )

        // Live Nothing Red second hand + dot near tip
        val secAngle = (seconds * 6.0 - 90.0) * (PI / 180.0)
        val secEnd = Offset(
            center.x + (cos(secAngle) * radius * 0.74f).toFloat(),
            center.y + (sin(secAngle) * radius * 0.74f).toFloat()
        )
        drawLine(
            color = NothingRed,
            start = center,
            end = secEnd,
            strokeWidth = 2.2f,
            cap = StrokeCap.Round,
        )
        drawCircle(
            color = NothingRed,
            radius = radius * 0.06f,
            center = Offset(
                center.x + (cos(secAngle) * radius * 0.64f).toFloat(),
                center.y + (sin(secAngle) * radius * 0.64f).toFloat()
            ),
        )
        drawCircle(
            color = PureWhite,
            radius = radius * 0.045f,
            center = center,
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/components/MonochromeAppIcon.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Monochrome/grayscale circular app badge supporting tap launch and long-press remapping',
    content: `package com.nothingbento.suite.ui.components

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
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/ui/components/AppPickerDialog.kt',
    category: 'Theme & UI',
    language: 'kotlin',
    summary: 'Searchable fallback app picker modal for missing packages or long-press slot remapping',
    content: `package com.nothingbento.suite.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.nothingbento.suite.data.model.BentoSlot
import com.nothingbento.suite.data.model.InstalledAppInfo
import com.nothingbento.suite.ui.theme.DeepBlack
import com.nothingbento.suite.ui.theme.HairlineBorder
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.PureWhite

@Composable
fun AppPickerDialog(
    targetSlot: BentoSlot,
    apps: List<InstalledAppInfo>,
    onSelectApp: (InstalledAppInfo) -> Unit,
    onDismiss: () -> Unit,
) {
    var query by remember { mutableStateOf("") }
    val filtered = remember(query, apps) {
        val q = query.trim().lowercase()
        if (q.isEmpty()) apps
        else apps.filter {
            it.label.lowercase().contains(q) || it.packageName.lowercase().contains(q)
        }
    }

    Dialog(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(24.dp))
                .padding(20.dp)
        ) {
            Text(
                text = "Assign \${targetSlot.displayTitle}",
                fontSize = 17.sp,
                fontWeight = FontWeight.SemiBold,
                color = PureWhite,
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Select an installed app to bind to this slot.",
                fontSize = 13.sp,
                color = MutedGray,
            )
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("Search apps...") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(modifier = Modifier.height(12.dp))
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.heightIn(max = 320.dp),
            ) {
                items(filtered, key = { it.packageName }) { app ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(DeepBlack)
                            .clickable { onSelectApp(app) }
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                    ) {
                        MonochromeAppBadge(
                            app = app,
                            badgeSize = 36.dp,
                            onClick = { onSelectApp(app) },
                            onLongClick = { onSelectApp(app) },
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text(text = app.label, color = PureWhite, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                            Text(text = app.packageName, color = MutedGray, fontSize = 11.sp)
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                TextButton(onClick = onDismiss) {
                    Text("Cancel", color = MutedGray)
                }
            }
        }
    }
}
`,
  },
];
