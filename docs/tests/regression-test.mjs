import assert from 'node:assert/strict';

import { filterAgencies, getPricingByMode, getSubscriptions, PRICING } from '../../src/data/agenciesAndPricing.js';
import { normalizeApiError } from '../../src/services/apiClient.js';
import { normalizeWeatherData } from '../../src/services/weatherService.js';
import { CACHE_DURATIONS } from '../../src/utils/constants.js';
import {
  createLineFavorite,
  createRouteFavorite,
  createStopFavorite,
  migrateLegacyFavorites,
  normalizeFavorites,
  removeFavoriteById,
  toFavoritesPayload,
  toggleFavoriteInList,
} from '../../src/utils/favorites.js';
import { isInsideCasablanca } from '../../src/utils/locationHelpers.js';
import { getNetworkStatus } from '../../src/utils/networkStatus.js';
import { getRecommendation } from '../../src/utils/recommendationEngine.js';
import { buildRouteMapModel } from '../../src/utils/routeMapGeometry.js';
import { getRushHour, rankTripOptions } from '../../src/utils/rushHourEngine.js';
import { validateLoginForm, validateRegisterForm } from '../../src/utils/validators.js';
import { isWeatherCacheValid, loadWeatherState } from '../../src/utils/weatherState.js';

/**
 * Tests de non-régression : données anciennes, abîmées ou manquantes, et pannes.
 * Les résultats attendus sont ceux de la version d'origine (branche develop).
 */

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    console.log(`PASS - ${name}`);
    passed += 1;
  } catch (error) {
    console.log(`FAIL - ${name} : ${error.message}`);
    failed += 1;
  }
}

const SIX_HOURS = CACHE_DURATIONS.WEATHER;
const WEATHER = {
  temperature: 20,
  apparentTemperature: 19,
  precipitation: 0,
  windSpeed: 10,
  weatherCode: 1,
  time: '2026-12-23T10:00',
};

// Une fonction qui échoue toujours, pour simuler une panne
const failing = (message) => async () => {
  throw new Error(message);
};

// ---- Favoris ----

await test('Favoris : un trajet garde son identifiant et accepte les anciens lieux', () => {
  const old = createRouteFavorite({ id: ' trajet-1 ', from: ' Maârif ', to: { name: 'Casa-Port' } }, 5);
  assert.equal(old.id, 'trajet-1');
  assert.deepEqual(old.from, { label: 'Maârif' });
  assert.deepEqual(old.to, { label: 'Casa-Port' });
  assert.equal(createRouteFavorite({ from: 'Maârif', to: 'Anfa' }).id, 'route:maarif->anfa');
});

await test('Favoris : les valeurs invalides sont remplacées avant l’enregistrement', () => {
  const route = createRouteFavorite({
    from: { label: 'A', latitude: '33.5', longitude: -7.6 },
    to: 'B',
    distanceMeters: '2400',
    distanceText: ' ',
    steps: 'x',
  });
  assert.deepEqual(route.from, { label: 'A' });
  assert.equal(route.distanceMeters, null);
  assert.equal(route.distanceText, null);
  assert.deepEqual(route.steps, []);
  assert.deepEqual(route.estimates, []);
});

