/**
 * Constantes globales de l'application CasaGo.
 *
 * Toutes les clés AsyncStorage sont préfixées par `@casago_` pour éviter les
 * collisions avec d'autres bibliothèques utilisant le même stockage.
 */

export const STORAGE_KEYS = {
  USERS_DB: '@casago_users_db',
  AUTH_TOKEN: '@casago_auth_token',
  USER_PROFILE: '@casago_user_profile',
  FAVORITE_LINES: '@casago_favorite_lines',
  FAVORITE_ROUTES: '@casago_favorite_routes',
  RECENT_SEARCHES: '@casago_recent_searches',
  PREFERENCES: '@casago_preferences',
  WEATHER_CACHE: '@casago_weather_cache',
  GEOCODING_CACHE: '@casago_geocoding_cache',
  ROUTING_CACHE: '@casago_routing_cache',
};

/** Durées de cache en millisecondes. */
export const CACHE_DURATIONS = {
  WEATHER: 6 * 60 * 60 * 1000, // 6 h — cahier des charges
  GEOCODING: 7 * 24 * 60 * 60 * 1000, // 7 jours
  ROUTING: 24 * 60 * 60 * 1000, // 24 h
};

/** Délai maximal des appels HTTP (météo, géocodage, routage). */
export const API_TIMEOUT_MS = 10000;

/** Nombre maximum d'éléments conservés dans les listes locales. */
export const MAX_RECENT_SEARCHES = 10;
