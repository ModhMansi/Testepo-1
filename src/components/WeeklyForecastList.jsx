import { Link } from 'react-router-dom';
import { CalendarDays, Droplets, ArrowRight } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { getWeatherCondition } from '../services/weatherApi';
import { formatDayName, formatTemp } from '../utils/formatters';
import { WeatherSmallIcon } from './WeatherIllustration';

export default function WeeklyForecastList({ showViewAll = true }) {
  const { weather, unit } = useWeather();
  if (!weather || !weather.daily) return null;

  const days = weather.daily;
  const globalMin = Math.min(...days.map((d) => d.tempMin));
  const globalMax = Math.max(...days.map((d) => d.tempMax));
  const span = Math.max(1, globalMax - globalMin);

  return (
    <section className="glass-card section-card fade-up" aria-label="7-Day Forecast">
      <div className="section-header">
        <h2 className="section-title">
          <CalendarDays size={20} style={{ color: 'var(--accent)' }} />
          <span>7-Day Forecast</span>
        </h2>

        {showViewAll && (
          <Link
            to="/forecast"
            className="recent-chip"
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            <span>Detailed View</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="weekly-list">
        {days.map((day, idx) => {
          const cond = getWeatherCondition(day.weatherCode, 1);
          const leftPct = ((day.tempMin - globalMin) / span) * 100;
          const widthPct = Math.max(10, ((day.tempMax - day.tempMin) / span) * 100);

          return (
            <div key={day.date} className="weekly-row">
              <div style={{ fontWeight: idx === 0 ? 700 : 600 }}>
                {formatDayName(day.date, idx)}
              </div>

              <WeatherSmallIcon code={day.weatherCode} isDay={1} size={24} />

              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {cond.label}
              </div>

              <div
                className="weekly-rain-col"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  color: '#38bdf8',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                }}
              >
                <Droplets size={14} />
                <span>{day.rainProbability}%</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', minWidth: 32, textAlign: 'right' }}>
                  {formatTemp(day.tempMin, unit, false)}
                </span>
                <div className="temp-bar-track">
                  <div
                    className="temp-bar-fill"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                </div>
                <span style={{ fontSize: '0.92rem', fontWeight: 700, minWidth: 32 }}>
                  {formatTemp(day.tempMax, unit, false)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
