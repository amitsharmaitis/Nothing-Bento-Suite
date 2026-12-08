export interface AndroidSourceFile {
  path: string;
  category: 'Manifest & Gradle' | 'Shared Data' | 'Theme & UI' | 'Mode A Launcher' | 'Mode B Widgets' | 'Resources & XML';
  language: 'kotlin' | 'xml' | 'toml' | 'gradle' | 'markdown' | 'proguard';
  summary: string;
  content: string;
}

export const MANIFEST_AND_GRADLE_FILES: AndroidSourceFile[] = [
  {
    path: '.github/workflows/android-build.yml',
    category: 'Manifest & Gradle',
    language: 'markdown',
    summary: 'GitHub Actions workflow that builds app-debug.apk without the deprecated SDK tools package',
    content: `name: Build Nothing Bento Suite APK

on:
  push:
    branches: [ "main", "master" ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"

      - name: Setup Android SDK
        run: |
          SDK_MANAGER="\${ANDROID_HOME:-/usr/local/lib/android/sdk}/cmdline-tools/latest/bin/sdkmanager"
          yes | "$SDK_MANAGER" --licenses >/dev/null || true
          "$SDK_MANAGER" "platform-tools" "platforms;android-35" "build-tools;35.0.0"

      - name: Download DotGothic16 font if missing
        run: |
          mkdir -p app/src/main/res/font
          if [ ! -f app/src/main/res/font/dotgothic16_regular.ttf ]; then
            curl -fsSL -o app/src/main/res/font/dotgothic16_regular.ttf \\
              https://github.com/google/fonts/raw/main/ofl/dotgothic16/DotGothic16-Regular.ttf
          fi

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.10.2"

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon

      - name: Build Release APK
        run: gradle assembleRelease --no-daemon

      - name: Build Release AAB
        run: gradle bundleRelease --no-daemon

      - name: Upload APK and AAB
        uses: actions/upload-artifact@v4
        with:
          name: NothingBentoSuite-Android-Build
          path: |
            app/build/outputs/apk/**/*.apk
            app/build/outputs/bundle/**/*.aab
          if-no-files-found: error
          retention-days: 14
`,
  },
  {
    path: 'gradle.properties',
    category: 'Manifest & Gradle',
    language: 'toml',
    summary: 'Required AndroidX and JVM memory configuration for Gradle builds',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'settings.gradle.kts',
    category: 'Manifest & Gradle',
    language: 'gradle',
    summary: 'Root Gradle settings with Google, MavenCentral, and module declaration',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "NothingBentoSuite"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    category: 'Manifest & Gradle',
    language: 'gradle',
    summary: 'Top-level Gradle plugin aliases',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
}
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    category: 'Manifest & Gradle',
    language: 'toml',
    summary: 'Version catalog for Compose, Glance, DataStore, WorkManager, Location & Serialization',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.1.0"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
glance = "1.1.1"
datastore = "1.1.1"
workManager = "2.10.0"
playServicesLocation = "21.3.0"
kotlinxSerializationJson = "1.7.3"
coroutinesPlayServices = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-glance-appwidget = { group = "androidx.glance", name = "glance-appwidget", version.ref = "glance" }
androidx-glance-material3 = { group = "androidx.glance", name = "glance-material3", version.ref = "glance" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastore" }
androidx-work-runtime-ktx = { group = "androidx.work", name = "work-runtime-ktx", version.ref = "workManager" }
google-play-services-location = { group = "com.google.android.gms", name = "play-services-location", version.ref = "playServicesLocation" }
kotlinx-coroutines-play-services = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-play-services", version.ref = "coroutinesPlayServices" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "kotlinxSerializationJson" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
`,
  },
  {
    path: 'app/build.gradle.kts',
    category: 'Manifest & Gradle',
    language: 'gradle',
    summary: 'App module Gradle config targeting Android 14/15 (SDK 34-35) with Glance & Compose',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

android {
    namespace = "com.nothingbento.suite"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.nothingbento.suite"
        minSdk = 34
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)

    // Jetpack Glance AppWidgets (Mode B)
    implementation(libs.androidx.glance.appwidget)
    implementation(libs.androidx.glance.material3)

    // Persistence, Periodic Sync, Location & JSON
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.androidx.work.runtime.ktx)
    implementation(libs.google.play.services.location)
    implementation(libs.kotlinx.coroutines.play.services)
    implementation(libs.kotlinx.serialization.json)
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    category: 'Manifest & Gradle',
    language: 'proguard',
    summary: 'Keep rules for Kotlinx Serialization Open-Meteo DTOs',
    content: `-keepattributes *Annotation*
-keepclassmembers class com.nothingbento.suite.data.model.** { *; }
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'Manifest & Gradle',
    language: 'xml',
    summary: 'Dual-mode manifest declaring MainActivity, disabled-by-default BentoHomeActivity, and 5 AppWidget receivers',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Permissions for Live Weather, Wallpaper, DND Quick Toggle & App Enumeration -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.SET_WALLPAPER" />
    <uses-permission android:name="android.permission.ACCESS_NOTIFICATION_POLICY" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />

    <queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
        <intent>
            <action android:name="android.provider.MediaStore.RECORD_SOUND" />
        </intent>
    </queries>

    <application
        android:name=".BentoSuiteApplication"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.NothingBentoSuite">

        <!-- Hybrid Control Dashboard (Always Enabled) -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.NothingBentoSuite">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Mode A: Custom Bento Launcher (Disabled until 1-Click Mode is switched ON) -->
        <activity
            android:name=".BentoHomeActivity"
            android:enabled="false"
            android:exported="true"
            android:launchMode="singleTask"
            android:clearTaskOnLaunch="true"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustNothing"
            android:theme="@style/Theme.NothingBentoSuite.Launcher">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <!-- Mode B Widget 1: Digital World Clock (2x1) -->
        <receiver
            android:name=".widgets.DigitalClockWidgetReceiver"
            android:exported="true"
            android:label="@string/widget_digital_clock_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/digital_clock_widget_info" />
        </receiver>

        <!-- Mode B Widget 2: Analog Clock Canvas Bitmap (2x2) -->
        <receiver
            android:name=".widgets.AnalogClockWidgetProvider"
            android:exported="true"
            android:label="@string/widget_analog_clock_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/analog_clock_widget_info" />
        </receiver>

        <!-- Mode B Widget 3: Quick REC Shortcut (2x1) -->
        <receiver
            android:name=".widgets.QuickRecWidgetReceiver"
            android:exported="true"
            android:label="@string/widget_quick_rec_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/quick_rec_widget_info" />
        </receiver>

        <!-- Mode B Widget 4: Live Weather (2x2 & Resizable to 2x1) -->
        <receiver
            android:name=".widgets.WeatherWidgetReceiver"
            android:exported="true"
            android:label="@string/widget_weather_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/weather_widget_info" />
        </receiver>

        <!-- Mode B Widget 5: Quote / Fortune (2x2) -->
        <receiver
            android:name=".widgets.QuoteWidgetReceiver"
            android:exported="true"
            android:label="@string/widget_quote_name">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data
                android:name="android.appwidget.provider"
                android:resource="@xml/quote_widget_info" />
        </receiver>

    </application>
</manifest>
`,
  },
];
