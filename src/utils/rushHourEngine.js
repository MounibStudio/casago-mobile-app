import { getRecommendation } from './recommendationEngine.js';

const PERIODS = [
  { start: 450, end: 570, level: 'high' },
  { start: 720, end: 840, level: 'medium' },
  { start: 1020, end: 1170, level: 'high' },
];

// Facteurs de vitesse estimés, et non trafic mesuré en direct.
// Exemple : 0.60 signifie une vitesse réduite à 60 %.

const SPEED_MULTIPLIERS = {
  low: {
    walking: 1,
    tramway: 1,
    busway: 1,
    bus: 1,
    taxi: 1,
  },
  medium: {
    walking: 1,
    tramway: 0.98,
    busway: 0.95,
    bus: 0.8,
    taxi: 0.75,
  },
  high: {
    walking: 1,
    tramway: 0.95,
    busway: 0.9,
    bus: 0.65,
    taxi: 0.6,
  },
};

/**
 * Détermine les heures de pointe selon
 * l'heure locale de Casablanca.
 */
export function getRushHour(date = new Date()) {
  const instant =
    date instanceof Date ? date : new Date(date);

  if (
    date === null ||
    !Number.isFinite(instant.getTime())
  ) {
    return {
      isRushHour: false,
      level: 'low',
      label: 'Trafic indéterminé',
      advice: 'Horaire indisponible.',
      speedMultipliers: {
        ...SPEED_MULTIPLIERS.low,
      },
    };
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Casablanca',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);

  const time = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  const minute =
    Number(time.hour) * 60 + Number(time.minute);

  const weekend = ['Sat', 'Sun'].includes(
    time.weekday
  );

  const period = weekend
    ? undefined
    : PERIODS.find(
        ({ start, end }) =>
          minute >= start && minute < end
      );

  const level = period?.level ?? 'low';

  return {
    isRushHour: Boolean(period),

    level,

    label: period
      ? 'Heure de pointe'
      : 'Fluide',

    advice: period
      ? 'Circulation potentiellement dense : privilégiez le Tramway ou le Busway.'
      : 'Hors des heures de pointe habituelles.',

    speedMultipliers: {
      ...SPEED_MULTIPLIERS[level],
    },
  };
}

const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

function normalizeMode(mode) {
  const value = normalize(mode);

  if (
    [
      'walking',
      'foot-walking',
      'marche',
      'marche a pied',
      'a pied',
    ].includes(value)
  ) {
    return 'walking';
  }

  if (
    [
      'taxi',
      'petit-taxi',
      'petit_taxi',
      'petit taxi',
      'driving-car',
    ].includes(value)
  ) {
    return 'taxi';
  }

  return ['tramway', 'busway', 'bus'].includes(value)
    ? value
    : null;
}

const validNumber = (value) =>
  Number.isFinite(value) && value >= 0;

/**
 * Normalise le coût estimé en dirhams.
 * Pour le taxi, utilise le milieu de la fourchette.
 */
function getCost(option, mode) {
  if (mode === 'walking') {
    return 0;
  }

  if (validNumber(option.costDh)) {
    return option.costDh;
  }

  const min =
    option.costDh?.min ?? option.costMinDh;

  const max =
    option.costDh?.max ?? option.costMaxDh;

  if (
    validNumber(min) &&
    validNumber(max) &&
    max >= min
  ) {
    return (min + max) / 2;
  }

  return null;
}

/**
 * Réutilise les règles météo déjà développées
 * dans recommendationEngine.js.
 */
function weatherPenalty(
  mode,
  weather,
  distanceMeters
) {
  if (!weather) {
    return 0;
  }

  const rule = getRecommendation(
    weather,
    validNumber(distanceMeters)
      ? distanceMeters / 1000
      : 3
  ).rule;

  if (['R1', 'R3', 'R4'].includes(rule)) {
    if (mode === 'walking') {
      return 1;
    }

    return ['tramway', 'busway'].includes(mode)
      ? 0
      : 0.2;
  }

  if (rule === 'R2') {
    return mode === 'walking' ? 0.8 : 0;
  }

  if (rule === 'R7') {
    return mode === 'walking' ? 0.4 : 0;
  }

  if (rule === 'R5') {
    return mode === 'walking' ? 0 : 0.2;
  }

  return 0;
}

/**
 * Compatible avec les préférences du profil #50.
 */
function criterionKey(criterion) {
  const value = normalize(criterion);

  if (
    [
      'cheapest',
      'moins cher',
      'le moins cher',
    ].includes(value)
  ) {
    return 'cheapest';
  }

  if (
    [
      'fastest',
      'plus rapide',
      'le plus rapide',
    ].includes(value)
  ) {
    return 'fastest';
  }

  return 'relevant';
}

function relative(value, min, max) {
  return max > min
    ? (value - min) / (max - min)
    : 0;
}

/**
 * Classe et enrichit les options de trajet
 * sans modifier les données originales.
 *
 * Entrée :
 * { mode, durationSeconds, costDh, distanceMeters }
 *
 * Sortie :
 * options triées avec durée ajustée, score et badges.
 */
export function rankTripOptions(
  options,
  {
    weather = null,
    rushHour = getRushHour(),
    preferredCriterion = 'Pertinent',
  } = {}
) {
  if (!Array.isArray(options)) {
    return [];
  }

  const level = rushHour?.level ?? 'low';

  const rows = options.flatMap((option, index) => {
    const mode = normalizeMode(option?.mode);

    if (
      !mode ||
      option.available === false ||
      !validNumber(option.durationSeconds)
    ) {
      return [];
    }

    const factor =
      rushHour?.speedMultipliers?.[mode] ??
      SPEED_MULTIPLIERS[level]?.[mode] ??
      1;

    const speed =
      Number.isFinite(factor) &&
      factor > 0 &&
      factor <= 1
        ? factor
        : 1;

    return [
      {
        option,
        index,
        mode,
        speed,

        duration: Math.ceil(
          option.durationSeconds / speed
        ),

        cost: getCost(option, mode),

        weatherPenalty: weatherPenalty(
          mode,
          weather,
          option.distanceMeters
        ),

        badges: [],
      },
    ];
  });

  if (!rows.length) {
    return [];
  }

  const durations = rows.map(
    (row) => row.duration
  );

  const costs = rows.flatMap((row) =>
    row.cost === null ? [] : [row.cost]
  );

  const minDuration = Math.min(...durations);
  const maxDuration = Math.max(...durations);

  const minCost = costs.length
    ? Math.min(...costs)
    : 0;

  const maxCost = costs.length
    ? Math.max(...costs)
    : 0;

  // Plus le score est faible,
  // plus l'option est pertinente.

  for (const row of rows) {
    row.score =
      0.4 *
        relative(
          row.duration,
          minDuration,
          maxDuration
        ) +
      0.25 *
        (row.cost === null
          ? 1
          : relative(
              row.cost,
              minCost,
              maxCost
            )) +
      0.25 * row.weatherPenalty +
      0.1 * (1 - row.speed);
  }

  const byDuration = (a, b) =>
    a.duration - b.duration;

  const byCost = (a, b) =>
    a.cost === null
      ? b.cost === null
        ? 0
        : 1
      : b.cost === null
        ? -1
        : a.cost - b.cost;

  const byScore = (a, b) =>
    a.score - b.score;

  const byIndex = (a, b) =>
    a.index - b.index;

  const comparators = {
    cheapest: (a, b) =>
      byCost(a, b) ||
      byDuration(a, b) ||
      byIndex(a, b),

    fastest: (a, b) =>
      byDuration(a, b) ||
      byCost(a, b) ||
      byIndex(a, b),

    relevant: (a, b) =>
      byScore(a, b) ||
      byDuration(a, b) ||
      byCost(a, b) ||
      byIndex(a, b),
  };

  const cheapest = [...rows]
    .filter((row) => row.cost !== null)
    .sort(comparators.cheapest)[0];

  const fastest = [...rows]
    .sort(comparators.fastest)[0];

  const relevant = [...rows]
    .sort(comparators.relevant)[0];

  if (cheapest) {
    cheapest.badges.push({
      type: 'cheapest',
      label: 'Le moins cher',

      explanation:
        cheapest.cost === 0
          ? 'Gratuit (0 DH).'
          : 'Coût estimé le plus bas parmi les options disponibles.',
    });
  }

  fastest.badges.push({
    type: 'fastest',
    label: 'Le plus rapide',

    explanation:
      'Durée estimée la plus courte, trafic pris en compte.',
  });

  relevant.badges.push({
    type: 'relevant',
    label: 'Le plus pertinent',

    explanation:
      'Meilleur compromis coût, durée, météo et trafic estimé.',
  });

  return [...rows]
    .sort(
      comparators[
        criterionKey(preferredCriterion)
      ]
    )
    .map((row) => ({
      ...row.option,

      adjustedDurationSeconds:
        row.duration,

      estimatedCostDh:
        row.cost,

      relevanceScore:
        Number(row.score.toFixed(4)),

      badges:
        row.badges,
    }));
}