package com.nothingbento.suite.widgets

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
