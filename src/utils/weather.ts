export type WeatherConditionKey = 'clear' | 'partly_cloudy' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'snow';

export interface WeatherSnapshot {
  cityCode: string;
  cityName: string;
  temperatureC: number;
  highC: number;
  lowC: number;
  conditionLabel: string;
  conditionKey: WeatherConditionKey;
  updatedAtIso: string;
  source: 'open-meteo' | 'cached';
}

export interface CityPreset {
  code: string;
  name: string;
  lat: number;
  lon: number;
  timeZone: string;
}

export const CITY_PRESETS: CityPreset[] = [
  { code: 'DEL', name: 'New Delhi', lat: 28.6139, lon: 77.209, timeZone: 'Asia/Kolkata' },
  { code: 'LON', name: 'London', lat: 51.5072, lon: -0.1276, timeZone: 'Europe/London' },
  { code: 'NYC', name: 'New York', lat: 40.7128, lon: -74.006, timeZone: 'America/New_York' },
  { code: 'TYO', name: 'Tokyo', lat: 35.6762, lon: 139.6503, timeZone: 'Asia/Tokyo' },
];

export const DEFAULT_WEATHER_SNAPSHOT: WeatherSnapshot = {
  cityCode: 'DEL',
  cityName: 'New Delhi',
  temperatureC: 23,
  highC: 31,
  lowC: 20,
  conditionLabel: 'Partly Cloudy',
  conditionKey: 'partly_cloudy',
  updatedAtIso: '2026-12-07T19:50:00.000Z',
  source: 'cached',
};

export function mapWmoCodeToWeather(wmoCode: number): { label: string; key: WeatherConditionKey } {
  if (wmoCode === 0) return { label: 'Clear Sky', key: 'clear' };
  if (wmoCode >= 1 && wmoCode <= 2) return { label: 'Partly Cloudy', key: 'partly_cloudy' };
  if (wmoCode === 3) return { label: 'Overcast', key: 'cloudy' };
  if (wmoCode === 45 || wmoCode === 48) return { label: 'Foggy', key: 'fog' };
  if ((wmoCode >= 51 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82)) {
    return { label: 'Light Rain', key: 'rain' };
  }
  if ((wmoCode >= 71 && wmoCode <= 77) || wmoCode === 85 || wmoCode === 86) {
    return { label: 'Snow', key: 'snow' };
  }
  if (wmoCode >= 95) return { label: 'Thunderstorm', key: 'storm' };
  return { label: 'Partly Cloudy', key: 'partly_cloudy' };
}

export async function fetchOpenMeteoWeather(city: CityPreset): Promise<WeatherSnapshot> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Weather API responded with ${res.status}`);
    }
    const json = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number };
      daily?: { temperature_2m_max?: number[]; temperature_2m_min?: number[] };
    };
    const temp = Math.round(json.current?.temperature_2m ?? DEFAULT_WEATHER_SNAPSHOT.temperatureC);
    const high = Math.round(json.daily?.temperature_2m_max?.[0] ?? temp + 6);
    const low = Math.round(json.daily?.temperature_2m_min?.[0] ?? temp - 4);
    const mapped = mapWmoCodeToWeather(json.current?.weather_code ?? 2);
    return {
      cityCode: city.code,
      cityName: city.name,
      temperatureC: temp,
      highC: high,
      lowC: low,
      conditionLabel: mapped.label,
      conditionKey: mapped.key,
      updatedAtIso: new Date().toISOString(),
      source: 'open-meteo',
    };
  } finally {
    clearTimeout(timer);
  }
}

export function formatClockParts(date: Date, timeZone?: string): {
  hhmm: string;
  ampm: string;
  dayDate: string;
} {
  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  });
  const parts = timeFormatter.formatToParts(date);
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '09';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '49';
  const dayPeriod = (parts.find((p) => p.type === 'dayPeriod')?.value ?? 'AM').toUpperCase();

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone,
  });

  return {
    hhmm: `${hour}:${minute}`,
    ampm: dayPeriod,
    dayDate: dateFormatter.format(date).toUpperCase(),
  };
}