await test('Favoris : une information obligatoire absente provoque une erreur claire', () => {
  assert.throws(() => createRouteFavorite({ from: 'A' }), /départ et arrivée sont requis/);
  assert.throws(() => createRouteFavorite(null), /départ et arrivée sont requis/);
  assert.throws(() => createLineFavorite(' '), /identifiant de ligne manquant/);
  assert.throws(() => createStopFavorite('T1', ''), /nom d'arret manquant/);
});

await test('Favoris : migration des anciennes clés, sans bloquer sur une donnée abîmée', () => {
  const route = { from: { label: 'Maârif' }, to: { label: 'Anfa' } };
  const migrated = migrateLegacyFavorites(['T1', { lineId: 'BW1' }, 'T1', '', null, 5], [route, route, null, {}], 9);
  assert.deepEqual(migrated.stops.map((stop) => stop.lineId), ['T1', 'BW1']);
  assert.equal(migrated.routes.length, 1);
  assert.deepEqual(migrateLegacyFavorites(null, 'x'), { routes: [], stops: [] });
});

await test('Favoris : lecture d’un stockage abîmé', () => {
  const line = createLineFavorite('T1', 1);
  const saved = { routes: [null, { id: 'x' }], stops: [line, line, null, { id: 'y', lineId: 5 }] };
  assert.deepEqual(normalizeFavorites(saved), { routes: [], stops: [line] });
  assert.deepEqual(normalizeFavorites('abc'), { routes: [], stops: [] });
  assert.deepEqual(toggleFavoriteInList(undefined, line), [line]);
  assert.deepEqual(removeFavoriteById(null, 'x'), { routes: [], stops: [] });
  assert.deepEqual(toFavoritesPayload(null), { version: 1, routes: [], stops: [] });
});

// ---- Météo, cache et stockage ----

await test('Cache météo : date absente, future, expirée ou météo incomplète', () => {
  const now = Date.now();
  assert.equal(isWeatherCacheValid({ weather: WEATHER, cachedAt: now - 1000 }, now), true);
  assert.equal(isWeatherCacheValid({ weather: WEATHER, cachedAt: now - SIX_HOURS }, now), false);
  assert.equal(isWeatherCacheValid({ weather: WEATHER, cachedAt: now + 1000 }, now), false);
  assert.equal(isWeatherCacheValid({ weather: WEATHER, cachedAt: null }, now), false);
  assert.equal(isWeatherCacheValid({ weather: { ...WEATHER, time: ' ' }, cachedAt: now - 1000 }, now), false);
  assert.equal(isWeatherCacheValid(null), false);
});

await test('Hors-ligne : une météo expirée ou sans date n’est pas utilisée pour le conseil', () => {
  const advise = (cachedAt) =>
    getRecommendation(null, 1, { isOffline: true, cachedAt, cachedWeather: { ...WEATHER, precipitation: 5 } });
  const withoutCache = getRecommendation(null, 1, { isOffline: true });

  assert.notDeepEqual(advise(Date.now() - 1000), withoutCache);
  assert.deepEqual(advise(Date.now() - SIX_HOURS - 1), withoutCache);
  assert.deepEqual(advise(null), withoutCache);
});

await test('Stockage en panne : la météo reçue est affichée même si l’écriture échoue', async () => {
  const state = await loadWeatherState({
    fetchWeather: async () => WEATHER,
    readCache: async () => null,
    writeCache: failing('stockage plein'),
  });
  assert.deepEqual(state.weather, WEATHER);
  assert.equal(state.error, null);
  assert.equal(state.isOfflineFallback, false);
});

await test('API et stockage en panne : conseil basé sur la distance, sans plantage', async () => {
  const state = await loadWeatherState({
    fetchWeather: failing('API en panne'),
    readCache: failing('lecture impossible'),
    writeCache: async () => true,
  });
  assert.equal(state.weather, null);
  assert.equal(state.recommendation.rule, 'R8');
  assert.equal(state.error, 'API en panne');
  assert.equal(state.isOfflineFallback, true);
});

await test('Conseil : une distance invalide compte comme 3 km', () => {
  const expected = getRecommendation(WEATHER, 3);
  for (const distance of [null, 'abc', -1, NaN, Infinity]) {
    assert.deepEqual(getRecommendation(WEATHER, distance), expected);
  }
});

await test('Réponse météo : une valeur invalide est refusée', () => {
  const current = {
    temperature_2m: 20,
    apparent_temperature: 19,
    precipitation: 0.1,
    weather_code: 3,
    wind_speed_10m: 12,
    time: '2026-12-23T10:00',
    interval: 900,
  };
  assert.throws(() => normalizeWeatherData(null), /indisponibles/);
  assert.throws(() => normalizeWeatherData({ current: { ...current, precipitation: null } }), /invalides/);
  assert.throws(() => normalizeWeatherData({ current: { ...current, interval: '900' } }), /invalides/);
  assert.throws(() => normalizeWeatherData({ current: { ...current, precipitation: 1e308 } }), /precipitations/);
});

// ---- Réseau et API ----

await test('Réseau : un seul indicateur suffit, un état inconnu garde le précédent', () => {
  assert.equal(getNetworkStatus({ isConnected: true, isInternetReachable: null }), 'online');
  assert.equal(getNetworkStatus({ isConnected: null, isInternetReachable: true }), 'online');
  assert.equal(getNetworkStatus({ isConnected: true, isInternetReachable: false }), 'offline');
  assert.equal(getNetworkStatus(null, 'online'), 'online');
  assert.equal(getNetworkStatus(null), 'unknown');
});

await test('Erreurs API : le code et le statut HTTP sont conservés', () => {
  const error = normalizeApiError({ code: 'ERR_BAD_REQUEST', response: { status: 404 } });
  assert.equal(error.code, 'ERR_BAD_REQUEST');
  assert.equal(error.status, 404);
  assert.equal(normalizeApiError({}).code, 'UNKNOWN_ERROR');
  assert.equal(normalizeApiError({}).status, null);
});

// ---- Heures de pointe et classement ----

const TRIPS = [
  { mode: 'walking', durationSeconds: 3000, costDh: 0, distanceMeters: 3500 },
  { mode: 'tramway', durationSeconds: 1200, costDh: 6, distanceMeters: 3500 },
  { mode: 'taxi', durationSeconds: 1000, costDh: { min: 15, max: 22 }, distanceMeters: 3500 },
];
const NO_TRAFFIC = { level: 'low' };
const rank = (options, criterion) => rankTripOptions(options, { rushHour: NO_TRAFFIC, preferredCriterion: criterion });
const modesOf = (trips) => trips.map((trip) => trip.mode);

await test('Heure de pointe : une date invalide donne un trafic indéterminé', () => {
  assert.equal(getRushHour('abc').label, 'Trafic indéterminé');
  assert.equal(getRushHour(null).isRushHour, false);
  assert.equal(getRushHour('2025-12-15T07:00:00Z').isRushHour, true);

  // Modifier un résultat ne doit pas modifier les suivants
  getRushHour('2025-12-15T07:00:00Z').speedMultipliers.taxi = 99;
  assert.equal(getRushHour('2025-12-15T07:00:00Z').speedMultipliers.taxi, 0.6);
});

await test('Classement : les trajets inutilisables sont ignorés', () => {
  const invalid = [
    null,
    { mode: 'avion', durationSeconds: 10, costDh: 1 },
    { mode: 'bus', durationSeconds: -5, costDh: 1 },
    { mode: 'bus', durationSeconds: 'x', costDh: 1 },
    { mode: 'bus', durationSeconds: 60, costDh: 1, available: false },
  ];
  assert.deepEqual(rank([...invalid, ...TRIPS]), rank(TRIPS));
  assert.deepEqual(rank(invalid), []);
  assert.deepEqual(rank(null), []);
});

await test('Classement : un prix inconnu passe en dernier et n’est jamais « le moins cher »', () => {
  const trips = [{ mode: 'bus', durationSeconds: 100, costDh: null, distanceMeters: 3500 }, TRIPS[1], TRIPS[2]];
  const ranked = rank(trips, 'Moins cher');
  assert.deepEqual(modesOf(ranked), ['tramway', 'taxi', 'bus']);
  assert.deepEqual(modesOf(rank([...trips].reverse(), 'Moins cher')), ['tramway', 'taxi', 'bus']);
  assert.equal(ranked[2].badges.some((badge) => badge.type === 'cheapest'), false);

  const [onlyTrip] = rank([trips[0]]);
  assert.equal(onlyTrip.badges.some((badge) => badge.type === 'cheapest'), false);
});

await test('Classement : autres noms de modes, de prix et de critères', () => {
  const renamed = [
    { ...TRIPS[0], mode: 'Marche à pied' },
    { ...TRIPS[1], mode: ' TRAMWAY ' },
    { ...TRIPS[2], mode: 'Petit Taxi', costDh: undefined, costMinDh: 15, costMaxDh: 22 },
  ];
  assert.equal(rank(renamed).length, 3);
  assert.deepEqual(rank(renamed).map((trip) => trip.relevanceScore), rank(TRIPS).map((trip) => trip.relevanceScore));
  assert.deepEqual(modesOf(rank(TRIPS, 'cheapest')), modesOf(rank(TRIPS, 'Moins cher')));
  assert.deepEqual(modesOf(rank(TRIPS, ' LE PLUS RAPIDE ')), modesOf(rank(TRIPS, 'Plus rapide')));
});

await test('Classement : une vitesse impossible est remplacée par la vitesse normale', () => {
  const rushHour = { level: 'low', speedMultipliers: { taxi: 0, tramway: 5, walking: 'x' } };
  const durations = rankTripOptions(TRIPS, { rushHour }).map((trip) => trip.adjustedDurationSeconds);
  assert.deepEqual(durations.sort(), [1000, 1200, 3000]);
});

// ---- Carte ----

await test('Carte : stations invalides ignorées, noms de secours et longs tracés', () => {
  const geometry = { type: 'LineString', coordinates: [[-7.65, 33.58], [-7.6, 33.6]] };
  const position = { latitude: 33.59, longitude: -7.62 };
  const model = buildRouteMapModel({
    geometry,
    stations: [{ stopName: 'Anoual', ...position }, null, { label: 'Port', ...position }, position],
  });
  assert.deepEqual(model.stations.map((station) => station.label), ['Anoual', 'Port', 'Station 4']);
  assert.equal(buildRouteMapModel({ geometry, stations: null }).stations.length, 0);

  const coordinates = Array.from({ length: 200000 }, (_, index) => [-7.6 + index * 1e-7, 33.5 + index * 1e-7]);
  assert.notEqual(buildRouteMapModel({ geometry: { type: 'LineString', coordinates } }), null);
});

// ---- Formulaires, position et données locales ----

await test('Formulaires : un champ absent donne un message, pas un plantage', () => {
  assert.deepEqual(validateLoginForm({}).errors, {
    email: "L'adresse e-mail est obligatoire.",
    password: 'Le mot de passe est obligatoire.',
  });
  assert.equal(validateRegisterForm({}).isValid, false);
  assert.deepEqual(validateLoginForm({ email: 'a@b.co', password: '123456' }), { isValid: true, errors: {} });
});

await test('Position et tarifs : valeurs absentes ou mal écrites', () => {
  assert.equal(isInsideCasablanca('33.59', -7.61), false);
  assert.equal(getPricingByMode().length, PRICING.length);
  assert.deepEqual(getPricingByMode(' BUS '), getPricingByMode('bus'));
  assert.equal(filterAgencies().length >= 6, true);
  assert.deepEqual(getSubscriptions({ query: 'texte introuvable' }), []);
});

console.log(`\n=== NON-REGRESSION ===\nTests reussis : ${passed}\nTests echoues : ${failed}\nTotal : ${passed + failed}`);
if (failed > 0) {
  process.exit(1);
}
