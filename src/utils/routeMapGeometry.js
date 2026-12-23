export const MAP_VIEW = {
  width: 360,
  height: 220,
  padding: 26,
};

function readPoint(value) {
  const pair = Array.isArray(value)
    ? value
    : value?.geometry?.coordinates ??
      value?.coordinates ??
      [
        value?.longitude ?? value?.lon,
        value?.latitude ?? value?.lat,
      ];

  if (!Array.isArray(pair)) {
    return null;
  }

  const [longitude, latitude] = pair;

  return Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    Math.abs(longitude) <= 180 &&
    Math.abs(latitude) <= 90
    ? [longitude, latitude]
    : null;
}

/**
 * Ne relie pas artificiellement les portions
 * séparées par une coordonnée invalide.
 */
function splitLine(coordinates) {
  if (!Array.isArray(coordinates)) {
    return [];
  }

  const result = [];

  let current = [];

  for (const coordinate of coordinates) {
    const point = readPoint(coordinate);

    if (point) {
      current.push(point);
    } else {
      if (current.length >= 2) {
        result.push(current);
      }

      current = [];
    }
  }

  if (current.length >= 2) {
    result.push(current);
  }

  return result;
}

/**
 * Extraction des tracés GeoJSON.
 */
export function extractRouteLines(geometry) {
  if (!geometry) {
    return [];
  }

  switch (geometry.type) {
    case 'FeatureCollection':
      return Array.isArray(geometry.features)
        ? geometry.features.flatMap(
            extractRouteLines
          )
        : [];

    case 'Feature':
      return extractRouteLines(
        geometry.geometry
      );

    case 'GeometryCollection':
      return Array.isArray(geometry.geometries)
        ? geometry.geometries.flatMap(
            extractRouteLines
          )
        : [];

    case 'LineString':
      return splitLine(
        geometry.coordinates
      );

    case 'MultiLineString':
      return Array.isArray(
        geometry.coordinates
      )
        ? geometry.coordinates.flatMap(
            splitLine
          )
        : [];

    default:
      return [];
  }
}

/**
 * Projection géographique locale :
 *
 * - Orientation nord vers le haut.
 * - Correction du rapport longitude/latitude.
 * - Cadrage automatique du trajet.
 */
export function buildRouteMapModel({
  geometry,
  from,
  to,
  stations = [],
} = {}) {
  const lines = extractRouteLines(geometry);

  if (!lines.length) {
    return null;
  }

  const first = lines[0][0];

  const lastLine = lines[lines.length - 1];

  const last =
    lastLine[lastLine.length - 1];

  const start = readPoint(from) ?? first;

  const end = readPoint(to) ?? last;

  const validStations = (
    Array.isArray(stations) ? stations : []
  ).flatMap((station, index) => {
    const point = readPoint(station);

    return point
      ? [
          {
            point,
            label:
              station?.stopName ??
              station?.label ??
              station?.name ??
              `Station ${index + 1}`,
          },
        ]
      : [];
  });

  const all = [
    ...lines.flat(),
    start,
    end,
    ...validStations.map(
      (station) => station.point
    ),
  ];

  const latitude =
    all.reduce(
      (sum, point) => sum + point[1],
      0
    ) / all.length;

  const correction = Math.cos(
    latitude * Math.PI / 180
  );

  const local = ([lon, lat]) => [
    lon * correction,
    -lat,
  ];

  let minX = Infinity;
  let maxX = -Infinity;

  let minY = Infinity;
  let maxY = -Infinity;

  for (const point of all) {
    const [x, y] = local(point);

    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);

    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const {
    width,
    height,
    padding,
  } = MAP_VIEW;

  const scale = Math.min(
    spanX > 0
      ? (width - 2 * padding) / spanX
      : Infinity,

    spanY > 0
      ? (height - 2 * padding) / spanY
      : Infinity
  );

  const safeScale =
    Number.isFinite(scale)
      ? scale
      : 1;

  const project = (point) => {
    const [x, y] = local(point);

    return {
      x:
        width / 2 +
        (x - (minX + maxX) / 2) *
          safeScale,

      y:
        height / 2 +
        (y - (minY + maxY) / 2) *
          safeScale,
    };
  };

  return {
    lines: lines.map(
      (line) => line.map(project)
    ),

    start: project(start),

    end: project(end),

    stations: validStations.map(
      ({ point, label }) => ({
        ...project(point),
        label,
      })
    ),
  };
}