package com.nothingbento.suite.ui.theme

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
