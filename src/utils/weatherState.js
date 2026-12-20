import { CACHE_DURATIONS } from './constants.js';
import { getRecommendation } from './recommendationEngine.js';

/**
 * Vérifie que le cache contient une météo valide
 * enregistrée depuis moins de 6 heures.
 */
export function isWeatherCacheValid(cache, now = Date.now()) {
  if (!cache?.weather || !Number.isFinite(cache.cachedAt)) {
    return false;
  }

  const weather = cache.weather;
  const age = now - cache.cachedAt;

  return (
    age >= 0 &&
    age < CACHE_DURATIONS.WEATHER &&
    Number.isFinite(weather.temperature) &&
    Number.isFinite(weather.apparentTemperature) &&
    Number.isFinite(weather.precipitation) &&
    weather.precipitation >= 0 &&
    Number.isFinite(weather.windSpeed) &&
    weather.windSpeed >= 0 &&
    Number.isInteger(weather.weatherCode) &&
    typeof weather.time === 'string' &&
    weather.time.trim() !== ''
  );
}

/**
 * Charge la météo locale sans effectuer d'appel HTTP.
 *
 * Utilisé lorsque NetInfo détecte une perte de connexion
 * ou lorsqu'un appel à Open-Meteo échoue.
 */
async function loadOfflineWeather(
  readCache,
  distanceKm,
  errorMessage
) {
  let cache = null;

  try {
    cache = await readCache();
  } catch {
    cache = null;
  }

  const validCache = isWeatherCacheValid(cache);

  const cachedWeather = validCache
    ? cache.weather
    : null;

  const cachedAt = validCache
    ? cache.cachedAt
    : null;

  return {
    weather: cachedWeather,

    recommendation: getRecommendation(
      cachedWeather,
      distanceKm,
      {
        isOffline: true,
        cachedWeather,
        cachedAt,
      }
    ),

    error: errorMessage,

    isOfflineFallback: true,

    cacheExpiresAt: validCache
      ? cachedAt + CACHE_DURATIONS.WEATHER
      : null,
  };
}

/**
 * Récupère la météo et gère le mode de secours.
 *
 * forceOffline :
 * - false : tentative de récupération via Open-Meteo.
 * - true : utilisation directe du cache, sans réseau.
 */
export async function loadWeatherState(
  {
    fetchWeather,
    readCache,
    writeCache,
  },
  distanceKm = 3,
  { forceOffline = false } = {}
) {
  // Mode hors-ligne détecté par NetInfo.
  // Aucun appel HTTP n'est effectué.
  if (forceOffline) {
    return loadOfflineWeather(
      readCache,
      distanceKm,
      'Connexion Internet indisponible.'
    );
  }

  let weather;

  try {
    weather = await fetchWeather();
  } catch (error) {
    // Échec de l'API : utilisation du cache.
    return loadOfflineWeather(
      readCache,
      distanceKm,
      error?.message ||
        'Impossible de récupérer la météo.'
    );
  }

  // Requête réussie : sauvegarde du cache.
  try {
    await writeCache({
      weather,
      cachedAt: Date.now(),
    });
  } catch {
    // Une erreur de stockage ne doit pas empêcher
    // l'utilisation de la météo récupérée.
  }

  return {
    weather,

    recommendation: getRecommendation(
      weather,
      distanceKm
    ),

    error: null,

    isOfflineFallback: false,

    cacheExpiresAt: null,
  };
}