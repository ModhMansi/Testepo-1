import { Droplets, Wind, Gauge, Eye, Sunrise, Sunset, Compass, Sun } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import {
  formatTime,
  formatVisibility,
  formatWindSpeed,
  getWindDirectionLabel,
  getUVCategory,
  getDaylightProgress,
} from '../utils/formatters';

export default function WeatherDetailsGrid() {
  const { weather, unit } = useWeather();
  if (!weather) return null;

  const { current } = weather;
  const windDirLabel = getWindDirectionLabel(current.windDirection);
  const uvInfo = getUVCategory(current.uvIndexMax ?? 0);
  const daylightPct = getDaylightProgress(current.sunrise, current.sunset, current.time);

  return (
    <section className="details-grid fade-up" aria-label="Weather Details">
      <div className="glass-card glass-card-interactive detail-card">
        <div className="detail-header">
          <span>Humidity</span>
          <Droplets size={17} color="#38bdf8" />
        </div>
        <div className="detail-value">{current.humidity}%</div>
        <div className="detail-sub">
          {current.humidity > 70
            ? 'Humid air'
            : current.humidity < 30
            ? 'Dry air'
            : 'Comfortable moisture'}
        </div>
      </div>

      <div className="glass-card glass-card-interactive detail-card">
        <div className="detail-header">
          <span>Wind</span>
          <Wind size={17} color="#a78bfa" />
        </div>
        <div className="detail-value">{formatWindSpeed(current.windSpeed, unit)}</div>
        <div className="detail-sub" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Compass
            size={14}
            style={{
              transform: `rotate(${current.windDirection}deg)`,
              transition: 'transform 0.4s ease',
            }}
          />
          <span>
            Direction: {windDirLabel} ({Math.round(current.windDirection)}°)
          </span>
        </div>
      </div>

      <div className="glass-card glass-card-interactive detail-card">
        <div className="detail-header">
          <span>Pressure</span>
          <Gauge size={17} color="#34d399" />
        </div>
        <div className="detail-value">{Math.round(current.pressure)} hPa</div>
        <div className="detail-sub">
          {current.pressure >= 1015 ? 'High pressure system' : 'Low pressure system'}
        </div>
      </div>

      <div className="glass-card glass-card-interactive detail-card">
        <div className="detail-header">
          <span>Visibility</span>
          <Eye size={17} color="#fbbf24" />
        </div>
        <div className="detail-value">{formatVisibility(current.visibility, unit)}</div>
        <div className="detail-sub">
          {current.visibility >= 10000 ? 'Crystal clear view' : 'Reduced atmospheric clarity'}
        </div>
      </div>

      <div className="glass-card glass-card-interactive detail-card">
        <div className="detail-header">
          <span>Sunrise & Sunset</span>
          <Sunrise size={17} color="#fb923c" />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>SUNRISE</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{formatTime(current.sunrise)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>SUNSET</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              <Sunset size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />
              {formatTime(current.sunset)}
            </div>
          </div>
        </div>
        <div className="temp-bar-track" title={`Daylight progress: ${daylightPct}%`}>
          <div
            className="temp-bar-fill"
            style={{
              left: 0,
              width: `${daylightPct}%`,
              background: 'linear-gradient(90deg, #fb923c, #fde047)',
            }}
          />
        </div>
      </div>

      <div className="glass-card glass-card-interactive detail-card">
        <div className="detail-header">
          <span>Max UV Index</span>
          <Sun size={17} color={uvInfo.color} />
        </div>
        <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>{Math.round(current.uvIndexMax ?? 0)}</span>
          <span
            style={{
              fontSize: '0.78rem',
              padding: '3px 10px',
              borderRadius: 999,
              background: `${uvInfo.color}26`,
              color: uvInfo.color,
              fontWeight: 600,
            }}
          >
            {uvInfo.label}
          </span>
        </div>
        <div className="detail-sub">Cloud cover: {current.cloudCover}%</div>
      </div>
    </section>
  );
}
