import React from 'react';
import { Check, Image as ImageIcon, MapPin, BellOff, Pin, RotateCcw } from 'lucide-react';
import { HybridSuiteState } from '../utils/launcherState';

interface ControlHubViewProps {
  state: HybridSuiteState;
  onToggleFullBentoMode: (enabled: boolean) => void;
  onToggleAutoApplyWallpaper: (checked: boolean) => void;
  onApplyWallpaper: () => void;
  onTogglePinWidget: (widgetId: string) => void;
  onToggleLocationPermission: () => void;
  onToggleDndPermission: () => void;
  onResetSlots: () => void;
  onJumpToSimulator: () => void;
}

const WIDGET_LIST = [
  { id: 'digital_clock', name: 'Digital World Clock', size: '2x1', provider: 'DigitalClockWidgetReceiver' },
  { id: 'analog_clock', name: 'Analog Clock Canvas', size: '2x2', provider: 'AnalogClockWidgetProvider' },
  { id: 'quick_rec', name: 'Quick REC Shortcut', size: '2x1', provider: 'QuickRecWidgetReceiver' },
  { id: 'weather', name: 'Live Open-Meteo Weather', size: '2x2 & 2x1', provider: 'WeatherWidgetReceiver' },
  { id: 'quote', name: 'Quote / Fortune Card', size: '2x2', provider: 'QuoteWidgetReceiver' },
];

