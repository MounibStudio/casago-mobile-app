// Taille du cadre de la carte ; padding = marge autour du tracé
export const MAP_VIEW = { width: 360, height: 220, padding: 26 };

/** Lit un point et le renvoie au format GeoJSON [longitude, latitude], ou null s'il est invalide. */
function readPoint(value) {
  const pair = Array.isArray(value)
    ? value
    : value?.geometry?.coordinates ?? value?.coordinates ?? [value?.longitude ?? value?.lon, value?.latitude ?? value?.lat];
  if (!Array.isArray(pair)) return null;

  const [lon, lat] = pair;
  return Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lon) <= 180 && Math.abs(lat) <= 90
    ? [lon, lat]
    : null;
}

/** Nettoie une ligne : un point invalide la coupe en deux morceaux. */
function splitLine(coordinates) {
  if (!Array.isArray(coordinates)) return [];
  const result = [];
  let current = [];

  for (const coord of coordinates) {
    const point = readPoint(coord);
    if (point) {
      current.push(point);
    } else {
      if (current.length >= 2) result.push(current);
      current = [];
    }
  }
  if (current.length >= 2) result.push(current);
  return result;
}

/**
 * GeoJSON est le format standard des tracés géographiques. Nos trajets sont des « LineString » :
 * { type: 'LineString', coordinates: [[longitude, latitude], ...] }
 * Les autres types prévus par la norme sont aussi acceptés (flatMap, hors TP, réunit les listes).
 */
export function extractRouteLines(geometry) {
  if (!geometry) return [];
  if (geometry.type === 'LineString') return splitLine(geometry.coordinates);
  if (geometry.type === 'MultiLineString' && Array.isArray(geometry.coordinates)) return geometry.coordinates.flatMap(splitLine);
  if (geometry.type === 'Feature') return extractRouteLines(geometry.geometry);
  if (geometry.type === 'FeatureCollection' && Array.isArray(geometry.features)) return geometry.features.flatMap(extractRouteLines);
  if (geometry.type === 'GeometryCollection' && Array.isArray(geometry.geometries)) return geometry.geometries.flatMap(extractRouteLines);
  return [];
}

/** Garde les stations qui ont une position valide, avec le nom à afficher. */
function getValidStations(stations) {
  if (!Array.isArray(stations)) return [];

  return stations
    .map((station, index) => ({
      point: readPoint(station),
      label: station?.stopName ?? station?.label ?? station?.name ?? `Station ${index + 1}`,
    }))
    .filter((station) => station.point !== null);
}

/**
 * Transforme les coordonnées GPS du trajet en points (x, y) à dessiner.
 *
 * Étape 1 : rassembler tous les points (tracé, départ, arrivée, stations).
 * Étape 2 : trouver le rectangle qui les contient tous.
 * Étape 3 : calculer l'échelle pour que ce rectangle tienne dans le cadre.
 * Étape 4 : convertir chaque point, en centrant le tracé.
 */
export function buildRouteMapModel({ geometry, from, to, stations = [] } = {}) {
  const lines = extractRouteLines(geometry);
  if (lines.length === 0) return null;

  // Étape 1
  const lastLine = lines[lines.length - 1];
  const start = readPoint(from) ?? lines[0][0];
  const end = readPoint(to) ?? lastLine[lastLine.length - 1];
  const validStations = getValidStations(stations);
  const allPoints = [...lines.flat(), start, end, ...validStations.map((station) => station.point)];

  // Étape 2 : un degré de longitude est plus court qu'un degré de latitude, d'où le cosinus.
  // Le signe « - » place le nord en haut, car sur un écran y augmente vers le bas.
  const averageLat = allPoints.reduce((sum, point) => sum + point[1], 0) / allPoints.length;
  const correction = Math.cos((averageLat * Math.PI) / 180);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [lon, lat] of allPoints) {
    minX = Math.min(minX, lon * correction);
    maxX = Math.max(maxX, lon * correction);
    minY = Math.min(minY, -lat);
    maxY = Math.max(maxY, -lat);
  }

  // Étape 3 : on garde la plus petite échelle pour ne pas déformer le tracé.
  // Une division par 0 donne Infinity : on utilise alors l'échelle 1.
  const { width, height, padding } = MAP_VIEW;
  const smallestScale = Math.min(
    (width - 2 * padding) / (maxX - minX),
    (height - 2 * padding) / (maxY - minY)
  );
  const scale = Number.isFinite(smallestScale) ? smallestScale : 1;

  // Étape 4
  const project = ([lon, lat]) => ({
    x: width / 2 + (lon * correction - (minX + maxX) / 2) * scale,
    y: height / 2 + (-lat - (minY + maxY) / 2) * scale,
  });

  return {
    lines: lines.map((line) => line.map(project)),
    start: project(start),
    end: project(end),
    stations: validStations.map(({ point, label }) => ({ ...project(point), label })),
  };
}
