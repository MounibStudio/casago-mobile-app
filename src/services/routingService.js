import apiClient from "./apiClient";
import { getItem, setItem } from "./storageService";
import { casablancaLines, LINE_TYPES } from "../data/casablancaLines";
import {
  findNearestStop,
  getDistanceBetween,
  getStopCoordinates,
} from "../data/stopCoordinates";
import {
  MAX_WALK_TO_STOP_METERS,
  TAXI_FARE,
  TICKET_PRICES_DH,
  TRANSIT_SPEEDS_KMH,
  WALKING_DETOUR,
  WALKING_SPEED_KMH,
  CACHE_DURATIONS,
  STORAGE_KEYS,
} from "../utils/constants";
import { formatDistance, formatDuration } from "../utils/formatters";

const ORS_BASE_URL = "https://api.heigit.org/openrouteservice/v2/directions";
/** Attente moyenne (s) par type de ligne : la moitié de la fréquence moyenne de ses lignes. */
const AVERAGE_WAIT_SECONDS = Object.fromEntries(
  LINE_TYPES.map((type) => {
    const frequencies = casablancaLines
      .filter((line) => line.type === type)
      .map((line) => line.frequencyMin);
    const averageMin =
      frequencies.reduce((sum, value) => sum + value, 0) / frequencies.length;
    return [type, (averageMin / 2) * 60];
  }),
);

function isValidPoint(point) {
  return Number.isFinite(point?.latitude) && Number.isFinite(point?.longitude);
}

/** Durées estimées par mode : ORS pour la marche, distance ÷ vitesse + attente pour les autres. */
function estimateByMode(distanceMeters, walkingSeconds) {
  const transit = LINE_TYPES.map((type) => ({
    mode: type,
    durationSeconds:
      (distanceMeters / 1000 / TRANSIT_SPEEDS_KMH[type]) * 3600 +
      AVERAGE_WAIT_SECONDS[type],
  }));

  return [{ mode: "walking", durationSeconds: walkingSeconds }, ...transit].map(
    (estimate) => ({
      ...estimate,
      durationText: formatDuration(estimate.durationSeconds),
    }),
  );
}

/**
 * Demande un trajet à OpenRouteService.
 * `profile` : 'foot-walking' (à pied) ou 'driving-car' (en voiture).
 */
async function requestOrsRoute(profile, from, to) {
  if (!isValidPoint(from) || !isValidPoint(to)) {
    throw new Error("Départ ou arrivée invalide.");
  }

  const apiKey = process.env.EXPO_PUBLIC_ORS_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Clé OpenRouteService manquante : vérifiez le fichier .env.",
    );
  }

  const url = `${ORS_BASE_URL}/${profile}/geojson`;
  const body = {
    // ORS attend [longitude, latitude], dans cet ordre.
    coordinates: [
      [from.longitude, from.latitude],
      [to.longitude, to.latitude],
    ],
    language: "fr",
  };
  const response = await apiClient.post(url, body, {
    headers: { Authorization: apiKey },
  });

  const feature = response.data?.features?.[0];
  if (!feature) {
    throw new Error("Aucun itinéraire trouvé entre ces deux points.");
  }

  const distanceMeters = feature.properties?.summary?.distance ?? 0;
  const durationSeconds = feature.properties?.summary?.duration ?? 0;
  const orsSteps = feature.properties?.segments?.[0]?.steps ?? [];

  return {
    distanceMeters,
    distanceText: formatDistance(distanceMeters),
    durationSeconds,
    durationText: formatDuration(durationSeconds),
    geometry: feature.geometry,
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

/** Trajet à pied entre deux points, avec les durées estimées des autres modes. */
export async function getRoute(from, to) {
  const walking = await getOrsRoute("foot-walking", from, to);

  return {
    ...walking,
    estimates: estimateByMode(walking.distanceMeters, walking.durationSeconds),
  };
}

/** Prix estimé d'un Petit Taxi, en DH : { min, max }. Plus cher la nuit. */
export function estimateTaxiFare(distanceMeters, date = new Date()) {
  const distanceKm = distanceMeters / 1000;
  const hour = date.getHours();
  const isNight =
    hour >= TAXI_FARE.nightStartHour || hour < TAXI_FARE.nightEndHour;
  const multiplier = isNight ? TAXI_FARE.nightMultiplier : 1;

  const min =
    (TAXI_FARE.baseDh + distanceKm * TAXI_FARE.minPerKmDh) * multiplier;
  const max =
    (TAXI_FARE.baseDh + distanceKm * TAXI_FARE.maxPerKmDh) * multiplier;

  return { min: Math.round(min), max: Math.round(max) };
}

/** Trajet en Petit Taxi : la vraie route en voiture + le prix estimé. */
async function getTaxiOption(from, to) {
  const car = await getOrsRoute("driving-car", from, to);
  const costDh = estimateTaxiFare(car.distanceMeters);

  return {
    ...car,
    mode: "taxi",
    costDh,
    costText: `${costDh.min} à ${costDh.max} DH`,
  };
}

/** Temps en secondes pour faire une distance à une vitesse donnée. */
function travelSeconds(meters, speedKmh) {
  return (meters / 1000 / speedKmh) * 3600;
}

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
      : line.stops.slice(endIndex, startIndex + 1).reverse();

  return names
    .map((stopName) => ({ stopName, ...getStopCoordinates(line.id, stopName) }))
    .filter(isValidPoint);
}

