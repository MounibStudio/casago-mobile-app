import assert from 'node:assert/strict';

import {
  FAVORITES_VERSION,
  createLineFavorite,
  createRouteFavorite,
  createStopFavorite,
  lineFavoriteId,
  migrateLegacyFavorites,
  normalizeFavorites,
  removeFavoriteById,
  routeFavoriteId,
  stopFavoriteId,
  toFavoritesPayload,
  toggleFavoriteInList,
} from '../../src/utils/favorites.js';

let passed = 0;
let failed = 0;

function test(name, callback) {
  try {
    callback();
    console.log(`PASS - ${name}`);
    passed++;
  } catch (error) {
    console.log(`FAIL - ${name}`);
    console.log(error.message);
    failed++;
  }
}

console.log('=== IDS COMPOSITES ===');

test('cle de ligne normalisee', () => {
  assert.equal(lineFavoriteId('T1'), 'line:t1');
});

test('cle d arret inclut la ligne et ignore accents/casse', () => {
  assert.equal(
    stopFavoriteId('T3', 'Al Qods'),
    stopFavoriteId('t3', 'al qods')
  );
  assert.notEqual(stopFavoriteId('T3', 'Al Qods'), stopFavoriteId('BW1', 'Al Qods'));
});

test('cle de trajet stable et ordonnee', () => {
  assert.equal(
    routeFavoriteId('Maârif', 'Casa-Port'),
    routeFavoriteId('maarif', 'casa port')
  );
  assert.notEqual(
    routeFavoriteId('Maârif', 'Casa-Port'),
    routeFavoriteId('Casa-Port', 'Maârif')
  );
});

console.log('\n=== CREATION ===');

test('favori de ligne', () => {
  const favorite = createLineFavorite('T2', 1000);

  assert.equal(favorite.id, 'line:t2');
  assert.equal(favorite.lineId, 'T2');
  assert.equal(favorite.stopName, null);
  assert.equal(favorite.addedAt, 1000);
});

test('favori de ligne invalide', () => {
  assert.throws(() => createLineFavorite('   '), /identifiant de ligne/);
});

test('favori d arret', () => {
  const favorite = createStopFavorite('T2', ' Anoual ', 1000);

  assert.equal(favorite.id, 'stop:t2:anoual');
  assert.equal(favorite.stopName, 'Anoual');
  assert.equal(favorite.lineId, 'T2');
});

test('favori d arret sans nom refuse', () => {
  assert.throws(() => createStopFavorite('T2', ''), /nom d.arret/);
});

test('favori de trajet conserve le resume et les etapes', () => {
  const route = {
    from: { label: 'Maârif', latitude: 33.58, longitude: -7.63 },
    to: { label: 'Casa-Port', latitude: 33.6, longitude: -7.61 },
    distanceMeters: 2400,
    distanceText: '2,4 km',
    durationSeconds: 1800,
    durationText: '30 min',
    estimates: [{ mode: 'tramway', durationText: '14 min' }],
    steps: [{ instruction: 'Marcher vers T2', distanceMeters: 200 }],
  };

  const favorite = createRouteFavorite(route, 1000);

  assert.equal(favorite.id, 'route:maarif->casa-port');
  assert.equal(favorite.from.latitude, 33.58);
  assert.equal(favorite.distanceText, '2,4 km');
  assert.deepEqual(favorite.steps, route.steps);
  assert.equal(favorite.addedAt, 1000);
});

test('favori de trajet en chaines', () => {
  const favorite = createRouteFavorite({ from: 'Maârif', to: 'Casa-Port' });

  assert.equal(favorite.id, 'route:maarif->casa-port');
  assert.deepEqual(favorite.from, { label: 'Maârif' });
});

test('favori de trajet sans arrivee refuse', () => {
  assert.throws(
    () => createRouteFavorite({ from: 'Maârif' }),
    /départ et arrivée/
  );
});

console.log('\n=== TOGGLE / SUPPRESSION ===');

test('toggle ajoute puis retire sans muter la liste', () => {
  const favorite = createLineFavorite('T1');
  const empty = [];

  const added = toggleFavoriteInList(empty, favorite);
  assert.equal(added.length, 1);
  assert.equal(empty.length, 0);

  const removed = toggleFavoriteInList(added, favorite);
  assert.equal(removed.length, 0);
  assert.equal(added.length, 1);
});

test('les favoris recents passent en premier', () => {
  const first = createLineFavorite('T1', 1);
  const second = createLineFavorite('T2', 2);

  const list = toggleFavoriteInList(toggleFavoriteInList([], first), second);
  assert.deepEqual(list.map((item) => item.id), ['line:t2', 'line:t1']);
});

test('removeFavoriteById retire des deux listes', () => {
  const favorites = {
    routes: [createRouteFavorite({ from: 'A', to: 'B' })],
    stops: [createLineFavorite('T1')],
  };

  const withoutStops = removeFavoriteById(favorites, 'line:t1');
  assert.equal(withoutStops.stops.length, 0);
  assert.equal(withoutStops.routes.length, 1);

  const withoutRoutes = removeFavoriteById(favorites, 'route:a->b');
  assert.equal(withoutRoutes.routes.length, 0);
  assert.equal(withoutRoutes.stops.length, 1);
});

console.log('\n=== NORMALISATION / MIGRATION ===');

test('normalizeFavorites filtre et dedoublonne', () => {
  const raw = {
    version: FAVORITES_VERSION,
    routes: [
      createRouteFavorite({ from: 'A', to: 'B' }),
      { id: 'route:invalide' },
    ],
    stops: [
      createLineFavorite('T1'),
      createLineFavorite('T1'),
      { id: 'stop:sans-ligne', lineId: 'T1' },
    ],
  };

  const normalized = normalizeFavorites(raw);

  assert.equal(normalized.routes.length, 1);
  assert.equal(normalized.stops.length, 1);
  assert.equal(normalized.stops[0].id, 'line:t1');
});

test('normalizeFavorites resistant aux donnees corrompues', () => {
  assert.deepEqual(normalizeFavorites(null), { routes: [], stops: [] });
  assert.deepEqual(normalizeFavorites('texte'), { routes: [], stops: [] });
  assert.deepEqual(normalizeFavorites({ routes: 'x', stops: 42 }), {
    routes: [],
    stops: [],
  });
});

test('migration depuis les anciennes cles de #12', () => {
  const legacyLines = ['T1', 'T1', 'BW2', '', { lineId: 'L07' }, null];
  const legacyRoutes = [
    { from: 'Casa-Port', to: 'Maârif', distanceText: '3 km' },
    { to: 'incomplet' },
  ];

  const migrated = migrateLegacyFavorites(legacyLines, legacyRoutes, 1000);

  assert.deepEqual(
    migrated.stops.map((item) => item.id),
    ['line:t1', 'line:bw2', 'line:l07']
  );
  assert.equal(migrated.stops[0].stopName, null);
  assert.equal(migrated.routes.length, 1);
  assert.equal(migrated.routes[0].id, 'route:casa-port->maarif');
});

test('migration silencieuse quand rien a migrer', () => {
  assert.deepEqual(migrateLegacyFavorites([], []), { routes: [], stops: [] });
  assert.deepEqual(migrateLegacyFavorites(null, undefined), { routes: [], stops: [] });
});

test('payload versionne attendu par AsyncStorage', () => {
  const payload = toFavoritesPayload({ routes: [], stops: [] });

  assert.equal(payload.version, FAVORITES_VERSION);
  assert.deepEqual(payload.routes, []);
  assert.deepEqual(payload.stops, []);
});

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
