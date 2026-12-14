// Test manuel OpenRouteService : itinéraire à pied au format GeoJSON (issue #4).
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

const res = await fetch('https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson', {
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

const feature = data.features[0];
const { summary, segments } = feature.properties;
console.log('Clés racine :', Object.keys(data));
console.log('Clés de features[0] :', Object.keys(feature));
console.log('Clés de features[0].properties :', Object.keys(feature.properties));
console.log('features[0].geometry.type :', feature.geometry.type);
console.log('Points de la géométrie :', feature.geometry.coordinates.length);
console.log('summary :', summary);
console.log('Étapes :', segments[0].steps.length);
console.log('1re étape :', JSON.stringify(segments[0].steps[0]));
