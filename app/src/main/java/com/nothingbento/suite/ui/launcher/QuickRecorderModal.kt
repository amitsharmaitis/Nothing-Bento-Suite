package com.nothingbento.suite.ui.launcher

import android.Manifest
import android.content.pm.PackageManager
import android.media.MediaRecorder
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.core.content.ContextCompat
import com.nothingbento.suite.ui.theme.DotMatrixFontFamily
import com.nothingbento.suite.ui.theme.HairlineBorder
import com.nothingbento.suite.ui.theme.MatteDark
import com.nothingbento.suite.ui.theme.MutedGray
import com.nothingbento.suite.ui.theme.NothingRed
import com.nothingbento.suite.ui.theme.PureWhite
import kotlinx.coroutines.delay
import java.io.File

@Composable
fun QuickRecorderModal(onDismiss: () -> Unit) {
    val context = LocalContext.current
    var isRecording by remember { mutableStateOf(false) }
    var elapsedSec by remember { mutableIntStateOf(0) }
    var recorder by remember { mutableStateOf<MediaRecorder?>(null) }
    var permissionMessage by remember { mutableStateOf<String?>(null) }

    fun beginRecording() {
        val outDir = context.getExternalFilesDir("recordings") ?: context.cacheDir
        val outFile = File(outDir, "bento_memo_${System.currentTimeMillis()}.m4a")
        val mr = MediaRecorder(context).apply {
            setAudioSource(MediaRecorder.AudioSource.MIC)
            setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            setOutputFile(outFile.absolutePath)
        }
        runCatching {
            mr.prepare()
            mr.start()
            recorder = mr
            elapsedSec = 0
            permissionMessage = null
            isRecording = true
        }.onFailure {
            runCatching { mr.release() }
            permissionMessage = "Unable to start microphone recording."
        }
    }

    val micPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            beginRecording()
        } else {
            permissionMessage = "Microphone permission is required to record memos."
        }
    }

    LaunchedEffect(isRecording) {
        if (isRecording) {
            while (isRecording) {
                delay(1000L)
                elapsedSec++
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            runCatching { recorder?.stop() }
            runCatching { recorder?.release() }
        }
    }

    Dialog(onDismissRequest = onDismiss) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(MatteDark)
                .border(1.dp, HairlineBorder, RoundedCornerShape(24.dp))
                .padding(24.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(NothingRed)
                )
                Spacer(modifier = Modifier.size(8.dp))
                Text("QUICK REC", fontFamily = DotMatrixFontFamily, fontSize = 18.sp, color = PureWhite)
            }
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "%02d:%02d".format(elapsedSec / 60, elapsedSec % 60),
                fontFamily = DotMatrixFontFamily,
                fontSize = 36.sp,
                color = PureWhite,
            )
            permissionMessage?.let { msg ->
                Spacer(modifier = Modifier.height(8.dp))
                Text(text = msg, fontSize = 12.sp, color = MutedGray)
            }
            Spacer(modifier = Modifier.height(18.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Button(
                    onClick = {
                        if (!isRecording) {
                            val hasMic = ContextCompat.checkSelfPermission(
                                context,
                                Manifest.permission.RECORD_AUDIO
                            ) == PackageManager.PERMISSION_GRANTED
                            if (hasMic) {
                                beginRecording()
                            } else {
                                micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                            }
                        } else {
                            runCatching { recorder?.stop() }
                            runCatching { recorder?.release() }
                            recorder = null
                            isRecording = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = NothingRed),
                ) {
                    Text(if (isRecording) "Stop" else "Start Recording", color = PureWhite)
                }
                TextButton(onClick = onDismiss) {
                    Text("Close", color = MutedGray)
                }
            }
        }
    }
}
