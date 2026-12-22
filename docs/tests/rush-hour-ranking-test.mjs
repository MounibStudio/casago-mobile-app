import assert from 'node:assert/strict';

import {
  getRushHour,
  rankTripOptions,
} from '../../src/utils/rushHourEngine.js';

let passed = 0;
let failed = 0;

function test(name, run) {
  try {
    run();
    passed++;
    console.log('PASS - ' + name);
  } catch (error) {
    failed++;
    console.error(
      'FAIL - ' + name,
      error.message
    );
  }
}

// Lundi 15/12/2025 : Casablanca UTC+1.

const traffic = (utc) =>
  getRushHour(new Date(utc));

const high = traffic(
  '2025-12-15T07:00:00Z'
);

const low = traffic(
  '2025-12-15T09:00:00Z'
);

const medium = traffic(
  '2025-12-15T11:30:00Z'
);

const weather = {
  temperature: 20,
  precipitation: 0,
  windSpeed: 10,
  weatherCode: 1,
};

const rain = {
  ...weather,
  precipitation: 3,
  weatherCode: 65,
};

const options = [
  {
    mode: 'walking',
    durationSeconds: 3600,
    costDh: 0,
    distanceMeters: 4000,
  },
  {
    mode: 'bus',
    durationSeconds: 1800,
    costDh: 5,
    distanceMeters: 4000,
  },
  {
    mode: 'tramway',
    durationSeconds: 1500,
    costDh: 6,
    distanceMeters: 4000,
  },
  {
    mode: 'busway',
    durationSeconds: 1600,
    costDh: 6,
    distanceMeters: 4000,
  },
  {
    mode: 'taxi',
    durationSeconds: 1200,
    costDh: { min: 15, max: 23 },
    distanceMeters: 4000,
  },
];

const tagged = (rows, type) =>
  rows.filter((row) =>
    row.badges.some(
      (badge) => badge.type === type
    )
  );

console.log(
  '=== TESTS RUSH HOUR & RANKING CASAGO ==='
);

[
  [
    'Avant pointe matin',
    '2025-12-15T06:29:00Z',
    false,
    'low',
  ],
  [
    'Debut pointe matin',
    '2025-12-15T06:30:00Z',
    true,
    'high',
  ],
  [
    'Fin pointe matin',
    '2025-12-15T08:30:00Z',
    false,
    'low',
  ],
  [
    'Debut pointe midi',
    '2025-12-15T11:00:00Z',
    true,
    'medium',
  ],
  [
    'Fin pointe midi',
    '2025-12-15T13:00:00Z',
    false,
    'low',
  ],
  [
    'Debut pointe soir',
    '2025-12-15T16:00:00Z',
    true,
    'high',
  ],
  [
    'Fin pointe soir',
    '2025-12-15T18:30:00Z',
    false,
    'low',
  ],
  [
    'Samedi matin',
    '2025-12-20T07:00:00Z',
    false,
    'low',
  ],
  [
    'Dimanche soir',
    '2025-12-21T17:00:00Z',
    false,
    'low',
  ],
].forEach(
  ([name, date, isRushHour, level]) =>
    test(name, () => {
      const actual = traffic(date);

      assert.equal(
        actual.isRushHour,
        isRushHour
      );

      assert.equal(actual.level, level);
    })
);

test('Date invalide', () => {
  assert.equal(
    getRushHour(new Date(NaN)).label,
    'Trafic indéterminé'
  );
});

test('Facteurs de vitesse', () => {
  assert.equal(
    high.speedMultipliers.walking,
    1
  );

  assert.ok(
    high.speedMultipliers.taxi <
      high.speedMultipliers.tramway
  );

  assert.ok(
    high.speedMultipliers.taxi <
      medium.speedMultipliers.taxi
  );
});

test('Moins cher : marche meme si longue', () => {
  const rows = rankTripOptions(options, {
    rushHour: high,
    preferredCriterion: 'Moins cher',
  });

  assert.equal(
    rows[0].mode,
    'walking'
  );

  assert.equal(
    tagged(rows, 'cheapest')[0].mode,
    'walking'
  );
});

