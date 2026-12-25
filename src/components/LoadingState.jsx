import { CloudSun } from 'lucide-react';

export default function LoadingState() {
  return (
    <div className="fade-up" aria-busy="true" aria-label="Loading weather data">
      <div
        className="glass-card"
        style={{
          padding: '28px 24px',
          marginBottom: 22,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            display: 'grid',
            placeItems: 'center',
            background: 'var(--accent-glow)',
            color: 'var(--accent)',
          }}
        >
          <CloudSun size={26} className="animate-spin-slow" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Fetching real-time atmosphere data...</div>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Syncing current conditions, 24-hour outlook, and 7-day forecast
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="skeleton" style={{ height: 310 }} />
        <div className="details-grid">
          <div className="skeleton" style={{ height: 148 }} />
          <div className="skeleton" style={{ height: 148 }} />
          <div className="skeleton" style={{ height: 148 }} />
          <div className="skeleton" style={{ height: 148 }} />
        </div>
      </div>
    </div>
  );
}
