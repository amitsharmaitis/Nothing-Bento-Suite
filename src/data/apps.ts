export type AppGlyphKey =
  | 'gemini'
  | 'youtube'
  | 'photos'
  | 'recorder'
  | 'gmail'
  | 'spotify'
  | 'firefox'
  | 'whatsapp'
  | 'notes'
  | 'claude'
  | 'chatgpt'
  | 'phone'
  | 'messages'
  | 'camera'
  | 'nothing_x'
  | 'settings'
  | 'maps'
  | 'calendar'
  | 'terminal'
  | 'files'
  | 'clock'
  | 'calculator';

export interface InstalledApp {
  id: string;
  name: string;
  packageName: string;
  category: 'Communication' | 'Media' | 'AI & Notes' | 'Utilities' | 'System';
  glyph: AppGlyphKey;
}

export type SlotKey =
  | 'folder_0'
  | 'folder_1'
  | 'folder_2'
  | 'folder_3'
  | 'folder_4'
  | 'folder_5'
  | 'red_0'
  | 'red_1'
  | 'predock_0'
  | 'predock_1'
  | 'predock_2'
  | 'dock_0'
  | 'dock_1'
  | 'dock_2'
  | 'dock_3';

export type SlotMappings = Record<SlotKey, string>;

export const INSTALLED_APPS: InstalledApp[] = [
  { id: 'gemini', name: 'Gemini', packageName: 'com.google.android.apps.bard', category: 'AI & Notes', glyph: 'gemini' },
  { id: 'youtube', name: 'YouTube', packageName: 'com.google.android.youtube', category: 'Media', glyph: 'youtube' },
  { id: 'photos', name: 'Photos', packageName: 'com.google.android.apps.photos', category: 'Media', glyph: 'photos' },
  { id: 'recorder', name: 'Recorder', packageName: 'com.nothing.soundrecorder', category: 'Utilities', glyph: 'recorder' },
  { id: 'gmail', name: 'Gmail', packageName: 'com.google.android.gm', category: 'Communication', glyph: 'gmail' },
  { id: 'spotify', name: 'Spotify', packageName: 'com.spotify.music', category: 'Media', glyph: 'spotify' },
  { id: 'firefox', name: 'Firefox', packageName: 'org.mozilla.firefox', category: 'Utilities', glyph: 'firefox' },
  { id: 'whatsapp', name: 'WhatsApp', packageName: 'com.whatsapp', category: 'Communication', glyph: 'whatsapp' },
  { id: 'notes', name: 'Notes', packageName: 'com.nothing.notes', category: 'AI & Notes', glyph: 'notes' },
  { id: 'claude', name: 'Claude', packageName: 'com.anthropic.claude', category: 'AI & Notes', glyph: 'claude' },
  { id: 'chatgpt', name: 'ChatGPT', packageName: 'com.openai.chatgpt', category: 'AI & Notes', glyph: 'chatgpt' },
  { id: 'phone', name: 'Phone', packageName: 'com.google.android.dialer', category: 'Communication', glyph: 'phone' },
  { id: 'messages', name: 'Messages', packageName: 'com.google.android.apps.messaging', category: 'Communication', glyph: 'messages' },
  { id: 'camera', name: 'Camera', packageName: 'com.nothing.camera', category: 'System', glyph: 'camera' },
  { id: 'nothing_x', name: 'Nothing X', packageName: 'com.nothing.smartcenter', category: 'System', glyph: 'nothing_x' },
  { id: 'settings', name: 'Settings', packageName: 'com.android.settings', category: 'System', glyph: 'settings' },
  { id: 'maps', name: 'Maps', packageName: 'com.google.android.apps.maps', category: 'Utilities', glyph: 'maps' },
  { id: 'calendar', name: 'Calendar', packageName: 'com.google.android.calendar', category: 'Utilities', glyph: 'calendar' },
  { id: 'terminal', name: 'Termux', packageName: 'com.termux', category: 'Utilities', glyph: 'terminal' },
  { id: 'files', name: 'Files', packageName: 'com.google.android.apps.nbu.files', category: 'System', glyph: 'files' },
  { id: 'clock', name: 'Clock', packageName: 'com.google.android.deskclock', category: 'System', glyph: 'clock' },
  { id: 'calculator', name: 'Calculator', packageName: 'com.google.android.calculator', category: 'Utilities', glyph: 'calculator' },
];

export const DEFAULT_SLOT_MAPPINGS: SlotMappings = {
  folder_0: 'gemini',
  folder_1: 'youtube',
  folder_2: 'photos',
  folder_3: 'recorder',
  folder_4: 'gmail',
  folder_5: 'spotify',
  red_0: 'firefox',
  red_1: 'whatsapp',
  predock_0: 'notes',
  predock_1: 'claude',
  predock_2: 'chatgpt',
  dock_0: 'phone',
  dock_1: 'messages',
  dock_2: 'camera',
  dock_3: 'nothing_x',
};

export const SLOT_LABELS: Record<SlotKey, string> = {
  folder_0: 'Folder Slot 1 (Top-Left)',
  folder_1: 'Folder Slot 2 (Top-Center)',
  folder_2: 'Folder Slot 3 (Top-Right)',
  folder_3: 'Folder Slot 4 (Bottom-Left)',
  folder_4: 'Folder Slot 5 (Bottom-Center)',
  folder_5: 'Folder Slot 6 (Bottom-Right)',
  red_0: 'Red Pill Top',
  red_1: 'Red Pill Bottom',
  predock_0: 'Pre-Dock Left',
  predock_1: 'Pre-Dock Center',
  predock_2: 'Pre-Dock Right',
  dock_0: 'Dock Slot 1',
  dock_1: 'Dock Slot 2',
  dock_2: 'Dock Slot 3',
  dock_3: 'Dock Slot 4 (Custom)',
};

export function findAppById(appId: string): InstalledApp {
  return INSTALLED_APPS.find((a) => a.id === appId) ?? INSTALLED_APPS[0];
}
