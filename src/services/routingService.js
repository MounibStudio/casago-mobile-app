import apiClient from './apiClient';
import { casablancaLines, LINE_TYPES } from '../data/casablancaLines';
import { TAXI_FARE, TRANSIT_SPEEDS_KMH } from '../utils/constants';
import { formatDistance, formatDuration } from '../utils/formatters';

const ORS_BASE_URL = 'https://api.heigit.org/openrouteservice/v2/directions';
/** Attente moyenne (s) par type de ligne : la moitié de la fréquence moyenne de ses lignes. */
const AVERAGE_WAIT_SECONDS = Object.fromEntries(
  LINE_TYPES.map((type) => {
    const frequencies = casablancaLines
      .filter((line) => line.type === type)
      .map((line) => line.frequencyMin);
    const averageMin = frequencies.reduce((sum, value) => sum + value, 0) / frequencies.length;
    return [type, (averageMin / 2) * 60];
  })
);

function isValidPoint(point) {
  return Number.isFinite(point?.latitude) && Number.isFinite(point?.longitude);
}

/** Durées estimées par mode : ORS pour la marche, distance ÷ vitesse + attente pour les autres. */
function estimateByMode(distanceMeters, walkingSeconds) {
  const transit = LINE_TYPES.map((type) => ({
    mode: type,
    durationSeconds:
      (distanceMeters / 1000 / TRANSIT_SPEEDS_KMH[type]) * 3600 + AVERAGE_WAIT_SECONDS[type],
  }));

  return [{ mode: 'walking', durationSeconds: walkingSeconds }, ...transit].map((estimate) => ({
    ...estimate,
    durationText: formatDuration(estimate.durationSeconds),
  }));
}

/**
 * Demande un trajet à OpenRouteService.
 * `profile` : 'foot-walking' (à pied) ou 'driving-car' (en voiture).
 */
async function requestOrsRoute(profile, from, to) {
  if (!isValidPoint(from) || !isValidPoint(to)) {
    throw new Error('Départ ou arrivée invalide.');
  }

  const apiKey = process.env.EXPO_PUBLIC_ORS_API_KEY;
  if (!apiKey) {
    throw new Error('Clé OpenRouteService manquante : vérifiez le fichier .env.');
  }

  const url = `${ORS_BASE_URL}/${profile}/geojson`;
  const body = {
    // ORS attend [longitude, latitude], dans cet ordre.
    coordinates: [
      [from.longitude, from.latitude],
      [to.longitude, to.latitude],
    ],
    language: 'fr',
  };
  const response = await apiClient.post(url, body, { headers: { Authorization: apiKey } });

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
  const walking = await requestOrsRoute('foot-walking', from, to);

  return {
    ...walking,
    estimates: estimateByMode(walking.distanceMeters, walking.durationSeconds),
  };
}

/** Prix estimé d'un Petit Taxi, en DH : { min, max }. Plus cher la nuit. */
export function estimateTaxiFare(distanceMeters, date = new Date()) {
  const distanceKm = distanceMeters / 1000;
  const hour = date.getHours();
  const isNight = hour >= TAXI_FARE.nightStartHour || hour < TAXI_FARE.nightEndHour;
  const multiplier = isNight ? TAXI_FARE.nightMultiplier : 1;

  const min = (TAXI_FARE.baseDh + distanceKm * TAXI_FARE.minPerKmDh) * multiplier;
  const max = (TAXI_FARE.baseDh + distanceKm * TAXI_FARE.maxPerKmDh) * multiplier;

  return { min: Math.round(min), max: Math.round(max) };
}

/** Trajet en Petit Taxi : la vraie route en voiture + le prix estimé. */
async function getTaxiOption(from, to) {
  const car = await requestOrsRoute('driving-car', from, to);
  const costDh = estimateTaxiFare(car.distanceMeters);

  return {
    ...car,
    mode: 'taxi',
    costDh,
    costText: `${costDh.min} à ${costDh.max} DH`,
  };
}
