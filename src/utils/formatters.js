/** Texte en minuscules, sans accents ni espaces autour : « Maârif » devient « maarif ». */
export function normalizeText(text) {
  return String(text || '')
    .normalize('NFD') // sépare les lettres de leurs accents
    .replace(/[\u0300-\u036f]/g, '') // supprime les accents
    .toLowerCase()
    .trim();
}

/** Nombre avec une virgule et une seule décimale : 12.34 devient « 12,3 ». */
function formatNumber(value) {
  return value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
}

export function formatTemperature(temperature) {
  return Number.isFinite(temperature) ? `${formatNumber(temperature)} °C` : '--';
}

export function formatWindSpeed(windSpeed) {
  if (!Number.isFinite(windSpeed) || windSpeed < 0) return '--';
  return `${formatNumber(windSpeed)} km/h`;
}

/** Distance en mètres sous 1 km, sinon en kilomètres. */
export function formatDistance(meters) {
  if (!Number.isFinite(meters) || meters < 0) return '--';
  return meters < 1000 ? `${Math.round(meters)} m` : `${formatNumber(meters / 1000)} km`;
}

/** Durée en heures et minutes, à partir d'un nombre de secondes. */
export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--';

  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}
