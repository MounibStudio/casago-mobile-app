/**
 * Fonctions utilitaires simples pour la position GPS (zone Casablanca)
 * et les préférences utilisateur (mode favori + critère par défaut).
 */

// Limites géographiques du Grand Casablanca
export const CASABLANCA_BOUNDS = {
  minLatitude: 33.45,
  maxLatitude: 33.68,
  minLongitude: -7.75,
  maxLongitude: -7.42,
};

export const VALID_MOBILITY_MODES = ['Tramway', 'Busway', 'Bus', 'Multimodale'];
export const VALID_TRIP_CRITERIA = ['Pertinent', 'Moins cher', 'Plus rapide'];

export const DEFAULT_PREFERENCES = {
  mode: 'Multimodale',
  criterion: 'Pertinent',
};

/**
 * Vérifie si une coordonnée GPS se trouve dans la zone de Casablanca.
 */
export function isInsideCasablanca(latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return false;
  }

  return (
    latitude >= CASABLANCA_BOUNDS.minLatitude &&
    latitude <= CASABLANCA_BOUNDS.maxLatitude &&
    longitude >= CASABLANCA_BOUNDS.minLongitude &&
    longitude <= CASABLANCA_BOUNDS.maxLongitude
  );
}

/**
 * Normalise l'objet lu depuis `@casago_preferences`
 * en gardant toujours un `mode` et un `criterion` valides.
 */
export function normalizePreferences(rawPreferences) {
  // Ancien format éventuel : une simple chaîne (ex. "Tramway")
  if (typeof rawPreferences === 'string') {
    const mode = VALID_MOBILITY_MODES.includes(rawPreferences)
      ? rawPreferences
      : DEFAULT_PREFERENCES.mode;

    return {
      mode,
      criterion: DEFAULT_PREFERENCES.criterion,
    };
  }

  const rawMode = rawPreferences?.mode;
  const rawCriterion = rawPreferences?.criterion;

  return {
    mode: VALID_MOBILITY_MODES.includes(rawMode)
      ? rawMode
      : DEFAULT_PREFERENCES.mode,
    criterion: VALID_TRIP_CRITERIA.includes(rawCriterion)
      ? rawCriterion
      : DEFAULT_PREFERENCES.criterion,
  };
}
