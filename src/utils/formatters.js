export function convertTemp(celsius, unit = 'C') {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return 0;
  if (unit === 'F') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function formatTemp(celsius, unit = 'C', includeUnit = true) {
  const val = convertTemp(celsius, unit);
  return includeUnit ? `${val}°${unit}` : `${val}°`;
}

export function getWindDirectionLabel(degrees) {
  if (degrees === null || degrees === undefined) return 'N';
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((degrees % 360) / 22.5)) % 16;
  return dirs[index];
}

export function formatTime(isoString) {
  if (!isoString) return '--:--';
  const timePart = isoString.split('T')[1];
  if (!timePart) return isoString;
  const [hourStr, minStr] = timePart.split(':');
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${minStr} ${ampm}`;
}

export function formatHour(isoString) {
  if (!isoString) return '--';
  const timePart = isoString.split('T')[1];
  if (!timePart) return isoString;
  const [hourStr] = timePart.split(':');
  const hour24 = parseInt(hourStr, 10);
  const ampm = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12} ${ampm}`;
}

export function formatDayName(dateStr, index = -1) {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const date = new Date(`${dateStr}T12:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatFullDate(dateStr) {
  const date = new Date(`${dateStr}T12:00:00`);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatVisibility(meters, unit = 'C') {
  if (meters === null || meters === undefined) return '--';
  if (unit === 'F') {
    const miles = meters / 1609.34;
    return `${miles.toFixed(1)} mi`;
  }
  const km = meters / 1000;
  return `${km.toFixed(1)} km`;
}

export function formatWindSpeed(kmh, unit = 'C') {
  if (kmh === null || kmh === undefined) return '--';
  if (unit === 'F') {
    const mph = kmh * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function getUVCategory(uv) {
  if (uv <= 2) return { label: 'Low', color: '#22c55e' };
  if (uv <= 5) return { label: 'Moderate', color: '#eab308' };
  if (uv <= 7) return { label: 'High', color: '#f97316' };
  if (uv <= 10) return { label: 'Very High', color: '#ef4444' };
  return { label: 'Extreme', color: '#a855f7' };
}

export function getDaylightProgress(sunriseIso, sunsetIso, currentIso) {
  if (!sunriseIso || !sunsetIso || !currentIso) return 50;
  const toMinutes = (iso) => {
    const t = iso.split('T')[1];
    if (!t) return 0;
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const rise = toMinutes(sunriseIso);
  const set = toMinutes(sunsetIso);
  const curr = toMinutes(currentIso);
  if (curr <= rise) return 0;
  if (curr >= set) return 100;
  return Math.round(((curr - rise) / Math.max(1, set - rise)) * 100);
}
