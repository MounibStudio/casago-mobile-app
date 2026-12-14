import { Platform } from 'react-native';
import apiClient from './apiClient';
import { getItem, setItem } from './storageService';
import { CACHE_DURATIONS, STORAGE_KEYS } from '../utils/constants';

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
// Zone de Casablanca validée dans #4 (lon_min, lat_max, lon_max, lat_min).
const CASABLANCA_VIEWBOX = '-7.70,33.63,-7.48,33.50';
const USER_AGENT = 'CasaGo-MobileApp/1.0';
const MIN_QUERY_LENGTH = 3;
// Politique du serveur public Nominatim : 1 requête par seconde au maximum.
const MIN_INTERVAL_MS = 1000;

let nextSlotAt = 0;

/** Attend son tour : deux requêtes partent toujours à 1 s d'écart au minimum. */
async function waitForSlot() {
  const now = Date.now();
  const startAt = Math.max(now, nextSlotAt);
  nextSlotAt = startAt + MIN_INTERVAL_MS;
  if (startAt > now) {
    await new Promise((resolve) => setTimeout(resolve, startAt - now));
  }
}

function isFresh(entry) {
  return Boolean(entry) && Date.now() - entry.savedAt < CACHE_DURATIONS.GEOCODING;
}

/**
 * Cherche une adresse à Casablanca via Nominatim.
 *
 * @param {string} query Texte saisi (3 caractères minimum)
 * @returns {Promise<Array<{ id: number, label: string, latitude: number, longitude: number }>>}
 *   Liste vide si le texte est trop court ou si rien n'est trouvé.
 *   Les erreurs réseau remontent avec le message en français d'apiClient.
 */
export async function searchAddress(query) {
  const text = (query ?? '').trim();
  if (text.length < MIN_QUERY_LENGTH) {
    return [];
  }

  const cacheKey = text.toLowerCase();
  const cache = (await getItem(STORAGE_KEYS.GEOCODING_CACHE, {})) || {};
  if (isFresh(cache[cacheKey])) {
    return cache[cacheKey].results;
  }

  await waitForSlot();
  const response = await apiClient.get(NOMINATIM_SEARCH_URL, {
    params: {
      q: text,
      format: 'jsonv2',
      limit: 5,
      countrycodes: 'ma',
      viewbox: CASABLANCA_VIEWBOX,
      bounded: 1,
      'accept-language': 'fr',
    },
    // Le navigateur interdit de changer le User-Agent : sur le web, il envoie le sien.
    headers: Platform.OS === 'web' ? {} : { 'User-Agent': USER_AGENT },
  });

  const places = Array.isArray(response.data) ? response.data : [];
  const results = places.map((place) => ({
    id: place.place_id,
    label: place.display_name,
    latitude: Number(place.lat),
    longitude: Number(place.lon),
  }));

  // On relit le cache avant d'écrire (une recherche lancée en parallèle a pu l'enrichir)
  // et on ne garde que les entrées encore valides, pour qu'il ne grossisse pas sans fin.
  const latest = (await getItem(STORAGE_KEYS.GEOCODING_CACHE, {})) || {};
  const freshCache = Object.fromEntries(
    Object.entries(latest).filter(([, entry]) => isFresh(entry))
  );
  freshCache[cacheKey] = { savedAt: Date.now(), results };
  await setItem(STORAGE_KEYS.GEOCODING_CACHE, freshCache);

  return results;
}
