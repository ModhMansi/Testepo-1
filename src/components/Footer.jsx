import { Link } from 'react-router-dom';
import { CloudSun } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
          <CloudSun size={18} style={{ color: 'var(--accent)' }} />
          <span>AetherWeather</span>
          <span style={{ opacity: 0.5 }}>•</span>
          <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
            Real-time global weather & forecast platform
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <Link to="/" style={{ opacity: 0.85 }}>Dashboard</Link>
          <Link to="/forecast" style={{ opacity: 0.85 }}>7-Day Forecast</Link>
          <Link to="/favorites" style={{ opacity: 0.85 }}>Favorites</Link>
          <Link to="/about" style={{ opacity: 0.85 }}>About Us</Link>
          <span style={{ color: 'var(--text-muted)' }}>Powered by Open-Meteo API</span>
        </div>
      </div>
    </footer>
  );
}
