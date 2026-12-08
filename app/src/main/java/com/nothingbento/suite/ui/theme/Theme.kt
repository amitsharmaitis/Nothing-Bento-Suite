package com.nothingbento.suite.ui.theme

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
