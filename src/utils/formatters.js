
// Formater un nombre avec une virgule
function formatNumber(value) {
  return value.toLocaleString('fr-FR', {
    maximumFractionDigits: 1,
  });
}

// Formater la temperature en degres Celsius
export function formatTemperature(temperature) {
  if (!Number.isFinite(temperature)) {
    return '--';
  }

  return `${formatNumber(temperature)} °C`;
}

// Formater la vitesse du vent en km/h
export function formatWindSpeed(windSpeed) {
  if (!Number.isFinite(windSpeed) || windSpeed < 0) {
    return '--';
  }

  return `${formatNumber(windSpeed)} km/h`;
}

// Formater la distance en metres ou kilometres
export function formatDistance(distance) {
  if (!Number.isFinite(distance) || distance < 0) {
    return '--';
  }

  if (distance < 1000) {
    return `${Math.round(distance)} m`;
  }

  return `${formatNumber(distance / 1000)} km`;
}

// Formater la duree en heures et minutes
export function formatDuration(duration) {
  if (!Number.isFinite(duration) || duration < 0) {
    return '--';
  }

  const totalMinutes = Math.round(duration / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  }

  if (minutes === 0) {
    return `${hours} h`;
  }

  return `${hours} h ${minutes} min`;
}
