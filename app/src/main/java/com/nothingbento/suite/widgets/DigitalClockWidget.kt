package com.nothingbento.suite.widgets

import android.content.Context
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.ActionParameters
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontFamily
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.nothingbento.suite.BentoSuiteApplication
import kotlinx.coroutines.flow.first
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

class DigitalClockWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val app = context.applicationContext as BentoSuiteApplication
        provideContent {
            val cityCode by app.preferencesRepository.clockCityCode.collectAsState(initial = "DEL")
            val tzId = when (cityCode) {
                "LON" -> "Europe/London"
                "NYC" -> "America/New_York"
                "TYO" -> "Asia/Tokyo"
                else -> "Asia/Kolkata"
            }
            val now = Date()
            val hhmm = SimpleDateFormat("hh:mm", Locale.US).apply { timeZone = TimeZone.getTimeZone(tzId) }.format(now)
            val ampm = SimpleDateFormat("a", Locale.US).apply { timeZone = TimeZone.getTimeZone(tzId) }.format(now).uppercase(Locale.US)

            Row(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .cornerRadius(24.dp)
                    .background(ColorProvider(Color(0xE61B1C1E)))
                    .clickable(actionRunCallback<CycleWorldClockCityAction>())
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = hhmm,
                    style = TextStyle(
                        color = ColorProvider(Color.White),
                        fontSize = 34.sp,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                    )
                )
                Spacer(modifier = GlanceModifier.width(10.dp))
                Column {
                    Text(
                        text = cityCode,
                        style = TextStyle(color = ColorProvider(Color.White), fontSize = 13.sp, fontFamily = FontFamily.Monospace),
                    )
                    Text(
                        text = ampm,
                        style = TextStyle(color = ColorProvider(Color(0xFFA1A1AA)), fontSize = 12.sp, fontFamily = FontFamily.Monospace),
                    )
                }
            }
        }
    }
}

class CycleWorldClockCityAction : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val app = context.applicationContext as BentoSuiteApplication
        val order = listOf("DEL", "LON", "NYC", "TYO")
        val current = app.preferencesRepository.clockCityCode.first()
        val next = order[(order.indexOf(current) + 1) % order.size]
        app.preferencesRepository.setClockCityCode(next)
        DigitalClockWidget().update(context, glanceId)
    }
}

class DigitalClockWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = DigitalClockWidget()
}