test('Plus rapide en heure creuse : taxi', () => {
  const rows = rankTripOptions(options, {
    rushHour: low,
    preferredCriterion: 'Plus rapide',
  });

  assert.equal(rows[0].mode, 'taxi');

  assert.equal(
    tagged(rows, 'fastest')[0].mode,
    'taxi'
  );
});

test('Plus rapide en pointe : tramway', () => {
  const rows = rankTripOptions(options, {
    rushHour: high,
    preferredCriterion: 'Plus rapide',
  });

  assert.equal(
    rows[0].mode,
    'tramway'
  );
});

test('Pertinence pluie et pointe : tramway', () => {
  const rows = rankTripOptions(options, {
    rushHour: high,
    weather: rain,
  });

  assert.equal(rows[0].mode, 'tramway');

  assert.equal(
    tagged(rows, 'relevant')[0].mode,
    'tramway'
  );
});

test('Ajustement duree et prix taxi', () => {
  const rows = rankTripOptions(options, {
    rushHour: high,
  });

  const taxi = rows.find(
    (row) => row.mode === 'taxi'
  );

  assert.equal(
    taxi.adjustedDurationSeconds,
    2000
  );

  assert.equal(
    taxi.estimatedCostDh,
    19
  );

  assert.equal(
    taxi.durationSeconds,
    1200
  );
});

test('Trois badges attribues exactement une fois', () => {
  const rows = rankTripOptions(options, {
    rushHour: high,
  });

  for (const type of [
    'cheapest',
    'fastest',
    'relevant',
  ]) {
    assert.equal(
      tagged(rows, type).length,
      1
    );

    assert.ok(
      tagged(rows, type)[0].badges.find(
        (badge) => badge.type === type
      ).explanation
    );
  }
});

test('Une option peut recevoir les trois badges', () => {
  const rows = rankTripOptions(
    [options[0]],
    { rushHour: low }
  );

  assert.equal(
    rows[0].badges.length,
    3
  );
});

test('Cout inconnu ne gagne pas le badge prix', () => {
  const rows = rankTripOptions(
    [
      {
        mode: 'taxi',
        durationSeconds: 100,
      },
    ],
    { rushHour: low }
  );

  assert.equal(
    rows[0].estimatedCostDh,
    null
  );

  assert.equal(
    tagged(rows, 'cheapest').length,
    0
  );
});

test('Options invalides ou indisponibles ignorees', () => {
  const rows = rankTripOptions(
    [
      null,
      {
        mode: 'taxi',
        durationSeconds: -1,
      },
      {
        ...options[1],
        available: false,
      },
      options[0],
    ],
    { rushHour: high }
  );

  assert.equal(rows.length, 1);
});

test('Liste vide', () => {
  assert.deepEqual(
    rankTripOptions([]),
    []
  );
});

test('Pas de mutation ni double ajustement', () => {
  const before = JSON.stringify(options);

  const rows = rankTripOptions(options, {
    rushHour: high,
    weather,
  });

  assert.equal(
    JSON.stringify(options),
    before
  );

  assert.deepEqual(
    rankTripOptions(rows, {
      rushHour: high,
      weather,
    }),
    rows
  );
});

test('Egalite deterministe', () => {
  const rows = rankTripOptions(
    [
      {
        id: 'a',
        mode: 'bus',
        durationSeconds: 600,
        costDh: 5,
      },
      {
        id: 'b',
        mode: 'bus',
        durationSeconds: 600,
        costDh: 5,
      },
    ],
    { rushHour: low }
  );

  assert.equal(rows[0].id, 'a');
  assert.equal(rows[0].badges.length, 3);
});

test('Fourchette alternative et alias petit taxi', () => {
  const rows = rankTripOptions(
    [
      {
        mode: 'Petit Taxi',
        durationSeconds: 600,
        costMinDh: 12,
        costMaxDh: 20,
      },
    ],
    { rushHour: high }
  );

  assert.equal(
    rows[0].estimatedCostDh,
    16
  );

  assert.equal(
    rows[0].adjustedDurationSeconds,
    1000
  );
});

console.log('\n=== RESULTATS ===');
console.log('Tests reussis : ' + passed);
console.log('Tests echoues : ' + failed);
console.log('Total : ' + (passed + failed));

process.exitCode = failed ? 1 : 0;