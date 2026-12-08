import { AndroidSourceFile } from './manifestAndGradle';

export const XML_RESOURCE_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/res/xml/digital_clock_widget_info.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'AppWidgetProvider metadata for Digital World Clock (2x1)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="140dp"
    android:minHeight="60dp"
    android:targetCellWidth="2"
    android:targetCellHeight="1"
    android:updatePeriodMillis="60000"
    android:resizeMode="horizontal"
    android:widgetCategory="home_screen" />
`,
  },
  {
    path: 'app/src/main/res/xml/analog_clock_widget_info.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'AppWidgetProvider metadata for Analog Clock Canvas (2x2)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:initialLayout="@layout/widget_analog_clock"
    android:minWidth="140dp"
    android:minHeight="140dp"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:updatePeriodMillis="60000"
    android:resizeMode="none"
    android:widgetCategory="home_screen" />
`,
  },
  {
    path: 'app/src/main/res/xml/quick_rec_widget_info.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'AppWidgetProvider metadata for Quick REC (2x1)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="140dp"
    android:minHeight="60dp"
    android:targetCellWidth="2"
    android:targetCellHeight="1"
    android:updatePeriodMillis="0"
    android:resizeMode="horizontal"
    android:widgetCategory="home_screen" />
`,
  },
  {
    path: 'app/src/main/res/xml/weather_widget_info.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'AppWidgetProvider metadata for Live Weather (2x2 & resizable to 2x1)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="140dp"
    android:minHeight="60dp"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:minResizeWidth="140dp"
    android:minResizeHeight="60dp"
    android:updatePeriodMillis="1800000"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`,
  },
  {
    path: 'app/src/main/res/xml/quote_widget_info.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'AppWidgetProvider metadata for Quote / Fortune (2x2)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="140dp"
    android:minHeight="140dp"
    android:targetCellWidth="2"
    android:targetCellHeight="2"
    android:updatePeriodMillis="86400000"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`,
  },
  {
    path: 'app/src/main/res/layout/widget_analog_clock.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'RemoteViews layout hosting the Canvas-rendered Analog Clock Bitmap',
    content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/analog_clock_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:padding="4dp">

    <ImageView
        android:id="@+id/analog_clock_image"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:contentDescription="@string/widget_analog_clock_name"
        android:scaleType="fitCenter" />
</FrameLayout>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'Adaptive launcher icon definition',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'Round adaptive launcher icon definition',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'Matte black adaptive icon background vector',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0F0F10"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'Nothing Bento adaptive icon foreground vector with red pill motif',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#1B1C1E"
        android:pathData="M28,28h28a6,6 0 0,1 6,6v40a6,6 0 0,1 -6,6h-28a6,6 0 0,1 -6,-6v-40a6,6 0 0,1 6,-6z" />
    <path
        android:fillColor="#D71921"
        android:pathData="M74,28a8,8 0 0,1 8,8v36a8,8 0 0,1 -8,8a8,8 0 0,1 -8,-8v-36a8,8 0 0,1 8,-8z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/values/colors.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'XML color tokens for themes and system bars',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="bento_matte_dark">#1B1C1E</color>
    <color name="bento_deep_black">#0F0F10</color>
    <color name="bento_pure_white">#FFFFFF</color>
    <color name="bento_nothing_red">#D71921</color>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'App name and widget picker labels',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Nothing Bento Suite</string>
    <string name="widget_digital_clock_name">Bento Digital Clock (2x1)</string>
    <string name="widget_analog_clock_name">Bento Analog Clock (2x2)</string>
    <string name="widget_quick_rec_name">Bento Quick REC (2x1)</string>
    <string name="widget_weather_name">Bento Live Weather (2x2 / 2x1)</string>
    <string name="widget_quote_name">Bento Quote / Fortune (2x2)</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'Edge-to-edge dark hardware themes for Dashboard and Launcher',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.NothingBentoSuite" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">@color/bento_deep_black</item>
        <item name="android:statusBarColor">@android:color/transparent</item>
        <item name="android:navigationBarColor">@android:color/transparent</item>
    </style>

    <style name="Theme.NothingBentoSuite.Launcher" parent="Theme.NothingBentoSuite">
        <item name="android:windowShowWallpaper">false</item>
    </style>
</resources>
`,
  },
  {
    path: 'README.md',
    category: 'Resources & XML',
    language: 'markdown',
    summary: 'Build & setup notes for Android Studio including font placement',
    content: `# Nothing Bento Suite (Android 14/15 · Nothing Phone 3a Lite)

## Project Setup
1. Open this folder in Android Studio Ladybug / Meerkat.
2. Verify \`app/src/main/res/drawable-nodpi/bento_wallpaper.png\` is present (bundled automatically in the exported ZIP).
3. Download \`DotGothic16-Regular.ttf\` from Google Fonts and place it at:
   \`app/src/main/res/font/dotgothic16_regular.ttf\`
4. Sync Gradle and run on Nothing Phone 3a Lite (Android 14/15, 20:9 aspect ratio).

## Dual-Mode Architecture
- **Mode A (1-Click Full Bento Mode):** Enables \`BentoHomeActivity\` via \`PackageManager.setComponentEnabledSetting\`, applies \`bento_wallpaper.png\`, and prompts \`RoleManager.ROLE_HOME\`. Switching OFF disables \`BentoHomeActivity\` cleanly so Nothing OS reverts to the stock launcher.
- **Mode B (Stock Nothing Launcher Mode):** Applies the Bento wallpaper and lets you pin all 5 Glance/RemoteViews widgets directly from the dashboard.
`,
  },
];
