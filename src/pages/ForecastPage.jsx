import {
  CalendarDays,
  Droplets,
  Wind,
  Sunrise,
  Sunset,
  Sun,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useWeather } from '../context/WeatherContext';
import { getWeatherCondition } from '../services/weatherApi';
import {
  convertTemp,
  formatDayName,
  formatFullDate,
  formatTemp,
  formatTime,
  formatWindSpeed,
  getUVCategory,
} from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import { WeatherSmallIcon } from '../components/WeatherIllustration';

export default function ForecastPage() {
  const { location, weather, unit, loading } = useWeather();

  const chartData = weather
    ? weather.daily.map((d, i) => ({
        day: formatDayName(d.date, i),
        high: convertTemp(d.tempMax, unit),
        low: convertTemp(d.tempMin, unit),
      }))
    : [];

  return (
    <div className="container">
      <SearchBar />
      <ErrorBanner />

      {loading && !weather ? (
        <LoadingState />
      ) : (
        weather &&
        location && (
          <>
            <div className="glass-card section-card fade-up">
              <div className="section-header">
                <div>
                  <h1 className="section-title" style={{ fontSize: '1.45rem' }}>
                    <CalendarDays size={22} style={{ color: 'var(--accent)' }} />
                    <span>7-Day Extended Forecast</span>
                  </h1>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
                    <MapPin size={14} style={{ display: 'inline', marginRight: 5, verticalAlign: '-2px' }} />
                    {location.name}, {[location.admin1, location.country].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>

              <div style={{ width: '100%', height: 250, marginTop: 12 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                    <XAxis
                      dataKey="day"
                      stroke="var(--chart-tick)"
                      tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--chart-tick)"
                      tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      unit="°"
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--dropdown-bg)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 12,
                        color: 'var(--text-primary)',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="high"
                      name={`High (°${unit})`}
                      stroke="#fb923c"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="low"
                      name={`Low (°${unit})`}
                      stroke="#38bdf8"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cards-grid-2">
              {weather.daily.map((day, idx) => {
                const cond = getWeatherCondition(day.weatherCode, 1);
                const uvInfo = getUVCategory(day.uvIndexMax ?? 0);

                return (
                  <article key={day.date} className="glass-card glass-card-interactive section-card fade-up" style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                          {formatDayName(day.date, idx)}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          {formatFullDate(day.date)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <WeatherSmallIcon code={day.weatherCode} isDay={1} size={32} />
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>
                            {formatTemp(day.tempMax, unit)}
                          </div>
                          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                            Low {formatTemp(day.tempMin, unit)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)' }}>
                      {cond.label} — {cond.description}
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: 10,
                        paddingTop: 12,
                        borderTop: '1px solid var(--glass-border)',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Droplets size={15} color="#38bdf8" />
                        <span>Rain: {day.rainProbability}%</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Wind size={15} color="#a78bfa" />
                        <span>Max Wind: {formatWindSpeed(day.windSpeedMax, unit)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Sunrise size={15} color="#fb923c" />
                        <span>{formatTime(day.sunrise)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Sunset size={15} color="#f97316" />
                        <span>{formatTime(day.sunset)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Sun size={15} color={uvInfo.color} />
                        <span>UV Max: {Math.round(day.uvIndexMax ?? 0)} ({uvInfo.label})</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )
      )}
    </div>
  );
}
