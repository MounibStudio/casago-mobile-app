import apiClient from './apiClient';
import { getItem, isFresh, saveInCache } from './storageService';
import { casablancaLines, LINE_TYPES } from '../data/casablancaLines';
import { findNearestStop, getDistanceBetween, getStopCoordinates } from '../data/stopCoordinates';
import {
  CACHE_DURATIONS,
  MAX_WALK_TO_STOP_METERS,
  STORAGE_KEYS,
  TAXI_FARE,
  TICKET_PRICES_DH,
  TRANSIT_SPEEDS_KMH,
  WALKING_DETOUR,
  WALKING_SPEED_KMH,
} from '../utils/constants';
import { formatDistance, formatDuration } from '../utils/formatters';

const ORS_BASE_URL = 'https://api.heigit.org/openrouteservice/v2/directions';

// ---------------------------------------------------------------------------
// 1. Appel de l'API OpenRouteService (marche et voiture)
// ---------------------------------------------------------------------------

function isValidPoint(point) {
  return Number.isFinite(point?.latitude) && Number.isFinite(point?.longitude);
}

/**
 * Demande un trajet à OpenRouteService (requête POST, TP5 partie 5).
 * `profile` vaut 'foot-walking' (à pied) ou 'driving-car' (en voiture).
 */
async function requestOrsRoute(profile, from, to) {
  if (!isValidPoint(from) || !isValidPoint(to)) {
    throw new Error('Départ ou arrivée invalide.');
  }

  // La clé est lue dans le fichier .env, qui n'est pas publié sur GitHub (TP6)
  const apiKey = process.env.EXPO_PUBLIC_ORS_API_KEY;
  if (!apiKey) {
    throw new Error('Clé OpenRouteService manquante : vérifiez le fichier .env.');
  }

  const body = {
    // Attention : ORS attend [longitude, latitude], dans cet ordre
    coordinates: [
      [from.longitude, from.latitude],
      [to.longitude, to.latitude],
    ],
    language: 'fr',
  };
  const response = await apiClient.post(`${ORS_BASE_URL}/${profile}/geojson`, body, {
    headers: { Authorization: apiKey },
  });

  // La réponse est au format GeoJSON : le trajet est le premier élément de `features`
  const feature = response.data?.features?.[0];
  if (!feature) {
    throw new Error('Aucun itinéraire trouvé entre ces deux points.');
  }

  const distanceMeters = feature.properties?.summary?.distance ?? 0;
  const durationSeconds = feature.properties?.summary?.duration ?? 0;
  const orsSteps = feature.properties?.segments?.[0]?.steps ?? [];

  return {
    distanceMeters,
    distanceText: formatDistance(distanceMeters),
    durationSeconds,
    durationText: formatDuration(durationSeconds),
    geometry: feature.geometry, // le tracé, dessiné ensuite sur la carte
    steps: orsSteps.map((step) => ({
      instruction: step.instruction,
      name: step.name,
      type: step.type,
      distanceMeters: step.distance,
      distanceText: formatDistance(step.distance),
      durationSeconds: step.duration,
      durationText: formatDuration(step.duration),
    })),
  };
}

/** Même demande, mais avec un cache de 24 h : un trajet déjà calculé ne rappelle pas l'API. */
async function getOrsRoute(profile, from, to) {
  const storageKey = `${STORAGE_KEYS.ROUTING_CACHE}_${profile}`;
  const tripKey = `${from?.latitude},${from?.longitude}>${to?.latitude},${to?.longitude}`;

  const cache = (await getItem(storageKey, {})) || {};
  if (isFresh(cache[tripKey], CACHE_DURATIONS.ROUTING)) {
    return cache[tripKey].route;
  }

  const route = await requestOrsRoute(profile, from, to);
  await saveInCache(storageKey, tripKey, { route }, CACHE_DURATIONS.ROUTING);
  return route;
}

// ---------------------------------------------------------------------------
// 2. Trajet à pied et estimations
// ---------------------------------------------------------------------------