/** Longueur du trajet : on additionne la distance entre chaque station et la suivante. */
function getRideMeters(stations) {
  let total = 0;
  for (let i = 1; i < stations.length; i += 1) {
    const previous = stations[i - 1];
    const current = stations[i];
    total += getDistanceBetween(
      previous.latitude,
      previous.longitude,
      current.latitude,
      current.longitude,
    );
  }
  return total;
}

/** Trajet sur une ligne : marche → station de départ → station d'arrivée → marche. */
function buildLineTrip(line, from, to) {
  const start = findNearestStop(from.latitude, from.longitude, line.id);
  const end = findNearestStop(to.latitude, to.longitude, line.id);

  if (!start || !end || start.stopName === end.stopName) {
    return null;
  }

  const walkToStart = start.distanceMeters * WALKING_DETOUR;
  const walkToEnd = end.distanceMeters * WALKING_DETOUR;
  if (
    walkToStart > MAX_WALK_TO_STOP_METERS ||
    walkToEnd > MAX_WALK_TO_STOP_METERS
  ) {
    return null;
  }

  const stations = getStationsBetween(line, start.stopName, end.stopName);
  const stopCount = stations.length - 1;
  const rideMeters = getRideMeters(stations);
  const waitSeconds = (line.frequencyMin / 2) * 60;
  const rideSeconds =
    waitSeconds + travelSeconds(rideMeters, TRANSIT_SPEEDS_KMH[line.type]);

  const steps = [
    createStep(
      "walking",
      `Marchez jusqu'à la station ${start.stopName}`,
      walkToStart,
      travelSeconds(walkToStart, WALKING_SPEED_KMH),
    ),
    createStep(
      line.type,
      `Prenez ${line.code} de ${start.stopName} à ${end.stopName} (${stopCount} arrêt${stopCount > 1 ? "s" : ""})`,
      rideMeters,
      rideSeconds,
    ),
    createStep(
      "walking",
      `Marchez de ${end.stopName} jusqu'à l'arrivée`,
      walkToEnd,
      travelSeconds(walkToEnd, WALKING_SPEED_KMH),
    ),
  ];

  const totalMeters = walkToStart + rideMeters + walkToEnd;
  const totalSeconds = steps.reduce(
    (sum, step) => sum + step.durationSeconds,
    0,
  );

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
    costDh: TICKET_PRICES_DH[line.type],
    costText: `${TICKET_PRICES_DH[line.type]} DH`,
    geometry: {
      type: "LineString",
      coordinates: [from, ...stations, to].map((point) => [
        point.longitude,
        point.latitude,
      ]),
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

/** Trajet à pied : gratuit. */
async function getWalkingOption(from, to) {
  const walking = await getOrsRoute("foot-walking", from, to);

  return { ...walking, mode: "walking", costDh: 0, costText: "Gratuit" };
}

/** Toutes les options de trajet dans une seule liste : marche, taxi, tramway, busway, bus. */
export async function getTripOptions(from, to) {
  const [walking, taxi] = await Promise.all([
    getWalkingOption(from, to),
    getTaxiOption(from, to).catch(() => null),
  ]);
  const transit = LINE_TYPES.map((type) => getTransitOption(type, from, to));

  return [walking, taxi, ...transit].filter((option) => option !== null);
}

/** Une entrée du cache est valable pendant 24 h. */
function isFresh(entry) {
  return Date.now() - entry.savedAt < CACHE_DURATIONS.ROUTING;
}

/** Trajet ORS avec cache : on n'appelle Internet que si le trajet n'est pas déjà enregistré. */
async function getOrsRoute(profile, from, to) {
  const storageKey = `${STORAGE_KEYS.ROUTING_CACHE}_${profile}`;
  const tripKey = `${from?.latitude},${from?.longitude}>${to?.latitude},${to?.longitude}`;
  const cache = (await getItem(storageKey, {})) || {};

  if (cache[tripKey] && isFresh(cache[tripKey])) {
    return cache[tripKey].route;
  }

  const route = await requestOrsRoute(profile, from, to);

  const freshEntries = Object.entries(cache).filter(([, entry]) => isFresh(entry));
  await setItem(storageKey, {
    ...Object.fromEntries(freshEntries),
    [tripKey]: { savedAt: Date.now(), route },
  });

  return route;
}
