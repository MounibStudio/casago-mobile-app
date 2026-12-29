import { normalizeText } from './formatters.js';
import { getRecommendation } from './recommendationEngine.js';

// Heures de pointe en semaine, en minutes depuis minuit (450 = 7 h 30)
const PERIODS = [
  { start: 450, end: 570, level: 'high' }, // 07h30 - 09h30
  { start: 720, end: 840, level: 'medium' }, // 12h00 - 14h00
  { start: 1020, end: 1170, level: 'high' }, // 17h00 - 19h30
];

// Vitesse conservée selon le trafic : 0.6 = le taxi roule à 60 % de sa vitesse normale
const SPEED_MULTIPLIERS = {
  low: { walking: 1, tramway: 1, busway: 1, bus: 1, taxi: 1 },
  medium: { walking: 1, tramway: 0.98, busway: 0.95, bus: 0.8, taxi: 0.75 },
  high: { walking: 1, tramway: 0.95, busway: 0.9, bus: 0.65, taxi: 0.6 },
};

// Noms acceptés pour la marche et le taxi (le tramway, le busway et le bus n'en ont qu'un)
const WALKING_NAMES = ['walking', 'foot-walking', 'marche', 'marche a pied', 'a pied'];
const TAXI_NAMES = ['taxi', 'petit-taxi', 'petit_taxi', 'petit taxi', 'driving-car'];

// ---------------------------------------------------------------------------
// 1. Heures de pointe
// ---------------------------------------------------------------------------

/**
 * Jour et heure à Casablanca, même si le téléphone est réglé sur un autre fuseau.
 * Intl est un outil standard de JavaScript (hors TP).
 */
function getCasablancaTime(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Casablanca',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const read = (type) => parts.find((part) => part.type === type).value;

  return { day: read('weekday'), minutes: Number(read('hour')) * 60 + Number(read('minute')) };
}

/** Indique si on est en heure de pointe à Casablanca (jamais le week-end). */
export function getRushHour(date = new Date()) {
  const instant = new Date(date); // accepte aussi un texte ou un nombre
  if (date === null || !Number.isFinite(instant.getTime())) {
    return {
      isRushHour: false,
      level: 'low',
      label: 'Trafic indéterminé',
      advice: 'Horaire indisponible.',
      speedMultipliers: { ...SPEED_MULTIPLIERS.low },
    };
  }

  const { day, minutes } = getCasablancaTime(instant);
  const isWeekend = day === 'Sat' || day === 'Sun';
  const period = PERIODS.find(({ start, end }) => minutes >= start && minutes < end);

  if (isWeekend || !period) {
    return {
      isRushHour: false,
      level: 'low',
      label: 'Fluide',
      advice: 'Hors des heures de pointe habituelles.',
      speedMultipliers: { ...SPEED_MULTIPLIERS.low },
    };
  }

  return {
    isRushHour: true,
    level: period.level,
    label: 'Heure de pointe',
    advice: 'Circulation potentiellement dense : privilégiez le Tramway ou le Busway.',
    speedMultipliers: { ...SPEED_MULTIPLIERS[period.level] },
  };
}

// ---------------------------------------------------------------------------
// 2. Préparation d'un trajet : mode, vitesse, prix, météo
// ---------------------------------------------------------------------------

function isPositiveNumber(value) {
  return Number.isFinite(value) && value >= 0;
}

/** Nom unique du mode de transport, ou `null` s'il est inconnu. */
function getMode(name) {
  const mode = normalizeText(name);
  if (WALKING_NAMES.includes(mode)) return 'walking';
  if (TAXI_NAMES.includes(mode)) return 'taxi';
  return ['tramway', 'busway', 'bus'].includes(mode) ? mode : null;
}

/** Part de vitesse conservée, entre 0 et 1. Une valeur absente ou impossible donne 1. */
function getSpeed(rushHour, mode) {
  const level = rushHour?.level ?? 'low';
  const speed = rushHour?.speedMultipliers?.[mode] ?? SPEED_MULTIPLIERS[level]?.[mode];
  return Number.isFinite(speed) && speed > 0 && speed <= 1 ? speed : 1;
}

/** Prix en DH, ou `null` s'il est inconnu. Pour une fourchette (taxi), on prend la moyenne. */
function getCost(option, mode) {
  if (mode === 'walking') return 0;
  if (isPositiveNumber(option.costDh)) return option.costDh;

  const min = option.costDh?.min ?? option.costMinDh;
  const max = option.costDh?.max ?? option.costMaxDh;
  const isValidRange = isPositiveNumber(min) && isPositiveNumber(max) && max >= min;
  return isValidRange ? (min + max) / 2 : null;
}

