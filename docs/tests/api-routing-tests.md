# Tests API : géocodage (Nominatim) et routage (OpenRouteService)

Issue #4 (Sprint 0). Tests réalisés le 13/12/2026 par Kamal Ballage (Knizmo).
Scripts : `docs/tests/nominatim-test.mjs` et `docs/tests/ors-test.mjs`.

## 1. Configuration

- Créer un compte gratuit sur openrouteservice.org (compte HeiGIT), puis une clé API.
- Copier `.env.example` en `.env` et renseigner `EXPO_PUBLIC_ORS_API_KEY=` (le fichier `.env` n'est jamais commité).
- Quota gratuit observé dans le tableau de bord : Directions V2 = 2000 requêtes/jour, 40/minute.
- Lancer les scripts : `node docs/tests/nominatim-test.mjs "Maarif Casablanca"` puis
  `node --env-file=.env docs/tests/ors-test.mjs <lon1> <lat1> <lon2> <lat2>`.

## 2. Nominatim (géocodage)

- URL : `https://nominatim.openstreetmap.org/search`
- Paramètres utilisés : `q`, `format=jsonv2`, `limit=5`, `countrycodes=ma`,
  `viewbox=-7.70,33.63,-7.48,33.50` (lon,lat : gauche,haut,droite,bas), `bounded=1`, `accept-language=fr`.
- La zone `viewbox` est celle définie dans l'issue #4.
- En-tête `User-Agent` personnalisé obligatoire (ici : `CasaGo-MobileApp/1.0`).
- Règles du serveur public : 1 requête/seconde maximum pour toute l'application, User-Agent personnalisé,
  attribution OSM et cache des résultats, **pas d'autocomplétion côté client**.
  Politique : https://operations.osmfoundation.org/policies/nominatim/

Résultats obtenus :

| Recherche | Résultat |
|---|---|
| "Maarif Casablanca" | 2 résultats : arrondissement du Maârif (33.5708072, -7.6282984) et quartier Maârif (33.5836296, -7.6367005) |
| "Gare Casa Port" | 1 résultat : Gare Casa-Port (33.5997487, -7.6140517) |
| "Tour Hassan" (Rabat) | 0 résultat : hors de la zone, `bounded=1` fonctionne |
| "Rabat" | 5 résultats : des rues "Autoroute Rabat - Safi" et "Route de Rabat" situées dans Casablanca (pas la ville de Rabat) |

Remarques :
- La recherche libre renvoie aussi des rues, des quartiers et des arrondissements.
- Sans `accept-language=fr`, les noms sont très longs (français + arabe + tifinagh).
- Nominatim renvoie **latitude puis longitude**.

## 3. OpenRouteService (itinéraire à pied)

- Endpoint (format GeoJSON) : `POST https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson`
- Sans `/geojson`, ORS renvoie un autre format (`routes[0]`) : nous utilisons GeoJSON, comme demandé dans l'issue.
- L'ancienne adresse `api.openrouteservice.org` est dépréciée (arrêt annoncé le 28/09/2026) :
  https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912
- Authentification : en-tête `Authorization: <clé API>`.
- Corps JSON : `{ "coordinates": [[lon, lat], [lon, lat]] }`. **ORS attend longitude puis latitude.**

Test : Maârif (-7.6367005, 33.5836296) → Gare Casa-Port (-7.6140517, 33.5997487), en lon, lat.
Résultat : HTTP 200, 3489.9 m, 2512.7 s (environ 42 min), 47 étapes.

Structure de la réponse (GeoJSON) :

- Racine : `bbox`, `features`, `metadata`, `type`
- `features[0]` : `bbox`, `geometry`, `properties`, `type`
- `features[0].geometry` : de type `LineString`, liste des points `[lon, lat]` du trajet (158 points pour ce test)
- `features[0].properties` : `segments`, `summary`, `warnings`, `way_points`
- `features[0].properties.summary` : `distance` (mètres), `duration` (secondes)
- `features[0].properties.segments[0].steps[]` : `distance`, `duration`, `instruction`, `name`, `type`, `way_points`

Exemple de première étape :

    {"distance":27.5,"duration":19.8,"instruction":"Head northwest","name":"-","type":11,"way_points":[0,2]}

Remarques :
- Les instructions sont en anglais par défaut : vérifier l'option de langue pour le français (#11).
- Les points de `geometry` sont en `[lon, lat]` : à convertir si la bibliothèque de carte attend `{ latitude, longitude }`.
- Test fait avec Node : le comportement depuis le navigateur (Expo web, CORS) n'est pas testé.

## 4. Estimation multimodale et correspondance avec casablancaLines.js

Décision pour #11 :

- ORS (`foot-walking`) donne la distance et la durée **à pied**. Il ne connaît pas les lignes de tramway et de bus.
- Dans `casablancaLines.js` (#5), les arrêts (`stops`) sont des noms sans coordonnées, et `frequencyMin` est la
  fréquence moyenne en minutes aux heures de pointe. On ne peut donc pas chercher l'arrêt le plus proche d'un point.
- `routingService.js` estime la durée par mode :
  1. À pied : la durée donnée par ORS.
  2. Tramway, busway, bus : distance ORS ÷ vitesse moyenne du type + attente moyenne. L'attente est la moitié de la
     moyenne des `frequencyMin` des lignes de ce type.
- Vitesses moyennes (`TRANSIT_SPEEDS_KMH` dans `constants.js`) :
  - tramway : 19 km/h, vitesse commerciale publiée
    ([Urban Transport Magazine, mai 2024](https://urban-transport-magazine.com/en/?p=49820)) ;
  - busway : 18 km/h, hypothèse (site propre comme le tramway) ;
  - bus : 12 km/h, hypothèse (circulation mélangée).
- Ces durées sont des **estimations**, pas des horaires réels : l'interface doit l'indiquer.
- Le choix d'une ligne précise (par nom d'arrêt) se fait dans #22 (`RouteDetailsScreen`).

## 5. Décisions pour les services de routage (#11)

1. **Adresse ORS.** `https://api.heigit.org/openrouteservice` (l'ancienne adresse est dépréciée). Elle est définie
   une seule fois, dans `routingService.js`. `apiClient.js` (#7) reçoit des adresses complètes.
2. **Recherche d'adresses.** Pas d'autocomplétion à chaque frappe sur le serveur public Nominatim.
   `geocodingService.js` protège l'API : 3 caractères minimum, cache de 7 jours (`GEOCODING_CACHE`),
   1 requête par seconde au maximum, `User-Agent` sur mobile. L'écran de recherche (#22) lance la recherche à la
   validation et peut proposer des suggestions locales (recherches récentes, noms d'arrêts).
3. **Ordre des coordonnées.** Dans toute l'app, un point est un objet `{ latitude, longitude }`. La conversion en
   `[longitude, latitude]` se fait seulement dans `routingService.js`.
4. **Langue des instructions.** `routingService.js` demande les étapes en français (`language: 'fr'`).
