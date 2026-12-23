export const MAP_VIEW = { width: 360, height: 220, padding: 26 };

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

/** Extrait les lignes GeoJSON (LineString, Feature, FeatureCollection, MultiLineString). */
export function extractRouteLines(geometry) {
  if (!geometry) return [];
  if (geometry.type === 'LineString') return splitLine(geometry.coordinates);
  if (geometry.type === 'MultiLineString' && Array.isArray(geometry.coordinates)) return geometry.coordinates.flatMap(splitLine);
  if (geometry.type === 'Feature') return extractRouteLines(geometry.geometry);
  if (geometry.type === 'FeatureCollection' && Array.isArray(geometry.features)) return geometry.features.flatMap(extractRouteLines);
  if (geometry.type === 'GeometryCollection' && Array.isArray(geometry.geometries)) return geometry.geometries.flatMap(extractRouteLines);
  return [];
}

/** Projette les coordonnées GPS du trajet dans le cadre SVG (nord vers le haut). */
export function buildRouteMapModel({ geometry, from, to, stations = [] } = {}) {
  const lines = extractRouteLines(geometry);
  if (!lines.length) return null;

  const start = readPoint(from) ?? lines[0][0];
  const lastLine = lines[lines.length - 1];
  const end = readPoint(to) ?? lastLine[lastLine.length - 1];

  const validStations = (Array.isArray(stations) ? stations : []).flatMap((station, index) => {
    const point = readPoint(station);
    return point ? [{ point, label: station?.stopName ?? station?.label ?? station?.name ?? `Station ${index + 1}` }] : [];
  });

  const all = [...lines.flat(), start, end, ...validStations.map((s) => s.point)];
  const avgLat = all.reduce((sum, p) => sum + p[1], 0) / all.length;
  const correction = Math.cos((avgLat * Math.PI) / 180);
  const toXY = ([lon, lat]) => [lon * correction, -lat];

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const point of all) {
    const [x, y] = toXY(point);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  const { width, height, padding } = MAP_VIEW;
  const scaleX = maxX > minX ? (width - 2 * padding) / (maxX - minX) : Infinity;
  const scaleY = maxY > minY ? (height - 2 * padding) / (maxY - minY) : Infinity;
  const scale = Math.min(scaleX, scaleY);
  const safeScale = Number.isFinite(scale) ? scale : 1;

  const project = (point) => {
    const [x, y] = toXY(point);
    return {
      x: width / 2 + (x - (minX + maxX) / 2) * safeScale,
      y: height / 2 + (y - (minY + maxY) / 2) * safeScale,
    };
  };

  return {
    lines: lines.map((line) => line.map(project)),
    start: project(start),
    end: project(end),
    stations: validStations.map(({ point, label }) => ({ ...project(point), label })),
  };
}
