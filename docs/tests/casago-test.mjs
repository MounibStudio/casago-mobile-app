import assert from 'node:assert/strict';

import apiClient, { normalizeApiError } from '../../src/services/apiClient.js';
import { normalizeWeatherData } from '../../src/services/weatherService.js';
import { getRecommendation } from '../../src/utils/recommendationEngine.js';
import { isWeatherCacheValid, loadWeatherState } from '../../src/utils/weatherState.js';
import { getNetworkStatus } from '../../src/utils/networkStatus.js';
import {
  createLineFavorite,
  createRouteFavorite,
  createStopFavorite,
  migrateLegacyFavorites,
  stopFavoriteId,
  toggleFavoriteInList,
} from '../../src/utils/favorites.js';
import {
  DEFAULT_PREFERENCES,
  isInsideCasablanca,
  normalizePreferences,
} from '../../src/utils/locationHelpers.js';
import {
  findNearestStop,
  getDistanceBetween,
  getStopCoordinates,
} from '../../src/data/stopCoordinates.js';
import {
  AGENCIES,
  PRICING,
  SUBSCRIPTIONS,
  filterAgencies,
  getPricingByMode,
  getSubscriptions,
} from '../../src/data/agenciesAndPricing.js';
import { getRushHour, rankTripOptions } from '../../src/utils/rushHourEngine.js';
import { buildRouteMapModel, extractRouteLines } from '../../src/utils/routeMapGeometry.js';
import { API_TIMEOUT_MS, CACHE_DURATIONS } from '../../src/utils/constants.js';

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

// 1. Recommandation météo (R1–R8)
await test('Moteur météo : règles pluie, chaleur, vent, marche et hors-ligne', () => {
  assert.equal(getRecommendation({ temperature: 18, precipitation: 4, windSpeed: 10, weatherCode: 63 }, 3).rule, 'R1');
  assert.equal(getRecommendation({ temperature: 18, precipitation: 0.4, windSpeed: 10, weatherCode: 51 }, 3).rule, 'R2');
  assert.equal(getRecommendation({ temperature: 34, precipitation: 0, windSpeed: 10, weatherCode: 0 }, 3).rule, 'R3');
  assert.equal(getRecommendation({ temperature: 22, precipitation: 0, windSpeed: 40, weatherCode: 1 }, 3).rule, 'R4');
  assert.equal(getRecommendation({ temperature: 22, precipitation: 0, windSpeed: 10, weatherCode: 0 }, 1.2).rule, 'R5');
  assert.equal(getRecommendation({ temperature: 22, precipitation: 0, windSpeed: 10, weatherCode: 0 }, 4).rule, 'R6');
  assert.equal(getRecommendation({ temperature: 13, precipitation: 0, windSpeed: 10, weatherCode: 1 }, 3).rule, 'R7');
  assert.equal(getRecommendation(null, 4, { isOffline: true }).rule, 'R8');
});

// 2. Normalisation météo et cache 6 h
await test('Service météo : normalisation 15 min et cache hors-ligne', async () => {
  const weather = normalizeWeatherData({
    current: {
      temperature_2m: 20,
      apparent_temperature: 19,
      precipitation: 0.5,
      weather_code: 3,
      wind_speed_10m: 12,
      time: '2026-12-23T10:00',
      interval: 900,
    },
  });
  assert.equal(weather.precipitation, 2);
  assert.equal(isWeatherCacheValid({ weather, cachedAt: Date.now() - 1000 }), true);
  assert.equal(isWeatherCacheValid({ weather, cachedAt: Date.now() - CACHE_DURATIONS.WEATHER }), false);

  const offlineState = await loadWeatherState(
    {
      fetchWeather: async () => {
        throw new Error('offline');
      },
      readCache: async () => ({ weather, cachedAt: Date.now() - 1000 }),
      writeCache: async () => true,
    },
    3,
    { forceOffline: true }
  );
  assert.equal(offlineState.isOfflineFallback, true);
  assert.equal(offlineState.weather.temperature, 20);
});

