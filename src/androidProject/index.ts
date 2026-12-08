import { AndroidSourceFile, MANIFEST_AND_GRADLE_FILES } from './manifestAndGradle';
import { MODE_A_FILES } from './modeAMainAndLauncher';
import { SHARED_DATA_FILES } from './sharedDataLayer';
import { THEME_AND_COMPONENTS_FILES } from './themeAndComponents';
import { XML_RESOURCE_FILES } from './xmlResources';

export type { AndroidSourceFile } from './manifestAndGradle';

export const ALL_ANDROID_FILES: AndroidSourceFile[] = [
  ...MANIFEST_AND_GRADLE_FILES,
  ...SHARED_DATA_FILES,
  ...THEME_AND_COMPONENTS_FILES,
  ...MODE_A_FILES,
  ...XML_RESOURCE_FILES,
];
