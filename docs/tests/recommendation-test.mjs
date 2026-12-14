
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

// Cas par defaut - Brouillard
test('DEFAULT Brouillard',
  { ...normalWeather, weatherCode: 45 },
  1, 'DEFAULT', 'Tramway / Busway / Bus');

// Cas par defaut - Temps frais et trajet court
test('DEFAULT Temps frais trajet court',
  { ...normalWeather, temperature: 10 },
  0.5, 'DEFAULT', 'Marche à pied');

// Priorite R1 sur R3
test('Priorite pluie sur chaleur',
  { ...normalWeather, precipitation: 3, temperature: 35 },
  3, 'R1', 'Tramway / Busway');

// Correction precipitation < 0.1
test('Precipitation 0.05',
  { ...normalWeather, precipitation: 0.05 },
  1, 'R5', 'Marche à pied');

// Valeurs limites
test('Limite temperature 32',
  { ...normalWeather, temperature: 32 },
  3, 'R3', 'Tramway / Busway');

test('Limite vent 35',
  { ...normalWeather, windSpeed: 35 },
  3, 'R4', 'Tramway / Busway');

test('Limite distance 1.5',
  normalWeather,
  1.5, 'R5', 'Marche à pied');

// Donnees reelles du premier test Open-Meteo
test('Meteo reelle Casablanca',
  {
    temperature: 12.6,
    precipitation: 0,
    windSpeed: 4.1,
    weatherCode: 0,
  },
  3, 'R7', 'Tramway / Bus');

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
