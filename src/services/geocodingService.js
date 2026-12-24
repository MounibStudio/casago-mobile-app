import { Platform } from 'react-native';
import apiClient from './apiClient';
import { getItem, isFresh, saveInCache } from './storageService';
import { CACHE_DURATIONS, STORAGE_KEYS } from '../utils/constants';

const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';
const CASABLANCA_VIEWBOX = '-7.70,33.63,-7.48,33.50'; // zone de recherche autour de Casablanca
const MIN_QUERY_LENGTH = 3;
const MIN_INTERVAL_MS = 1000; // Nominatim accepte une requête par seconde au maximum

let nextRequestAt = 0;

/** Attend si besoin, pour laisser une seconde entre deux requêtes. */
async function waitForTurn() {
  const now = Date.now();
  const startAt = Math.max(now, nextRequestAt);
  nextRequestAt = startAt + MIN_INTERVAL_MS;
  if (startAt > now) {
    await new Promise((resolve) => setTimeout(resolve, startAt - now));
  }
}

/**
 * Géocodage : transforme une adresse écrite en coordonnées GPS grâce à l'API Nominatim.
 * Une adresse déjà cherchée est relue dans le cache pendant 7 jours.
 */
export async function searchAddress(query) {
  const text = (query ?? '').trim();
  if (text.length < MIN_QUERY_LENGTH) return [];

  const cacheKey = text.toLowerCase();
  const cache = (await getItem(STORAGE_KEYS.GEOCODING_CACHE, {})) || {};
  if (isFresh(cache[cacheKey], CACHE_DURATIONS.GEOCODING)) {
    return cache[cacheKey].results;
  }

  await waitForTurn();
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
    // Nominatim demande le nom de l'application ; le navigateur, lui, interdit de le changer
    headers: Platform.OS === 'web' ? {} : { 'User-Agent': 'CasaGo-MobileApp/1.0' },
  });

  const places = Array.isArray(response.data) ? response.data : [];
  const results = places.map((place) => ({
    id: place.place_id,
    label: place.display_name,
    latitude: Number(place.lat),
    longitude: Number(place.lon),
  }));

  await saveInCache(STORAGE_KEYS.GEOCODING_CACHE, cacheKey, { results }, CACHE_DURATIONS.GEOCODING);
  return results;
}
