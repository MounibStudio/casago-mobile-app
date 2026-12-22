/**
 * Base locale des agences, tarifs et cartes d'abonnement de Casablanca (#49).
 *
 * Module pur (aucun import React Native / AsyncStorage) : utilisable hors-ligne
 * par les écrans et testable avec `node docs/tests/agencies-pricing-test.mjs`.
 *
 * Sources officielles (consultées le 22/12/2026) :
 * - Casatramway / Casabusway : https://www.casatramway.ma
 *   (Nos offres, Points de vente, Création d'abonnement, FAQ, CGV)
 * - Casabus opéré par Alsa : https://www.casabus.ma
 *   (Tarifs, Carte rechargeable, Carte abonnement, Carte étudiant, Points de vente, Contact)
 *
 * Les tarifs des transports publics sont ceux publiés par les opérateurs.
 * Les repères Petit Taxi sont indicatifs et signalés comme tels.
 */

export const NETWORK_KEYS = ['tramway', 'busway', 'bus'];

export const NETWORK_LABELS = {
  tramway: 'Casatramway',
  busway: 'Casabusway',
  bus: 'Casabus',
};

export const NETWORK_SHORT_LABELS = {
  tramway: 'Tramway',
  busway: 'Busway',
  bus: 'Bus',
};

export const SERVICE_LABELS = {
  abonnement: 'Création carte & abonnement',
  recharge: 'Recharge',
  titres: 'Vente de titres de transport',
  reclamation: 'Réclamations / informations',
};

export const CONTACTS = [
  {
    id: 'casatramway-casabusway',
    name: 'Casatramway & Casabusway — Service client',
    network: 'tramway_busway',
    phone: '05 22 99 83 83',
    hours: 'Du lundi au samedi de 8h à 20h',
    website: 'https://www.casatramway.ma',
  },
  {
    id: 'casabus',
    name: 'Casabus opéré par Alsa — Centre relation clientèle',
    network: 'bus',
    phone: '05 20 55 20 55',
    hours: '7 jours sur 7 de 7h à 21h',
    email: 'client.alsaalbida@alsa.ma',
    address: '203 Bd Bir Anzarane, Quartier Val Fleuri, Maârif, 20390 Casablanca',
    website: 'https://www.casabus.ma',
  },
];

