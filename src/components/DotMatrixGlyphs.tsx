import React from 'react';
import { AppGlyphKey } from '../data/apps';
import { WeatherConditionKey } from '../utils/weather';

interface DotMatrixWeatherProps {
  condition: WeatherConditionKey;
  className?: string;
}

const WEATHER_PATTERNS: Record<WeatherConditionKey, string[]> = {
  clear: [
    '..1..1..',
    '.1.11.1.',
    '..1111..',
    '11111111',
    '..1111..',
    '.1.11.1.',
    '..1..1..',
  ],
  partly_cloudy: [
    '...111..',
    '..11111.',
    '.1111111',
    '11111111',
    '.111111.',
  ],
  cloudy: [
    '..1111..',
    '.111111.',
    '11111111',
    '11111111',
    '.111111.',
  ],
  rain: [
    '...111..',
    '..11111.',
    '11111111',
    '.1.1.1.1',
    '1.1.1.1.',
  ],
  storm: [
    '...111..',
    '..11111.',
    '11111111',
    '.R.1.R.1',
    'R...R...',
  ],
  fog: [
    '11111111',
    '........',
    '.111111.',
    '........',
    '11111111',
  ],
  snow: [
    '...111..',
    '..11111.',
    '11111111',
    '.1..1..1',
    '1..1..1.',
  ],
};

export const DotMatrixWeatherIcon: React.FC<DotMatrixWeatherProps> = ({ condition, className = 'w-6 h-6' }) => {
  const pattern = WEATHER_PATTERNS[condition] ?? WEATHER_PATTERNS.partly_cloudy;
  const rows = pattern.length;
  const cols = pattern[0].length;
  return (
    <svg viewBox={`0 0 ${cols * 10} ${rows * 10}`} className={className} aria-hidden="true">
      {pattern.map((row, r) =>
        row.split('').map((ch, c) =>
          ch === '1' || ch === 'R' ? (
            <circle
              key={`${r}-${c}`}
              cx={c * 10 + 5}
              cy={r * 10 + 5}
              r={3.5}
              fill={ch === 'R' ? '#D71921' : '#FFFFFF'}
            />
          ) : null
        )
      )}
    </svg>
  );
};

export const DotMatrixHeartLinkIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-5' }) => {
  const pattern = [
    '.11..11.',
    '1..11..1',
    '1..RR..1',
    '.1R..R1.',
    '..1111..',
    '...11...',
  ];
  return (
    <svg viewBox="0 0 80 60" className={className} aria-hidden="true">
      {pattern.map((row, r) =>
        row.split('').map((ch, c) =>
          ch === '1' || ch === 'R' ? (
            <circle
              key={`${r}-${c}`}
              cx={c * 10 + 5}
              cy={r * 10 + 5}
              r={3.6}
              fill={ch === 'R' ? '#D71921' : '#FFFFFF'}
            />
          ) : null
        )
      )}
    </svg>
  );
};

