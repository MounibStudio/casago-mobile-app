import assert from 'node:assert/strict';

import {
  AGENCIES,
  CONTACTS,
  NETWORK_KEYS,
  PRICING,
  SUBSCRIPTIONS,
  filterAgencies,
  getAgencyById,
  getPricingByMode,
  getSubscriptions,
} from '../../src/data/agenciesAndPricing.js';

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

console.log('=== AGENCES ===');

test('chaque agence a les champs attendus et un reseau valide', () => {
  assert.ok(AGENCIES.length >= 6);

  for (const agency of AGENCIES) {
    assert.ok(agency.id, 'id manquant');
    assert.ok(agency.name, `nom manquant pour ${agency.id}`);
    assert.ok(agency.district, `quartier manquant pour ${agency.id}`);
    assert.ok(agency.address, `adresse manquante pour ${agency.id}`);
    assert.ok(agency.hours, `horaires manquants pour ${agency.id}`);
    assert.ok(Array.isArray(agency.networks) && agency.networks.length > 0);
    assert.ok(Array.isArray(agency.services) && agency.services.length > 0);

    for (const network of agency.networks) {
      assert.ok(NETWORK_KEYS.includes(network), `reseau invalide ${network}`);
    }
  }
});

test('identifiants d agences uniques', () => {
  const ids = AGENCIES.map((agency) => agency.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('filtre par reseau', () => {
  const tramBusway = filterAgencies({ network: 'tramway' });
  const casabus = filterAgencies({ network: 'bus' });

  assert.equal(tramBusway.length, 6);
  assert.equal(casabus.length, 5);
});

test('recherche par quartier ignore accents et casse', () => {
  const results = filterAgencies({ query: 'maarif' });
  assert.ok(results.some((agency) => agency.id === 'agence-anoual'));
  assert.ok(results.some((agency) => agency.id === 'casabus-maarif'));

  assert.equal(filterAgencies({ query: 'bernoussi' }).length, 2);
  assert.equal(filterAgencies({ query: 'introuvable-xyz' }).length, 0);
});

test('filtre combine reseau + recherche', () => {
  const results = filterAgencies({ network: 'bus', query: 'nations' });
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'casabus-nations-unies');
});

test('getAgencyById', () => {
  assert.equal(getAgencyById('agence-achouhada').district, 'Hay Mohammadi');
  assert.equal(getAgencyById('inconnue'), null);
});

console.log('\n=== TARIFS ===');

test('tarifs tramway et busway couvrent ticket unitaire et carte rechargeable', () => {
  const tramway = getPricingByMode('tramway');
  assert.ok(tramway.some((item) => item.id === 'ticket-unitaire-1-voyage'));
  assert.ok(tramway.some((item) => item.id === 'ticket-unitaire-2-voyages'));
  assert.ok(tramway.some((item) => item.id === 'carte-rechargeable-tram-busway'));

  const busway = getPricingByMode('busway');
  assert.equal(busway.length, tramway.length);
});

test('tarifs bus couvrent 5, 6/8 et aerobus 50 DH', () => {
  const bus = getPricingByMode('bus');
  assert.ok(bus.some((item) => item.id === 'casabus-ticket-urbain'));
  assert.ok(bus.some((item) => item.id === 'casabus-ticket-periurbain'));
  assert.ok(bus.some((item) => item.id === 'casabus-aerobus'));
});

test('reperes petit taxi presents et marques indicatifs', () => {
  const taxi = getPricingByMode('taxi');
  assert.equal(taxi.length, 2);
  assert.ok(taxi.every((item) => item.indicative === true));
  assert.ok(taxi.some((item) => /jour/i.test(item.title)));
  assert.ok(taxi.some((item) => /nuit/i.test(item.title)));
});

test('mode inconnu retourne une liste vide', () => {
  assert.deepEqual(getPricingByMode('avion'), []);
});

test('identifiants de tarifs uniques', () => {
  const ids = PRICING.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

console.log('\n=== ABONNEMENTS ===');

test('toutes les formules casatramway/busway sont presentes', () => {
  const subs = getSubscriptions({ network: 'tramway' });
  const ids = subs.map((item) => item.id);

  assert.ok(ids.includes('tramway-busway-hebdomadaire'));
  assert.ok(ids.includes('tramway-busway-mensuel'));
  assert.ok(ids.includes('tramway-busway-etudiant'));
});

test('toutes les formules casabus sont presentes', () => {
  const subs = getSubscriptions({ network: 'bus' });
  const ids = subs.map((item) => item.id);

  assert.ok(ids.includes('casabus-rechargeable'));
  assert.ok(ids.includes('casabus-abonnement-entreprise'));
  assert.ok(ids.includes('casabus-etudiant'));
});

test('filtre par profil etudiant', () => {
  const subs = getSubscriptions({ profile: 'student' });
  assert.equal(subs.length, 2);
  assert.ok(subs.every((item) => item.profile === 'student'));
});

test('chaque abonnement a tarif, criteres, pieces et demarches', () => {
  for (const sub of SUBSCRIPTIONS) {
    assert.ok(sub.name, 'nom manquant');
    assert.ok(sub.priceLabel, `tarif manquant pour ${sub.id}`);
    assert.ok(sub.eligibility, `eligibilite manquante pour ${sub.id}`);
    assert.ok(Array.isArray(sub.documents) && sub.documents.length > 0);
    assert.ok(Array.isArray(sub.steps) && sub.steps.length > 0);
    assert.ok(sub.conditions, `conditions manquantes pour ${sub.id}`);
    assert.ok(sub.source, `source manquante pour ${sub.id}`);
  }
});

test('abonnement etudiant tramway exige certificat de scolarite et CIN', () => {
  const student = SUBSCRIPTIONS.find((item) => item.id === 'tramway-busway-etudiant');
  const docs = student.documents.join(' | ');

  assert.match(docs, /CIN/i);
  assert.match(docs, /scolarit/i);
  assert.match(docs, /photo/i);
  assert.equal(student.price, 150);
  assert.equal(student.cardFee, 15);
});

test('abonnement etudiant casabus exige justificatifs specifiques', () => {
  const student = SUBSCRIPTIONS.find((item) => item.id === 'casabus-etudiant');
  const docs = student.documents.join(' | ');

  assert.equal(student.price, 100);
  assert.equal(student.cardFee, 100);
  assert.match(docs, /photos/i);
  assert.match(docs, /CIN/i);
  assert.match(docs, /résidence/i);
  assert.match(docs, /non-emploi/i);
});

test('filtre par profil tout public', () => {
  const subs = getSubscriptions({ profile: 'public' });
  assert.equal(subs.length, 3);
  assert.ok(subs.every((item) => item.profile === 'public'));
});

test('filtre par profil entreprise', () => {
  const subs = getSubscriptions({ profile: 'company' });
  assert.equal(subs.length, 1);
  assert.equal(subs[0].id, 'casabus-abonnement-entreprise');
});

test('recherche libre dans les abonnements', () => {
  const results = getSubscriptions({ query: 'etudiant' });
  assert.equal(results.length, 2);
});

test('identifiants d abonnements uniques', () => {
  const ids = SUBSCRIPTIONS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
});

console.log('\n=== CONTACTS ===');

test('contacts officiels presents', () => {
  assert.equal(CONTACTS.length, 2);
  assert.ok(CONTACTS.some((item) => item.phone === '05 22 99 83 83'));
  assert.ok(CONTACTS.some((item) => item.phone === '05 20 55 20 55'));
});

console.log('\n=== RESULTATS ===');
console.log(`Tests reussis : ${passed}`);
console.log(`Tests echoues : ${failed}`);
console.log(`Total : ${passed + failed}`);

if (failed > 0) {
  process.exitCode = 1;
}
