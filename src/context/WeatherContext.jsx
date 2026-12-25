import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  fetchWeatherByCoords,
  reverseGeocode,
  searchCities,
  getWeatherCondition,
} from '../services/weatherApi';

const WeatherContext = createContext(null);

const STORAGE_KEYS = {
  THEME: 'aether_theme',
  UNIT: 'aether_unit',
  FAVORITES: 'aether_favorites',
  RECENTS: 'aether_recents',
  LAST_LOCATION: 'aether_last_location',
};

const DEFAULT_LOCATION = {
  name: 'London',
  country: 'United Kingdom',
  countryCode: 'GB',
  admin1: 'England',
  latitude: 51.5074,
  longitude: -0.1278,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function WeatherProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem(STORAGE_KEYS.THEME) || 'dark');
  const [unit, setUnit] = useState(() => localStorage.getItem(STORAGE_KEYS.UNIT) || 'C');
  const [favorites, setFavorites] = useState(() => readStorage(STORAGE_KEYS.FAVORITES, []));
  const [recentSearches, setRecentSearches] = useState(() => readStorage(STORAGE_KEYS.RECENTS, []));
  const [location, setLocation] = useState(() => readStorage(STORAGE_KEYS.LAST_LOCATION, null));
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.UNIT, unit);
  }, [unit]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECENTS, JSON.stringify(recentSearches));
  }, [recentSearches]);

  const addRecentSearch = useCallback((loc) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            Math.abs(item.latitude - loc.latitude) < 0.05 &&
            Math.abs(item.longitude - loc.longitude) < 0.05
          )
      );
      return [loc, ...filtered].slice(0, 6);
    });
  }, []);

  const loadWeatherForLocation = useCallback(
    async (loc, { recordRecent = true } = {}) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchWeatherByCoords(loc.latitude, loc.longitude);
        setLocation(loc);
        setWeather(data);
        localStorage.setItem(STORAGE_KEYS.LAST_LOCATION, JSON.stringify(loc));
        if (recordRecent) {
          addRecentSearch(loc);
        }
      } catch (err) {
        setError(err.message || 'Failed to load weather data. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    [addRecentSearch]
  );

  const searchAndSelectCity = useCallback(
    async (cityName) => {
      const trimmed = cityName.trim();
      if (!trimmed) {
        setError('Please enter a city name to search.');
        return false;
      }
      setLoading(true);
      setError(null);
      try {
        const results = await searchCities(trimmed, 1);
        if (!results || results.length === 0) {
          setError(`No city found matching "${trimmed}". Try checking the spelling or adding a country.`);
          setLoading(false);
          return false;
        }
        await loadWeatherForLocation(results[0], { recordRecent: true });
        return true;
      } catch (err) {
        setError(err.message || 'Unable to search for that city right now.');
        setLoading(false);
        return false;
      }
    },
    [loadWeatherForLocation]
  );

  const detectCurrentLocation = useCallback(
    (silentOnDeny = false) => {
      if (!navigator.geolocation) {
        if (!silentOnDeny) {
          setError('Geolocation is not supported by your browser.');
        } else {
          loadWeatherForLocation(DEFAULT_LOCATION, { recordRecent: false });
        }
        return;
      }

      setGeoLoading(true);
      if (!silentOnDeny) setError(null);

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          const loc = await reverseGeocode(latitude, longitude);
          await loadWeatherForLocation(loc, { recordRecent: false });
          setGeoLoading(false);
        },
        (geoErr) => {
          setGeoLoading(false);
          if (silentOnDeny) {
            loadWeatherForLocation(DEFAULT_LOCATION, { recordRecent: false });
          } else {
            const msg =
              geoErr.code === 1
                ? 'Location permission was denied. Please search for a city manually or enable location access.'
                : 'Unable to detect your current location. Please search for a city.';
            setError(msg);
          }
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
      );
    },
    [loadWeatherForLocation]
  );

  // Initial load: use saved location or auto-detect / fallback to default city
  useEffect(() => {
    const saved = readStorage(STORAGE_KEYS.LAST_LOCATION, null);
    if (saved && saved.latitude && saved.longitude) {
      loadWeatherForLocation(saved, { recordRecent: false });
    } else {
      detectCurrentLocation(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleUnit = useCallback(() => {
    setUnit((prev) => (prev === 'C' ? 'F' : 'C'));
  }, []);

  const isFavorite = useCallback(
    (loc) => {
      if (!loc) return false;
      return favorites.some(
        (fav) =>
          Math.abs(fav.latitude - loc.latitude) < 0.05 &&
          Math.abs(fav.longitude - loc.longitude) < 0.05
      );
    },
    [favorites]
  );

  const toggleFavorite = useCallback((loc) => {
    if (!loc) return;
    setFavorites((prev) => {
      const exists = prev.some(
        (fav) =>
          Math.abs(fav.latitude - loc.latitude) < 0.05 &&
          Math.abs(fav.longitude - loc.longitude) < 0.05
      );
      if (exists) {
        return prev.filter(
          (fav) =>
            !(
              Math.abs(fav.latitude - loc.latitude) < 0.05 &&
              Math.abs(fav.longitude - loc.longitude) < 0.05
            )
        );
      }
      return [loc, ...prev];
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const refreshWeather = useCallback(() => {
    if (location) {
      loadWeatherForLocation(location, { recordRecent: false });
    }
  }, [location, loadWeatherForLocation]);

  const weatherCategory = weather
    ? getWeatherCondition(weather.current.weatherCode, weather.current.isDay).category
    : 'sunny';

  return (
    <WeatherContext.Provider
      value={{
        theme,
        toggleTheme,
        unit,
        toggleUnit,
        location,
        weather,
        weatherCategory,
        loading,
        geoLoading,
        error,
        setError,
        favorites,
        isFavorite,
        toggleFavorite,
        recentSearches,
        clearRecentSearches,
        loadWeatherForLocation,
        searchAndSelectCity,
        detectCurrentLocation,
        refreshWeather,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather must be used within WeatherProvider');
  return ctx;
}
