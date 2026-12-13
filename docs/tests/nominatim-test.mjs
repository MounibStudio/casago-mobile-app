// Test manuel Nominatim (issue #4).
// Usage : node docs/tests/nominatim-test.mjs "Maarif Casablanca"
// Serveur public : 1 requête/seconde max, User-Agent personnalisé obligatoire.

const query = process.argv[2] ?? 'Maarif Casablanca';

const params = new URLSearchParams({
  q: query,
  format: 'jsonv2',
  limit: '5',
  countrycodes: 'ma',
  // lon,lat : gauche,haut,droite,bas (zone approximative de Casablanca)
  viewbox: '-7.75,33.70,-7.45,33.45',
  bounded: '1', // ne garde que les résultats DANS la zone
    'accept-language': 'fr', // noms en français (au lieu de FR + AR + Tifinagh)
});

const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
  headers: {
    'User-Agent': 'CasaGo-EMSI-student-project/1.0 (https://github.com/MounibStudio/casago-mobile-app)',
  },
});

console.log('HTTP', res.status);
if (!res.ok) process.exit(1);

const results = await res.json();
console.log(results.length, 'résultat(s)');
for (const r of results) console.log(r.lat, r.lon, '|', r.display_name);
