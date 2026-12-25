const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEO_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

/**
 * Maps WMO Weather Interpretation Codes to human-readable labels,
 * dynamic background themes, and icon categories.
 */
export function getWeatherCondition(code, isDay = 1) {
  const day = Boolean(isDay);

  if (code === 0) {
    return {
      label: day ? 'Clear Sky' : 'Clear Night',
      category: day ? 'sunny' : 'clear-night',
      description: day ? 'Bright sunshine and clear skies' : 'Calm and starry night sky',
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: code === 1 ? 'Mainly Clear' : 'Partly Cloudy',
      category: day ? 'partly-cloudy' : 'cloudy-night',
      description: 'Light clouds with pleasant visibility',
    };
  }
  if (code === 3) {
    return {
      label: 'Overcast',
      category: 'cloudy',
      description: 'Full cloud cover across the sky',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: code === 48 ? 'Depositing Rime Fog' : 'Foggy',
      category: 'foggy',
      description: 'Reduced visibility due to dense mist or fog',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      label: code >= 56 ? 'Freezing Drizzle' : 'Drizzle',
      category: 'rainy',
      description: 'Light, misty precipitation',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    const heavy = code === 65 || code === 82;
    return {
      label: code === 66 || code === 67 ? 'Freezing Rain' : heavy ? 'Heavy Rain' : 'Rainy',
      category: 'rainy',
      description: heavy ? 'Steady heavy rainfall' : 'Passing rain showers',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      label: code === 75 || code === 86 ? 'Heavy Snow' : 'Snowy',
      category: 'snowy',
      description: 'Cold conditions with snowfall',
    };
  }
  if (code >= 95 && code <= 99) {
    return {
      label: code >= 96 ? 'Thunderstorm & Hail' : 'Thunderstorm',
      category: 'stormy',
      description: 'Active lightning and gusty storm conditions',
    };
  }

  return {
    label: 'Cloudy',
    category: 'cloudy',
    description: 'Variable atmospheric conditions',
  };
}

/**
 * Search cities globally via Open-Meteo Geocoding API.
 */
export async function searchCities(query, count = 6) {
  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(trimmed)}&count=${count}&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Failed to search locations. Please try again.');
  }

  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    return [];
  }

  return data.results.map((item) => ({
    id: item.id,
    name: item.name,
    country: item.country || item.country_code || '',
    countryCode: item.country_code || '',
    admin1: item.admin1 || '',
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone || 'auto',
  }));
}

/**
 * Reverse geocode coordinates to a readable city & country name.
 */
export async function reverseGeocode(latitude, longitude) {
  try {
    const url = `${REVERSE_GEO_URL}?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Reverse geocoding failed');
    const data = await res.json();

    return {
      name: data.city || data.locality || data.principalSubdivision || 'Current Location',
      country: data.countryName || '',
      countryCode: data.countryCode || '',
      admin1: data.principalSubdivision || '',
      latitude,
      longitude,
    };
  } catch {
    return {
      name: 'Current Location',
      country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      countryCode: '',
      admin1: '',
      latitude,
      longitude,
    };
  }
}

/**
 * Fetch comprehensive real-time current, hourly (48h for clean 24h slice), and 7-day forecast
 * from Open-Meteo Forecast API.
 */
export async function fetchWeatherByCoords(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'weather_code',
      'visibility',
      'wind_speed_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const res = await fetch(`${FORECAST_BASE_URL}?${params.toString()}`);
  if (!res.ok) {
    throw new Error('Unable to fetch weather data from Open-Meteo.');
  }

  const data = await res.json();
  return normalizeWeatherData(data);
}

/**
 * Normalize Open-Meteo response into a clean, predictable structure.
 */
function normalizeWeatherData(raw) {
  const { current, hourly, daily, timezone, utc_offset_seconds } = raw;

  // Find the closest current hourly index using current.time
  const currentTimeStr = current.time;
  let startHourIndex = hourly.time.findIndex((t) => t >= currentTimeStr);
  if (startHourIndex === -1) startHourIndex = 0;

  const next24Hours = hourly.time.slice(startHourIndex, startHourIndex + 24).map((time, idx) => {
    const i = startHourIndex + idx;
    return {
      time,
      temperature: hourly.temperature_2m[i],
      apparentTemperature: hourly.apparent_temperature[i],
      humidity: hourly.relative_humidity_2m[i],
      rainProbability: hourly.precipitation_probability[i] ?? 0,
      weatherCode: hourly.weather_code[i],
      visibility: hourly.visibility[i],
      windSpeed: hourly.wind_speed_10m[i],
      isDay: hourly.is_day[i],
    };
  });

  const currentVisibility =
    hourly.visibility[startHourIndex] ?? hourly.visibility[0] ?? 10000;

  const weekly = daily.time.map((date, idx) => ({
    date,
    weatherCode: daily.weather_code[idx],
    tempMax: daily.temperature_2m_max[idx],
    tempMin: daily.temperature_2m_min[idx],
    sunrise: daily.sunrise[idx],
    sunset: daily.sunset[idx],
    uvIndexMax: daily.uv_index_max[idx],
    rainProbability: daily.precipitation_probability_max[idx] ?? 0,
    windSpeedMax: daily.wind_speed_10m_max[idx],
  }));

  return {
    timezone,
    utcOffsetSeconds: utc_offset_seconds,
    fetchedAt: new Date().toISOString(),
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      cloudCover: current.cloud_cover,
      pressure: current.surface_pressure,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      visibility: currentVisibility,
      tempMin: daily.temperature_2m_min[0],
      tempMax: daily.temperature_2m_max[0],
      sunrise: daily.sunrise[0],
      sunset: daily.sunset[0],
      uvIndexMax: daily.uv_index_max[0],
      rainProbability: daily.precipitation_probability_max[0] ?? 0,
    },
    hourly: next24Hours,
    daily: weekly,
  };
}
