package com.example.ultimatemusicplayer.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
    primary = HiFiAmber,
    onPrimary = Color.Black,
    secondary = HiFiCyan,
    onSecondary = Color.Black,
    background = HiFiBackground,
    surface = HiFiSurface,
    surfaceVariant = HiFiSurfaceVariant,
    onBackground = HiFiTextPrimary,
    onSurface = HiFiTextPrimary,
    onSurfaceVariant = HiFiTextSecondary
)

@Composable
fun UltimateMusicPlayerTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = DarkColorScheme,
        content = content
    )
}
