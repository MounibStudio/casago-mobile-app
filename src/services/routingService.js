import apiClient from './apiClient';
import { casablancaLines, LINE_TYPES } from '../data/casablancaLines';
import { TRANSIT_SPEEDS_KMH } from '../utils/constants';
import { formatDistance, formatDuration } from '../utils/formatters';

const ORS_DIRECTIONS_URL =
  'https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson';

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
 * Calcule l'itinéraire à pied entre deux points (ORS foot-walking) et les durées estimées par mode.
 *
 * @param {{ latitude: number, longitude: number }} from Départ
 * @param {{ latitude: number, longitude: number }} to Arrivée
 * @returns {Promise<{
 *   distanceMeters: number, distanceText: string,
 *   durationSeconds: number, durationText: string,
 *   estimates: Array<{ mode: string, durationSeconds: number, durationText: string }>,
 *   steps: Array<{ instruction: string, name: string, type: number,
 *     distanceMeters: number, distanceText: string, durationSeconds: number, durationText: string }>
 * }>}
 */
export async function getRoute(from, to) {
  if (!isValidPoint(from) || !isValidPoint(to)) {
    throw new Error('Départ ou arrivée invalide.');
  }

  const apiKey = process.env.EXPO_PUBLIC_ORS_API_KEY;
  if (!apiKey) {
    throw new Error('Clé OpenRouteService manquante : vérifiez le fichier .env.');
  }

  const response = await apiClient.post(
    ORS_DIRECTIONS_URL,
    {
      // ORS attend [longitude, latitude] : c'est la seule conversion de toute l'app.
      coordinates: [
        [from.longitude, from.latitude],
        [to.longitude, to.latitude],
      ],
      language: 'fr',
    },
    { headers: { Authorization: apiKey } }
  );

  const feature = response.data?.features?.[0];
  if (!feature) {
    throw new Error('Aucun itinéraire trouvé entre ces deux points.');
  }

  const { summary = {}, segments = [] } = feature.properties ?? {};
  const distanceMeters = summary.distance ?? 0;
  const durationSeconds = summary.duration ?? 0;

  return {
    distanceMeters,
    distanceText: formatDistance(distanceMeters),
    durationSeconds,
    durationText: formatDuration(durationSeconds),
    estimates: estimateByMode(distanceMeters, durationSeconds),
    steps: segments
      .flatMap((segment) => segment.steps ?? [])
      .map((step) => ({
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
