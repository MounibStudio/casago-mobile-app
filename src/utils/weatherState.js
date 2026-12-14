
import { CACHE_DURATIONS } from './constants.js';
import { getRecommendation } from './recommendationEngine.js';

/**
 * Verifie que le cache contient une meteo valide
 * enregistree il y a moins de 6 heures.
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
 * Recupere la meteo et gere le mode de secours.
 */
export async function loadWeatherState(
  {
    fetchWeather,
    readCache,
    writeCache,
  },
  distanceKm = 3
) {
  let weather;

  try {
    weather = await fetchWeather();
  } catch (error) {
    // La requete a echoue : lecture du cache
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

      error:
        error?.message ||
        'Impossible de recuperer la meteo.',

      isOfflineFallback: true,
    };
  }

  // La requete a reussi : sauvegarde du cache
  try {
    await writeCache({
      weather,
      cachedAt: Date.now(),
    });
  } catch {
    // Une erreur de stockage ne doit pas
    // empecher l'utilisation de la meteo recue.
  }

  return {
    weather,

    recommendation: getRecommendation(
      weather,
      distanceKm
    ),

    error: null,
    isOfflineFallback: false,
  };
}
