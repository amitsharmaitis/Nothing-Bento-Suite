package com.nothingbento.suite.widgets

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
