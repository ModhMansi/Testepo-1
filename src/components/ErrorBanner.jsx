import { AlertTriangle, X } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';

export default function ErrorBanner() {
  const { error, setError } = useWeather();
  if (!error) return null;

  return (
    <div className="error-banner fade-up" role="alert">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <AlertTriangle size={20} color="#f87171" style={{ flexShrink: 0 }} />
        <span style={{ fontSize: '0.94rem', fontWeight: 500 }}>{error}</span>
      </div>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setError(null)}
        aria-label="Dismiss error"
        style={{ width: 32, height: 32, flexShrink: 0 }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