export const ControlHubView: React.FC<ControlHubViewProps> = ({
  state,
  onToggleFullBentoMode,
  onToggleAutoApplyWallpaper,
  onApplyWallpaper,
  onTogglePinWidget,
  onToggleLocationPermission,
  onToggleDndPermission,
  onResetSlots,
  onJumpToSimulator,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 cols: MainActivity Dashboard Mirror */}
      <div className="lg:col-span-7 space-y-6">
        {/* Mode A Card */}
        <section className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                1-Click Full Bento Mode
              </h2>
              <p className="text-sm text-[#A1A1AA] mt-1">
                {state.fullBentoModeEnabled
                  ? 'BentoHomeActivity enabled via PackageManager · RoleManager.ROLE_HOME active'
                  : 'BentoHomeActivity disabled · Android reverts cleanly to stock Nothing Launcher'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.fullBentoModeEnabled}
              aria-label="Toggle 1-Click Full Bento Mode"
              onClick={() => onToggleFullBentoMode(!state.fullBentoModeEnabled)}
              className={`relative w-14 h-8 rounded-full transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#D71921] ${
                state.fullBentoModeEnabled ? 'bg-[#D71921]' : 'bg-[#2A2C30]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform duration-150 ${
                  state.fullBentoModeEnabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <label className="flex items-center gap-3 text-sm text-[#D4D4D8] cursor-pointer">
            <input
              type="checkbox"
              checked={state.autoApplyWallpaperOnSwitch}
              onChange={(e) => onToggleAutoApplyWallpaper(e.target.checked)}
              className="w-4 h-4 accent-[#D71921] rounded"
            />
            <span>Automatically apply Bento wallpaper to Home and Lock screen on activation</span>
          </label>

          <div className="pt-3 border-t border-[#2A2C30] flex flex-wrap items-center justify-between gap-3 text-xs text-[#A1A1AA]">
            <span>Component: BentoHomeActivity ({state.fullBentoModeEnabled ? 'ENABLED' : 'DISABLED'})</span>
            <button
              type="button"
              onClick={onJumpToSimulator}
              className="text-white font-medium hover:underline"
            >
              Inspect live in 20:9 Simulator
            </button>
          </div>
        </section>

        {/* Mode B Card */}
        <section className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
                Stock Nothing Launcher Mode
              </h2>
              <p className="text-sm text-[#A1A1AA] mt-1">
                Apply the Bento wallpaper and pin individual Glance AppWidgets on your stock home screen.
              </p>
            </div>
            <button
              type="button"
              onClick={onApplyWallpaper}
              className="px-4 py-2 rounded-xl bg-[#D71921] text-white text-xs font-medium flex items-center gap-2 hover:bg-[#b9151c] transition-colors whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{state.wallpaperApplied ? 'Wallpaper Applied' : 'Apply Bento Wallpaper'}</span>
            </button>
          </div>

          <div className="divide-y divide-[#2A2C30] border-t border-[#2A2C30]">
            {WIDGET_LIST.map((widget) => {
              const isPinned = state.pinnedWidgets.includes(widget.id);
              return (
                <div key={widget.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{widget.name}</div>
                    <div className="text-xs text-[#A1A1AA] mt-0.5">
                      {widget.size} · {widget.provider}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePinWidget(widget.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 ${
                      isPinned
                        ? 'bg-[#0F0F10] border-white/25 text-white'
                        : 'bg-transparent border-[#2A2C30] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {isPinned ? <Check className="w-3.5 h-3.5 text-[#D71921]" /> : <Pin className="w-3.5 h-3.5" />}
                    <span>{isPinned ? 'Pinned to Home' : 'Pin Widget to Home'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Permissions Card */}
        <section className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
              System Permissions
            </h2>
            <button
              type="button"
              onClick={onResetSlots}
              className="text-xs text-[#A1A1AA] hover:text-white flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Custom Slots</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#0F0F10] border border-[#2A2C30] p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <MapPin className="w-4 h-4 text-[#A1A1AA] shrink-0" />
                  <span className="truncate">Location Access</span>
                </div>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  {state.locationPermissionGranted ? 'Granted · Open-Meteo active' : 'Using default DEL'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLocationPermission}
                className="px-3 py-1.5 rounded-lg bg-[#1B1C1E] border border-[#2A2C30] text-xs font-medium text-white hover:border-white/30 shrink-0"
              >
                {state.locationPermissionGranted ? 'Revoke' : 'Grant'}
              </button>
            </div>

            <div className="rounded-xl bg-[#0F0F10] border border-[#2A2C30] p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <BellOff className="w-4 h-4 text-[#A1A1AA] shrink-0" />
                  <span className="truncate">Notification Policy</span>
                </div>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  {state.dndPermissionGranted ? 'Granted · Direct DND toggle' : 'Required for DND toggle'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleDndPermission}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 ${
                  state.dndPermissionGranted
                    ? 'bg-[#1B1C1E] border border-[#2A2C30] text-white'
                    : 'bg-[#D71921] text-white'
                }`}
              >
                {state.dndPermissionGranted ? 'Revoke' : 'Grant'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Right 5 cols: Visual 4x5 Grid Placement Guide */}
      <aside className="lg:col-span-5 rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-6 space-y-5">
        <div>
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-white">
            Nothing 4×5 Grid Placement Guide
          </h2>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Align Mode B widgets directly inside the curved panels of bento_wallpaper.png on stock Nothing OS.
          </p>
        </div>

        <div className="rounded-2xl bg-[#0F0F10] border border-[#2A2C30] p-4">
          <div className="grid grid-cols-4 grid-rows-5 gap-2 aspect-[4/5]">
            {/* Row 1 */}
            <div className="col-span-2 rounded-xl bg-[#1B1C1E] border border-white/15 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] text-[#A1A1AA]">Cols 1–2 · Row 1</span>
              <span className="font-[var(--font-dot)] text-sm text-white">Digital Clock 2×1</span>
            </div>
            <div className="col-span-2 rounded-xl bg-[#1B1C1E] border border-white/15 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] text-[#A1A1AA]">Cols 3–4 · Row 1</span>
              <span className="text-xs font-medium text-white">Weather Cond. 2×1</span>
            </div>

            {/* Row 2-3 */}
            <div className="col-span-2 row-span-2 rounded-2xl bg-[#1B1C1E] border border-white/15 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] text-[#A1A1AA]">Cols 1–2 · Rows 2–3</span>
              <span className="text-xs font-medium text-white">Analog Clock 2×2</span>
            </div>
            <div className="col-span-2 rounded-xl bg-[#1B1C1E] border border-white/15 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] text-[#A1A1AA]">Cols 3–4 · Row 2</span>
              <span className="text-xs font-medium text-white">Temp + Hi/Lo 2×1</span>
            </div>

            {/* Row 3 right */}
            <div className="col-span-2 row-span-2 rounded-2xl bg-[#1B1C1E] border border-white/15 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] text-[#A1A1AA]">Cols 3–4 · Rows 3–4</span>
              <span className="font-[var(--font-serif-quote)] text-xs text-white">Quote / Fortune 2×2</span>
            </div>

            {/* Row 4 left */}
            <div className="col-span-2 rounded-xl bg-[#1B1C1E] border border-white/15 p-2.5 flex items-center justify-between">
              <span className="font-[var(--font-dot)] text-xs text-white">REC 2×1</span>
              <span className="w-2.5 h-2.5 rounded-full bg-[#D71921]" />
            </div>

            {/* Row 5 */}
            <div className="col-span-2 rounded-xl bg-[#27292D] border border-white/10 p-2.5 flex items-center justify-center">
              <span className="text-[11px] text-[#D4D4D8]">Enlarged Folder</span>
            </div>
            <div className="col-span-1 rounded-xl bg-[#D71921] p-2 flex items-center justify-center text-center">
              <span className="text-[10px] font-semibold text-white">Red Pill</span>
            </div>
            <div className="col-span-1 rounded-xl bg-[#1B1C1E] border border-white/10 p-2 flex items-center justify-center text-center">
              <span className="text-[10px] text-[#D4D4D8]">Toggles</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
