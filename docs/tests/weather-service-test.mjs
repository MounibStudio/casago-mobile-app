
import assert from 'node:assert/strict';

import {
  fetchWeather,
  normalizeWeatherData,
} from '../../src/services/weatherService.js';

import {
  getRecommendation,
} from '../../src/utils/recommendationEngine.js';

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

// Donnees Open-Meteo simulees
const sample = {
  temperature_2m: 20,
  apparent_temperature: 19,
  precipitation: 0.5,
  weather_code: 3,
  wind_speed_10m: 10,
  time: '2026-12-14T15:45',
  interval: 900,
};

console.log('=== TESTS WEATHER SERVICE ===\n');

// 1. Transformation des donnees
await test('Normalisation des donnees', () => {
  const weather = normalizeWeatherData({
    current: sample,
  });

  assert.equal(weather.temperature, 20);
  assert.equal(weather.apparentTemperature, 19);
  assert.equal(weather.precipitation, 2);
  assert.equal(weather.weatherCode, 3);
  assert.equal(weather.windSpeed, 10);
  assert.equal(weather.time, sample.time);
});

// 2. Conversion des precipitations
await test('Conversion pluie sur 15 minutes', () => {
  const weather = normalizeWeatherData({
    current: {
      ...sample,
      precipitation: 0.25,
      interval: 900,
    },
  });

  assert.equal(weather.precipitation, 1);
});

await test('Conversion pluie sur 60 minutes', () => {
  const weather = normalizeWeatherData({
    current: {
      ...sample,
      precipitation: 0.5,
      interval: 3600,
    },
  });

  assert.equal(weather.precipitation, 0.5);
});

await test('Absence de pluie', () => {
  const weather = normalizeWeatherData({
    current: {
      ...sample,
      precipitation: 0,
    },
  });

  assert.equal(weather.precipitation, 0);
});

// 3. Validation des donnees incorrectes
await test('Donnees meteo absentes', () => {
  assert.throws(() => normalizeWeatherData(null));
  assert.throws(() => normalizeWeatherData({}));
});

await test('Temperature invalide', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        temperature_2m: null,
      },
    })
  );
});

await test('Temperature ressentie invalide', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        apparent_temperature: null,
      },
    })
  );
});

await test('Precipitation negative', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        precipitation: -1,
      },
    })
  );
});

await test('Intervalle invalide', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        interval: 0,
      },
    })
  );
});

await test('Vent negatif', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        wind_speed_10m: -10,
      },
    })
  );
});

await test('Code meteo invalide', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        weather_code: null,
      },
    })
  );
});

await test('Date meteo absente', () => {
  assert.throws(() =>
    normalizeWeatherData({
      current: {
        ...sample,
        time: null,
      },
    })
  );
});

// 4. Integration avec le moteur R1-R8
await test('Integration moteur - R1', () => {
  const weather = normalizeWeatherData({
    current: sample,
  });

  const recommendation =
    getRecommendation(weather, 3);

  assert.equal(recommendation.rule, 'R1');
});

await test('Integration moteur - R2', () => {
  const weather = normalizeWeatherData({
    current: {
      ...sample,
      precipitation: 0.25,
    },
  });

  const recommendation =
    getRecommendation(weather, 3);

  assert.equal(recommendation.rule, 'R2');
});

await test('Integration moteur - R5', () => {
  const weather = normalizeWeatherData({
    current: {
      ...sample,
      precipitation: 0,
    },
  });

  const recommendation =
    getRecommendation(weather, 1);

  assert.equal(recommendation.rule, 'R5');
});

await test('Integration moteur - R6', () => {
  const weather = normalizeWeatherData({
    current: {
      ...sample,
      precipitation: 0,
    },
  });

  const recommendation =
    getRecommendation(weather, 3);

  assert.equal(recommendation.rule, 'R6');
});

// 5. Appel reel Open-Meteo
await test('Meteo reelle Casablanca', async () => {
  const weather = await fetchWeather();

  assert.ok(Number.isFinite(weather.temperature));
  assert.ok(
    Number.isFinite(weather.apparentTemperature)
  );
  assert.ok(Number.isFinite(weather.precipitation));
  assert.ok(Number.isInteger(weather.weatherCode));
  assert.ok(Number.isFinite(weather.windSpeed));

  console.log('\nMeteo actuelle :');
  console.log(weather);

  const recommendation =
    getRecommendation(weather, 3);

  console.log('\nRecommandation CasaGo :');
  console.log(recommendation);

  assert.ok(recommendation.rule);
  assert.ok(recommendation.mode);
  assert.ok(recommendation.message);
});

// 6. Resultats
console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
