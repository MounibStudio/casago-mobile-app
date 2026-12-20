import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Verification statique des ecrans valides hors-ligne dans #27 :
// bandeau hors-ligne, SafeAreaView, clavier et aucune dependance reseau.
const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const favoritesScreen = read('src/screens/favorites/FavoritesScreen.js');
const linesScreen = read('src/screens/lines/LinesStopsScreen.js');
const detailsScreen = read('src/screens/details/RouteDetailsScreen.js');
const app = read('App.js');
const offlineNotice = read('src/components/common/OfflineNotice.js');

const NETWORK_IMPORT = /from\s+['"][^'"]*(services\/|apiClient|axios)[^'"]*['"]|fetch\s*\(|axios\./;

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

console.log('=== BANDEAU HORS-LIGNE ===');

test('FavoritesScreen affiche le bandeau Disponible hors-ligne', () => {
  assert.match(favoritesScreen, /Disponible hors-ligne/);
  assert.match(favoritesScreen, /Enregistr[ée]s sur cet appareil/);
});

test('FavoritesScreen garde la navigation vers un trajet favori', () => {
  assert.match(favoritesScreen, /favoriteRoute:\s*favorite/);
  assert.match(favoritesScreen, /lineId:\s*favorite\.lineId/);
});

test('FavoritesScreen et LinesStopsScreen utilisent SafeAreaView', () => {
  assert.match(favoritesScreen, /SafeAreaView/);
  assert.match(linesScreen, /SafeAreaView/);
});

console.log('\n=== CONSULTATION HORS-LIGNE ===');

test('aucun ecran #27 n importe de service reseau', () => {
  for (const [name, source] of [
    ['FavoritesScreen', favoritesScreen],
    ['LinesStopsScreen', linesScreen],
    ['RouteDetailsScreen', detailsScreen],
  ]) {
    assert.doesNotMatch(source, NETWORK_IMPORT, `${name} ne doit pas appeler le reseau`);
  }
});

test('RouteDetails lit favoriteRoute en priorite', () => {
  assert.match(detailsScreen, /params\.favoriteRoute\s*\?\?\s*params\.route/);
});

test('RouteDetails resout une ligne favorite localement', () => {
  assert.match(detailsScreen, /getLineById\(params\.lineId\)/);
  assert.match(detailsScreen, /OfflineLineDetails/);
  assert.match(detailsScreen, /casablancaLines/);
});

test('RouteDetails affiche le titre fourni dans l en-tete', () => {
  assert.match(detailsScreen, /setOptions\(\{\s*title:\s*params\.title\s*\}\)/);
});

test('RouteDetails applique le mode hors-ligne a la recommandation', () => {
  assert.match(detailsScreen, /isOffline:\s*isOffline\s*\|\|\s*isOfflineFallback/);
});

test('App monte le bandeau global OfflineNotice sur NetInfo', () => {
  assert.match(app, /import OfflineNotice from '\.\/src\/components\/common\/OfflineNotice'/);
  assert.match(app, /<OfflineNotice\s*\/>/);
  assert.match(offlineNotice, /NetInfo\.addEventListener/);
  assert.match(offlineNotice, /Mode hors-ligne/);
});

console.log('\n=== ERGONOMIE MOBILE ===');

test('LinesStopsScreen garde le clavier gere sur la FlatList', () => {
  assert.match(linesScreen, /keyboardShouldPersistTaps="handled"/);
  assert.match(linesScreen, /keyboardDismissMode="on-drag"/);
  assert.match(linesScreen, /automaticallyAdjustKeyboardInsets/);
});

test('les listes des deux ecrans prennent tout l espace disponible', () => {
  assert.match(favoritesScreen, /list:\s*\{\s*flex:\s*1,\s*\}/);
  assert.match(linesScreen, /list:\s*\{\s*flex:\s*1,\s*\}/);
});

test('les listes et ScrollView des deux ecrans defilent avec padding bas', () => {
  assert.match(favoritesScreen, /paddingBottom:\s*spacing\./);
  assert.match(linesScreen, /paddingBottom:\s*spacing\./);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
