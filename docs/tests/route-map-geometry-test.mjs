import assert from 'node:assert/strict';

import {
  buildRouteMapModel,
  extractRouteLines,
  MAP_VIEW,
} from '../../src/utils/routeMapGeometry.js';

let passed = 0;
let failed = 0;

function test(name, run) {
  try {
    run();
    passed++;
    console.log('PASS - ' + name);
  } catch (error) {
    failed++;
    console.error(
      'FAIL - ' + name,
      error.message
    );
  }
}

const p = [-7.65, 33.58];
const q = [-7.62, 33.59];
const r = [-7.60, 33.60];

const geometry = {
  type: 'LineString',
  coordinates: [p, q, r],
};

console.log('=== TESTS ROUTE MAP CASAGO ===');

test('Extraction LineString', () => {
  assert.deepEqual(
    extractRouteLines(geometry),
    [[p, q, r]]
  );
});

test('Extraction Feature GeoJSON', () => {
  assert.equal(
    extractRouteLines({
      type: 'Feature',
      geometry,
    }).length,
    1
  );
});

test('Extraction FeatureCollection ORS', () => {
  assert.equal(
    extractRouteLines({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry,
        },
      ],
    }).length,
    1
  );
});

test('Extraction MultiLineString', () => {
  assert.equal(
    extractRouteLines({
      type: 'MultiLineString',
      coordinates: [
        [p, q],
        [q, r],
      ],
    }).length,
    2
  );
});

test('Coordonnees invalides non reliees', () => {
  assert.deepEqual(
    extractRouteLines({
      type: 'LineString',
      coordinates: [
        p,
        q,
        null,
        q,
        r,
      ],
    }),
    [[p, q], [q, r]]
  );
});

test('Geometrie absente', () => {
  assert.equal(
    buildRouteMapModel({
      geometry: null,
    }),
    null
  );
});

test('Coordonnees hors limites', () => {
  assert.deepEqual(
    extractRouteLines({
      type: 'LineString',
      coordinates: [
        [200, 33],
        [-7, 100],
      ],
    }),
    []
  );
});

test('Orientation nord vers le haut', () => {
  const model =
    buildRouteMapModel({ geometry });

  assert.ok(
    model.end.x > model.start.x
  );

  assert.ok(
    model.end.y < model.start.y
  );
});

test('Cadrage automatique', () => {
  const model =
    buildRouteMapModel({ geometry });

  const { width, height, padding } =
    MAP_VIEW;

  const delta = 0.001;

  assert.ok(
    model.lines.flat().every(
      ({ x, y }) =>
        x >= padding - delta &&
        x <= width - padding + delta &&
        y >= padding - delta &&
        y <= height - padding + delta
    )
  );
});

test('Marqueur station intermediaire', () => {
  const model = buildRouteMapModel({
    geometry,
    stations: [
      {
        longitude: q[0],
        latitude: q[1],
        name: 'Station',
      },
    ],
  });

  assert.equal(
    model.stations.length,
    1
  );

  assert.equal(
    model.stations[0].label,
    'Station'
  );
});

test('Stations invalides ignorees', () => {
  const model = buildRouteMapModel({
    geometry,
    stations: [
      null,
      { latitude: 500 },
    ],
  });

  assert.equal(
    model.stations.length,
    0
  );
});

test('Depart et arrivee identiques', () => {
  const model = buildRouteMapModel({
    geometry: {
      type: 'LineString',
      coordinates: [p, p],
    },
  });

  assert.ok(
    Number.isFinite(model.start.x)
  );

  assert.ok(
    Number.isFinite(model.start.y)
  );
});

console.log('\n=== RESULTATS ===');

console.log('Tests reussis : ' + passed);
console.log('Tests echoues : ' + failed);
console.log('Total : ' + (passed + failed));

process.exitCode = failed ? 1 : 0;