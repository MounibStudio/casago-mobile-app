import assert from 'node:assert/strict';

import {
  getNetworkStatus,
} from '../../src/utils/networkStatus.js';

const cases = [
  {
    name: 'Connexion Internet disponible',
    state: {
      isConnected: true,
      isInternetReachable: true,
    },
    expected: 'online',
  },
  {
    name: 'Mode avion',
    state: {
      isConnected: false,
      isInternetReachable: false,
    },
    expected: 'offline',
  },
  {
    name: 'Wi-Fi sans Internet',
    state: {
      isConnected: true,
      isInternetReachable: false,
    },
    expected: 'offline',
  },
  {
    name: 'Etat Internet encore inconnu',
    state: {
      isConnected: true,
      isInternetReachable: null,
    },
    expected: 'online',
  },
  {
    name: 'Etat reseau initial inconnu',
    state: {
      isConnected: null,
      isInternetReachable: null,
    },
    expected: 'unknown',
  },
  {
    name: 'Signal inconnu - conserve offline',
    state: {
      isConnected: null,
      isInternetReachable: null,
    },
    previous: 'offline',
    expected: 'offline',
  },
  {
    name: 'Signal inconnu - conserve online',
    state: {
      isConnected: null,
      isInternetReachable: null,
    },
    previous: 'online',
    expected: 'online',
  },
  {
    name: 'Retour de la connexion',
    state: {
      isConnected: true,
      isInternetReachable: true,
    },
    previous: 'offline',
    expected: 'online',
  },
];

let passed = 0;
let failed = 0;

console.log('=== TESTS NETWORK STATUS ===\n');

for (const testCase of cases) {
  try {
    const result = getNetworkStatus(
      testCase.state,
      testCase.previous
    );

    assert.equal(result, testCase.expected);

    console.log(`PASS - ${testCase.name}`);
    passed++;
  } catch (error) {
    console.log(`FAIL - ${testCase.name}`);
    console.log(error.message);
    failed++;
  }
}

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}