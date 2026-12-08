package com.nothingbento.suite.data.apps

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.provider.MediaStore
import com.nothingbento.suite.data.model.BentoSlot
import com.nothingbento.suite.data.model.InstalledAppInfo
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class InstalledAppsManager(private val context: Context) {

    private val pm: PackageManager = context.packageManager

    suspend fun loadLaunchableApps(): List<InstalledAppInfo> = withContext(Dispatchers.IO) {
        val mainIntent = Intent(Intent.ACTION_MAIN, null).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolved: List<ResolveInfo> = pm.queryIntentActivities(
            mainIntent,
            PackageManager.ResolveInfoFlags.of(0L)
        )
        resolved
            .distinctBy { it.activityInfo.packageName }
            .filter { it.activityInfo.packageName != context.packageName }
            .map { info ->
                InstalledAppInfo(
                    packageName = info.activityInfo.packageName,
                    label = info.loadLabel(pm).toString(),
                    icon = runCatching { info.loadIcon(pm) }.getOrNull(),
                )
            }
            .sortedBy { it.label.lowercase() }
    }

    fun resolveSlotApp(
        slot: BentoSlot,
        overrides: Map<BentoSlot, String>,
        installedApps: List<InstalledAppInfo>,
    ): InstalledAppInfo? {
        val overridePkg = overrides[slot]
        if (overridePkg != null) {
            installedApps.firstOrNull { it.packageName == overridePkg }?.let { return it }
        }
        for (candidate in slot.defaultPackages) {
            installedApps.firstOrNull { it.packageName == candidate }?.let { return it }
        }
        return null
    }

    fun launchPackage(packageName: String): Boolean {
        val intent = pm.getLaunchIntentForPackage(packageName) ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return runCatching {
            context.startActivity(intent)
            true
        }.getOrDefault(false)
    }

    fun launchSystemVoiceRecorder(): Boolean {
        val recorderIntent = Intent(MediaStore.Audio.Media.RECORD_SOUND_ACTION).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (recorderIntent.resolveActivity(pm) != null) {
            return runCatching {
                context.startActivity(recorderIntent)
                true
            }.getOrDefault(false)
        }
        return false
    }
}
