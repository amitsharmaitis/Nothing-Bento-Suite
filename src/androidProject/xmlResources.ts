import { AndroidSourceFile } from './manifestAndGradle';

export const XML_RESOURCE_FILES: AndroidSourceFile[] = [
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
    summary: 'App name string resource',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Nothing Bento Suite</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    category: 'Resources & XML',
    language: 'xml',
    summary: 'Edge-to-edge dark hardware themes for Setup and Bento Launcher',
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
    summary: 'Build & install instructions for Nothing Phone 3a Lite',
    content: `# Nothing Bento Suite (Android 14/15 · Nothing Phone 3a Lite)

1. Push this repository to GitHub (\`main\` or \`master\`) — \`.github/workflows/android-build.yml\` automatically builds \`app-debug.apk\`.
2. Open your repo **Actions → Nothing Bento Suite → Artifacts → \`NothingBentoSuite-APK\`** to download and install the APK.
3. Open **Nothing Bento Suite** on your phone, switch ON **1-Click Full Bento Mode**, and set it as Default Home—wallpaper and full Bento layout activate automatically.
`,
  },
];
