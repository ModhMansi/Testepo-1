import { useState } from 'react';
import { Clock, Droplets } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useWeather } from '../context/WeatherContext';
import { convertTemp, formatHour, formatTemp } from '../utils/formatters';
import { WeatherSmallIcon } from './WeatherIllustration';

export default function HourlyForecast() {
  const { weather, unit } = useWeather();
  const [chartMode, setChartMode] = useState('temp'); // 'temp' | 'rain'

  if (!weather || !weather.hourly) return null;

  const chartData = weather.hourly.map((item, idx) => ({
    label: idx === 0 ? 'Now' : formatHour(item.time),
    temp: convertTemp(item.temperature, unit),
    rain: item.rainProbability,
  }));

  return (
    <section className="glass-card section-card fade-up" aria-label="24-Hour Forecast">
      <div className="section-header">
        <h2 className="section-title">
          <Clock size={20} style={{ color: 'var(--accent)' }} />
          <span>24-Hour Forecast</span>
        </h2>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="recent-chip"
            onClick={() => setChartMode('temp')}
            style={{
              background: chartMode === 'temp' ? 'var(--accent)' : 'var(--chip-bg)',
              color: chartMode === 'temp' ? '#fff' : 'var(--text-primary)',
              borderColor: chartMode === 'temp' ? 'var(--accent)' : 'var(--glass-border)',
            }}
          >
            Temperature (°{unit})
          </button>
          <button
            type="button"
            className="recent-chip"
            onClick={() => setChartMode('rain')}
            style={{
              background: chartMode === 'rain' ? 'var(--accent)' : 'var(--chip-bg)',
              color: chartMode === 'rain' ? '#fff' : 'var(--text-primary)',
              borderColor: chartMode === 'rain' ? 'var(--accent)' : 'var(--glass-border)',
            }}
          >
            Rain Probability (%)
          </button>
        </div>
      </div>

      <div className="hourly-strip">
        {weather.hourly.map((hour, idx) => (
          <div key={hour.time} className={`hourly-item ${idx === 0 ? 'is-now' : ''}`}>
            <span style={{ fontSize: '0.8rem', fontWeight: idx === 0 ? 700 : 500, color: 'var(--text-secondary)' }}>
              {idx === 0 ? 'Now' : formatHour(hour.time)}
            </span>
            <WeatherSmallIcon code={hour.weatherCode} isDay={hour.isDay} size={24} />
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>
              {formatTemp(hour.temperature, unit, false)}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                fontSize: '0.74rem',
                color: '#38bdf8',
                fontWeight: 500,
              }}
            >
              <Droplets size={11} />
              {hour.rainProbability}%
            </span>
          </div>
        ))}
      </div>

      <div style={{ width: '100%', height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.55} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="rainAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.55} />
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="var(--chart-tick)"
              tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
              interval={2}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="var(--chart-tick)"
              tick={{ fill: 'var(--chart-tick)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              unit={chartMode === 'temp' ? `°` : '%'}
              domain={chartMode === 'rain' ? [0, 100] : ['auto', 'auto']}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--dropdown-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: 12,
                color: 'var(--text-primary)',
                fontSize: '0.86rem',
              }}
              formatter={(value) =>
                chartMode === 'temp' ? [`${value}°${unit}`, 'Temperature'] : [`${value}%`, 'Rain Chance']
              }
            />
            <Area
              type="monotone"
              dataKey={chartMode}
              stroke={chartMode === 'temp' ? '#38bdf8' : '#818cf8'}
              strokeWidth={2.5}
              fill={chartMode === 'temp' ? 'url(#tempAreaGrad)' : 'url(#rainAreaGrad)'}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
