import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  FolderOpen,
  Mic,
  Pencil,
  RefreshCw,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { ALL_ANDROID_FILES } from './androidProject';
import { AndroidSourceView } from './components/AndroidSourceView';
import { PhoneSimulator } from './components/PhoneSimulator';
import { InstalledApp, SlotKey } from './data/apps';
import {
  cycleQuoteState,
  HybridSuiteState,
  INITIAL_SUITE_STATE,
  remapSlot,
  resetSlotMappings,
  toggleDndSafe,
  toggleFullBentoMode,
} from './utils/launcherState';
import {
  CITY_PRESETS,
  CityPreset,
  DEFAULT_WEATHER_SNAPSHOT,
  fetchOpenMeteoWeather,
  WeatherSnapshot,
} from './utils/weather';
import { buildZipArchive, ZipInputEntry } from './utils/zipBuilder';

type ActiveSection = 'simulator' | 'source';

const STORAGE_KEY = 'nothing_bento_suite_state_v2';
const WEATHER_CACHE_KEY = 'nothing_bento_suite_weather_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('simulator');
  const [suiteState, setSuiteState] = useState<HybridSuiteState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...INITIAL_SUITE_STATE, ...JSON.parse(saved) };
    } catch {
      // ignore storage failure
    }
    return INITIAL_SUITE_STATE;
  });

  const [city, setCity] = useState<CityPreset>(CITY_PRESETS[0]);
  const [weather, setWeather] = useState<WeatherSnapshot>(() => {
    try {
      const cached = localStorage.getItem(WEATHER_CACHE_KEY);
      if (cached) return { ...DEFAULT_WEATHER_SNAPSHOT, ...JSON.parse(cached) };
    } catch {
      // ignore
    }
    return DEFAULT_WEATHER_SNAPSHOT;
  });

  const [remapMode, setRemapMode] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isRefreshingWeather, setIsRefreshingWeather] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [externalModalTrigger, setExternalModalTrigger] = useState<'drawer' | 'recorder' | 'folder' | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(suiteState));
    } catch {
      // ignore
    }
  }, [suiteState]);

  const showNotice = useCallback((message: string) => {
    setStatusNotice(message);
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const id = window.setTimeout(() => setStatusNotice(null), 3600);
    return () => window.clearTimeout(id);
  }, [statusNotice]);

  const refreshWeatherForCity = useCallback(
    async (targetCity: CityPreset, silent = false) => {
      if (!suiteState.locationPermissionGranted && targetCity.code === 'DEL' && !silent) {
        showNotice('Location permission off — using cached New Delhi weather.');
        return;
      }
      setIsRefreshingWeather(true);
      try {
        const snapshot = await fetchOpenMeteoWeather(targetCity);
        setWeather(snapshot);
        try {
          localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(snapshot));
        } catch {
          // ignore
        }
        if (!silent) {
          showNotice(`Weather updated for ${snapshot.cityName} (${snapshot.temperatureC}°C)`);
        }
      } catch {
        setWeather((prev) => ({
          ...prev,
          cityCode: targetCity.code,
          cityName: targetCity.name,
          source: 'cached',
        }));
        if (!silent) {
          showNotice(`Using cached forecast for ${targetCity.name}.`);
        }
      } finally {
        setIsRefreshingWeather(false);
      }
    },
    [suiteState.locationPermissionGranted, showNotice]
  );

  useEffect(() => {
    refreshWeatherForCity(city, true);
  }, [city, refreshWeatherForCity]);

  const handleToggleFullBentoMode = (enabled: boolean) => {
    setSuiteState((prev) => toggleFullBentoMode(prev, enabled));
    showNotice(
      enabled
        ? '1-Click Full Bento Mode ON — Wallpaper applied & Bento Launcher active.'
        : '1-Click Full Bento Mode OFF — Reverted to stock launcher.'
    );
  };

  const handleToggleDnd = () => {
    setSuiteState((prev) => {
      const res = toggleDndSafe(prev);
      if (res.requiresPermissionPrompt) {
        showNotice('Grant DND Policy Access below to toggle Do Not Disturb.');
      } else {
        showNotice(res.nextState.dndEnabled ? 'Do Not Disturb turned ON.' : 'Do Not Disturb turned OFF.');
      }
      return res.nextState;
    });
  };

  const handleLaunchApp = (app: InstalledApp) => {
    showNotice(`Launched ${app.name} (${app.packageName})`);
  };

  const handleRemapSlot = (slot: SlotKey, appId: string) => {
    setSuiteState((prev) => remapSlot(prev, slot, appId));
    showNotice('Slot mapping saved.');
  };

  const handleDownloadAndroidZip = async () => {
    setIsExportingZip(true);
    try {
      const entries: ZipInputEntry[] = ALL_ANDROID_FILES.map((file) => ({
        path: `NothingBentoSuite/${file.path}`,
        content: file.content,
      }));

      try {
        const res = await fetch('/assets/aistudio/dark-home-4icon_a68f0f7c.png');
        if (res.ok) {
          const buf = new Uint8Array(await res.arrayBuffer());
          entries.push({
            path: 'NothingBentoSuite/app/src/main/res/drawable-nodpi/bento_wallpaper.png',
            content: buf,
          });
        }
      } catch {
        // continue if asset fetch fails
      }

      const zipBytes = buildZipArchive(entries);
      const blob = new Blob([new Uint8Array(zipBytes)], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'NothingBentoSuite-Android.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      showNotice('Downloaded NothingBentoSuite-Android.zip.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const clearExternalTrigger = useCallback(() => setExternalModalTrigger(null), []);

  return (
    <div className="min-h-screen bg-[#0F0F10] text-white flex flex-col">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-40 bg-[#0F0F10]/90 backdrop-blur-md border-b border-[#2A2C30]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 md:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('simulator');
            }}
            className="font-[var(--font-display)] text-base sm:text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Nothing Bento Suite
          </a>

          <nav aria-label="Primary studio sections" className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                ['simulator', 'Simulator'],
                ['source', 'Android Source'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveSection(key)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  activeSection === key
                    ? 'text-white border-[#D71921]'
                    : 'text-[#A1A1AA] border-transparent hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadAndroidZip}
              disabled={isExportingZip}
              className="px-3 sm:px-4 py-2 rounded-lg bg-[#D71921] hover:bg-[#b9151c] text-white text-xs font-medium flex items-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="sm:hidden">{isExportingZip ? 'ZIP...' : 'Export ZIP'}</span>
              <span className="hidden sm:inline">{isExportingZip ? 'Packaging...' : 'Download Android ZIP'}</span>
            </button>
          </div>
        </div>

        <div className="md:hidden px-4 pb-2.5 flex items-center gap-2">
          {(
            [
              ['simulator', 'Simulator'],
              ['source', 'Android Source'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveSection(key)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                activeSection === key ? 'bg-[#1B1C1E] text-white border border-[#2A2C30]' : 'text-[#A1A1AA]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8">
        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-xl bg-[#1B1C1E] border border-[#2A2C30] px-4 py-2.5 flex items-center justify-between text-xs text-white"
          >
            <span>{statusNotice}</span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              className="text-[#A1A1AA] hover:text-white ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeSection === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col items-center">
              <PhoneSimulator
                state={suiteState}
                weather={weather}
                city={city}
                remapMode={remapMode}
                onCycleQuote={() => setSuiteState((prev) => cycleQuoteState(prev))}
                onLaunchApp={handleLaunchApp}
                onRemapSlot={handleRemapSlot}
                onToggleWifi={() => setSuiteState((p) => ({ ...p, wifiEnabled: !p.wifiEnabled }))}
                onToggleMobileData={() =>
                  setSuiteState((p) => ({ ...p, mobileDataEnabled: !p.mobileDataEnabled }))
                }
                onToggleDnd={handleToggleDnd}
                onEnableModeA={() => handleToggleFullBentoMode(true)}
                externalModalTrigger={externalModalTrigger}
                onClearExternalTrigger={clearExternalTrigger}
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <h1 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
                  1-Click Full Bento Launcher
                </h1>
                <p className="text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">
                  Install the APK on your Nothing Phone 3a Lite, flip 1-Click Full Bento Mode ON, and wallpaper plus the
                  complete 10-zone custom launcher activate automatically.
                </p>
              </div>

              {/* Primary 1-Click Switch Card */}
              <section className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-base font-semibold text-white">
                      1-Click Full Bento Mode
                    </div>
                    <p className="text-xs text-[#A1A1AA] mt-1">
                      {suiteState.fullBentoModeEnabled
                        ? 'ON · Wallpaper applied & BentoHomeActivity active as Default Home'
                        : 'OFF · Stock launcher active'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={suiteState.fullBentoModeEnabled}
                    aria-label="1-Click Full Bento Mode Switch"
                    onClick={() => handleToggleFullBentoMode(!suiteState.fullBentoModeEnabled)}
                    className={`relative w-14 h-8 rounded-full transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#D71921] ${
                      suiteState.fullBentoModeEnabled ? 'bg-[#D71921]' : 'bg-[#2A2C30]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform duration-150 ${
                        suiteState.fullBentoModeEnabled ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#2A2C30]">
                  <button
                    type="button"
                    onClick={() => setRemapMode((r) => !r)}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${
                      remapMode
                        ? 'bg-[#D71921] border-[#D71921] text-white'
                        : 'bg-[#0F0F10] border-[#2A2C30] text-white hover:border-white/30'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{remapMode ? 'Done Remapping' : 'Remap Icons'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExternalModalTrigger('drawer')}
                    className="px-3 py-2.5 rounded-xl bg-[#0F0F10] border border-[#2A2C30] text-xs font-medium text-white flex items-center justify-center gap-2 hover:border-white/30"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>App Drawer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExternalModalTrigger('folder')}
                    className="px-3 py-2.5 rounded-xl bg-[#0F0F10] border border-[#2A2C30] text-xs font-medium text-white flex items-center justify-center gap-2 hover:border-white/30"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Open Folder</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExternalModalTrigger('recorder')}
                    className="px-3 py-2.5 rounded-xl bg-[#0F0F10] border border-[#2A2C30] text-xs font-medium text-white flex items-center justify-center gap-2 hover:border-white/30"
                  >
                    <Mic className="w-3.5 h-3.5 text-[#D71921]" />
                    <span>Quick REC</span>
                  </button>
                </div>
              </section>

              {/* Live Weather & Permissions */}
              <section className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">Live Open-Meteo Weather & City</h2>
                    <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
                      {weather.cityName} ({weather.cityCode}) · {weather.temperatureC}°C · {weather.conditionLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0F0F10] border border-[#2A2C30]">
                      {CITY_PRESETS.map((preset) => (
                        <button
                          key={preset.code}
                          type="button"
                          onClick={() => setCity(preset)}
                          className={`px-2.5 py-1 rounded text-xs font-medium ${
                            city.code === preset.code ? 'bg-[#D71921] text-white' : 'text-[#A1A1AA] hover:text-white'
                          }`}
                        >
                          {preset.code}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => refreshWeatherForCity(city, false)}
                      disabled={isRefreshingWeather}
                      aria-label="Refresh Open-Meteo weather"
                      className="p-2 rounded-lg bg-[#0F0F10] border border-[#2A2C30] text-white hover:border-white/30 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${isRefreshingWeather ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#2A2C30]">
                  <button
                    type="button"
                    onClick={() =>
                      setSuiteState((p) => ({
                        ...p,
                        locationPermissionGranted: !p.locationPermissionGranted,
                      }))
                    }
                    className="rounded-xl bg-[#0F0F10] border border-[#2A2C30] px-4 py-3 text-left flex items-center justify-between hover:border-white/25"
                  >
                    <div>
                      <div className="text-xs font-medium text-white">Location Permission</div>
                      <div className="text-[11px] text-[#A1A1AA]">
                        {suiteState.locationPermissionGranted ? 'Granted' : 'Denied'}
                      </div>
                    </div>
                    <span className="text-xs text-[#D4D4D8]">
                      {suiteState.locationPermissionGranted ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSuiteState((p) => ({
                        ...p,
                        dndPermissionGranted: !p.dndPermissionGranted,
                        dndEnabled: !p.dndPermissionGranted ? p.dndEnabled : false,
                      }))
                    }
                    className="rounded-xl bg-[#0F0F10] border border-[#2A2C30] px-4 py-3 text-left flex items-center justify-between hover:border-white/25"
                  >
                    <div>
                      <div className="text-xs font-medium text-white">DND Policy Access</div>
                      <div className="text-[11px] text-[#A1A1AA]">
                        {suiteState.dndPermissionGranted ? 'Granted' : 'Tap to grant'}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        suiteState.dndPermissionGranted ? 'text-white' : 'text-[#D71921]'
                      }`}
                    >
                      {suiteState.dndPermissionGranted ? 'Granted' : 'Grant'}
                    </span>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#2A2C30] flex items-center justify-between text-xs text-[#A1A1AA]">
                  <span>Long-press any icon on the phone to remap it.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSuiteState((p) => resetSlotMappings(p));
                      showNotice('All app shortcuts reset to defaults.');
                    }}
                    className="text-white hover:underline flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Icons</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeSection === 'source' && (
          <AndroidSourceView
            onDownloadZip={handleDownloadAndroidZip}
            isExporting={isExportingZip}
          />
        )}
      </main>
    </div>
  );
}
