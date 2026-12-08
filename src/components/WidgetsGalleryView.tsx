import React, { useEffect, useState } from 'react';
import { Mic, RefreshCw } from 'lucide-react';
import { CURATED_QUOTES } from '../data/quotes';
import { CITY_PRESETS, CityPreset, formatClockParts, WeatherSnapshot } from '../utils/weather';
import { AnalogClockCanvas } from './AnalogClockCanvas';
import { DotMatrixHeartLinkIcon, DotMatrixWeatherIcon } from './DotMatrixGlyphs';

interface WidgetsGalleryViewProps {
  weather: WeatherSnapshot;
  city: CityPreset;
  quoteIndex: number;
  onSelectCity: (city: CityPreset) => void;
  onRefreshWeather: () => void;
  onCycleQuote: () => void;
  onTriggerRec: () => void;
}

export const WidgetsGalleryView: React.FC<WidgetsGalleryViewProps> = ({
  weather,
  city,
  quoteIndex,
  onSelectCity,
  onRefreshWeather,
  onCycleQuote,
  onTriggerRec,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [weatherSize, setWeatherSize] = useState<'2x2' | '2x1'>('2x2');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const clock = formatClockParts(now, city.timeZone);
  const quote = CURATED_QUOTES[quoteIndex % CURATED_QUOTES.length];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2C30] pb-5">
        <div>
          <h2 className="font-[var(--font-display)] text-xl font-semibold text-white">
            Mode B: Stock Nothing Launcher AppWidgets
          </h2>
          <p className="text-sm text-[#A1A1AA] mt-1">
            5 Jetpack Glance & RemoteViews widgets sharing DataStore, WorkManager, and Open-Meteo caches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#1B1C1E] border border-[#2A2C30]">
            {CITY_PRESETS.map((preset) => (
              <button
                key={preset.code}
                type="button"
                onClick={() => onSelectCity(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  city.code === preset.code
                    ? 'bg-[#D71921] text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {preset.code}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onRefreshWeather}
            aria-label="Refresh weather data"
            className="p-2.5 rounded-xl bg-[#1B1C1E] border border-[#2A2C30] text-white hover:border-white/30"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Widget 1: Digital World Clock (2x1) */}
        <div className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-5 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>01. Digital World Clock</span>
            <span>2×1 · Glance</span>
          </div>
          <div className="rounded-[24px] bg-[#0F0F10] border border-white/10 px-6 py-5 flex items-center justify-between">
            <span className="font-[var(--font-dot)] text-4xl text-white tabular-nums">
              {clock.hhmm}
            </span>
            <div className="text-right font-[var(--font-dot)] leading-tight">
              <div className="text-sm text-white">{city.code}</div>
              <div className="text-xs text-[#A1A1AA]">{clock.ampm}</div>
            </div>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Tap widget on stock home screen to cycle DEL, LON, NYC, and TYO timezones.
          </p>
        </div>

        {/* Widget 2: Analog Clock (2x2) */}
        <div className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-5 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>02. Analog Clock Canvas</span>
            <span>2×2 · RemoteViews</span>
          </div>
          <div className="flex justify-center py-2">
            <div className="rounded-[26px] bg-[#0F0F10] border border-white/10 p-4">
              <AnalogClockCanvas size={132} timeZone={city.timeZone} />
            </div>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Rendered via AnalogClockBitmapRenderer into RemoteViews with 60 ticks and red second dot.
          </p>
        </div>

        {/* Widget 3: Quick REC (2x1) */}
        <div className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-5 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>03. Quick REC Shortcut</span>
            <span>2×1 · Glance</span>
          </div>
          <button
            type="button"
            onClick={onTriggerRec}
            className="rounded-full bg-[#0F0F10] border border-white/10 hover:border-white/30 px-6 py-5 flex items-center justify-center gap-3 transition-colors"
          >
            <span className="w-3.5 h-3.5 rounded-full bg-[#D71921]" />
            <span className="font-[var(--font-dot)] text-2xl tracking-[0.2em] text-white">REC</span>
            <Mic className="w-4 h-4 text-[#A1A1AA] ml-1" />
          </button>
          <p className="text-xs text-[#A1A1AA]">
            Launches MediaStore.Audio.Media.RECORD_SOUND_ACTION or built-in memo modal.
          </p>
        </div>

        {/* Widget 4: Live Weather (2x2 & 2x1) */}
        <div className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-5 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>04. Live Weather</span>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0F0F10] border border-[#2A2C30]">
              <button
                type="button"
                onClick={() => setWeatherSize('2x2')}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  weatherSize === '2x2' ? 'bg-[#D71921] text-white' : 'text-[#A1A1AA]'
                }`}
              >
                2×2
              </button>
              <button
                type="button"
                onClick={() => setWeatherSize('2x1')}
                className={`px-2 py-0.5 rounded text-[11px] ${
                  weatherSize === '2x1' ? 'bg-[#D71921] text-white' : 'text-[#A1A1AA]'
                }`}
              >
                2×1
              </button>
            </div>
          </div>

          <div className="rounded-[24px] bg-[#0F0F10] border border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-semibold text-white tabular-nums">
                  {weather.temperatureC}°
                </span>
                <div className="text-xs leading-tight tabular-nums">
                  <div className="text-white">^ {weather.highC}°</div>
                  <div className="text-[#A1A1AA]">v {weather.lowC}°</div>
                </div>
              </div>
              <DotMatrixWeatherIcon condition={weather.conditionKey} className="w-8 h-7" />
            </div>
            {weatherSize === '2x2' && (
              <div className="pt-2 border-t border-[#2A2C30] flex items-center justify-between text-xs text-[#A1A1AA]">
                <span>{weather.cityName}</span>
                <span className="text-white">{weather.conditionLabel}</span>
              </div>
            )}
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Glance SizeMode.Responsive layout updated every 30 mins by WeatherRefreshWorker.
          </p>
        </div>

        {/* Widget 5: Quote / Fortune (2x2) */}
        <div className="rounded-2xl bg-[#1B1C1E] border border-[#2A2C30] p-5 flex flex-col justify-between gap-5 md:col-span-2 lg:col-span-2">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>05. Quote / Fortune Widget</span>
            <span>2×2 · Tap to cycle</span>
          </div>
          <button
            type="button"
            onClick={onCycleQuote}
            className="rounded-[24px] bg-[#0F0F10] border border-white/10 hover:border-white/30 p-6 flex flex-col items-center justify-center gap-3 text-center transition-colors"
          >
            <DotMatrixHeartLinkIcon className="w-8 h-6" />
            <p className="font-[var(--font-serif-quote)] text-lg text-white max-w-lg leading-relaxed">
              “{quote.text}”
            </p>
            <span className="text-xs text-[#A1A1AA]">— {quote.attribution}</span>
          </button>
          <p className="text-xs text-[#A1A1AA]">
            Shares QuoteRepository & DataStore index across Mode A launcher card and Mode B widget.
          </p>
        </div>
      </div>
    </div>
  );
};