/** Temps en secondes pour parcourir une distance à une vitesse donnée. */
function travelSeconds(meters, speedKmh) {
  return (meters / 1000 / speedKmh) * 3600;
}

/** Attente moyenne pour un type de ligne : la moitié de la fréquence moyenne. */
function getAverageWaitSeconds(type) {
  const lines = casablancaLines.filter((line) => line.type === type);
  const totalMinutes = lines.reduce((sum, line) => sum + line.frequencyMin, 0);
  return (totalMinutes / lines.length / 2) * 60;
}

/** Durée estimée pour la marche, le tramway, le busway et le bus. */
function estimateByMode(distanceMeters, walkingSeconds) {
  const estimates = [{ mode: 'walking', durationSeconds: walkingSeconds }];

  for (const type of LINE_TYPES) {
    const rideSeconds = travelSeconds(distanceMeters, TRANSIT_SPEEDS_KMH[type]);
    estimates.push({ mode: type, durationSeconds: rideSeconds + getAverageWaitSeconds(type) });
  }

  return estimates.map((item) => ({ ...item, durationText: formatDuration(item.durationSeconds) }));
}

/** Trajet principal, à pied, avec les durées estimées des autres modes. */
export async function getRoute(from, to) {
  const walking = await getOrsRoute('foot-walking', from, to);
  return { ...walking, estimates: estimateByMode(walking.distanceMeters, walking.durationSeconds) };
}

async function getWalkingOption(from, to) {
  const walking = await getOrsRoute('foot-walking', from, to);
  return { ...walking, mode: 'walking', costDh: 0, costText: 'Gratuit' };
}

// ---------------------------------------------------------------------------
// 3. Trajet en Petit Taxi
// ---------------------------------------------------------------------------

/** Prix estimé en DH : prise en charge + distance x prix au km, majoré de 50 % la nuit. */
export function estimateTaxiFare(distanceMeters, date = new Date()) {
  const distanceKm = distanceMeters / 1000;
  const hour = date.getHours();
  const isNight = hour >= TAXI_FARE.nightStartHour || hour < TAXI_FARE.nightEndHour;
  const multiplier = isNight ? TAXI_FARE.nightMultiplier : 1;

  return {
    min: Math.round((TAXI_FARE.baseDh + distanceKm * TAXI_FARE.minPerKmDh) * multiplier),
    max: Math.round((TAXI_FARE.baseDh + distanceKm * TAXI_FARE.maxPerKmDh) * multiplier),
  };
}

async function getTaxiOption(from, to) {
  const car = await getOrsRoute('driving-car', from, to);
  const costDh = estimateTaxiFare(car.distanceMeters);
  return { ...car, mode: 'taxi', costDh, costText: `${costDh.min} à ${costDh.max} DH` };
}

// ---------------------------------------------------------------------------
// 4. Trajets en tramway, busway et bus (calculés sur le téléphone)
// ---------------------------------------------------------------------------

/** Une étape du trajet, au format affiché par RouteStepItem. */
function createStep(mode, instruction, meters, seconds) {
  return {
    mode,
    instruction,
    distanceMeters: meters,
    distanceText: formatDistance(meters),
    durationSeconds: seconds,
    durationText: formatDuration(seconds),
  };
}

/** Les stations de la ligne entre deux arrêts, dans le sens du trajet. */
function getStationsBetween(line, startName, endName) {
  const startIndex = line.stops.indexOf(startName);
  const endIndex = line.stops.indexOf(endName);
  const names =
    startIndex < endIndex
      ? line.stops.slice(startIndex, endIndex + 1)
      : line.stops.slice(endIndex, startIndex + 1).reverse(); // ligne prise en sens inverse

  return names
    .map((stopName) => ({ stopName, ...getStopCoordinates(line.id, stopName) }))
    .filter(isValidPoint);
}

