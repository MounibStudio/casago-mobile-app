// Test manuel OpenRouteService : itinéraire à pied (issue #4).
// Usage : node --env-file=.env docs/tests/ors-test.mjs <lon1> <lat1> <lon2> <lat2>
// ATTENTION : ORS attend [longitude, latitude] (Nominatim donne latitude puis longitude).

const key = process.env.EXPO_PUBLIC_ORS_API_KEY;
if (!key) {
  console.error('Clé manquante : lancez avec --env-file=.env');
  process.exit(1);
}

const [lon1, lat1, lon2, lat2] = process.argv.slice(2).map(Number);
if ([lon1, lat1, lon2, lat2].some(Number.isNaN)) {
  console.error('Usage : node --env-file=.env docs/tests/ors-test.mjs <lon1> <lat1> <lon2> <lat2>');
  process.exit(1);
}

const res = await fetch('https://api.heigit.org/openrouteservice/v2/directions/foot-walking', {
  method: 'POST',
  headers: { Authorization: key, 'Content-Type': 'application/json' },
  body: JSON.stringify({ coordinates: [[lon1, lat1], [lon2, lat2]] }),
});

console.log('HTTP', res.status);
const data = await res.json();
if (!res.ok) {
  console.log(JSON.stringify(data));
  process.exit(1);
}

const route = data.routes[0];
console.log('Distance :', Math.round(route.summary.distance), 'm');
console.log('Durée    :', Math.round(route.summary.duration / 60), 'min');
console.log('Étapes   :', route.segments[0].steps.length);
console.log('1re étape :', JSON.stringify(route.segments[0].steps[0]));
console.log('Clés racine :', Object.keys(data));
console.log('Clés de routes[0] :', Object.keys(route));
