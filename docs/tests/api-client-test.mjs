
import apiClient, {
  normalizeApiError,
} from '../../src/services/apiClient.js';

import {
  API_TIMEOUT_MS,
} from '../../src/utils/constants.js';

let passed = 0;
let failed = 0;

// Fonction automatique de verification
async function test(name, callback) {
  try {
    await callback();
    console.log(`PASS - ${name}`);
    passed++;
  } catch (error) {
    console.log(`FAIL - ${name}`);
    console.log(`Erreur : ${error.message}`);
    failed++;
  }
}

// Fonction permettant de verifier une condition
function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

console.log('=== TESTS API CLIENT CASAGO ===\n');

// ========================================
// 1. CONFIGURATION AXIOS
// ========================================

await test('Timeout configure a 8000 ms', () => {
  assert(
    API_TIMEOUT_MS === 8000,
    'La constante doit etre egale a 8000'
  );

  assert(
    apiClient.defaults.timeout === API_TIMEOUT_MS,
    'Timeout Axios incorrect'
  );
});

await test('Absence de baseURL fixe', () => {
  assert(
    !apiClient.defaults.baseURL,
    'Le client doit accepter des URL completes'
  );
});

// ========================================
// 2. ERREURS RESEAU ET TIMEOUT
// ========================================

await test('Erreur reseau ERR_NETWORK', () => {
  const error = normalizeApiError({
    code: 'ERR_NETWORK',
  });

  assert(
    error.message.includes('connexion'),
    'Message reseau incorrect'
  );

  assert(
    error.code === 'ERR_NETWORK',
    'Code erreur incorrect'
  );
});

await test('Erreur reseau sans reponse', () => {
  const error = normalizeApiError({
    request: {},
  });

  assert(
    error.message.includes('connexion'),
    'Message reseau incorrect'
  );
});

await test('Timeout ECONNABORTED', () => {
  const error = normalizeApiError({
    code: 'ECONNABORTED',
  });

  assert(
    error.message.includes('dépassé'),
    'Message timeout incorrect'
  );
});

await test('Timeout ETIMEDOUT', () => {
  const error = normalizeApiError({
    code: 'ETIMEDOUT',
  });

  assert(
    error.message.includes('dépassé'),
    'Message timeout incorrect'
  );
});

// ========================================
// 3. ERREURS HTTP
// ========================================

const httpErrors = [
  { status: 400, expected: 'incorrecte' },
  { status: 401, expected: 'Authentification' },
  { status: 403, expected: 'refusé' },
  { status: 404, expected: 'introuvable' },
  { status: 429, expected: 'Trop de requêtes' },
  { status: 422, expected: '422' },
  { status: 500, expected: 'serveur' },
  { status: 502, expected: 'serveur' },
  { status: 503, expected: 'serveur' },
];

for (const item of httpErrors) {
  await test(`Erreur HTTP ${item.status}`, () => {
    const error = normalizeApiError({
      response: {
        status: item.status,
      },
    });

    assert(
      error.status === item.status,
      'Statut HTTP incorrect'
    );

    assert(
      error.message.includes(item.expected),
      'Message HTTP incorrect'
    );
  });
}

// ========================================
// 4. AUTRES ERREURS
// ========================================

await test('Requete annulee', () => {
  const error = normalizeApiError({
    code: 'ERR_CANCELED',
  });

  assert(
    error.message.includes('annulée'),
    'Message annulation incorrect'
  );
});

await test('Erreur inconnue', () => {
  const error = normalizeApiError({});

  assert(
    error.message.includes('inattendue'),
    'Message par defaut incorrect'
  );
});

// ========================================
// 5. APPEL REEL OPEN-METEO
// ========================================

await test('Appel reel Open-Meteo Casablanca', async () => {
  const response = await apiClient.get(
    'https://api.open-meteo.com/v1/forecast',
    {
      params: {
        latitude: 33.5731,
        longitude: -7.5898,
        current: 'temperature_2m,precipitation,weather_code,wind_speed_10m',
        timezone: 'Africa/Casablanca',
      },
    }
  );

  assert(
    response.status === 200,
    'Statut HTTP different de 200'
  );

  assert(
    Number.isFinite(
      response.data.current?.temperature_2m
    ),
    'Temperature absente ou invalide'
  );

  console.log('Donnees Open-Meteo :');
  console.log(response.data.current);
});

// ========================================
// 6. APPEL REEL AVEC ERREUR HTTP
// ========================================

await test('Intercepteur avec erreur HTTP 400', async () => {
  let receivedError = null;

  try {
    await apiClient.get(
      'https://api.open-meteo.com/v1/forecast',
      {
        params: {
          latitude: 999,
          longitude: -7.5898,
        },
      }
    );
  } catch (error) {
    receivedError = error;
  }

  assert(
    receivedError !== null,
    'Une erreur HTTP etait attendue'
  );

  assert(
    receivedError.status === 400,
    'Statut attendu : 400'
  );

  assert(
    receivedError.message.includes('incorrecte'),
    'Erreur non normalisee'
  );

  console.log('Message :', receivedError.message);
});

// ========================================
// 7. RESULTATS FINAUX
// ========================================

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
