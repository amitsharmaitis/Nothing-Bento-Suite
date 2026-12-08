package com.nothingbento.suite.data.model

data class Quote(
    val id: String,
    val text: String,
    val attribution: String,
)

enum class BentoSlot(val storageKey: String, val defaultPackages: List<String>, val displayTitle: String) {
    FOLDER_0("folder_0", listOf("com.google.android.apps.bard", "com.google.android.googlequicksearchbox"), "Folder 1 (Gemini)"),
    FOLDER_1("folder_1", listOf("com.google.android.youtube"), "Folder 2 (YouTube)"),
    FOLDER_2("folder_2", listOf("com.google.android.apps.photos"), "Folder 3 (Photos)"),
    FOLDER_3("folder_3", listOf("com.nothing.soundrecorder", "com.google.android.apps.recorder"), "Folder 4 (Recorder)"),
    FOLDER_4("folder_4", listOf("com.google.android.gm"), "Folder 5 (Gmail)"),
    FOLDER_5("folder_5", listOf("com.spotify.music"), "Folder 6 (Spotify)"),
    RED_0("red_0", listOf("org.mozilla.firefox", "com.android.chrome"), "Red Pill Top (Firefox)"),
    RED_1("red_1", listOf("com.whatsapp"), "Red Pill Bottom (WhatsApp)"),
    PREDOCK_0("predock_0", listOf("com.nothing.notes", "com.google.android.keep"), "Pre-Dock 1 (Notes)"),
    PREDOCK_1("predock_1", listOf("com.anthropic.claude"), "Pre-Dock 2 (Claude AI)"),
    PREDOCK_2("predock_2", listOf("com.openai.chatgpt"), "Pre-Dock 3 (ChatGPT)"),
    DOCK_0("dock_0", listOf("com.google.android.dialer", "com.android.dialer"), "Dock 1 (Phone)"),
    DOCK_1("dock_1", listOf("com.google.android.apps.messaging", "com.android.mms"), "Dock 2 (Messages)"),
    DOCK_2("dock_2", listOf("com.nothing.camera", "com.android.camera2"), "Dock 3 (Camera)"),
    DOCK_3("dock_3", listOf("com.nothing.smartcenter", "com.android.settings"), "Dock 4 (Custom)"),
}
