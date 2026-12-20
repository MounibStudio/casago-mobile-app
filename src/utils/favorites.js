/**
 * Helpers purs de FavoritesContext.
 *
 * Aucun import React Native / AsyncStorage ici : ce fichier reste testable
 * avec `node docs/tests/favorites-test.mjs` et centralise le format de
 * stockage `@casago_favorites`.
 *
 * Format persiste (version 1) :
 * {
 *   version: 1,
 *   routes: [{ id, from, to, distanceText, durationText, ..., addedAt }],
 *   stops:  [{ id, lineId, stopName, addedAt }]
 * }
 *
 * - `stopName` vaut `null` pour une ligne entiere (`id: "line:T1"`).
 * - une ligne/arrêt utilise une clé composite `lineId` + `stopName` pour ne
 *   jamais fusionner deux arrêts homonymes de lignes differentes.
 */

export const FAVORITES_VERSION = 1;

export const EMPTY_FAVORITES = {
  routes: [],
  stops: [],
};

/** Normalise une valeur pour construire un identifiant stable. */
export function normalizeFavoriteKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function lineFavoriteId(lineId) {
  return `line:${normalizeFavoriteKey(lineId)}`;
}

export function stopFavoriteId(lineId, stopName) {
  return `stop:${normalizeFavoriteKey(lineId)}:${normalizeFavoriteKey(stopName)}`;
}

/** Identifiant stable d'un trajet : depart -> arrivee. */
export function routeFavoriteId(fromLabel, toLabel) {
  return `route:${normalizeFavoriteKey(fromLabel)}->${normalizeFavoriteKey(toLabel)}`;
}

function extractPlace(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    const label = value.trim();
    return label ? { label } : null;
  }

  const label = String(value.label ?? value.name ?? '').trim();
  if (!label) {
    return null;
  }

  const place = { label };

  if (Number.isFinite(value.latitude) && Number.isFinite(value.longitude)) {
    place.latitude = value.latitude;
    place.longitude = value.longitude;
  }

  return place;
}

function finiteOrNull(value) {
  return Number.isFinite(value) ? value : null;
}

function textOrNull(value) {
  return typeof value === 'string' && value.trim() ? value : null;
}

/**
 * Construit un favori de ligne entiere (sans arret précis).
 *
 * @param {string} lineId Identifiant de ligne (`T1`, `BW2`, `L07`…)
 * @param {number} [addedAt]
 */
export function createLineFavorite(lineId, addedAt = Date.now()) {
  const normalizedId = String(lineId || '').trim();

  if (!normalizedId) {
    throw new Error('Favori invalide : identifiant de ligne manquant.');
  }

  return {
    id: lineFavoriteId(normalizedId),
    lineId: normalizedId,
    stopName: null,
    addedAt,
  };
}

/**
 * Construit un favori d'arret appartenant a une ligne précise.
 * La clé composite evite de fusionner un même nom sur deux lignes
 * (`Place de la Victoire` sur T3/L56, `Hay Tissir` sur T2/T4/L38).
 *
 * @param {string} lineId
 * @param {string} stopName
 * @param {number} [addedAt]
 */
export function createStopFavorite(lineId, stopName, addedAt = Date.now()) {
  const normalizedLineId = String(lineId || '').trim();
  const normalizedStopName = String(stopName || '').trim();

  if (!normalizedLineId) {
    throw new Error('Favori invalide : identifiant de ligne manquant.');
  }

  if (!normalizedStopName) {
    throw new Error("Favori invalide : nom d'arret manquant.");
  }

  return {
    id: stopFavoriteId(normalizedLineId, normalizedStopName),
    lineId: normalizedLineId,
    stopName: normalizedStopName,
    addedAt,
  };
}

/**
 * Construit un favori de trajet a partir de l'objet route de #22/#26.
 * Les champs utiles a l'affichage hors-ligne sont conserves.
 *
 * @param {object} route
 * @param {number} [addedAt]
 */
