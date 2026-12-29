import { CACHE_DURATIONS } from './constants.js';
import { getRecommendation, isValidWeather } from './recommendationEngine.js';

/** Vérifie qu'aucune valeur affichée sur la carte météo ne manque. */
export function isCompleteWeather(weather) {
  return (
    isValidWeather(weather) &&
    Number.isFinite(weather.apparentTemperature) &&
    typeof weather.time === 'string' &&
    weather.time.trim() !== ''
  );
}

/** Le cache est utilisable s'il est complet et enregistré depuis moins de 6 heures. */
export function isWeatherCacheValid(cache, now = Date.now()) {
  if (!Number.isFinite(cache?.cachedAt)) return false;

  const age = now - cache.cachedAt;
  return age >= 0 && age < CACHE_DURATIONS.WEATHER && isCompleteWeather(cache.weather);
}

/** Mode hors-ligne : lit la météo enregistrée sur le téléphone, sans appel Internet. */
async function loadOfflineWeather(readCache, distanceKm, errorMessage) {
  let cache = null;
  try {
    cache = await readCache();
  } catch {
    // Lecture impossible : on continue sans cache, avec un conseil basé sur la distance
  }

  const isValid = isWeatherCacheValid(cache);
  const weather = isValid ? cache.weather : null;
  const cachedAt = isValid ? cache.cachedAt : null;

  return {
    weather,
    recommendation: getRecommendation(weather, distanceKm, {
      isOffline: true,
      cachedWeather: weather,
      cachedAt,
    }),
    error: errorMessage,
    isOfflineFallback: true,
    cacheExpiresAt: isValid ? cachedAt + CACHE_DURATIONS.WEATHER : null,
  };
}

/**
 * Charge la météo : Internet d'abord, sinon le cache local.
 * Les fonctions d'accès (API, lecture, écriture) sont reçues en paramètres :
 * on peut ainsi tester ce fichier sans Internet ni téléphone.
 */
export async function loadWeatherState(
  { fetchWeather, readCache, writeCache },
  distanceKm = 3,
  { forceOffline = false } = {}
) {
  // Pas de connexion : inutile d'appeler l'API
  if (forceOffline) {
    return loadOfflineWeather(readCache, distanceKm, 'Connexion Internet indisponible.');
  }

  let weather;
  try {
    weather = await fetchWeather();
  } catch (error) {
    // L'API a échoué : on se rabat sur le cache
    const message = error?.message || 'Impossible de récupérer la météo.';
    return loadOfflineWeather(readCache, distanceKm, message);
  }

  try {
    await writeCache({ weather, cachedAt: Date.now() });
  } catch {
    // Stockage plein ou indisponible : on affiche quand même la météo reçue
  }

  return {
    weather,
    recommendation: getRecommendation(weather, distanceKm),
    error: null,
    isOfflineFallback: false,
    cacheExpiresAt: null,
  };
}