/** Agences commerciales et points de vente officiels. */
export const AGENCIES = [
  {
    id: 'agence-achouhada',
    name: 'Agence Achouhada',
    networks: ['tramway', 'busway'],
    district: 'Hay Mohammadi',
    address: '14, Boulevard Chouhada, bloc Bennani N° 393, Hay Mohammadi, Casablanca',
    hours: 'Lundi au samedi, 8h–20h',
    phone: '05 22 99 83 83',
    lines: ['T1'],
    services: ['abonnement', 'recharge', 'titres', 'reclamation'],
    coordinates: { latitude: 33.588681, longitude: -7.567627 },
    source: 'casatramway.ma — Points de vente',
  },
  {
    id: 'agence-anoual',
    name: 'Agence Anoual',
    networks: ['tramway', 'busway'],
    district: 'Anoual / Maârif',
    address: 'Boulevard Anoual, en face de la station de tramway Anoual, 20250 Casablanca',
    hours: 'Lundi au samedi, 8h–20h',
    phone: '05 22 99 83 83',
    lines: ['T1', 'T2'],
    services: ['abonnement', 'recharge', 'titres', 'reclamation'],
    coordinates: { latitude: 33.569373, longitude: -7.625162 },
    source: 'casatramway.ma — Points de vente',
  },
  {
    id: 'agence-casavoyageurs',
    name: 'Agence CasaVoyageurs',
    networks: ['tramway', 'busway'],
    district: 'Casa-Voyageurs',
    address: 'Entrée de la gare de train Casa-Voyageurs, 20300 Casablanca',
    hours: 'Lundi au samedi, 8h–20h',
    phone: '05 22 99 83 83',
    lines: ['T1'],
    services: ['abonnement', 'recharge', 'titres', 'reclamation'],
    coordinates: { latitude: 33.590163, longitude: -7.589654 },
    source: 'casatramway.ma — Points de vente',
  },
  {
    id: 'agence-nations-unies',
    name: 'Agence des Nations Unies',
    networks: ['tramway', 'busway'],
    district: 'Centre-ville',
    address: 'Place des Nations Unies, Casablanca',
    hours: 'Lundi au samedi, 8h–20h',
    phone: '05 22 99 83 83',
    lines: ['T1'],
    services: ['abonnement', 'recharge', 'titres', 'reclamation'],
    coordinates: { latitude: 33.595346, longitude: -7.618145 },
    source: 'casatramway.ma — Points de vente',
  },
  {
    id: 'agence-place-sraghna',
    name: 'Agence Place Sraghna',
    networks: ['tramway', 'busway'],
    district: 'Derb Sultan / Place Sraghna',
    address: 'Place Sraghna, en face de la station tramway Place Sraghna, 20250 Casablanca',
    hours: 'Lundi au samedi, 8h–20h',
    phone: '05 22 99 83 83',
    lines: ['T2'],
    services: ['abonnement', 'recharge', 'titres', 'reclamation'],
    coordinates: { latitude: 33.569564, longitude: -7.602905 },
    source: 'casatramway.ma — Points de vente',
  },
  {
    id: 'agence-sidi-bernoussi',
    name: 'Agence Sidi Bernoussi',
    networks: ['tramway', 'busway'],
    district: 'Sidi Bernoussi',
    address: 'Av. Abi Dar El Ghafari, centre de maintenance Bernoussi, Casablanca',
    hours: 'Lundi au samedi, 8h–20h',
    phone: '05 22 99 83 83',
    lines: ['T2'],
    services: ['abonnement', 'recharge', 'titres', 'reclamation'],
    coordinates: { latitude: 33.610174, longitude: -7.508716 },
    source: 'casatramway.ma — Points de vente',
  },
  {
    id: 'casabus-maarif',
    name: 'Agence Casabus Maârif',
    networks: ['bus'],
    district: 'Maârif / Val Fleuri',
    address:
      '203 Bd Bir Anzarane, Quartier Val Fleuri, Maârif, 20390 Casablanca (adresse du centre relation clientèle)',
    hours: 'Horaires non publiés — service client 7j/7, 7h–21h',
    phone: '05 20 55 20 55',
    lines: [],
    services: ['abonnement', 'recharge', 'reclamation'],
    coordinates: { latitude: 33.57762, longitude: -7.63443 },
    source: 'casabus.ma — Points de vente & Contact',
  },
  {
    id: 'casabus-hay-hassani',
    name: 'Agence Casabus Hay Hassani',
    networks: ['bus'],
    district: 'Hay Hassani / El Oulfa',
    address: 'Point de vente Casabus, quartier El Oulfa (Hay Hassani), Casablanca',
    hours: 'Horaires non publiés — service client 7j/7, 7h–21h',
    phone: '05 20 55 20 55',
    lines: [],
    services: ['abonnement', 'recharge', 'reclamation'],
    coordinates: { latitude: 33.57157, longitude: -7.67949 },
    source: 'casabus.ma — Points de vente',
  },
  {
    id: 'casabus-nations-unies',
    name: 'Agence Casabus Nations Unies',
    networks: ['bus'],
    district: 'Sidi Belyout / Ancienne Médina',
    address: 'Point de vente Casabus, quartier des Nations Unies, Casablanca',
    hours: 'Horaires non publiés — service client 7j/7, 7h–21h',
    phone: '05 20 55 20 55',
    lines: [],
    services: ['abonnement', 'recharge', 'reclamation'],
    coordinates: { latitude: 33.59498, longitude: -7.6194 },
    source: 'casabus.ma — Points de vente',
  },
  {
    id: 'casabus-mohammedia',
    name: 'Agence Casabus Mohammedia',
    networks: ['bus'],
    district: 'Mohammedia',
    address: 'Point de vente Casabus, Boulevard de Larache, Mohammedia',
    hours: 'Horaires non publiés — service client 7j/7, 7h–21h',
    phone: '05 20 55 20 55',
    lines: [],
    services: ['abonnement', 'recharge', 'reclamation'],
    coordinates: { latitude: 33.691086, longitude: -7.377857 },
    source: 'casabus.ma — Points de vente',
  },
  {
    id: 'casabus-bernoussi',
    name: 'Agence Casabus Bernoussi',
    networks: ['bus'],
    district: 'Sidi Bernoussi',
    address: 'Point de vente Casabus, Boulevard El Ghaddaoui Abbass, Sidi Bernoussi, Casablanca',
    hours: 'Horaires non publiés — service client 7j/7, 7h–21h',
    phone: '05 20 55 20 55',
    lines: [],
    services: ['abonnement', 'recharge', 'reclamation'],
    coordinates: { latitude: 33.61049, longitude: -7.50678 },
    source: 'casabus.ma — Points de vente',
  },
];

