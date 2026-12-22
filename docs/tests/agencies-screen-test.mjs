import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Vérification statique de l'écran Agences, tarifs & abonnements (#53).
const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const screen = read('src/screens/lines/AgenciesSubscriptionsScreen.js');
const linesScreen = read('src/screens/lines/LinesStopsScreen.js');
const profileScreen = read('src/screens/profile/ProfileScreen.js');
const navigator = read('src/navigation/MainTabNavigator.js');
const data = read('src/data/agenciesAndPricing.js');

let passed = 0;
let failed = 0;

function test(name, callback) {
  try {
    callback();
    console.log(`PASS - ${name}`);
    passed++;
  } catch (error) {
    console.log(`FAIL - ${name}`);
    console.log(error.message);
    failed++;
  }
}

test('l ecran utilise les donnees locales de #49', () => {
  assert.match(screen, /from '\.\.\/\.\.\/data\/agenciesAndPricing'/);
  assert.match(screen, /filterAgencies/);
  assert.match(screen, /getPricingByMode/);
  assert.match(screen, /getSubscriptions/);
});

test('l ecran est 100% hors-ligne', () => {
  assert.doesNotMatch(screen, /apiClient|axios|fetch\s*\(|https?:\/\//);
  assert.match(screen, /Disponible hors-ligne/);
  assert.match(data, /Base locale des agences, tarifs et cartes d'abonnement/);
});

test('les 3 sections Agences / Tarifs / Abonnements existent', () => {
  assert.match(screen, /id: 'agencies', label: 'Agences'/);
  assert.match(screen, /id: 'pricing', label: 'Tarifs'/);
  assert.match(screen, /id: 'subscriptions', label: 'Abonnements'/);
});

test('l ecran est responsive et gere le clavier', () => {
  assert.match(screen, /SafeAreaView/);
  assert.match(screen, /maxWidth: 720/);
  assert.match(screen, /keyboardShouldPersistTaps="handled"/);
  assert.match(screen, /automaticallyAdjustKeyboardInsets/);
});

test('l ecran est enregistre dans la navigation', () => {
  assert.match(navigator, /AgenciesSubscriptionsScreen/);
  assert.match(navigator, /name="AgenciesSubscriptions"/);
});

test('point d acces depuis LinesStopsScreen', () => {
  assert.match(linesScreen, /Agences, tarifs & abonnements/);
  assert.match(linesScreen, /navigation\.navigate\('AgenciesSubscriptions'\)/);
});

test('point d acces depuis ProfileScreen', () => {
  assert.match(profileScreen, /Agences, tarifs & abonnements/);
  assert.match(profileScreen, /navigation\.navigate\('LignesTab'/);
  assert.match(profileScreen, /screen: 'AgenciesSubscriptions'/);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