/** Longueur du trajet : on additionne la distance entre chaque station et la suivante. */
function getRideMeters(stations) {
  let total = 0;
  for (let i = 1; i < stations.length; i++) {
    const previous = stations[i - 1];
    const current = stations[i];
    total += getDistanceBetween(
      previous.latitude,
      previous.longitude,
      current.latitude,
      current.longitude
    );
  }
  return total;
}

/**
 * Construit un trajet sur une ligne : marche, puis transport, puis marche.
 * Renvoie `null` si la ligne ne convient pas (station trop loin ou identique).
 */
function buildLineTrip(line, from, to) {
  const start = findNearestStop(from.latitude, from.longitude, line.id);
  const end = findNearestStop(to.latitude, to.longitude, line.id);
  if (!start || !end || start.stopName === end.stopName) return null;

  const walkToStart = start.distanceMeters * WALKING_DETOUR;
  const walkToEnd = end.distanceMeters * WALKING_DETOUR;
  if (walkToStart > MAX_WALK_TO_STOP_METERS || walkToEnd > MAX_WALK_TO_STOP_METERS) return null;

  const stations = getStationsBetween(line, start.stopName, end.stopName);
  const stopCount = stations.length - 1;
  const rideMeters = getRideMeters(stations);
  const waitSeconds = (line.frequencyMin / 2) * 60; // on attend en moyenne la moitié de la fréquence
  const rideSeconds = waitSeconds + travelSeconds(rideMeters, TRANSIT_SPEEDS_KMH[line.type]);

  const steps = [
    createStep(
      'walking',
      `Marchez jusqu'à la station ${start.stopName}`,
      walkToStart,
      travelSeconds(walkToStart, WALKING_SPEED_KMH)
    ),
    createStep(
      line.type,
      `Prenez ${line.code} de ${start.stopName} à ${end.stopName} (${stopCount} arrêt${stopCount > 1 ? 's' : ''})`,
      rideMeters,
      rideSeconds
    ),
    createStep(
      'walking',
      `Marchez de ${end.stopName} jusqu'à l'arrivée`,
      walkToEnd,
      travelSeconds(walkToEnd, WALKING_SPEED_KMH)
    ),
  ];

  const totalMeters = walkToStart + rideMeters + walkToEnd;
  const totalSeconds = steps.reduce((sum, step) => sum + step.durationSeconds, 0);
  const price = TICKET_PRICES_DH[line.type];

  return {
    mode: line.type,
    lineId: line.id,
    stopCount,
    stations,
    steps,
    distanceMeters: totalMeters,
    distanceText: formatDistance(totalMeters),
    durationSeconds: totalSeconds,
    durationText: formatDuration(totalSeconds),
    costDh: price,
    costText: `${price} DH`,
    // Tracé GeoJSON fabriqué à la main : départ, stations, arrivée
    geometry: {
      type: 'LineString',
      coordinates: [from, ...stations, to].map((point) => [point.longitude, point.latitude]),
    },
  };
}

/** Le trajet le plus rapide pour un type (tramway, busway ou bus), ou `null` si aucun. */
export function getTransitOption(type, from, to) {
  const trips = casablancaLines
    .filter((line) => line.type === type)
    .map((line) => buildLineTrip(line, from, to))
    .filter((trip) => trip !== null)
    .sort((a, b) => a.durationSeconds - b.durationSeconds);

  return trips[0] ?? null;
}

// ---------------------------------------------------------------------------
// 5. Toutes les options, dans une seule liste
// ---------------------------------------------------------------------------

export async function getTripOptions(from, to) {
  // Promise.all (hors TP) lance les deux demandes en même temps au lieu de l'une après l'autre.
  // Si le taxi échoue, on renvoie null : les autres trajets restent affichés.
  const [walking, taxi] = await Promise.all([
    getWalkingOption(from, to),
    getTaxiOption(from, to).catch(() => null),
  ]);
  const transit = LINE_TYPES.map((type) => getTransitOption(type, from, to));

  return [walking, taxi, ...transit].filter((option) => option !== null);
}
