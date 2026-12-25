// DOM Elements
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const unitToggleBtn = document.getElementById('unitToggleBtn');
const currentDateTimeEl = document.getElementById('currentDateTime');

const loadingMessageEl = document.getElementById('loadingMessage');
const errorMessageEl = document.getElementById('errorMessage');
const weatherCardEl = document.getElementById('weatherCard');

const cityNameEl = document.getElementById('cityName');
const weatherConditionEl = document.getElementById('weatherCondition');
const weatherIconEl = document.getElementById('weatherIcon');
const currentTempEl = document.getElementById('currentTemp');
const feelsLikeEl = document.getElementById('feelsLike');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('windSpeed');
const maxTempEl = document.getElementById('maxTemp');
const minTempEl = document.getElementById('minTemp');

const historySectionEl = document.getElementById('historySection');
const historyListEl = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Application State
let currentUnit = 'C'; // 'C' for Celsius, 'F' for Fahrenheit
let latestWeatherData = null; // Stores last fetched Celsius values for instant unit conversion
let searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];

/**
 * Updates the current date and time display every second.
 */
function updateDateTime() {
  const now = new Date();
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  currentDateTimeEl.textContent = now.toLocaleDateString('en-US', options);
}

/**
 * Converts a Celsius temperature to the active unit (Celsius or Fahrenheit).
 * @param {number} celsius - Temperature in Celsius.
 * @returns {string} Formatted temperature string with unit symbol.
 */
