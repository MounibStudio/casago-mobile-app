
import { getRecommendation } from '../../src/utils/recommendationEngine.js';

let passed = 0;
let failed = 0;

// Conditions meteorologiques normales
const normalWeather = {
  temperature: 22,
  precipitation: 0,
  windSpeed: 10,
  weatherCode: 0,
};

// Fonction automatique de test
function test(name, weather, distance, expectedRule, expectedMode, options = {}) {
  const result = getRecommendation(weather, distance, options);

  if (
    result.rule === expectedRule &&
    result.mode === expectedMode
  ) {
    console.log(`PASS - ${name} : ${result.rule}`);
    passed++;
  } else {
    console.log(`FAIL - ${name}`);
    console.log(`Attendu : ${expectedRule} - ${expectedMode}`);
    console.log(`Obtenu : ${result.rule} - ${result.mode}`);
    failed++;
  }
}

console.log('=== TESTS CASAGO ===\n');

// ========================================
// 1. TESTS DES REGLES R1 A R7
// ========================================

// R1 - Forte pluie
test('R1 Forte pluie',
  { ...normalWeather, precipitation: 3 },
  3, 'R1', 'Tramway / Busway');

// R1 - Orage
test('R1 Orage',
  { ...normalWeather, weatherCode: 95 },
  3, 'R1', 'Tramway / Busway');

// R2 - Pluie fine
test('R2 Pluie fine',
  { ...normalWeather, precipitation: 0.5 },
  3, 'R2', 'Tramway / Busway / Bus');

// R2 - Bruine
test('R2 Bruine',
  { ...normalWeather, weatherCode: 51 },
  3, 'R2', 'Tramway / Busway / Bus');

// R3 - Forte chaleur
test('R3 Forte chaleur',
  { ...normalWeather, temperature: 35 },
  3, 'R3', 'Tramway / Busway');

// R4 - Vent fort
test('R4 Vent fort',
  { ...normalWeather, windSpeed: 40 },
  3, 'R4', 'Tramway / Busway');

// R5 - Trajet court
test('R5 Trajet court',
  normalWeather,
  1, 'R5', 'Marche à pied');

// R6 - Trajet long
test('R6 Trajet long',
  normalWeather,
  5, 'R6', 'Tramway / Busway / Bus');

// R7 - Temps frais
test('R7 Temps frais',
  { ...normalWeather, temperature: 10 },
  3, 'R7', 'Tramway / Bus');

// ========================================
// 2. TESTS R8 - MODE HORS-LIGNE
// ========================================

// R8 - Sans cache
test('R8 Sans cache',
  null,
  1, 'R8', 'Marche à pied',
  { isOffline: true });

// R8 - Cache recent
test('R8 Cache recent',
  null,
  3, 'R8', 'Tramway / Busway',
  {
    isOffline: true,
    cachedWeather: {
      ...normalWeather,
      precipitation: 3,
    },
    cachedAt: Date.now() - 3600000,
  });

// R8 - Cache expire
test('R8 Cache expire',
  null,
  3, 'R8', 'Tramway / Busway / Bus',
  {
    isOffline: true,
    cachedWeather: {
      ...normalWeather,
      precipitation: 3,
    },
    cachedAt: Date.now() - 25200000,
  });

// Cache expire a exactement 6 heures
test('Limite cache 6 heures',
  null,
  3, 'R8', 'Tramway / Busway / Bus',
  {
    isOffline: true,
    cachedWeather: {
      ...normalWeather,
      precipitation: 3,
    },
    cachedAt: Date.now() - 21600000,
  });

// ========================================
// 3. TESTS DES CAS PAR DEFAUT
// ========================================

// Brouillard code 45
test('DEFAULT Brouillard',
  { ...normalWeather, weatherCode: 45 },
  1, 'DEFAULT', 'Tramway / Busway / Bus');

// Brouillard code 48
test('Brouillard code 48',
  { ...normalWeather, weatherCode: 48 },
  1, 'DEFAULT', 'Tramway / Busway / Bus');

// Temps frais et trajet court
test('DEFAULT Temps frais trajet court',
  { ...normalWeather, temperature: 10 },
  0.5, 'DEFAULT', 'Marche à pied');

// ========================================
// 4. TESTS DE PRIORITE ET PRECIPITATIONS
// ========================================

// Priorite R1 sur R3
test('Priorite pluie sur chaleur',
  { ...normalWeather, precipitation: 3, temperature: 35 },
  3, 'R1', 'Tramway / Busway');

// Correction precipitation < 0.1
test('Precipitation 0.05',
  { ...normalWeather, precipitation: 0.05 },
  1, 'R5', 'Marche à pied');

// ========================================
// 5. TESTS DES VALEURS LIMITES
// ========================================

// Temperature exactement 32 degres
test('Limite temperature 32',
  { ...normalWeather, temperature: 32 },
  3, 'R3', 'Tramway / Busway');

// Vent exactement 35 km/h
test('Limite vent 35',
  { ...normalWeather, windSpeed: 35 },
  3, 'R4', 'Tramway / Busway');

// Distance exactement 1.5 km
test('Limite distance 1.5',
  normalWeather,
  1.5, 'R5', 'Marche à pied');

// Precipitation exactement 2 mm/h
test('Limite pluie forte 2.0',
  { ...normalWeather, precipitation: 2 },
  3, 'R1', 'Tramway / Busway');

// Precipitation exactement 0.1 mm/h
test('Limite pluie fine 0.1',
  { ...normalWeather, precipitation: 0.1 },
  3, 'R2', 'Tramway / Busway / Bus');

// Temperature exactement 15 degres
test('Limite temperature 15',
  { ...normalWeather, temperature: 15 },
  1, 'R5', 'Marche à pied');

// ========================================
// 6. TEST AVEC LES DONNEES REELLES
// ========================================

// Donnees du premier test Open-Meteo
test('Meteo reelle Casablanca',
  {
    temperature: 12.6,
    precipitation: 0,
    windSpeed: 4.1,
    weatherCode: 0,
  },
  3, 'R7', 'Tramway / Bus');

// ========================================
// 7. TESTS DES DONNEES METEO INVALIDES
// ========================================

test('Meteo absente',
  null,
  3, 'DEFAULT', 'Tramway / Busway / Bus');

test('Temperature invalide',
  { ...normalWeather, temperature: null },
  1, 'DEFAULT', 'Marche à pied');

test('Precipitation negative',
  { ...normalWeather, precipitation: -1 },
  3, 'DEFAULT', 'Tramway / Busway / Bus');

test('Vent negatif',
  { ...normalWeather, windSpeed: -10 },
  3, 'DEFAULT', 'Tramway / Busway / Bus');

test('Code meteo invalide',
  { ...normalWeather, weatherCode: null },
  3, 'DEFAULT', 'Tramway / Busway / Bus');

// ========================================
// 8. TESTS DES DISTANCES INVALIDES
// ========================================

// Distance negative
test('Distance negative',
  normalWeather,
  -5, 'R6', 'Tramway / Busway / Bus');

// Distance invalide
test('Distance invalide',
  normalWeather,
  NaN, 'R6', 'Tramway / Busway / Bus');

// Distance null
test('Distance null',
  normalWeather,
  null, 'R6', 'Tramway / Busway / Bus');

// ========================================
// 9. RESULTATS FINAUX
// ========================================

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
