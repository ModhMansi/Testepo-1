import { CloudSun, Globe, Cpu, ShieldCheck, Sparkles, Layers } from 'lucide-react';

export default function AboutPage() {
  const features = [
    {
      icon: Globe,
      title: 'Global Real-Time Coverage',
      desc: 'Powered by the Open-Meteo Forecast & Geocoding APIs, delivering live atmospheric telemetry for any city, town, or coordinate worldwide.',
    },
    {
      icon: Sparkles,
      title: 'Dynamic Atmospheric UI',
      desc: 'Glassmorphic cards and adaptive sky gradients shift automatically between sunny, cloudy, rainy, snowy, stormy, and night conditions.',
    },
    {
      icon: Layers,
      title: 'Interactive Data Visualizations',
      desc: '24-hour temperature and precipitation probability curves alongside 7-day high/low trend charts built with Recharts.',
    },
    {
      icon: ShieldCheck,
      title: 'Privacy-First Geolocation',
      desc: 'Optional browser geolocation detects your local weather on demand, while favorites and recent searches stay stored locally in your browser.',
    },
  ];

  const techStack = [
    'React 19',
    'React Router',
    'Open-Meteo Weather API',
    'Open-Meteo Geocoding API',
    'Recharts',
    'Lucide React Icons',
    'Glassmorphic CSS3',
    'Vite',
  ];

  return (
    <div className="container">
      <section className="glass-card section-card fade-up" style={{ padding: '34px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <div className="brand-icon" style={{ width: 48, height: 48 }}>
            <CloudSun size={26} />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800 }}>
              About AetherWeather
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Precision meteorological intelligence crafted with a modern, accessible interface.
            </p>
          </div>
        </div>

        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 820 }}>
          AetherWeather is a full-featured global weather forecasting platform designed to make
          complex atmospheric data effortless to read. Whether you are planning your daily commute,
          checking UV exposure, or tracking a 7-day outlook across multiple favorite cities,
          AetherWeather delivers live, uncached meteorological data without clutter.
        </p>
      </section>

      <div className="cards-grid-2" style={{ marginBottom: 22 }}>
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card glass-card-interactive section-card fade-up" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <Icon size={20} style={{ color: 'var(--accent)' }} />
                <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{item.title}</h2>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <section className="glass-card section-card fade-up">
        <div className="section-header" style={{ marginBottom: 14 }}>
          <h2 className="section-title">
            <Cpu size={20} style={{ color: 'var(--accent)' }} />
            <span>Technology Stack</span>
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {techStack.map((tech) => (
            <span key={tech} className="recent-chip" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
              {tech}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
