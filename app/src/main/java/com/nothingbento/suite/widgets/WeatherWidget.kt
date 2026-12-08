package com.nothingbento.suite.widgets

import android.content.Context
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.LocalSize
import androidx.glance.action.ActionParameters
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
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
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.nothingbento.suite.BentoSuiteApplication
import com.nothingbento.suite.data.model.WeatherSnapshot

class WeatherWidget : GlanceAppWidget() {

    override val sizeMode: SizeMode = SizeMode.Responsive(
        setOf(DpSize(140.dp, 64.dp), DpSize(140.dp, 140.dp))
    )

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val app = context.applicationContext as BentoSuiteApplication
        provideContent {
            val weather by app.weatherRepository.weatherFlow.collectAsState(initial = WeatherSnapshot())
            val size = LocalSize.current
            val isCompact2x1 = size.height < 100.dp

            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .cornerRadius(24.dp)
                    .background(ColorProvider(Color(0xE61B1C1E)))
                    .clickable(actionRunCallback<RefreshWeatherWidgetAction>())
                    .padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "${weather.temperatureC}°",
                        style = TextStyle(
                            color = ColorProvider(Color.White),
                            fontSize = if (isCompact2x1) 26.sp else 34.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    )
                    Spacer(modifier = GlanceModifier.width(10.dp))
                    Column {
                        Text(
                            text = "^ ${weather.highC}°",
                            style = TextStyle(color = ColorProvider(Color.White), fontSize = 11.sp),
                        )
                        Text(
                            text = "v ${weather.lowC}°",
                            style = TextStyle(color = ColorProvider(Color(0xFFA1A1AA)), fontSize = 11.sp),
                        )
                    }
                }
                if (!isCompact2x1) {
                    Spacer(modifier = GlanceModifier.height(8.dp))
                    Text(
                        text = "${weather.cityCode} · ${weather.conditionLabel}",
                        style = TextStyle(color = ColorProvider(Color(0xFFA1A1AA)), fontSize = 12.sp),
                    )
                }
            }
        }
    }
}

class RefreshWeatherWidgetAction : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val app = context.applicationContext as BentoSuiteApplication
        app.weatherRepository.refreshWeather()
        WeatherWidget().update(context, glanceId)
    }
}

class WeatherWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = WeatherWidget()
}