// 3. Client HTTP et état réseau
await test('Réseau et API : timeout 8 s, erreurs HTTP et statut NetInfo', () => {
  assert.equal(API_TIMEOUT_MS, 8000);
  assert.equal(apiClient.defaults.timeout, 8000);
  assert.equal(normalizeApiError({ code: 'ECONNABORTED' }).message.includes('dépassé'), true);
  assert.equal(normalizeApiError({ response: { status: 404 } }).message.includes('introuvable'), true);
  assert.equal(getNetworkStatus({ isConnected: true, isInternetReachable: true }), 'online');
  assert.equal(getNetworkStatus({ isConnected: false, isInternetReachable: false }), 'offline');
  assert.equal(getNetworkStatus({ isConnected: null, isInternetReachable: null }, 'offline'), 'offline');
});

// 4. Favoris
await test('Favoris : clés normalisées, toggle et migration', () => {
  assert.equal(stopFavoriteId('T3', 'Al Qods'), stopFavoriteId('t3', 'al qods'));
  const line = createLineFavorite('T1', 100);
  const stop = createStopFavorite('T2', 'Anoual', 200);
  const route = createRouteFavorite({
    from: { label: 'Maârif', latitude: 33.58, longitude: -7.63 },
    to: { label: 'Casa-Port', latitude: 33.6, longitude: -7.61 },
    distanceMeters: 2400,
    steps: [],
  });
  assert.equal(line.lineId, 'T1');
  assert.equal(stop.stopName, 'Anoual');
  assert.equal(toggleFavoriteInList([], route).length, 1);
  const migrated = migrateLegacyFavorites(['T1'], [], 1000);
  assert.equal(migrated.stops.length, 1);
});

// 5. GPS, arrêts et préférences
await test('GPS et préférences : zone Casablanca, arrêt proche et critères', () => {
  assert.equal(isInsideCasablanca(33.5931, -7.6192), true);
  assert.equal(isInsideCasablanca(33.55, -7.7575), true); // Ouest BW2 (Ouled Azzouz)
  assert.equal(isInsideCasablanca(34.0209, -6.8416), false);
  assert.deepEqual(normalizePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(normalizePreferences('Tramway'), { mode: 'Tramway', criterion: 'Pertinent' });
  assert.equal(getStopCoordinates('T1', 'Place des Nations Unies') !== null, true);
  assert.equal(findNearestStop(33.5931, -7.6192)?.stopName !== undefined, true);
  assert.equal(getDistanceBetween(33.59, -7.61, 33.59, -7.61), 0);
});

// 6. Agences, tarifs et abonnements
await test('Agences et tarifs : données locales et filtres', () => {
  assert.equal(AGENCIES.length >= 6, true);
  assert.equal(PRICING.length >= 4, true);
  assert.equal(SUBSCRIPTIONS.length >= 4, true);
  assert.equal(filterAgencies({ network: 'tramway', query: 'maarif' }).length >= 1, true);
  assert.equal(getPricingByMode('bus').length >= 1, true);
  assert.equal(getSubscriptions({ profile: 'student' }).length >= 1, true);
});

// 7. Heures de pointe, classement et carte GeoJSON
await test('Heures de pointe, classement multi-mode et tracé GeoJSON', () => {
  const rush = getRushHour(new Date('2025-12-15T07:00:00Z'));
  const weekend = getRushHour(new Date('2025-12-20T09:00:00Z'));
  assert.equal(rush.isRushHour, true);
  assert.equal(weekend.isRushHour, false);

  const ranked = rankTripOptions(
    [
      { mode: 'walking', durationSeconds: 3000, costDh: 0, distanceMeters: 3500 },
      { mode: 'tramway', durationSeconds: 1200, costDh: 6, distanceMeters: 3500 },
      { mode: 'taxi', durationSeconds: 1000, costDh: { min: 15, max: 22 }, distanceMeters: 3500 },
    ],
    { rushHour: rush, preferredCriterion: 'Moins cher' }
  );
  assert.equal(ranked[0].mode, 'walking');
  assert.equal(ranked.some((item) => item.badges.some((b) => b.type === 'fastest')), true);

  const geometry = {
    type: 'LineString',
    coordinates: [
      [-7.65, 33.58],
      [-7.62, 33.59],
      [-7.60, 33.60],
    ],
  };
  assert.equal(extractRouteLines(geometry).length, 1);
  assert.equal(buildRouteMapModel({ geometry }) !== null, true);
});

console.log(`\n=== RESULTATS CASAGO ===\nTests reussis : ${passed}\nTests echoues : ${failed}\nTotal : ${passed + failed}`);
if (failed > 0) {
  process.exit(1);
}
