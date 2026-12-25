import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
} from 'lucide-react';
import { getWeatherCondition } from '../services/weatherApi';

/**
 * Small crisp icon for hourly & 7-day forecast rows.
 */
export function WeatherSmallIcon({ code, isDay = 1, size = 22 }) {
  const { category } = getWeatherCondition(code, isDay);

  switch (category) {
    case 'sunny':
      return <Sun size={size} color="#fbbf24" />;
    case 'clear-night':
      return <Moon size={size} color="#a5b4fc" />;
    case 'partly-cloudy':
      return <CloudSun size={size} color="#fcd34d" />;
    case 'cloudy-night':
      return <CloudMoon size={size} color="#cbd5e1" />;
    case 'cloudy':
      return <Cloud size={size} color="#94a3b8" />;
    case 'foggy':
      return <CloudFog size={size} color="#94a3b8" />;
    case 'rainy':
      return <CloudRain size={size} color="#38bdf8" />;
    case 'snowy':
      return <CloudSnow size={size} color="#e0f2fe" />;
    case 'stormy':
      return <CloudLightning size={size} color="#f59e0b" />;
    default:
      return <Cloud size={size} color="#94a3b8" />;
  }
}

/**
 * Large animated custom SVG illustration for the Hero Weather Card.
 */
export function WeatherIllustration({ code, isDay = 1, size = 132 }) {
  const { category } = getWeatherCondition(code, isDay);

  if (category === 'sunny') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className="animate-float" aria-hidden="true">
        <defs>
          <radialGradient id="heroSun" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
        </defs>
        <g className="animate-spin-slow" style={{ transformOrigin: '60px 60px' }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1="60"
              y1="10"
              x2="60"
              y2="22"
              stroke="#FDE047"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
        </g>
        <circle cx="60" cy="60" r="28" fill="url(#heroSun)" />
      </svg>
    );
  }

  if (category === 'clear-night') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className="animate-float" aria-hidden="true">
        <defs>
          <linearGradient id="moonGrad" x1="25" y1="20" x2="90" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0E7FF" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
        </defs>
        <path
          d="M72 22a34 34 0 1 0 26 56A28 28 0 0 1 72 22Z"
          fill="url(#moonGrad)"
        />
        <circle cx="88" cy="30" r="3" fill="#FEF08A" />
        <circle cx="98" cy="48" r="2" fill="#E0E7FF" />
        <circle cx="32" cy="28" r="2.2" fill="#FEF08A" />
      </svg>
    );
  }

  if (category === 'partly-cloudy' || category === 'cloudy-night') {
    const isNight = category === 'cloudy-night';
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className="animate-float" aria-hidden="true">
        <defs>
          <linearGradient id="pcCloud" x1="20" y1="50" x2="100" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        {isNight ? (
          <path d="M48 22a20 20 0 1 0 16 32A16 16 0 0 1 48 22Z" fill="#A5B4FC" />
        ) : (
          <circle cx="44" cy="44" r="20" fill="#FBBF24" />
        )}
        <path
          d="M34 88h48a16 16 0 0 0 2-31.8A22 22 0 0 0 42 52a18 18 0 0 0-8 36Z"
          fill="url(#pcCloud)"
        />
      </svg>
    );
  }

  if (category === 'rainy' || category === 'stormy') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className="animate-float" aria-hidden="true">
        <defs>
          <linearGradient id="rainCloud" x1="20" y1="25" x2="100" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <path
          d="M30 72h56a17 17 0 0 0 2-33.8A24 24 0 0 0 41 34a19 19 0 0 0-11 38Z"
          fill="url(#rainCloud)"
        />
        {category === 'stormy' ? (
          <polygon points="62,72 50,92 60,92 54,110 74,84 63,84" fill="#FBBF24" />
        ) : (
          <g stroke="#38BDF8" strokeWidth="4" strokeLinecap="round">
            <line x1="42" y1="82" x2="36" y2="98" />
            <line x1="60" y1="82" x2="54" y2="102" />
            <line x1="78" y1="82" x2="72" y2="98" />
          </g>
        )}
      </svg>
    );
  }

  if (category === 'snowy') {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" className="animate-float" aria-hidden="true">
        <path
          d="M30 70h56a17 17 0 0 0 2-33.8A24 24 0 0 0 41 32a19 19 0 0 0-11 38Z"
          fill="#E2E8F0"
        />
        <g fill="#E0F2FE">
          <circle cx="42" cy="86" r="4" />
          <circle cx="60" cy="96" r="4" />
          <circle cx="78" cy="86" r="4" />
          <circle cx="50" cy="104" r="3" />
          <circle cx="70" cy="102" r="3" />
        </g>
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="animate-float" aria-hidden="true">
      <defs>
        <linearGradient id="overcastCloud" x1="20" y1="35" x2="100" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <path
        d="M28 84h60a18 18 0 0 0 2-35.8A25 25 0 0 0 41 44a20 20 0 0 0-13 40Z"
        fill="url(#overcastCloud)"
      />
    </svg>
  );
}