export function createRouteFavorite(route, addedAt = Date.now()) {
  const from = extractPlace(route?.from);
  const to = extractPlace(route?.to);

  if (!from || !to) {
    throw new Error('Favori invalide : départ et arrivée sont requis.');
  }

  const explicitId = String(route?.id || '').trim();

  return {
    id: explicitId || routeFavoriteId(from.label, to.label),
    from,
    to,
    distanceMeters: finiteOrNull(route?.distanceMeters),
    distanceText: textOrNull(route?.distanceText),
    durationSeconds: finiteOrNull(route?.durationSeconds),
    durationText: textOrNull(route?.durationText),
    estimates: Array.isArray(route?.estimates) ? route.estimates : [],
    steps: Array.isArray(route?.steps) ? route.steps : [],
    addedAt,
  };
}

/**
 * Ajoute ou retire un favori d'une liste (les plus recents en premier).
 *
 * @param {Array<{ id: string }>} list
 * @param {{ id: string }} favorite
 * @returns {Array} Nouvelle liste (jamais mutee)
 */
export function toggleFavoriteInList(list, favorite) {
  const items = Array.isArray(list) ? list : [];
  const exists = items.some((item) => item.id === favorite.id);

  return exists ? items.filter((item) => item.id !== favorite.id) : [favorite, ...items];
}

/**
 * Retire un favori par son identifiant, dans les deux listes.
 */
export function removeFavoriteById(favorites, id) {
  const source = favorites || EMPTY_FAVORITES;

  return {
    routes: (source.routes || []).filter((route) => route.id !== id),
    stops: (source.stops || []).filter((stop) => stop.id !== id),
  };
}

function isValidStoredRoute(route) {
  return Boolean(
    route &&
      typeof route.id === 'string' &&
      route.from?.label &&
      route.to?.label
  );
}

function isValidStoredStop(stop) {
  return Boolean(
    stop &&
      typeof stop.id === 'string' &&
      typeof stop.lineId === 'string' &&
      (stop.stopName === null || typeof stop.stopName === 'string')
  );
}

function dedupeById(items) {
  const seen = new Set();

  return items.filter((item) => {
    if (seen.has(item.id)) {
      return false;
    }

    seen.add(item.id);
    return true;
  });
}

/**
 * Repare une valeur lue depuis AsyncStorage (ou un ancien format).
 *
 * @param {*} raw
 * @returns {{ routes: Array, stops: Array }}
 */
export function normalizeFavorites(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};

  const routes = Array.isArray(source.routes) ? source.routes.filter(isValidStoredRoute) : [];
  const stops = Array.isArray(source.stops) ? source.stops.filter(isValidStoredStop) : [];

  return {
    routes: dedupeById(routes),
    stops: dedupeById(stops),
  };
}

/**
 * Convertit les anciennes cles `@casago_favorite_lines` /
 * `@casago_favorite_routes` vers le format `@casago_favorites`.
 */
export function migrateLegacyFavorites(legacyLines, legacyRoutes, addedAt = Date.now()) {
  const lines = Array.isArray(legacyLines) ? legacyLines : [];
  const routes = Array.isArray(legacyRoutes) ? legacyRoutes : [];

  const stops = lines
    .map((entry) => (typeof entry === 'string' ? entry : entry?.lineId))
    .filter((lineId) => typeof lineId === 'string' && lineId.trim())
    .map((lineId) => createLineFavorite(lineId, addedAt));

  const migratedRoutes = routes
    .map((route) => {
      try {
        return createRouteFavorite(route, addedAt);
      } catch (error) {
        return null;
      }
    })
    .filter(Boolean);

  return {
    routes: dedupeById(migratedRoutes),
    stops: dedupeById(stops),
  };
}

/** Payload exact ecrit dans `STORAGE_KEYS.FAVORITES`. */
export function toFavoritesPayload(favorites) {
  const source = favorites || EMPTY_FAVORITES;

  return {
    version: FAVORITES_VERSION,
    routes: source.routes || [],
    stops: source.stops || [],
  };
}
