import assert from 'node:assert/strict';

import {
  loadWeatherState,
} from '../../src/utils/weatherState.js';

import {
  CACHE_DURATIONS,
} from '../../src/utils/constants.js';

let passed = 0;
let failed = 0;

const HOUR = 60 * 60 * 1000;

const weather = {
  temperature: 22,
  apparentTemperature: 21,
  precipitation: 3,
  weatherCode: 63,
  windSpeed: 10,
  time: '2026-12-19T15:00',
};

function createCache(age = HOUR) {
  return {
    weather: { ...weather },
    cachedAt: Date.now() - age,
  };
}

async function test(name, callback) {
  try {
    await callback();

    console.log(`PASS - ${name}`);
    passed++;
  } catch (error) {
    console.log(`FAIL - ${name}`);
    console.log(error.message);
    failed++;
  }
}

/**
 * Simule les dépendances du service météo.
 * Permet de compter les appels réseau et stockage.
 */
function createDependencies(cache) {
  const calls = {
    fetch: 0,
    read: 0,
    write: 0,
  };

  return {
    calls,

    dependencies: {
      fetchWeather: async () => {
        calls.fetch++;
        return weather;
      },

      readCache: async () => {
        calls.read++;
        return cache;
      },

      writeCache: async () => {
        calls.write++;
        return true;
      },
    },
  };
}

console.log('=== TESTS OFFLINE WEATHER CASAGO ===\n');

// 1. Cache récent et aucun appel HTTP.
await test('Mode hors-ligne avec cache valide', async () => {
  const cache = createCache();

  const { calls, dependencies } =
    createDependencies(cache);

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: true }
  );

  assert.deepEqual(result.weather, cache.weather);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(
    result.recommendation.mode,
    'Tramway / Busway'
  );

  assert.equal(result.isOfflineFallback, true);

  assert.equal(calls.fetch, 0);
  assert.equal(calls.read, 1);
  assert.equal(calls.write, 0);
});

// 2. Horodatage d'expiration du cache.
await test('Date expiration du cache', async () => {
  const cache = createCache();

  const { dependencies } =
    createDependencies(cache);

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: true }
  );

  assert.equal(
    result.cacheExpiresAt,
    cache.cachedAt + CACHE_DURATIONS.WEATHER
  );
});

// 3. Cache expiré.
await test('Cache expire apres 7 heures', async () => {
  const { calls, dependencies } =
    createDependencies(createCache(7 * HOUR));

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: true }
  );

  assert.equal(result.weather, null);
  assert.equal(result.cacheExpiresAt, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(calls.fetch, 0);
});

// 4. Limite exacte de six heures.
await test('Cache expire a exactement 6 heures', async () => {
  const { dependencies } =
    createDependencies(
      createCache(CACHE_DURATIONS.WEATHER)
    );

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: true }
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
});

// 5. Aucun cache et distance courte.
await test('Sans cache - trajet court', async () => {
  const { calls, dependencies } =
    createDependencies(null);

  const result = await loadWeatherState(
    dependencies,
    1,
    { forceOffline: true }
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(
    result.recommendation.mode,
    'Marche à pied'
  );

  assert.equal(calls.fetch, 0);
});

// 6. Aucun cache et distance longue.
await test('Sans cache - trajet long', async () => {
  const { dependencies } =
    createDependencies(null);

  const result = await loadWeatherState(
    dependencies,
    5,
    { forceOffline: true }
  );

  assert.equal(result.recommendation.rule, 'R8');

  assert.equal(
    result.recommendation.mode,
    'Tramway / Busway / Bus'
  );
});

// 7. Stockage indisponible.
await test('Erreur lecture AsyncStorage', async () => {
  const { calls, dependencies } =
    createDependencies(null);

  dependencies.readCache = async () => {
    throw new Error('Stockage inaccessible');
  };

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: true }
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(calls.fetch, 0);
});

// 8. Cache corrompu.
await test('Cache invalide', async () => {
  const cache = createCache();

  cache.weather.temperature = null;

  const { dependencies } =
    createDependencies(cache);

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: true }
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
});

// 9. Retour du mode connecté.
await test('Mode connecte - utilisation API', async () => {
  const { calls, dependencies } =
    createDependencies(null);

  const result = await loadWeatherState(
    dependencies,
    3,
    { forceOffline: false }
  );

  assert.deepEqual(result.weather, weather);
  assert.equal(result.isOfflineFallback, false);
  assert.equal(result.recommendation.rule, 'R1');
  assert.equal(result.error, null);

  assert.equal(calls.fetch, 1);
  assert.equal(calls.read, 0);
  assert.equal(calls.write, 1);
});

console.log('\n=== RESULTATS ===');

console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}