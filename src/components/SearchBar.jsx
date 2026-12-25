import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Navigation, Clock, Trash2, Loader2 } from 'lucide-react';
import { searchCities } from '../services/weatherApi';
import { useWeather } from '../context/WeatherContext';

export default function SearchBar() {
  const {
    searchAndSelectCity,
    loadWeatherForLocation,
    detectCurrentLocation,
    geoLoading,
    recentSearches,
    clearRecentSearches,
  } = useWeather();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchingList, setSearchingList] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchingList(true);
      try {
        const results = await searchCities(trimmed, 6);
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearchingList(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowDropdown(false);
    if (!query.trim()) return;
    const ok = await searchAndSelectCity(query);
    if (ok) setQuery('');
  };

  const handlePickSuggestion = (city) => {
    setShowDropdown(false);
    setQuery('');
    loadWeatherForLocation(city, { recordRecent: true });
  };

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form className="search-bar" onSubmit={handleSubmit}>
        <Search size={19} style={{ opacity: 0.65, flexShrink: 0 }} />
        <input
          type="text"
          className="search-input"
          placeholder="Search any city worldwide (e.g., Tokyo, Paris, New York)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0) setShowDropdown(true);
          }}
          aria-label="Search city"
        />
        {searchingList && <Loader2 size={17} className="animate-spin-slow" style={{ opacity: 0.7 }} />}
        <button type="submit" className="search-btn">
          <Search size={16} />
          <span>Search</span>
        </button>
        <button
          type="button"
          className="locate-btn"
          onClick={() => detectCurrentLocation(false)}
          disabled={geoLoading}
          title="Detect my current location"
        >
          {geoLoading ? <Loader2 size={16} className="animate-spin-slow" /> : <Navigation size={16} />}
          <span>{geoLoading ? 'Locating...' : 'My Location'}</span>
        </button>
      </form>

      {showDropdown && suggestions.length > 0 && (
        <div className="search-dropdown" role="listbox">
          {suggestions.map((city) => (
            <button
              key={`${city.id}-${city.latitude}`}
              type="button"
              className="search-option"
              onClick={() => handlePickSuggestion(city)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 600 }}>{city.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {[city.admin1, city.country].filter(Boolean).join(', ')}
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
              </span>
            </button>
          ))}
        </div>
      )}

      {recentSearches.length > 0 && (
        <div className="recent-row">
          <span className="recent-label">
            <Clock size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: '-1px' }} />
            Recent:
          </span>
          {recentSearches.map((city) => (
            <button
              key={`${city.name}-${city.latitude}-${city.longitude}`}
              type="button"
              className="recent-chip"
              onClick={() => loadWeatherForLocation(city, { recordRecent: true })}
            >
              <span>{city.name}</span>
              {city.countryCode && (
                <span style={{ opacity: 0.6, fontSize: '0.75rem' }}>{city.countryCode}</span>
              )}
            </button>
          ))}
          <button
            type="button"
            className="recent-chip"
            onClick={clearRecentSearches}
            title="Clear recent searches"
            style={{ opacity: 0.75 }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
