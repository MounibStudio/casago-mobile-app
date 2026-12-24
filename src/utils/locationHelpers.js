// Limites géographiques du Grand Casablanca
const CASABLANCA_BOUNDS = {
  minLatitude: 33.45,
  maxLatitude: 33.68,
  minLongitude: -7.77,
  maxLongitude: -7.42,
};

const VALID_MOBILITY_MODES = ['Tramway', 'Busway', 'Bus', 'Multimodale'];
const VALID_TRIP_CRITERIA = ['Pertinent', 'Moins cher', 'Plus rapide'];

export const DEFAULT_PREFERENCES = { mode: 'Multimodale', criterion: 'Pertinent' };

/** Vérifie si une position GPS se trouve dans la zone de Casablanca. */
export function isInsideCasablanca(latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;

  return (
    latitude >= CASABLANCA_BOUNDS.minLatitude &&
    latitude <= CASABLANCA_BOUNDS.maxLatitude &&
    longitude >= CASABLANCA_BOUNDS.minLongitude &&
    longitude <= CASABLANCA_BOUNDS.maxLongitude
  );
}

/** Préférences lues dans AsyncStorage : une valeur absente ou inconnue est remplacée par défaut. */
export function normalizePreferences(saved) {
  // Ancien format : seulement le nom du mode (ex. "Tramway")
  const mode = typeof saved === 'string' ? saved : saved?.mode;
  const criterion = saved?.criterion;

  return {
    mode: VALID_MOBILITY_MODES.includes(mode) ? mode : DEFAULT_PREFERENCES.mode,
    criterion: VALID_TRIP_CRITERIA.includes(criterion) ? criterion : DEFAULT_PREFERENCES.criterion,
  };
}
