import { normalizeText } from './formatters.js';

/**
 * Fonctions de calcul des favoris, sans React ni AsyncStorage (testables avec Node).
 *
 * Format enregistré dans `@casago_favorites` :
 * { version: 1, routes: [trajets], stops: [lignes et arrêts] }
 * Pour une ligne entière, `stopName` vaut null.
 */
export const FAVORITES_VERSION = 1;

export const EMPTY_FAVORITES = { routes: [], stops: [] };

/** Renvoie la valeur si c'est un tableau, sinon une liste vide. */
function toList(value) {
  return Array.isArray(value) ? value : [];
}

/** Texte sans espaces autour ; une valeur absente donne un texte vide. */
function cleanText(value) {
  return String(value ?? '').trim();
}

// ---- Identifiants ----

/** Transforme un nom en identifiant : « Place Al Yassir » devient « place-al-yassir ». */
export function normalizeFavoriteKey(text) {
  return normalizeText(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function lineFavoriteId(lineId) {
  return `line:${normalizeFavoriteKey(lineId)}`;
}

/** La ligne fait partie de l'identifiant : deux lignes peuvent avoir un arrêt du même nom. */
export function stopFavoriteId(lineId, stopName) {
  return `stop:${normalizeFavoriteKey(lineId)}:${normalizeFavoriteKey(stopName)}`;
}

export function routeFavoriteId(fromLabel, toLabel) {
  return `route:${normalizeFavoriteKey(fromLabel)}->${normalizeFavoriteKey(toLabel)}`;
}

// ---- Création d'un favori (une information obligatoire absente provoque une erreur, voir TP5) ----

export function createLineFavorite(lineId, addedAt = Date.now()) {
  const line = cleanText(lineId || '');
  if (!line) throw new Error('Favori invalide : identifiant de ligne manquant.');

  return { id: lineFavoriteId(line), lineId: line, stopName: null, addedAt };
}

export function createStopFavorite(lineId, stopName, addedAt = Date.now()) {
  const line = cleanText(lineId || '');
  const stop = cleanText(stopName || '');
  if (!line) throw new Error('Favori invalide : identifiant de ligne manquant.');
  if (!stop) throw new Error("Favori invalide : nom d'arret manquant.");

  return { id: stopFavoriteId(line, stop), lineId: line, stopName: stop, addedAt };
}

/**
 * Garde le nom du lieu et, si elles existent, ses coordonnées.
 * Un ancien favori peut contenir seulement un texte, ou `name` à la place de `label`.
 */
function createPlace(place) {
  const label = typeof place === 'string' ? place.trim() : cleanText(place?.label ?? place?.name);
  if (!label) throw new Error('Favori invalide : départ et arrivée sont requis.');

  const hasPosition = Number.isFinite(place.latitude) && Number.isFinite(place.longitude);
  return hasPosition ? { label, latitude: place.latitude, longitude: place.longitude } : { label };
}

function numberOrNull(value) {
  return Number.isFinite(value) ? value : null;
}

function textOrNull(value) {
  return typeof value === 'string' && value.trim() ? value : null;
}

/** Copie seulement les informations utiles pour afficher le trajet sans Internet. */
export function createRouteFavorite(route, addedAt = Date.now()) {
  const from = createPlace(route?.from);
  const to = createPlace(route?.to);

  return {
    id: cleanText(route.id || '') || routeFavoriteId(from.label, to.label),
    from,
    to,
    distanceMeters: numberOrNull(route.distanceMeters),
    distanceText: textOrNull(route.distanceText),
    durationSeconds: numberOrNull(route.durationSeconds),
    durationText: textOrNull(route.durationText),
    estimates: toList(route.estimates),
    steps: toList(route.steps),
    addedAt,
  };
}

// ---- Modification des listes (on crée toujours un nouveau tableau, voir TP4) ----

/** Retire le favori s'il existe déjà, sinon l'ajoute en premier. */
export function toggleFavoriteInList(list, favorite) {
  const items = toList(list);
  const exists = items.some((item) => item.id === favorite.id);
  return exists ? items.filter((item) => item.id !== favorite.id) : [favorite, ...items];
}

export function removeFavoriteById(favorites, id) {
  return {
    routes: toList(favorites?.routes).filter((route) => route.id !== id),
    stops: toList(favorites?.stops).filter((stop) => stop.id !== id),
  };
}

// ---- Lecture et écriture dans AsyncStorage ----

/** Garde le premier élément de chaque identifiant. */
function removeDuplicates(items) {
  return items.filter((item, index) => items.findIndex((other) => other.id === item.id) === index);
}

function isValidRoute(route) {
  return typeof route?.id === 'string' && Boolean(route.from?.label && route.to?.label);
}

function isValidStop(stop) {
  const hasIds = typeof stop?.id === 'string' && typeof stop.lineId === 'string';
  return hasIds && (stop.stopName === null || typeof stop.stopName === 'string');
}

/** Ignore les favoris incomplets ou en double lus dans AsyncStorage. */
export function normalizeFavorites(saved) {
  return {
    routes: removeDuplicates(toList(saved?.routes).filter(isValidRoute)),
    stops: removeDuplicates(toList(saved?.stops).filter(isValidStop)),
  };
}

/** Convertit les favoris de l'ancienne version (deux clés séparées) vers le format actuel. */
export function migrateLegacyFavorites(legacyLines, legacyRoutes, addedAt = Date.now()) {
  // Une ancienne ligne est soit un texte « T1 », soit un objet { lineId: 'T1' }
  const lineIds = toList(legacyLines)
    .map((entry) => (typeof entry === 'string' ? entry : entry?.lineId))
    .filter((lineId) => typeof lineId === 'string' && lineId.trim());

  const routes = [];
  for (const route of toList(legacyRoutes)) {
    try {
      routes.push(createRouteFavorite(route, addedAt));
    } catch {
      // Ancien trajet incomplet : on l'ignore et on garde les autres
    }
  }

  return {
    routes: removeDuplicates(routes),
    stops: removeDuplicates(lineIds.map((lineId) => createLineFavorite(lineId, addedAt))),
  };
}

/** Objet exact écrit dans AsyncStorage. */
export function toFavoritesPayload(favorites) {
  return {
    version: FAVORITES_VERSION,
    routes: favorites?.routes || [],
    stops: favorites?.stops || [],
  };
}