function formatTemperature(celsius) {
  if (currentUnit === 'F') {
    const fahrenheit = Math.round((celsius * 9) / 5 + 32);
    return `${fahrenheit}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

/**
 * Maps Open-Meteo WMO weather codes to a readable condition label and SVG icon.
 * @param {number} code - WMO weather interpretation code.
 * @returns {{ label: string, svg: string }}
 */
function getWeatherInfo(code) {
  // Clear sky
  if (code === 0) {
    return {
      label: 'Sunny / Clear Sky',
      svg: `<svg viewBox="0 0 64 64" width="72" height="72">
              <circle cx="32" cy="32" r="14" fill="#FACC15"/>
              <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
                <line x1="32" y1="6" x2="32" y2="12"/>
                <line x1="32" y1="52" x2="32" y2="58"/>
                <line x1="6" y1="32" x2="12" y2="32"/>
                <line x1="52" y1="32" x2="58" y2="32"/>
                <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/>
                <line x1="46.2" y2="46.2" x2="50.4" y1="50.4"/>
                <line x1="13.6" y1="50.4" x2="17.8" y2="46.2"/>
                <line x1="46.2" y1="17.8" x2="50.4" y2="13.6"/>
              </g>
            </svg>`,
    };
  }

  // Partly cloudy
  if (code === 1 || code === 2) {
    return {
      label: 'Partly Cloudy',
      svg: `<svg viewBox="0 0 64 64" width="72" height="72">
              <circle cx="24" cy="24" r="10" fill="#FACC15"/>
              <path d="M20 46h26a9 9 0 0 0 1-17.9A12 12 0 0 0 24 26a10 10 0 0 0-4 20Z" fill="#CBD5E1"/>
            </svg>`,
    };
  }

  // Overcast / Cloudy
  if (code === 3 || code === 45 || code === 48) {
    return {
      label: code === 3 ? 'Cloudy' : 'Foggy',
      svg: `<svg viewBox="0 0 64 64" width="72" height="72">
              <path d="M16 46h32a10 10 0 0 0 1.2-19.9A13 13 0 0 0 24 24a11 11 0 0 0-8 22Z" fill="#94A3B8"/>
            </svg>`,
    };
  }

  // Drizzle or Rain
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: 'Rainy',
      svg: `<svg viewBox="0 0 64 64" width="72" height="72">
              <path d="M16 38h32a9 9 0 0 0 1-17.9A12 12 0 0 0 25 18a10 10 0 0 0-9 20Z" fill="#94A3B8"/>
              <g stroke="#3B82F6" stroke-width="3" stroke-linecap="round">
                <line x1="24" y1="44" x2="21" y2="53"/>
                <line x1="34" y1="44" x2="31" y2="55"/>
                <line x1="44" y1="44" x2="41" y2="53"/>
              </g>
            </svg>`,
    };
  }

  // Snow
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      label: 'Snowy',
      svg: `<svg viewBox="0 0 64 64" width="72" height="72">
              <path d="M16 38h32a9 9 0 0 0 1-17.9A12 12 0 0 0 25 18a10 10 0 0 0-9 20Z" fill="#CBD5E1"/>
              <circle cx="24" cy="48" r="3" fill="#60A5FA"/>
              <circle cx="34" cy="52" r="3" fill="#60A5FA"/>
              <circle cx="44" cy="48" r="3" fill="#60A5FA"/>
            </svg>`,
    };
  }

  // Thunderstorm
  if (code >= 95) {
    return {
      label: 'Thunderstorm',
      svg: `<svg viewBox="0 0 64 64" width="72" height="72">
              <path d="M16 38h32a9 9 0 0 0 1-17.9A12 12 0 0 0 25 18a10 10 0 0 0-9 20Z" fill="#64748B"/>
              <polygon points="34,38 26,49 32,49 29,58 40,46 34,46" fill="#FACC15"/>
            </svg>`,
    };
  }

  return {
    label: 'Cloudy',
    svg: `<svg viewBox="0 0 64 64" width="72" height="72">
            <path d="M16 46h32a10 10 0 0 0 1.2-19.9A13 13 0 0 0 24 24a11 11 0 0 0-8 22Z" fill="#94A3B8"/>
          </svg>`,
  };
}

/**
 * Shows or hides the loading indicator.
 * @param {boolean} isLoading
 */
function setLoading(isLoading) {
  loadingMessageEl.classList.toggle('hidden', !isLoading);
}

/**
 * Displays an error message to the user.
 * @param {string} message
 */
function showError(message) {
  errorMessageEl.textContent = message;
  errorMessageEl.classList.remove('hidden');
}

/**
 * Hides any active error message.
 */
function hideError() {
  errorMessageEl.textContent = '';
  errorMessageEl.classList.add('hidden');
}

/**
 * Saves a city name to localStorage search history and re-renders history chips.
 * @param {string} cityLabel
 */
function saveToHistory(cityLabel) {
  // Remove duplicate if it already exists, then add to front
  searchHistory = searchHistory.filter(
    (item) => item.toLowerCase() !== cityLabel.toLowerCase()
  );
  searchHistory.unshift(cityLabel);

  // Keep only the latest 6 searches
  if (searchHistory.length > 6) {
    searchHistory = searchHistory.slice(0, 6);
  }

  localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
  renderHistory();
}

/**
 * Renders the search history buttons below the search bar.
 */
function renderHistory() {
  if (searchHistory.length === 0) {
    historySectionEl.classList.add('hidden');
    historyListEl.innerHTML = '';
    return;
  }

  historySectionEl.classList.remove('hidden');
  historyListEl.innerHTML = '';

  searchHistory.forEach((city) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-chip';
    btn.textContent = city;
    btn.addEventListener('click', () => {
      cityInput.value = city;
      fetchWeatherForCity(city);
    });
    historyListEl.appendChild(btn);
  });
}

/**
 * Renders the fetched weather data into the weather card.
 */
function renderWeatherCard() {
  if (!latestWeatherData) return;

  const {
    displayName,
    temperature,
    apparentTemperature,
    humidity,
    windSpeed,
    tempMax,
    tempMin,
    weatherCode,
  } = latestWeatherData;

  const weatherInfo = getWeatherInfo(weatherCode);

  cityNameEl.textContent = displayName;
  weatherConditionEl.textContent = weatherInfo.label;
  weatherIconEl.innerHTML = weatherInfo.svg;

  currentTempEl.textContent = formatTemperature(temperature);
  feelsLikeEl.textContent = `Feels like ${formatTemperature(apparentTemperature)}`;
  humidityEl.textContent = `${humidity}%`;
  windSpeedEl.textContent = `${Math.round(windSpeed)} km/h`;
  maxTempEl.textContent = formatTemperature(tempMax);
  minTempEl.textContent = formatTemperature(tempMin);

  weatherCardEl.classList.remove('hidden');
}

/**
 * Fetches city coordinates via Open-Meteo Geocoding API,
 * then fetches current weather and daily min/max from Open-Meteo Forecast API.
 * @param {string} cityQuery
 */
async function fetchWeatherForCity(cityQuery) {
  const trimmedCity = cityQuery.trim();
  if (!trimmedCity) {
    showError('Please enter a city name.');
    return;
  }

  hideError();
  setLoading(true);

  try {
    // Step 1: Geocoding API to convert city name to latitude & longitude
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmedCity
    )}&count=1&language=en&format=json`;

    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) {
      throw new Error('Unable to reach the geocoding service. Please try again.');
    }

    const geoData = await geoResponse.json();
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City "${trimmedCity}" not found. Please check the spelling.`);
    }

    const place = geoData.results[0];
    const displayName = place.country ? `${place.name}, ${place.country}` : place.name;

    // Step 2: Forecast API to fetch real-time current weather & daily min/max
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;

    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) {
      throw new Error('Unable to fetch weather data. Please try again later.');
    }

    const weatherData = await weatherResponse.json();

    latestWeatherData = {
      displayName,
      temperature: weatherData.current.temperature_2m,
      apparentTemperature: weatherData.current.apparent_temperature,
      humidity: weatherData.current.relative_humidity_2m,
      windSpeed: weatherData.current.wind_speed_10m,
      weatherCode: weatherData.current.weather_code,
      tempMax: weatherData.daily.temperature_2m_max[0],
      tempMin: weatherData.daily.temperature_2m_min[0],
    };

    renderWeatherCard();
    saveToHistory(place.name);
  } catch (err) {
    weatherCardEl.classList.add('hidden');
    showError(err.message || 'An unexpected error occurred.');
  } finally {
    setLoading(false);
  }
}

// Event Listeners
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  fetchWeatherForCity(cityInput.value);
});

unitToggleBtn.addEventListener('click', () => {
  currentUnit = currentUnit === 'C' ? 'F' : 'C';
  unitToggleBtn.textContent = currentUnit === 'C' ? '°C / °F' : '°F / °C';
  renderWeatherCard();
});

clearHistoryBtn.addEventListener('click', () => {
  searchHistory = [];
  localStorage.removeItem('weatherSearchHistory');
  renderHistory();
});

// Initialize Application
updateDateTime();
setInterval(updateDateTime, 1000);
renderHistory();
// Load default real-time weather on startup
fetchWeatherForCity('London');