export const MonochromeAppGlyph: React.FC<{ glyph: AppGlyphKey; className?: string }> = ({
  glyph,
  className = 'w-4 h-4',
}) => {
  const strokeProps = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (glyph) {
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 3c.6 4.6 4.4 8.4 9 9-4.6.6-8.4 4.4-9 9-.6-4.6-4.4-8.4-9-9 4.6-.6 8.4-4.4 9-9z" fill="currentColor" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="4" {...strokeProps} />
          <polygon points="10,9.5 15.5,12 10,14.5" fill="currentColor" />
        </svg>
      );
    case 'photos':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="7.5" r="3" {...strokeProps} />
          <circle cx="16.5" cy="12" r="3" {...strokeProps} />
          <circle cx="12" cy="16.5" r="3" {...strokeProps} />
          <circle cx="7.5" cy="12" r="3" {...strokeProps} />
        </svg>
      );
    case 'recorder':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="9" y="4" width="6" height="10" rx="3" {...strokeProps} />
          <path d="M6 11a6 6 0 0 0 12 0M12 17v3M9 20h6" {...strokeProps} />
        </svg>
      );
    case 'gmail':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3.5" y="6" width="17" height="12" rx="2.2" {...strokeProps} />
          <path d="M4 7.5l8 5.5 8-5.5" {...strokeProps} />
        </svg>
      );
    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" {...strokeProps} />
          <path d="M7.5 10c3-.8 6.5-.5 9 .8M8.2 13c2.4-.6 5.2-.4 7.4.6M9 15.8c1.8-.4 4-.2 5.6.5" {...strokeProps} />
        </svg>
      );
    case 'firefox':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" {...strokeProps} />
          <path d="M3.8 12h16.4M12 3.5a12 12 0 0 1 0 17M12 3.5a12 12 0 0 0 0 17" {...strokeProps} />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4.5 19.5l1.3-3.9A7.8 7.8 0 1 1 8.4 18.2l-3.9 1.3z" {...strokeProps} />
          <path d="M9.5 9.5c.3 2 2.2 3.9 4.2 4.2l1.2-1.1 1.6.9" {...strokeProps} />
        </svg>
      );
    case 'notes':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="5" y="4" width="14" height="16" rx="2" {...strokeProps} />
          <path d="M8.5 9h7M8.5 13h7M8.5 17h4" {...strokeProps} />
        </svg>
      );
    case 'claude':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" {...strokeProps} />
        </svg>
      );
    case 'chatgpt':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" {...strokeProps} />
          <path d="M12 3.5a4.5 4.5 0 0 1 4.5 4.5M20.5 12a4.5 4.5 0 0 1-4.5 4.5M12 20.5A4.5 4.5 0 0 1 7.5 16M3.5 12A4.5 4.5 0 0 1 8 7.5" {...strokeProps} />
        </svg>
      );
    case 'phone':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M6.5 4.5h3l1.5 4-2 1.6a11 11 0 0 0 4.9 4.9l1.6-2 4 1.5v3a2 2 0 0 1-2.2 2A14.5 14.5 0 0 1 4.5 6.7a2 2 0 0 1 2-2.2z" {...strokeProps} />
        </svg>
      );
    case 'messages':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M5 6h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3V8a2 2 0 0 1 2-2z" {...strokeProps} />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 8h3l1.5-2h7L17 8h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8z" {...strokeProps} />
          <circle cx="12" cy="14" r="3.2" {...strokeProps} />
        </svg>
      );
    case 'nothing_x':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" {...strokeProps} />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'terminal':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="14" rx="2" {...strokeProps} />
          <path d="M7.5 10l3 2.5-3 2.5M12.5 15h4" {...strokeProps} />
        </svg>
      );
    case 'maps':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 20s6-5.6 6-10.5a6 6 0 1 0-12 0C6 14.4 12 20 12 20z" {...strokeProps} />
          <circle cx="12" cy="9.5" r="2" {...strokeProps} />
        </svg>
      );
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4" y="5.5" width="16" height="14" rx="2" {...strokeProps} />
          <path d="M8 3.5v4M16 3.5v4M4 10h16" {...strokeProps} />
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" {...strokeProps} />
          <path d="M12 7.5V12l3 2" {...strokeProps} />
        </svg>
      );
    case 'calculator':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="5" y="3.5" width="14" height="17" rx="2" {...strokeProps} />
          <path d="M8 7.5h8M8.5 12h1.5M14 12h1.5M8.5 16h1.5M14 16h1.5" {...strokeProps} />
        </svg>
      );
    case 'files':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z" {...strokeProps} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3" {...strokeProps} />
          <path d="M12 4v2.5M12 17.5V20M4 12h2.5M17.5 12H20M6.3 6.3l1.8 1.8M15.9 15.9l1.8 1.8M17.7 6.3l-1.8 1.8M8.1 15.9l-1.8 1.8" {...strokeProps} />
        </svg>
      );
  }
};