/**
 * Grille tarifaire. `modes` reprend les types de transport de l'application
 * (`tramway`, `busway`, `bus`) et `taxi` pour les repères Petit Taxi.
 */
export const PRICING = [
  {
    id: 'ticket-unitaire-1-voyage',
    modes: ['tramway', 'busway'],
    network: 'Casatramway & Casabusway',
    category: 'ticket',
    title: 'Ticket unitaire — 1 voyage',
    priceLabel: '8 DH',
    price: 8,
    details: '6 DH le voyage + 2 DH pour le ticket. Valable dans tout le réseau Casatramway et Casabusway.',
    note: 'Achat aux distributeurs automatiques en station, agences commerciales et revendeurs agréés.',
    source: 'casatramway.ma — Nos offres / Ticket unitaire',
  },
  {
    id: 'ticket-unitaire-2-voyages',
    modes: ['tramway', 'busway'],
    network: 'Casatramway & Casabusway',
    category: 'ticket',
    title: 'Ticket unitaire — 2 voyages',
    priceLabel: '14 DH',
    price: 14,
    details: '12 DH pour 2 voyages + 2 DH pour le ticket. Valable dans tout le réseau Casatramway et Casabusway.',
    note: 'Correspondance gratuite dans tout le réseau.',
    source: 'casatramway.ma — Nos offres / Ticket unitaire',
  },
  {
    id: 'carte-rechargeable-tram-busway',
    modes: ['tramway', 'busway'],
    network: 'Casatramway & Casabusway',
    category: 'card',
    title: 'Carte rechargeable',
    priceLabel: '6 DH par voyage + 15 DH la carte',
    price: 6,
    cardFee: 15,
    details:
      'Carte non personnelle valable 5 ans dans tout le réseau Casatramway et Casabusway. Rechargement plafonné à 650 DH.',
    note: 'Recharge en e-boutique, aux distributeurs automatiques en station, en agences commerciales et chez les revendeurs agréés.',
    source: 'casatramway.ma — Nos offres / Carte rechargeable',
  },
  {
    id: 'casabus-ticket-urbain',
    modes: ['bus'],
    network: 'Casabus',
    category: 'ticket',
    title: 'Ticket Casabus — lignes urbaines (5 DH)',
    priceLabel: '5 DH le voyage',
    price: 5,
    details:
      'Lignes urbaines Casabus au tarif de 5 DH (ex. L005, L007, L011, L038, L056, L97B). Le paiement se fait à bord ou via carte rechargeable.',
    note: 'Tarif par ligne publié sur casabus.ma — Tarifs (décembre 2026).',
    source: 'casabus.ma — Tarifs',
  },
  {
    id: 'casabus-ticket-periurbain',
    modes: ['bus'],
    network: 'Casabus',
    category: 'ticket',
    title: 'Ticket Casabus — lignes périurbaines',
    priceLabel: '6 DH ou 8 DH le voyage',
    price: 6,
    details:
      'Lignes périurbaines à 6 DH (ex. L055, L068, L300, L301, L306, L600) ou 8 DH (ex. L032D, L120, L312, L900).',
    note: 'Le tarif dépend de la ligne, voir la grille complète sur casabus.ma.',
    source: 'casabus.ma — Tarifs',
  },
  {
    id: 'casabus-aerobus',
    modes: ['bus'],
    network: 'Casabus',
    category: 'ticket',
    title: 'Ligne L001 — Aéroport Mohammed V',
    priceLabel: '50 DH le voyage',
    price: 50,
    details: 'Liaison Terminus Casa Port ↔ Terminus Aéroport Mohammed V.',
    note: 'Tarif spécial AéroBus publié sur casabus.ma.',
    source: 'casabus.ma — Tarifs',
  },
  {
    id: 'correspondance-reseau',
    modes: ['tramway', 'busway'],
    network: 'Casatramway & Casabusway',
    category: 'rule',
    title: 'Correspondance Tramway ↔ Busway',
    priceLabel: 'Gratuite',
    price: 0,
    details:
      'Correspondance gratuite entre les lignes Casatramway et Casabusway dans tout le réseau, dans la limite de validité du titre de transport.',
    note: 'Les enfants de moins de 4 ans accompagnés d’un adulte voyagent gratuitement.',
    source: 'casatramway.ma — Nos offres / FAQ',
  },
  {
    id: 'petit-taxi-jour',
    modes: ['taxi'],
    network: 'Petit Taxi Casablanca',
    category: 'taxi',
    title: 'Petit taxi — tarif de jour',
    priceLabel: 'Prise en charge ~5 DH',
    price: 5,
    indicative: true,
    details:
      'Repère indicatif de jour : prise en charge au compteur d’environ 5 DH, puis tarif kilométrique au compteur. Les petits taxis de Casablanca sont rouges et ne quittent pas la ville.',
    note: 'Tarif indicatif à vérifier auprès du chauffeur / des autorités — le compteur est obligatoire.',
    source: 'Repères indicatifs (à confirmer) — voir Taxi au Maroc',
  },
  {
    id: 'petit-taxi-nuit',
    modes: ['taxi'],
    network: 'Petit Taxi Casablanca',
    category: 'taxi',
    title: 'Petit taxi — tarif de nuit',
    priceLabel: 'Majoration ~50 % (21h–6h)',
    price: 7.5,
    indicative: true,
    details:
      'Repère indicatif de nuit (21h–6h) : majoration d’environ 50 % par rapport au tarif de jour.',
    note: 'Tarif indicatif à vérifier auprès du chauffeur / des autorités — le compteur est obligatoire.',
    source: 'Repères indicatifs (à confirmer) — voir Taxi au Maroc',
  },
];

