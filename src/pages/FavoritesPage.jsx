import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Trash2, ArrowRight, Droplets, Wind, Plus } from 'lucide-react';
import { useWeather } from '../context/WeatherContext';
import { fetchWeatherByCoords, getWeatherCondition } from '../services/weatherApi';
import { formatTemp, formatWindSpeed } from '../utils/formatters';
import { WeatherSmallIcon } from '../components/WeatherIllustration';

const SUGGESTED_CITIES = [
  { name: 'New York', country: 'United States', countryCode: 'US', admin1: 'New York', latitude: 40.7128, longitude: -74.006 },
  { name: 'Tokyo', country: 'Japan', countryCode: 'JP', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Paris', country: 'France', countryCode: 'FR', admin1: 'Île-de-France', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Sydney', country: 'Australia', countryCode: 'AU', admin1: 'New South Wales', latitude: -33.8688, longitude: 151.2093 },
];

export default function FavoritesPage() {
  const { favorites, toggleFavorite, loadWeatherForLocation, unit } = useWeather();
  const [weatherMap, setWeatherMap] = useState({});
  const [loadingMap, setLoadingMap] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadAllFavorites() {
      if (favorites.length === 0) {
        setWeatherMap({});
        return;
      }
      setLoadingMap(true);
      const entries = await Promise.all(
        favorites.map(async (city) => {
          const key = `${city.latitude},${city.longitude}`;
          try {
            const data = await fetchWeatherByCoords(city.latitude, city.longitude);
            return [key, data];
          } catch {
            return [key, null];
          }
        })
      );
      if (active) {
        setWeatherMap(Object.fromEntries(entries));
        setLoadingMap(false);
      }
    }
    loadAllFavorites();
    return () => {
      active = false;
    };
  }, [favorites]);

  const handleOpenCity = async (city) => {
    await loadWeatherForLocation(city, { recordRecent: false });
    navigate('/');
  };

  return (
    <div className="container">
      <div className="glass-card section-card fade-up">
        <div className="section-header" style={{ marginBottom: 8 }}>
          <div>
            <h1 className="section-title" style={{ fontSize: '1.45rem' }}>
              <Heart size={22} color="#fb7185" fill="#fb7185" />
              <span>Favorite Locations</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
              Monitor real-time weather across your saved cities around the globe.
            </p>
          </div>
          {loadingMap && (
            <span style={{ fontSize: '0.84rem', color: 'var(--accent)' }}>
              Refreshing live temperatures...
            </span>
          )}
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="glass-card section-card fade-up" style={{ textAlign: 'center', padding: '44px 24px' }}>
          <Heart size={42} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>No favorite cities saved yet</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 24px' }}>
            Click the <strong>Save</strong> button on any city&apos;s weather card, or add a popular destination below to start tracking.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
            {SUGGESTED_CITIES.map((city) => (
              <button
                key={city.name}
                type="button"
                className="recent-chip"
                onClick={() => toggleFavorite(city)}
                style={{ padding: '9px 16px', fontSize: '0.9rem' }}
              >
                <Plus size={15} style={{ color: 'var(--accent)' }} />
                <span>
                  {city.name}, {city.countryCode}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="cards-grid-3">
          {favorites.map((city) => {
            const key = `${city.latitude},${city.longitude}`;
            const data = weatherMap[key];
            const current = data?.current;
            const cond = current ? getWeatherCondition(current.weatherCode, current.isDay) : null;

            return (
              <article
                key={key}
                className="glass-card glass-card-interactive section-card fade-up"
                style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={16} style={{ color: 'var(--accent)' }} />
                      <span>{city.name}</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {[city.admin1, city.country].filter(Boolean).join(', ')}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => toggleFavorite(city)}
                    title="Remove from favorites"
                    aria-label={`Remove ${city.name} from favorites`}
                    style={{ width: 34, height: 34 }}
                  >
                    <Trash2 size={15} color="#fb7185" />
                  </button>
                </div>

                {current && cond ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.3rem', fontWeight: 800 }}>
                          {formatTemp(current.temperature, unit)}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                          {cond.label}
                        </div>
                      </div>
                      <WeatherSmallIcon code={current.weatherCode} isDay={current.isDay} size={42} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Droplets size={14} color="#38bdf8" />
                        {current.humidity}%
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Wind size={14} color="#a78bfa" />
                        {formatWindSpeed(current.windSpeed, unit)}
                      </span>
                      <span>
                        H:{formatTemp(current.tempMax, unit, false)} L:{formatTemp(current.tempMin, unit, false)}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="skeleton" style={{ height: 86 }} />
                )}

                <button
                  type="button"
                  className="search-btn"
                  onClick={() => handleOpenCity(city)}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <span>View Dashboard</span>
                  <ArrowRight size={15} />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
