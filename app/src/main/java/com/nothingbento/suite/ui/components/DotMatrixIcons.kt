package com.nothingbento.suite.ui.components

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
