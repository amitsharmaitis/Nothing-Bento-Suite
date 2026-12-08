import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  BellOff,
  Mic,
  Search,
  Signal,
  Square,
  Wifi,
  X,
} from 'lucide-react';
import {
  findAppById,
  INSTALLED_APPS,
  InstalledApp,
  SLOT_LABELS,
  SlotKey,
} from '../data/apps';
import { CURATED_QUOTES } from '../data/quotes';
import { filterInstalledApps, HybridSuiteState } from '../utils/launcherState';
import { CityPreset, formatClockParts, WeatherSnapshot } from '../utils/weather';
import { AnalogClockCanvas } from './AnalogClockCanvas';
import {
  DotMatrixHeartLinkIcon,
  DotMatrixWeatherIcon,
  MonochromeAppGlyph,
} from './DotMatrixGlyphs';

interface PhoneSimulatorProps {
  state: HybridSuiteState;
  weather: WeatherSnapshot;
  city: CityPreset;
  remapMode: boolean;
  onCycleQuote: () => void;
  onLaunchApp: (app: InstalledApp) => void;
  onRemapSlot: (slot: SlotKey, appId: string) => void;
  onToggleWifi: () => void;
  onToggleMobileData: () => void;
  onToggleDnd: () => void;
  onEnableModeA: () => void;
  externalModalTrigger?: 'drawer' | 'recorder' | 'folder' | null;
  onClearExternalTrigger?: () => void;
}

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({
  state,
  weather,
  city,
  remapMode,
  onCycleQuote,
  onLaunchApp,
  onRemapSlot,
  onToggleWifi,
  onToggleMobileData,
  onToggleDnd,
  onEnableModeA,
  externalModalTrigger,
  onClearExternalTrigger,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showAppDrawer, setShowAppDrawer] = useState(false);
  const [showRecorderModal, setShowRecorderModal] = useState(false);
  const [showConnectivitySheet, setShowConnectivitySheet] = useState(false);
  const [remappingSlot, setRemappingSlot] = useState<SlotKey | null>(null);

  const [drawerQuery, setDrawerQuery] = useState('');
  const [pickerQuery, setPickerQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const longPressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  useEffect(() => {
    if (!externalModalTrigger) return;
    if (externalModalTrigger === 'drawer') setShowAppDrawer(true);
    if (externalModalTrigger === 'recorder') setShowRecorderModal(true);
    if (externalModalTrigger === 'folder') setShowFolderModal(true);
    onClearExternalTrigger?.();
  }, [externalModalTrigger, onClearExternalTrigger]);

  const clock = formatClockParts(now, city.timeZone);
  const currentQuote = CURATED_QUOTES[state.quoteIndex % CURATED_QUOTES.length];
  const drawerApps = filterInstalledApps(INSTALLED_APPS, drawerQuery);
  const pickerApps = filterInstalledApps(INSTALLED_APPS, pickerQuery);

  const handleSlotAction = (slot: SlotKey) => {
    if (remapMode) {
      setRemappingSlot(slot);
      return;
    }
    const app = findAppById(state.slotMappings[slot]);
    onLaunchApp(app);
  };

  const startLongPress = (slot: SlotKey) => {
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      setRemappingSlot(slot);
    }, 520);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const renderSlotButton = (
    slot: SlotKey,
    sizeClass: string,
    iconClass: string,
    bgClass = 'bg-[#0F0F10]/95'
  ) => {
    const app = findAppById(state.slotMappings[slot]);
    return (
      <button
        key={slot}
        type="button"
        onClick={() => handleSlotAction(slot)}
        onContextMenu={(e) => {
          e.preventDefault();
          setRemappingSlot(slot);
        }}
        onPointerDown={() => startLongPress(slot)}
        onPointerUp={cancelLongPress}
        onPointerLeave={cancelLongPress}
        aria-label={`${remapMode ? 'Remap' : 'Launch'} ${app.name} (${SLOT_LABELS[slot]})`}
        title={remapMode ? `Click to remap ${app.name}` : `${app.name} (Right-click or long-press to remap)`}
        className={`${sizeClass} rounded-full ${bgClass} border ${
          remapMode ? 'border-[#D71921]' : 'border-white/10 hover:border-white/30'
        } text-white flex items-center justify-center transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#D71921]`}
      >
        <MonochromeAppGlyph glyph={app.glyph} className={iconClass} />
      </button>
    );
  };

  const folderSlots: SlotKey[] = ['folder_0', 'folder_1', 'folder_2', 'folder_3', 'folder_4', 'folder_5'];
  const redSlots: SlotKey[] = ['red_0', 'red_1'];
  const preDockSlots: SlotKey[] = ['predock_0', 'predock_1', 'predock_2'];
  const dockSlots: SlotKey[] = ['dock_0', 'dock_1', 'dock_2', 'dock_3'];

  return (
    <div className="relative mx-auto w-[342px] sm:w-[360px] aspect-[9/20] rounded-[42px] bg-[#09090A] p-[9px] border border-[#2D3036] shadow-2xl select-none">
      {/* Side hardware buttons */}
      <div className="absolute -right-[4px] top-[24%] h-14 w-[3px] rounded-r bg-[#2D3036]" aria-hidden="true" />
      <div className="absolute -left-[4px] top-[20%] h-10 w-[3px] rounded-l bg-[#2D3036]" aria-hidden="true" />
      <div className="absolute -left-[4px] top-[28%] h-10 w-[3px] rounded-l bg-[#2D3036]" aria-hidden="true" />

      {/* Inner 20:9 Display */}
      <div
        data-testid="phone-screen"
        data-mode={state.fullBentoModeEnabled ? 'mode_a' : 'mode_b'}
        className="relative w-full h-full rounded-[33px] overflow-hidden bg-[#0F0F10]"
      >
        {/* Wallpaper */}
        {state.wallpaperApplied ? (
          <img
            src="/assets/aistudio/dark-home-4icon_a68f0f7c.png"
            alt="Nothing Bento Wallpaper"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-[#17181B] via-[#101113] to-[#0B0B0C]" />
        )}

        {/* Top Android Status Bar */}
        <div className="relative z-20 flex items-center justify-between px-5 pt-2.5 text-[11px] font-medium text-white/95 tabular-nums">
          <span>{clock.hhmm}</span>
          <div className="w-3.5 h-3.5 rounded-full bg-black border border-white/10" aria-hidden="true" />
          <div className="flex items-center gap-1.5 text-[10px]">
            {state.dndEnabled && <BellOff className="w-3 h-3 text-[#D71921]" aria-label="DND active" />}
            <span>5G</span>
            <Signal className="w-3 h-3" />
            <span className="px-1 py-0.2 rounded bg-white/15 text-[9px]">82</span>
          </div>
        </div>

        {/* MODE A: FULL CUSTOM BENTO LAUNCHER */}
        {state.fullBentoModeEnabled ? (
          <div className="absolute inset-0 z-10">
            {/* 1. Top-Left: Dot-matrix Digital Clock */}
            <div
              style={{ left: '3.5%', top: '10.2%', width: '43%', height: '10%' }}
              className="absolute flex items-center px-1.5"
            >
              <span className="font-[var(--font-dot)] text-[36px] leading-none tracking-tight text-white tabular-nums">
                {clock.hhmm}
              </span>
              <div className="ml-2 flex flex-col leading-tight font-[var(--font-dot)]">
                <span className="text-[11px] text-white">{weather.cityCode}</span>
                <span className="text-[11px] text-[#A1A1AA]">{clock.ampm}</span>
              </div>
            </div>

            {/* 2. Upper-Left: Canvas Analog Clock */}
            <div
              style={{ left: '5%', top: '20.8%' }}
              className="absolute flex items-center justify-center"
            >
              <AnalogClockCanvas size={108} timeZone={city.timeZone} />
            </div>

            {/* 3. Middle-Left Pill: Red dot + REC */}
            <button
              type="button"
              onClick={() => setShowRecorderModal(true)}
              aria-label="Open Quick Voice Recorder"
              style={{ left: '3.5%', top: '37.2%', width: '43%', height: '7.4%' }}
              className="absolute flex items-center justify-center gap-2.5 rounded-full hover:bg-white/5 transition-colors focus-visible:outline-2 focus-visible:outline-[#D71921]"
            >
              <span className="w-3 h-3 rounded-full bg-[#D71921]" aria-hidden="true" />
              <span className="font-[var(--font-dot)] text-[22px] tracking-[0.18em] text-white">REC</span>
            </button>

            {/* 4. Top-Right Stacked: Live Weather */}
            <div
              style={{ left: '53.5%', top: '19%', width: '43%', height: '7.5%' }}
              className="absolute flex items-center gap-2 px-2"
            >
              <DotMatrixWeatherIcon condition={weather.conditionKey} className="w-6 h-5 shrink-0" />
              <span className="text-[12px] font-medium text-white truncate">{weather.conditionLabel}</span>
            </div>

            <div
              style={{ left: '53.5%', top: '29.2%', width: '43%', height: '7.5%' }}
              className="absolute flex items-center gap-3 px-2"
            >
              <span className="text-[28px] font-semibold tracking-tight text-white tabular-nums">
                {weather.temperatureC}°
              </span>
              <div className="flex flex-col text-[11px] leading-tight tabular-nums">
                <span className="text-white">^ {weather.highC}°</span>
                <span className="text-[#A1A1AA]">v {weather.lowC}°</span>
              </div>
            </div>

            {/* 5. Middle-Right Card: Quote Widget */}
            <button
              type="button"
              onClick={onCycleQuote}
              aria-label="Cycle binary and tech quote"
              style={{ left: '50.5%', top: '39.2%', width: '46%', height: '15.2%' }}
              className="absolute rounded-[20px] bg-[#1B1C1E]/90 border border-white/10 hover:border-white/25 px-2.5 py-1.5 flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#D71921]"
            >
              <DotMatrixHeartLinkIcon className="w-5 h-3.5 shrink-0" />
              <p className="font-[var(--font-serif-quote)] text-[9.5px] leading-[1.25] text-white text-center line-clamp-4">
                “{currentQuote.text}”
              </p>
            </button>

            {/* 6. Lower-Left Rounded Zone: Enlarged 6-Icon App Folder */}
            <div
              style={{ left: '1.5%', top: '56.4%', width: '46%', height: '16.8%' }}
              className="absolute flex flex-col justify-between px-2.5 py-2.5"
            >
              <div className="flex items-center justify-around">
                {folderSlots.slice(0, 3).map((slot) =>
                  renderSlotButton(slot, 'w-9 h-9', 'w-4 h-4')
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowFolderModal(true)}
                aria-label="Open enlarged app folder"
                className="mx-auto flex items-center justify-center gap-1 px-3 py-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <span className="w-1 h-1 rounded-full bg-white/75" />
                <span className="w-1 h-1 rounded-full bg-white/75" />
                <span className="w-1 h-1 rounded-full bg-white/75" />
                <span className="w-1 h-1 rounded-full bg-white/75" />
              </button>

              <div className="flex items-center justify-around">
                {folderSlots.slice(3, 6).map((slot) =>
                  renderSlotButton(slot, 'w-9 h-9', 'w-4 h-4')
                )}
              </div>
            </div>

            {/* 7. Lower-Center Red Pill: 2 Large Monochrome Apps */}
            <div
              style={{ left: '51.3%', top: '56.8%', width: '17.6%', height: '16.8%' }}
              className="absolute flex flex-col items-center justify-evenly py-1"
            >
              {redSlots.map((slot) =>
                renderSlotButton(slot, 'w-11 h-11', 'w-5 h-5', 'bg-[#0F0F10]')
              )}
            </div>

            {/* 8. Lower-Right Vertical Pill: 3 Quick Toggles (Wi-Fi, Mobile Data, DND) */}
            <div
              style={{ left: '71.5%', top: '57.2%', width: '19%', height: '25.2%' }}
              className="absolute flex flex-col items-center justify-evenly py-1"
            >
              <button
                type="button"
                onClick={() => setShowConnectivitySheet(true)}
                aria-label="Wi-Fi connectivity panel"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  state.wifiEnabled ? 'bg-[#26282C] text-white' : 'bg-[#0F0F10] text-white/45'
                }`}
              >
                <Wifi className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowConnectivitySheet(true)}
                aria-label="Mobile Data connectivity panel"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  state.mobileDataEnabled ? 'bg-[#D71921] text-white' : 'bg-[#26282C] text-white/50'
                }`}
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleDnd}
                aria-label="Toggle Do Not Disturb"
                aria-pressed={state.dndEnabled}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  state.dndEnabled ? 'bg-white text-[#0F0F10]' : 'bg-[#26282C] text-white'
                }`}
              >
                <BellOff className="w-4 h-4" />
              </button>
            </div>

            {/* 9. Pre-Dock Row: 3 icons (Notes, Claude, ChatGPT) */}
            <div
              style={{ left: '3%', top: '74.5%', width: '62%', height: '8.2%' }}
              className="absolute flex items-center justify-around px-2"
            >
              {preDockSlots.map((slot) =>
                renderSlotButton(slot, 'w-10 h-10', 'w-4 h-4')
              )}
            </div>

            {/* 10. Bottom Dock: 4 icons (Phone, Messages, Camera, Custom) */}
            <div
              style={{ left: '8.5%', top: '83.6%', width: '85%', height: '8.5%' }}
              className="absolute flex items-center justify-around px-2"
            >
              {dockSlots.map((slot) =>
                renderSlotButton(slot, 'w-11 h-11', 'w-4.5 h-4.5')
              )}
            </div>

            {/* Swipe-up / App Drawer Trigger */}
            <button
              type="button"
              onClick={() => setShowAppDrawer(true)}
              aria-label="Open searchable monochrome App Drawer"
              className="absolute bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full flex flex-col items-center gap-1 hover:bg-white/10 transition-colors"
            >
              <span className="text-[10px] font-medium text-white/70">App Drawer</span>
              <span className="w-16 h-1 rounded-full bg-white/80" />
            </button>
          </div>
        ) : (
          /* MODE B: STOCK NOTHING LAUNCHER WITH PINNED WIDGETS */
          <div className="relative z-10 h-full px-4 pt-6 pb-8 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] text-[#A1A1AA] px-1">
                <span>Stock Nothing Launcher</span>
                <span>4x5 Grid</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {state.pinnedWidgets.includes('digital_clock') && (
                  <div className="rounded-[20px] bg-[#1B1C1E]/90 border border-white/10 px-3 py-2.5 flex items-center justify-between">
                    <span className="font-[var(--font-dot)] text-2xl text-white tabular-nums">{clock.hhmm}</span>
                    <div className="text-right font-[var(--font-dot)] text-[10px] leading-tight">
                      <div className="text-white">{weather.cityCode}</div>
                      <div className="text-[#A1A1AA]">{clock.ampm}</div>
                    </div>
                  </div>
                )}

                {state.pinnedWidgets.includes('weather') && (
                  <div className="rounded-[20px] bg-[#1B1C1E]/90 border border-white/10 px-3 py-2.5 flex items-center justify-between">
                    <span className="text-xl font-semibold text-white tabular-nums">{weather.temperatureC}°</span>
                    <div className="text-right text-[10px] text-[#A1A1AA] tabular-nums">
                      <div>^ {weather.highC}°</div>
                      <div>v {weather.lowC}°</div>
                    </div>
                  </div>
                )}

                {state.pinnedWidgets.includes('analog_clock') && (
                  <div className="rounded-[20px] bg-[#1B1C1E]/90 border border-white/10 p-3 flex items-center justify-center">
                    <AnalogClockCanvas size={88} timeZone={city.timeZone} />
                  </div>
                )}

                {state.pinnedWidgets.includes('quote') && (
                  <button
                    type="button"
                    onClick={onCycleQuote}
                    className="rounded-[20px] bg-[#1B1C1E]/90 border border-white/10 p-3 flex flex-col items-center justify-center gap-1.5 text-center"
                  >
                    <DotMatrixHeartLinkIcon className="w-5 h-3.5" />
                    <span className="font-[var(--font-serif-quote)] text-[10px] leading-snug text-white line-clamp-3">
                      “{currentQuote.text}”
                    </span>
                  </button>
                )}

                {state.pinnedWidgets.includes('quick_rec') && (
                  <button
                    type="button"
                    onClick={() => setShowRecorderModal(true)}
                    className="col-span-2 rounded-full bg-[#1B1C1E]/90 border border-white/10 py-2.5 flex items-center justify-center gap-2"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D71921]" />
                    <span className="font-[var(--font-dot)] text-sm tracking-widest text-white">REC</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl bg-[#1B1C1E]/90 border border-white/10 p-3 text-center">
                <p className="text-[11px] text-[#A1A1AA] mb-2">
                  Mode B active: Stock Nothing OS home with {state.pinnedWidgets.length} pinned Glance widgets.
                </p>
                <button
                  type="button"
                  onClick={onEnableModeA}
                  className="px-3 py-1.5 rounded-lg bg-[#D71921] text-white text-xs font-medium hover:bg-[#b9151c] transition-colors"
                >
                  Switch to Mode A Bento
                </button>
              </div>
              <div className="w-16 h-1 rounded-full bg-white/75 mx-auto" />
            </div>
          </div>
        )}

        {/* MODAL: ENLARGED APP FOLDER */}
        {showFolderModal && (
          <div
            role="dialog"
            aria-label="Enlarged App Folder"
            className="absolute inset-0 z-30 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <div className="w-full rounded-[26px] bg-[#1B1C1E] border border-[#2A2C30] p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="font-[var(--font-dot)] text-base tracking-wide text-white">ESSENTIALS</span>
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  aria-label="Close folder"
                  className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {folderSlots.map((slot) => {
                  const app = findAppById(state.slotMappings[slot]);
                  return (
                    <div key={slot} className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowFolderModal(false);
                          handleSlotAction(slot);
                        }}
                        className="w-12 h-12 rounded-full bg-[#0F0F10] border border-white/10 flex items-center justify-center text-white hover:border-white/30"
                      >
                        <MonochromeAppGlyph glyph={app.glyph} className="w-5 h-5" />
                      </button>
                      <span className="text-[11px] text-[#A1A1AA] truncate max-w-[70px]">{app.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MODAL: SEARCHABLE MONOCHROME APP DRAWER */}
        {showAppDrawer && (
          <div
            role="dialog"
            aria-label="Monochrome App Drawer"
            className="absolute inset-0 z-30 bg-[#0F0F10]/96 backdrop-blur-md flex flex-col p-4 pt-10"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-[var(--font-dot)] text-lg text-white">ALL APPS</span>
              <button
                type="button"
                onClick={() => setShowAppDrawer(false)}
                aria-label="Close app drawer"
                className="px-2.5 py-1 rounded-lg text-xs text-[#A1A1AA] hover:text-white"
              >
                Close
              </button>
            </div>
            <label className="sr-only" htmlFor="drawer-search">
              Search installed apps
            </label>
            <div className="relative mb-4">
              <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="drawer-search"
                type="text"
                value={drawerQuery}
                onChange={(e) => setDrawerQuery(e.target.value)}
                placeholder="Search installed apps..."
                className="w-full rounded-xl bg-[#1B1C1E] border border-[#2A2C30] pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#D71921]"
              />
            </div>
            <div className="flex-1 overflow-y-auto grid grid-cols-4 gap-y-4 gap-x-2 content-start pr-1">
              {drawerApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    onLaunchApp(app);
                    setShowAppDrawer(false);
                  }}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <span className="w-11 h-11 rounded-full bg-[#1B1C1E] border border-white/10 group-hover:border-white/30 flex items-center justify-center text-white">
                    <MonochromeAppGlyph glyph={app.glyph} className="w-4.5 h-4.5" />
                  </span>
                  <span className="text-[10px] text-[#D4D4D8] truncate max-w-[66px]">{app.name}</span>
                </button>
              ))}
              {drawerApps.length === 0 && (
                <p className="col-span-4 text-center text-xs text-[#71717A] py-8">
                  No installed apps match “{drawerQuery}”.
                </p>
              )}
            </div>
          </div>
        )}

        {/* MODAL: QUICK REC VOICE MEMO */}
        {showRecorderModal && (
          <div
            role="dialog"
            aria-label="Quick Voice Recorder"
            className="absolute inset-0 z-30 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <div className="w-full rounded-[24px] bg-[#1B1C1E] border border-[#2A2C30] p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D71921]" />
                <span className="font-[var(--font-dot)] text-base tracking-widest text-white">QUICK REC</span>
              </div>
              <div className="font-[var(--font-dot)] text-3xl text-white tabular-nums mb-4">
                {String(Math.floor(recSeconds / 60)).padStart(2, '0')}:
                {String(recSeconds % 60).padStart(2, '0')}
              </div>
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isRecording) {
                      setIsRecording(false);
                    } else {
                      setRecSeconds(0);
                      setIsRecording(true);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#D71921] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-[#b9151c] transition-colors"
                >
                  {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isRecording ? 'Stop' : 'Start Recording'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRecording(false);
                    setShowRecorderModal(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#0F0F10] border border-[#2A2C30] text-xs text-[#A1A1AA] hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHEET: INTERNET CONNECTIVITY PANEL */}
        {showConnectivitySheet && (
          <div
            role="dialog"
            aria-label="Internet Connectivity Panel"
            className="absolute inset-0 z-30 bg-black/70 flex items-end"
          >
            <div className="w-full rounded-t-[28px] bg-[#1B1C1E] border-t border-[#2A2C30] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Internet</span>
                <button
                  type="button"
                  onClick={() => setShowConnectivitySheet(false)}
                  className="text-xs text-[#A1A1AA] hover:text-white"
                >
                  Done
                </button>
              </div>
              <button
                type="button"
                onClick={onToggleWifi}
                className="w-full flex items-center justify-between rounded-xl bg-[#0F0F10] border border-[#2A2C30] px-3.5 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-white">
                  <Wifi className="w-4 h-4" /> Wi-Fi
                </span>
                <span className={state.wifiEnabled ? 'text-white' : 'text-[#71717A]'}>
                  {state.wifiEnabled ? 'Connected' : 'Off'}
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleMobileData}
                className="w-full flex items-center justify-between rounded-xl bg-[#0F0F10] border border-[#2A2C30] px-3.5 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-white">
                  <ArrowUpDown className="w-4 h-4 text-[#D71921]" /> Mobile Data (5G)
                </span>
                <span className={state.mobileDataEnabled ? 'text-white' : 'text-[#71717A]'}>
                  {state.mobileDataEnabled ? 'Active' : 'Off'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* MODAL: REMAP / FALLBACK APP PICKER */}
        {remappingSlot && (
          <div
            role="dialog"
            aria-label={`Remap ${SLOT_LABELS[remappingSlot]}`}
            className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-h-[82%] rounded-[24px] bg-[#1B1C1E] border border-[#2A2C30] p-4 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-white truncate">
                  Assign {SLOT_LABELS[remappingSlot]}
                </span>
                <button
                  type="button"
                  onClick={() => setRemappingSlot(null)}
                  aria-label="Close slot picker"
                  className="text-[#A1A1AA] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Filter installed apps..."
                className="w-full rounded-xl bg-[#0F0F10] border border-[#2A2C30] px-3 py-1.5 text-xs text-white mb-2.5 focus:outline-none focus:border-[#D71921]"
              />
              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                {pickerApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => {
                      onRemapSlot(remappingSlot, app.id);
                      setRemappingSlot(null);
                      setPickerQuery('');
                    }}
                    className="w-full flex items-center gap-2.5 rounded-xl bg-[#0F0F10] border border-transparent hover:border-[#2A2C30] px-2.5 py-2 text-left"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#1B1C1E] flex items-center justify-center text-white shrink-0">
                      <MonochromeAppGlyph glyph={app.glyph} className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">{app.name}</div>
                      <div className="text-[10px] text-[#71717A] truncate">{app.packageName}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
