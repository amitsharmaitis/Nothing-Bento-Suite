import { AndroidSourceFile } from './manifestAndGradle';

export const MODE_B_WIDGETS_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/DigitalClockWidget.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Mode B Widget 1 (2x1): Glance Digital World Clock widget with city switcher',
    content: `package com.nothingbento.suite.widgets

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
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/AnalogClockBitmapRenderer.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Canvas Bitmap renderer for Mode B Analog Clock RemoteViews widget',
    content: `package com.nothingbento.suite.widgets

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import java.util.Calendar
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

object AnalogClockBitmapRenderer {

    fun render(sizePx: Int = 380): Bitmap {
        val bitmap = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val cx = sizePx / 2f
        val cy = sizePx / 2f
        val radius = sizePx / 2f - 8f

        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(230, 27, 28, 30)
            style = Paint.Style.FILL
        }
        canvas.drawCircle(cx, cy, radius, bgPaint)

        val tickPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            strokeCap = Paint.Cap.ROUND
        }
        for (i in 0 until 60) {
            val angle = (i * 6.0 - 90.0) * (PI / 180.0)
            val isMajor = i % 5 == 0
            tickPaint.color = if (isMajor) Color.WHITE else Color.argb(115, 255, 255, 255)
            tickPaint.strokeWidth = if (isMajor) 4f else 2f
            val rOuter = radius * 0.90f
            val rInner = radius * (if (isMajor) 0.78f else 0.84f)
            canvas.drawLine(
                cx + (cos(angle) * rInner).toFloat(),
                cy + (sin(angle) * rInner).toFloat(),
                cx + (cos(angle) * rOuter).toFloat(),
                cy + (sin(angle) * rOuter).toFloat(),
                tickPaint
            )
        }

        val cal = Calendar.getInstance()
        val sec = cal.get(Calendar.SECOND).toFloat()
        val min = cal.get(Calendar.MINUTE) + sec / 60f
        val hr = (cal.get(Calendar.HOUR) % 12) + min / 60f

        val handPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            strokeCap = Paint.Cap.ROUND
        }

        val hrAngle = (hr * 30.0 - 90.0) * (PI / 180.0)
        handPaint.strokeWidth = radius * 0.085f
        canvas.drawLine(
            cx, cy,
            cx + (cos(hrAngle) * radius * 0.48f).toFloat(),
            cy + (sin(hrAngle) * radius * 0.48f).toFloat(),
            handPaint
        )

        val minAngle = (min * 6.0 - 90.0) * (PI / 180.0)
        handPaint.strokeWidth = radius * 0.055f
        canvas.drawLine(
            cx, cy,
            cx + (cos(minAngle) * radius * 0.68f).toFloat(),
            cy + (sin(minAngle) * radius * 0.68f).toFloat(),
            handPaint
        )

        val redPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#D71921")
            strokeWidth = 3f
            strokeCap = Paint.Cap.ROUND
        }
        val secAngle = (sec * 6.0 - 90.0) * (PI / 180.0)
        canvas.drawLine(
            cx, cy,
            cx + (cos(secAngle) * radius * 0.74f).toFloat(),
            cy + (sin(secAngle) * radius * 0.74f).toFloat(),
            redPaint
        )
        canvas.drawCircle(
            cx + (cos(secAngle) * radius * 0.64f).toFloat(),
            cy + (sin(secAngle) * radius * 0.64f).toFloat(),
            radius * 0.06f,
            redPaint
        )

        return bitmap
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/AnalogClockWidget.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Mode B Widget 2 (2x2): AppWidgetProvider rendering AnalogClockBitmapRenderer into RemoteViews',
    content: `package com.nothingbento.suite.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.provider.AlarmClock
import android.widget.RemoteViews
import com.nothingbento.suite.R

class AnalogClockWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        val bitmap = AnalogClockBitmapRenderer.render()
        val launchClockIntent = Intent(AlarmClock.ACTION_SHOW_ALARMS).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            102,
            launchClockIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        appWidgetIds.forEach { widgetId ->
            val views = RemoteViews(context.packageName, R.layout.widget_analog_clock).apply {
                setImageViewBitmap(R.id.analog_clock_image, bitmap)
                setOnClickPendingIntent(R.id.analog_clock_root, pendingIntent)
            }
            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/QuickRecWidget.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Mode B Widget 3 (2x1): Glance Quick REC shortcut widget opening sound recorder',
    content: `package com.nothingbento.suite.widgets

import android.content.Context
import android.content.Intent
import android.provider.MediaStore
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
import androidx.glance.layout.Box
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontFamily
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.nothingbento.suite.MainActivity

class QuickRecWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            Row(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .cornerRadius(28.dp)
                    .background(ColorProvider(Color(0xE61B1C1E)))
                    .clickable(actionRunCallback<OpenRecorderAction>())
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Box(
                    modifier = GlanceModifier
                        .size(12.dp)
                        .cornerRadius(6.dp)
                        .background(ColorProvider(Color(0xFFD71921)))
                ) {}
                Spacer(modifier = GlanceModifier.width(10.dp))
                Text(
                    text = "REC",
                    style = TextStyle(
                        color = ColorProvider(Color.White),
                        fontSize = 22.sp,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                    )
                )
            }
        }
    }
}

class OpenRecorderAction : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val intent = Intent(MediaStore.Audio.Media.RECORD_SOUND_ACTION).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (intent.resolveActivity(context.packageManager) != null) {
            context.startActivity(intent)
        } else {
            context.startActivity(Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }
    }
}

class QuickRecWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = QuickRecWidget()
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/WeatherWidget.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Mode B Widget 4 (2x2 & 2x1): SizeMode.Exact responsive Glance Live Weather widget using shared WeatherRepository',
    content: `package com.nothingbento.suite.widgets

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
                        text = "\${weather.temperatureC}°",
                        style = TextStyle(
                            color = ColorProvider(Color.White),
                            fontSize = if (isCompact2x1) 26.sp else 34.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    )
                    Spacer(modifier = GlanceModifier.width(10.dp))
                    Column {
                        Text(
                            text = "^ \${weather.highC}°",
                            style = TextStyle(color = ColorProvider(Color.White), fontSize = 11.sp),
                        )
                        Text(
                            text = "v \${weather.lowC}°",
                            style = TextStyle(color = ColorProvider(Color(0xFFA1A1AA)), fontSize = 11.sp),
                        )
                    }
                }
                if (!isCompact2x1) {
                    Spacer(modifier = GlanceModifier.height(8.dp))
                    Text(
                        text = "\${weather.cityCode} · \${weather.conditionLabel}",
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
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/QuoteWidget.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Mode B Widget 5 (2x2): Glance Quote / Fortune widget sharing QuoteRepository with tap-to-cycle',
    content: `package com.nothingbento.suite.widgets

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
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontFamily
import androidx.glance.text.Text
import androidx.glance.text.TextAlign
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.nothingbento.suite.BentoSuiteApplication

class QuoteWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val app = context.applicationContext as BentoSuiteApplication
        provideContent {
            val quote by app.quoteRepository.currentQuote.collectAsState(initial = app.quoteRepository.quotes.first())

            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .cornerRadius(24.dp)
                    .background(ColorProvider(Color(0xE61B1C1E)))
                    .clickable(actionRunCallback<CycleQuoteWidgetAction>())
                    .padding(14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(
                    text = "● ●",
                    style = TextStyle(color = ColorProvider(Color(0xFFD71921)), fontSize = 10.sp),
                )
                Spacer(modifier = GlanceModifier.height(6.dp))
                Text(
                    text = quote.text,
                    style = TextStyle(
                        color = ColorProvider(Color.White),
                        fontSize = 12.sp,
                        fontFamily = FontFamily.Serif,
                        textAlign = TextAlign.Center,
                    )
                )
            }
        }
    }
}

class CycleQuoteWidgetAction : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val app = context.applicationContext as BentoSuiteApplication
        app.quoteRepository.cycleNextQuote()
        QuoteWidget().update(context, glanceId)
    }
}

class QuoteWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = QuoteWidget()
}
`,
  },
  {
    path: 'app/src/main/java/com/nothingbento/suite/widgets/WidgetUpdateHelper.kt',
    category: 'Mode B Widgets',
    language: 'kotlin',
    summary: 'Helper refreshing all Glance widgets and AnalogClockWidgetProvider after WorkManager sync',
    content: `package com.nothingbento.suite.widgets

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import androidx.glance.appwidget.updateAll

object WidgetUpdateHelper {
    suspend fun refreshAllWidgets(context: Context) {
        DigitalClockWidget().updateAll(context)
        WeatherWidget().updateAll(context)
        QuoteWidget().updateAll(context)
        QuickRecWidget().updateAll(context)

        val manager = AppWidgetManager.getInstance(context)
        val ids = manager.getAppWidgetIds(ComponentName(context, AnalogClockWidgetProvider::class.java))
        if (ids.isNotEmpty()) {
            val intent = Intent(context, AnalogClockWidgetProvider::class.java).apply {
                action = AppWidgetManager.ACTION_APPWIDGET_UPDATE
                putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
            }
            context.sendBroadcast(intent)
        }
    }
}
`,
  },
];