/**
 * Cartes et abonnements. `networks` utilise les clés de `NETWORK_KEYS`
 * (`tramway`, `busway`, `bus`). `profile` vaut `all`, `student` ou `company`.
 */
export const SUBSCRIPTIONS = [
  {
    id: 'tramway-busway-hebdomadaire',
    name: 'Abonnement Hebdomadaire',
    networks: ['tramway', 'busway'],
    profile: 'public',
    price: 60,
    period: 'semaine',
    priceLabel: '60 DH / semaine',
    cardFee: 15,
    cardValidity: '5 ans',
    validity: 'Voyages illimités pendant 7 jours à compter de la première validation en station.',
    eligibility: 'Tout public, sans condition d’âge. Carte nominative.',
    documents: [
      'Formulaire d’abonnement rempli',
      'Copie de la carte d’identité nationale (CIN)',
      'Une photo d’identité',
    ],
    steps: [
      'Télécharger et remplir le formulaire d’abonnement',
      'Préparer la copie de la CIN et la photo d’identité',
      'Se rendre dans une agence commerciale avec les documents',
      'Payer 60 DH + 15 DH de frais de création de carte',
      'Récupérer la carte immédiatement en agence',
    ],
    recharge: [
      'E-boutique casatramway.ma',
      'Distributeurs automatiques en station',
      'Agences commerciales',
      'Revendeurs agréés (dépositaires)',
    ],
    conditions:
      'Carte personnelle et nominative. En cas de perte, vol ou dysfonctionnement, se rendre en agence : nouvelle carte avec le solde restant pour 15 DH.',
    source: 'casatramway.ma — Abonnement Hebdomadaire',
  },
  {
    id: 'tramway-busway-mensuel',
    name: 'Abonnement Mensuel (tout public)',
    networks: ['tramway', 'busway'],
    profile: 'public',
    price: 230,
    period: 'mois',
    priceLabel: '230 DH / mois',
    cardFee: 15,
    cardValidity: '5 ans',
    validity: 'Voyages illimités pendant 30 jours à compter de la première validation en station.',
    eligibility: 'Tout public, sans condition d’âge. Carte nominative.',
    documents: [
      'Formulaire d’abonnement rempli',
      'Copie de la carte d’identité nationale (CIN)',
      'Une photo d’identité',
    ],
    steps: [
      'Télécharger et remplir le formulaire d’abonnement',
      'Préparer la copie de la CIN et la photo d’identité',
      'Se rendre dans une agence commerciale avec les documents',
      'Payer 230 DH + 15 DH de frais de création de carte',
      'Récupérer la carte immédiatement en agence',
    ],
    recharge: [
      'E-boutique casatramway.ma',
      'Distributeurs automatiques en station',
      'Agences commerciales',
      'Revendeurs agréés (dépositaires)',
    ],
    conditions:
      'Carte personnelle et nominative. En cas de perte, vol ou dysfonctionnement, se rendre en agence : nouvelle carte avec le solde restant pour 15 DH.',
    source: 'casatramway.ma — Abonnement Mensuel',
  },
  {
    id: 'tramway-busway-etudiant',
    name: 'Abonnement Étudiant (-26 ans) Mensuel',
    networks: ['tramway', 'busway'],
    profile: 'student',
    price: 150,
    period: 'mois',
    priceLabel: '150 DH / mois',
    cardFee: 15,
    cardValidity: '5 ans',
    validity: 'Voyages illimités pendant 30 jours à compter de la première validation en station.',
    eligibility:
      'Étudiants de moins de 26 ans (25 ans et moins selon les CGV), sur présentation d’un justificatif de scolarité.',
    documents: [
      'Formulaire d’abonnement rempli',
      'Copie de la carte d’identité nationale (CIN) — ou CIN du tuteur pour les mineurs',
      'Photo d’identité',
      'Certificat de scolarité original de l’année en cours ou copie légalisée',
      'Étudiants du supérieur privé : certificat de scolarité homologué par le ministère de l’Enseignement supérieur',
      'Élèves du primaire/secondaire : certificat de scolarité homologué par la délégation du ministère de l’Éducation nationale',
    ],
    steps: [
      'Télécharger et remplir le formulaire d’abonnement',
      'Préparer la copie de la CIN, la photo et le certificat de scolarité',
      'Se rendre dans une agence commerciale avec les documents',
      'Payer 150 DH + 15 DH de frais de création de carte',
      'Récupérer la carte immédiatement en agence',
    ],
    recharge: [
      'E-boutique casatramway.ma',
      'Distributeurs automatiques en station',
      'Agences commerciales',
      'Revendeurs agréés (dépositaires)',
    ],
    conditions:
      'Carte nominative. En cas de changement de profil (étudiant ↔ grand public), présenter l’ancienne carte. En cas de perte, vol ou dysfonctionnement : nouvelle carte pour 15 DH avec le solde restant.',
    source: 'casatramway.ma — Abonnement Étudiant (-26 ans) Mensuel',
  },
  {
    id: 'casabus-rechargeable',
    name: 'Carte rechargeable Casabus',
    networks: ['bus'],
    profile: 'public',
    price: 5,
    period: 'voyage',
    priceLabel: 'À partir de 5 DH le voyage + 30 DH la carte',
    cardFee: 30,
    cardValidity: 'Non précisée',
    validity: 'Carte rechargeable utilisable sur les lignes Casabus (tarif par ligne de 5, 6, 8 ou 50 DH).',
    eligibility: 'Tout public (particuliers).',
    documents: [
      'Formulaire de demande de carte disponible sur casabus.ma ou en agence',
    ],
    steps: [
      'Remplir le formulaire de demande de carte',
      'Se rendre dans une agence commerciale Casabus',
      'Payer 30 DH de frais de carte puis recharger',
    ],
    recharge: [
      'Agences commerciales Casabus',
      'Dans les bus : recharge à partir de 50 DH',
    ],
    conditions:
      'Recharge à partir de 20 DH en agence commerciale et 50 DH directement dans les bus. Alsa Al Baida n’est pas responsable en cas de perte ou destruction de la carte ; aucun remboursement ni remplacement.',
    source: 'casabus.ma — Carte rechargeable',
  },
  {
    id: 'casabus-abonnement-entreprise',
    name: 'Carte abonnement Casabus (entreprises)',
    networks: ['bus'],
    profile: 'company',
    price: 350,
    period: 'mois',
    priceLabel: '350 DH HT / mois (frais de carte inclus)',
    cardFee: 0,
    cardValidity: 'Période d’abonnement',
    validity: 'Voyages illimités pendant la période d’abonnement, sur les 18 territoires du Grand Casablanca.',
    eligibility:
      'Entreprises opérant sur l’un des 18 territoires du Grand Casablanca (Bouskoura, Dar Bouazza, Mohammedia, etc.).',
    documents: [
      'Contrat / convention entreprise avec Alsa Al Baida',
      'Liste des collaborateurs bénéficiaires et photos',
    ],
    steps: [
      'Contacter le service clientèle Casabus (05 20 55 20 55)',
      'Signer la convention entreprise',
      'Transmettre la demande pour les collaborateurs',
    ],
    recharge: ['Renouvellement mensuel via l’entreprise / agence Casabus'],
    conditions:
      'Carte strictement personnelle, incessible et valable dans tout le territoire de l’ECI (Grand Casablanca).',
    source: 'casabus.ma — Carte abonnement',
  },
  {
    id: 'casabus-etudiant',
    name: 'Carte Étudiant Casabus',
    networks: ['bus'],
    profile: 'student',
    price: 100,
    period: 'mois',
    priceLabel: '100 DH / mois + 100 DH de frais d’inscription',
    cardFee: 100,
    cardValidity: 'Année scolaire en cours (rechargeable chaque mois)',
    validity:
      'Abonnement mensuel rechargeable sur le réseau Casabus, pour les élèves et étudiants de l’enseignement public.',
    eligibility:
      'Élèves ou étudiants de l’enseignement public (Universitaire, Secondaire, OFPPT, Divers) vivant dans l’un des 18 territoires du Grand Casablanca.',
    documents: [
      'Formulaire rempli et visé par l’établissement (formulaire et contrat)',
      '2 photos',
      'Copie de la carte d’étudiant ou attestation d’inscription de l’année en cours (ou attestation de dépôt de dossier)',
      'Copie de la CIN (ou copie CIN d’un parent / tuteur légal)',
      'Attestation de résidence si l’adresse diffère de celle de la CIN',
      'Certificat de non-emploi pour les étudiants âgés de 25 ans et plus',
    ],
    steps: [
      'Télécharger et remplir le formulaire et le contrat (visés par l’établissement)',
      'Préparer les pièces justificatives',
      'Déposer le dossier dans une agence commerciale Casabus',
      'Payer 100 DH de frais d’inscription puis 100 DH par mois',
    ],
    recharge: ['Agences commerciales Casabus', 'Recharge mensuelle de 100 DH'],
    conditions: 'Réservée aux étudiants de l’enseignement public.',
    source: 'casabus.ma — Carte Étudiant',
  },
];

