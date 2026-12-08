# Nothing Bento Suite (Android 14/15 · Nothing Phone 3a Lite)

## Project Setup
1. Open this folder in Android Studio Ladybug / Meerkat.
2. Verify `app/src/main/res/drawable-nodpi/bento_wallpaper.png` is present (bundled automatically in the exported ZIP).
3. Download `DotGothic16-Regular.ttf` from Google Fonts and place it at:
   `app/src/main/res/font/dotgothic16_regular.ttf`
4. Sync Gradle and run on Nothing Phone 3a Lite (Android 14/15, 20:9 aspect ratio).

## Dual-Mode Architecture
- **Mode A (1-Click Full Bento Mode):** Enables `BentoHomeActivity` via `PackageManager.setComponentEnabledSetting`, applies `bento_wallpaper.png`, and prompts `RoleManager.ROLE_HOME`. Switching OFF disables `BentoHomeActivity` cleanly so Nothing OS reverts to the stock launcher.
- **Mode B (Stock Nothing Launcher Mode):** Applies the Bento wallpaper and lets you pin all 5 Glance/RemoteViews widgets directly from the dashboard.
