import { Heart, RefreshCw, ArrowDown, ArrowUp, Thermometer, MapPin, Droplets } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { getWeatherCondition } from '../services/weatherApi';
import { formatTemp, formatTime } from '../utils/formatters';
import { WeatherIllustration } from './WeatherIllustration';

export default function CurrentWeatherCard() {
  const { location, weather, unit, isFavorite, toggleFavorite, refreshWeather, loading } =
    useWeather();

  if (!weather || !location) return null;

  const { current, timezone } = weather;
  const condition = getWeatherCondition(current.weatherCode, current.isDay);
  const favorited = isFavorite(location);

  return (
    <section className="glass-card hero-card fade-up" aria-label="Current Weather">
      <div className="hero-top">
        <div>
          <div className="location-title">
            <MapPin
              size={22}
              style={{ display: 'inline', marginRight: 8, color: 'var(--accent)', verticalAlign: '-3px' }}
            />
            {location.name}
          </div>
          <div className="location-subtitle">
            <span>{[location.admin1, location.country].filter(Boolean).join(', ')}</span>
            <span>•</span>
            <span>Updated {formatTime(current.time)} ({timezone})</span>
          </div>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={refreshWeather}
            disabled={loading}
            title="Refresh weather data"
            aria-label="Refresh weather data"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin-slow' : ''} />
          </button>

          <button
            type="button"
            className={`fav-btn ${favorited ? 'is-fav' : ''}`}
            onClick={() => toggleFavorite(location)}
            aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart size={16} fill={favorited ? 'currentColor' : 'none'} />
            <span>{favorited ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <div className="hero-main">
        <div>
          <div className="temp-display">{formatTemp(current.temperature, unit)}</div>
          <div className="condition-label">{condition.label}</div>
          <div className="condition-desc">{condition.description}</div>
        </div>

        <WeatherIllustration code={current.weatherCode} isDay={current.isDay} size={136} />
      </div>

      <div className="hero-bottom">
        <div className="hero-pill">
          <Thermometer size={16} style={{ color: 'var(--accent)' }} />
          <span>Feels like {formatTemp(current.apparentTemperature, unit)}</span>
        </div>
        <div className="hero-pill">
          <ArrowUp size={16} style={{ color: '#fb923c' }} />
          <span>High {formatTemp(current.tempMax, unit)}</span>
        </div>
        <div className="hero-pill">
          <ArrowDown size={16} style={{ color: '#38bdf8' }} />
          <span>Low {formatTemp(current.tempMin, unit)}</span>
        </div>
        <div className="hero-pill">
          <Droplets size={16} style={{ color: '#60a5fa' }} />
          <span>Rain {current.rainProbability}%</span>
        </div>
      </div>
    </section>
  );
}
