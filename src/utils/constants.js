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
  // Favoris centralises (#20) : { version, routes: [], stops: [] }
  FAVORITES: '@casago_favorites',
  // Anciennes cles de #12, migrees vers FAVORITES au premier lancement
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
export const API_TIMEOUT_MS = 8000;

/** Nombre maximum d'éléments conservés dans les listes locales. */
export const MAX_RECENT_SEARCHES = 10;


/**
 * Vitesses moyennes (km/h) pour estimer les durées en transport en commun (#11).
 * Tramway : vitesse commerciale publiée (~19 km/h). Busway et bus : hypothèses à ajuster.
 * Les clés sont les types de `casablancaLines.js`.
 */
export const TRANSIT_SPEEDS_KMH = {
  tramway: 19,
  busway: 18,
  bus: 12,
};

/**
 * Tarif indicatif du Petit Taxi à Casablanca (#48), en dirhams.
 * Deux prix au km pour donner une fourchette : le vrai prix est celui du compteur.
 */
export const TAXI_FARE = {
  baseDh: 7,
  minPerKmDh: 2,
  maxPerKmDh: 3,
  nightMultiplier: 1.5,
  nightStartHour: 21,
  nightEndHour: 6,
};

/** Prix d'un voyage en DH par type de transport (#48). */
export const TICKET_PRICES_DH = { tramway: 6, busway: 6, bus: 5 };

/** Marche jusqu'aux stations : estimation, sans appel réseau (#48). */
export const WALKING_SPEED_KMH = 5;
export const WALKING_DETOUR = 1.3; // les rues sont plus longues que la ligne droite
export const MAX_WALK_TO_STOP_METERS = 1500;