/** Pénalité météo entre 0 (mode adapté) et 1 (mode déconseillé), selon la règle R1 à R8. */
function getWeatherPenalty(mode, weather, distanceMeters) {
  if (!weather) return 0;

  // Distance inconnue : getRecommendation utilisera 3 km
  const distanceKm = Number.isFinite(distanceMeters) ? distanceMeters / 1000 : undefined;
  const { rule } = getRecommendation(weather, distanceKm);
  const isWalking = mode === 'walking';

  // Forte pluie, forte chaleur ou vent fort : tramway et busway sont les mieux abrités
  if (rule === 'R1' || rule === 'R3' || rule === 'R4') {
    if (isWalking) return 1;
    return mode === 'tramway' || mode === 'busway' ? 0 : 0.2;
  }
  if (rule === 'R2' && isWalking) return 0.8; // pluie fine
  if (rule === 'R7' && isWalking) return 0.4; // temps frais
  if (rule === 'R5' && !isWalking) return 0.2; // beau temps et trajet court : marcher est mieux
  return 0;
}

/** Ramène une valeur entre 0 (la meilleure) et 1 (la moins bonne) pour comparer durée et prix. */
function toScale(value, allValues) {
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  return max > min ? (value - min) / (max - min) : 0;
}

// ---------------------------------------------------------------------------
// 3. Classement
// ---------------------------------------------------------------------------

/** Compare deux prix ; un prix inconnu (null) passe toujours en dernier. */
function compareCosts(a, b) {
  if (a.cost === b.cost) return 0;
  if (a.cost === null) return 1;
  if (b.cost === null) return -1;
  return a.cost - b.cost;
}

// Fonctions de tri : en cas d'égalité (résultat 0), le « || » passe au critère suivant
const byDuration = (a, b) => a.duration - b.duration || compareCosts(a, b);
const byCost = (a, b) => compareCosts(a, b) || a.duration - b.duration;
const byScore = (a, b) => a.score - b.score || byDuration(a, b);

/** Choisit la fonction de tri selon le critère demandé par l'utilisateur. */
function getSortFunction(criterion) {
  const name = normalizeText(criterion);
  if (['moins cher', 'le moins cher', 'cheapest'].includes(name)) return byCost;
  if (['plus rapide', 'le plus rapide', 'fastest'].includes(name)) return byDuration;
  return byScore;
}

/**
 * Classe les trajets et attribue les 3 badges (moins cher, plus rapide, plus pertinent).
 *
 * Étape 1 : durée corrigée par le trafic, prix et pénalité météo de chaque trajet.
 *           Les trajets inutilisables (mode inconnu, durée invalide, indisponible) sont ignorés.
 * Étape 2 : score = 40 % durée + 25 % prix + 25 % météo + 10 % trafic (le plus petit gagne).
 * Étape 3 : badges, puis tri selon le critère choisi par l'utilisateur.
 */
export function rankTripOptions(
  options,
  { weather = null, rushHour = getRushHour(), preferredCriterion = 'Pertinent' } = {}
) {
  if (!Array.isArray(options)) return [];

  // Étape 1
  const trips = [];
  for (const option of options) {
    const mode = getMode(option?.mode);
    if (mode && option.available !== false && isPositiveNumber(option.durationSeconds)) {
      const speed = getSpeed(rushHour, mode);
      trips.push({
        option,
        speed,
        duration: Math.ceil(option.durationSeconds / speed),
        cost: getCost(option, mode),
        weatherPenalty: getWeatherPenalty(mode, weather, option.distanceMeters),
        badges: [],
      });
    }
  }
  if (trips.length === 0) return [];

  // Étape 2
  const durations = trips.map((trip) => trip.duration);
  const costs = trips.map((trip) => trip.cost).filter((cost) => cost !== null);
  for (const trip of trips) {
    // Un prix inconnu compte comme le plus cher (1)
    const costScore = trip.cost === null ? 1 : toScale(trip.cost, costs);
    trip.score =
      0.4 * toScale(trip.duration, durations) +
      0.25 * costScore +
      0.25 * trip.weatherPenalty +
      0.1 * (1 - trip.speed);
  }

  // Étape 3 : [...trips] copie le tableau, car sort() modifie celui qu'il trie
  const cheapest = [...trips].sort(byCost)[0];
  const fastest = [...trips].sort(byDuration)[0];
  const relevant = [...trips].sort(byScore)[0];

  if (cheapest.cost !== null) {
    cheapest.badges.push({
      type: 'cheapest',
      label: 'Le moins cher',
      explanation:
        cheapest.cost === 0 ? 'Gratuit (0 DH).' : 'Coût estimé le plus bas parmi les options disponibles.',
    });
  }
  fastest.badges.push({
    type: 'fastest',
    label: 'Le plus rapide',
    explanation: 'Durée estimée la plus courte, trafic pris en compte.',
  });
  relevant.badges.push({
    type: 'relevant',
    label: 'Le plus pertinent',
    explanation: 'Meilleur compromis coût, durée, météo et trafic estimé.',
  });

  return [...trips].sort(getSortFunction(preferredCriterion)).map((trip) => ({
    ...trip.option,
    adjustedDurationSeconds: trip.duration,
    estimatedCostDh: trip.cost,
    relevanceScore: Number(trip.score.toFixed(4)),
    badges: trip.badges,
  }));
}
