import { DEFAULT_SLOT_MAPPINGS, InstalledApp, INSTALLED_APPS, SlotKey, SlotMappings } from '../data/apps';
import { CURATED_QUOTES, getNextQuoteIndex } from '../data/quotes';

export type LauncherMode = 'mode_a' | 'mode_b';

export interface HybridSuiteState {
  fullBentoModeEnabled: boolean;
  isDefaultHomeGranted: boolean;
  autoApplyWallpaperOnSwitch: boolean;
  wallpaperApplied: boolean;
  locationPermissionGranted: boolean;
  dndPermissionGranted: boolean;
  wifiEnabled: boolean;
  mobileDataEnabled: boolean;
  dndEnabled: boolean;
  quoteIndex: number;
  slotMappings: SlotMappings;
  pinnedWidgets: string[];
}

export const INITIAL_SUITE_STATE: HybridSuiteState = {
  fullBentoModeEnabled: true,
  isDefaultHomeGranted: true,
  autoApplyWallpaperOnSwitch: true,
  wallpaperApplied: true,
  locationPermissionGranted: true,
  dndPermissionGranted: false,
  wifiEnabled: true,
  mobileDataEnabled: true,
  dndEnabled: false,
  quoteIndex: 0,
  slotMappings: { ...DEFAULT_SLOT_MAPPINGS },
  pinnedWidgets: ['digital_clock', 'analog_clock', 'quick_rec', 'weather', 'quote'],
};

export function toggleFullBentoMode(state: HybridSuiteState, enabled: boolean): HybridSuiteState {
  return {
    ...state,
    fullBentoModeEnabled: enabled,
    isDefaultHomeGranted: enabled ? state.isDefaultHomeGranted : false,
    wallpaperApplied: enabled && state.autoApplyWallpaperOnSwitch ? true : state.wallpaperApplied,
  };
}

export function remapSlot(state: HybridSuiteState, slot: SlotKey, appId: string): HybridSuiteState {
  const exists = INSTALLED_APPS.some((app) => app.id === appId);
  if (!exists) return state;
  return {
    ...state,
    slotMappings: {
      ...state.slotMappings,
      [slot]: appId,
    },
  };
}

export function resetSlotMappings(state: HybridSuiteState): HybridSuiteState {
  return {
    ...state,
    slotMappings: { ...DEFAULT_SLOT_MAPPINGS },
  };
}

export function filterInstalledApps(apps: InstalledApp[], query: string): InstalledApp[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return apps;
  return apps.filter(
    (app) =>
      app.name.toLowerCase().includes(normalized) ||
      app.category.toLowerCase().includes(normalized) ||
      app.packageName.toLowerCase().includes(normalized)
  );
}

export function cycleQuoteState(state: HybridSuiteState): HybridSuiteState {
  return {
    ...state,
    quoteIndex: getNextQuoteIndex(state.quoteIndex, CURATED_QUOTES.length),
  };
}

export function toggleDndSafe(state: HybridSuiteState): {
  nextState: HybridSuiteState;
  requiresPermissionPrompt: boolean;
} {
  if (!state.dndPermissionGranted) {
    return { nextState: state, requiresPermissionPrompt: true };
  }
  return {
    nextState: {
      ...state,
      dndEnabled: !state.dndEnabled,
    },
    requiresPermissionPrompt: false,
  };
}
