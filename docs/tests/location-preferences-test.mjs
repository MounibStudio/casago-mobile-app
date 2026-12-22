import assert from 'node:assert/strict';
import {
  DEFAULT_PREFERENCES,
  isInsideCasablanca,
  normalizePreferences,
} from '../../src/utils/locationHelpers.js';

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS - ${name}`);
}

console.log('=== ZONE GPS CASABLANCA ===');

test('Place des Nations Unies est dans Casablanca', () => {
  assert.equal(isInsideCasablanca(33.5931, -7.6192), true);
});

test('Gare Casa-Port et Ain Diab sont dans Casablanca', () => {
  assert.equal(isInsideCasablanca(33.5999, -7.6127), true);
  assert.equal(isInsideCasablanca(33.5983, -7.6744), true);
});

test('Rabat et Marrakech sont hors de Casablanca', () => {
  assert.equal(isInsideCasablanca(34.0209, -6.8416), false);
  assert.equal(isInsideCasablanca(31.6295, -7.9811), false);
});

test('Coordonnees invalides rejetees', () => {
  assert.equal(isInsideCasablanca(null, -7.6), false);
  assert.equal(isInsideCasablanca(33.58, NaN), false);
  assert.equal(isInsideCasablanca(undefined, undefined), false);
});

console.log('\n=== PREFERENCES PROFIL ===');

test('valeurs par defaut si stockage vide', () => {
  assert.deepEqual(normalizePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(normalizePreferences({}), DEFAULT_PREFERENCES);
});

test('ancien format chaine conserve le mode et met Pertinent par defaut', () => {
  assert.deepEqual(normalizePreferences('Tramway'), {
    mode: 'Tramway',
    criterion: 'Pertinent',
  });
});

test('conserve mode et critere valides', () => {
  assert.deepEqual(
    normalizePreferences({ mode: 'Busway', criterion: 'Moins cher' }),
    { mode: 'Busway', criterion: 'Moins cher' }
  );
  assert.deepEqual(
    normalizePreferences({ mode: 'Bus', criterion: 'Plus rapide' }),
    { mode: 'Bus', criterion: 'Plus rapide' }
  );
});

test('rejette valeurs inconnues et garde des valeurs sures', () => {
  assert.deepEqual(
    normalizePreferences({ mode: 'Avion', criterion: 'Aleatoire' }),
    DEFAULT_PREFERENCES
  );
});

console.log(`\n=== RESULTATS ===\nTests reussis : ${passed}\nTests echoues : 0\nTotal : ${passed}`);