export const PRICING_AND_SUBSCRIPTIONS_NOTES = [
  'Aucun abonnement annuel n’est proposé actuellement par Casatramway / Casabusway ni par Casabus : les offres publiées sont hebdomadaires, mensuelles, étudiantes et entreprises.',
  'Les tarifs publics sont ceux publiés par les opérateurs en décembre 2026 ; ils peuvent évoluer.',
  'Les repères Petit Taxi sont indicatifs et à confirmer auprès du chauffeur (compteur obligatoire).',
];

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Filtre les agences par réseau et/ou recherche libre (nom, quartier, adresse, ligne).
 *
 * @param {{ network?: string, query?: string }} [filters]
 * @returns {object[]}
 */
export function filterAgencies({ network, query } = {}) {
  const search = normalizeText(query);

  return AGENCIES.filter((agency) => {
    if (network && !agency.networks.includes(network)) {
      return false;
    }

    if (!search) {
      return true;
    }

    const haystack = normalizeText(
      [agency.name, agency.district, agency.address, ...(agency.lines || [])].join(' ')
    );
    return haystack.includes(search);
  });
}

/**
 * Retourne la grille tarifaire pour un mode (`tramway`, `busway`, `bus`, `taxi`)
 * ou toute la grille si `mode` est omis.
 *
 * @param {string} [mode]
 * @returns {object[]}
 */
export function getPricingByMode(mode) {
  if (!mode) {
    return PRICING;
  }

  const normalized = normalizeText(mode);
  return PRICING.filter((item) => item.modes.some((value) => normalizeText(value) === normalized));
}

/**
 * Retourne les cartes / abonnements correspondant aux filtres.
 *
 * @param {{ network?: string, profile?: string, query?: string }} [filters]
 * @returns {object[]}
 */
export function getSubscriptions({ network, profile, query } = {}) {
  const search = normalizeText(query);

  return SUBSCRIPTIONS.filter((subscription) => {
    if (network && !subscription.networks.includes(network)) {
      return false;
    }

    if (profile && subscription.profile !== profile) {
      return false;
    }

    if (!search) {
      return true;
    }

    const haystack = normalizeText(
      [
        subscription.name,
        subscription.eligibility,
        subscription.priceLabel,
        ...(subscription.documents || []),
      ].join(' ')
    );
    return haystack.includes(search);
  });
}

/** Raccourci pour récupérer une agence par son identifiant. */
export function getAgencyById(id) {
  return AGENCIES.find((agency) => agency.id === id) || null;
}
