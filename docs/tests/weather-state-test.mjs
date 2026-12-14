
import assert from 'node:assert/strict';

import {
  isWeatherCacheValid,
  loadWeatherState,
} from '../../src/utils/weatherState.js';

import {
  CACHE_DURATIONS,
} from '../../src/utils/constants.js';

let passed = 0;
let failed = 0;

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

const HOUR = 60 * 60 * 1000;

const weather = {
  temperature: 20,
  apparentTemperature: 19,
  precipitation: 0,
  weatherCode: 3,
  windSpeed: 10,
  time: '2026-12-14T16:15',
};

function createCache(age = HOUR) {
  return {
    weather: { ...weather },
    cachedAt: Date.now() - age,
  };
}

async function networkError() {
  throw new Error('Connexion Internet indisponible.');
}

console.log('=== TESTS WEATHER STATE CASAGO ===\n');

// ========================================
// 1. VALIDATION DU CACHE
// ========================================

await test('Cache recent valide', () => {
  assert.equal(
    isWeatherCacheValid(createCache(HOUR)),
    true
  );
});

await test('Limite exacte de 6 heures', () => {
  const now = Date.now();

  const cache = {
    weather,
    cachedAt: now - CACHE_DURATIONS.WEATHER,
  };

  assert.equal(
    isWeatherCacheValid(cache, now),
    false
  );
});

await test('Cache expire apres 7 heures', () => {
  assert.equal(
    isWeatherCacheValid(createCache(7 * HOUR)),
    false
  );
});

await test('Horodatage dans le futur', () => {
  assert.equal(
    isWeatherCacheValid(createCache(-HOUR)),
    false
  );
});

await test('Cache absent ou corrompu', () => {
  assert.equal(isWeatherCacheValid(null), false);
  assert.equal(isWeatherCacheValid({}), false);

  assert.equal(
    isWeatherCacheValid({
      weather: {},
      cachedAt: Date.now(),
    }),
    false
  );
});

// ========================================
// 2. MODE CONNECTE
// ========================================

await test('API disponible et sauvegarde du cache', async () => {
  let savedCache = null;

  const result = await loadWeatherState(
    {
      fetchWeather: async () => weather,
      readCache: async () => null,
      writeCache: async (cache) => {
        savedCache = cache;
        return true;
      },
    },
    3
  );

  assert.deepEqual(result.weather, weather);
  assert.equal(result.recommendation.rule, 'R6');
  assert.equal(result.isOfflineFallback, false);
  assert.equal(result.error, null);

  assert.ok(savedCache);
  assert.deepEqual(savedCache.weather, weather);
  assert.equal(isWeatherCacheValid(savedCache), true);
});

await test('API disponible mais stockage indisponible', async () => {
  const result = await loadWeatherState(
    {
      fetchWeather: async () => weather,
      readCache: async () => null,
      writeCache: async () => {
        throw new Error('Erreur de stockage');
      },
    },
    1
  );

  assert.deepEqual(result.weather, weather);
  assert.equal(result.recommendation.rule, 'R5');
  assert.equal(result.isOfflineFallback, false);
});

// ========================================
// 3. MODE HORS-LIGNE
// ========================================

await test('Hors-ligne avec cache valide', async () => {
  const cache = createCache(HOUR);
  let writeCount = 0;

  const result = await loadWeatherState(
    {
      fetchWeather: networkError,
      readCache: async () => cache,
      writeCache: async () => {
        writeCount++;
      },
    },
    3
  );

  assert.deepEqual(result.weather, cache.weather);
  assert.equal(result.recommendation.rule, 'R8');

  assert.equal(
    result.recommendation.mode,
    'Tramway / Busway / Bus'
  );

  assert.equal(result.isOfflineFallback, true);
  assert.ok(result.error);
  assert.equal(writeCount, 0);
});

await test('Hors-ligne avec cache expire', async () => {
  const result = await loadWeatherState(
    {
      fetchWeather: networkError,
      readCache: async () => createCache(7 * HOUR),
      writeCache: async () => {},
    },
    3
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(result.isOfflineFallback, true);

  assert.ok(
    result.recommendation.message.includes(
      'uniquement sur la distance'
    )
  );
});

await test('Hors-ligne sans cache - trajet court', async () => {
  const result = await loadWeatherState(
    {
      fetchWeather: networkError,
      readCache: async () => null,
      writeCache: async () => {},
    },
    1
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(result.recommendation.mode, 'Marche à pied');
  assert.equal(result.isOfflineFallback, true);
});

await test('Hors-ligne sans cache - trajet long', async () => {
  const result = await loadWeatherState(
    {
      fetchWeather: networkError,
      readCache: async () => null,
      writeCache: async () => {},
    },
    5
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');

  assert.equal(
    result.recommendation.mode,
    'Tramway / Busway / Bus'
  );
});

await test('Erreur de lecture du cache', async () => {
  const result = await loadWeatherState(
    {
      fetchWeather: networkError,

      readCache: async () => {
        throw new Error('Stockage inaccessible');
      },

      writeCache: async () => {},
    },
    3
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(result.isOfflineFallback, true);
});

await test('Hors-ligne avec cache invalide', async () => {
  const result = await loadWeatherState(
    {
      fetchWeather: networkError,

      readCache: async () => ({
        weather: {
          ...weather,
          temperature: null,
        },
        cachedAt: Date.now(),
      }),

      writeCache: async () => {},
    },
    3
  );

  assert.equal(result.weather, null);
  assert.equal(result.recommendation.rule, 'R8');
  assert.equal(result.isOfflineFallback, true);
});

// ========================================
// 4. RESULTATS
// ========================================

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
