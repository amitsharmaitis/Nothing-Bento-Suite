package com.nothingbento.suite.ui.components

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
