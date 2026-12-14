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

## 4. Correspondance avec casablancaLines.js (estimation multimodale)

Proposition à valider avec l'équipe (Mounib, Elias) :

- ORS (profil `foot-walking`) ne donne que le trajet **à pied** : distance et durée. Il ne connaît pas les lignes de
  tramway et de bus.
- `casablancaLines.js` (#5) fournit pour chaque ligne : code, nom, type, couleur, terminus, fréquence et arrêts principaux.
- Estimation de la durée par mode, dans `routingService.js` (#11) :
  1. À pied : la durée donnée par ORS.
  2. Tramway, busway, bus : durée = distance ÷ vitesse moyenne du type de ligne + temps d'attente estimé à partir de la
     fréquence de la ligne (par exemple la moitié de l'intervalle). La distance à pied donnée par ORS sert d'approximation.
  3. La ligne proposée est celle dont les arrêts principaux sont les plus proches du départ et de l'arrivée.
- Pour que l'étape 3 soit possible, les arrêts de `casablancaLines.js` doivent avoir des coordonnées (latitude, longitude),
  et le format de `frequency` doit être précisé (en minutes ?). À demander à Elias (#5).
- Les vitesses moyennes par type de ligne ne sont définies dans aucune issue : à décider ensemble et à ranger dans
  `constants.js` (#5).
- Ces durées sont des **estimations**, pas des horaires réels : à indiquer dans l'interface.

## 5. Points à valider avec l'équipe

Propositions à discuter avec Mounib, Oualaeddine et Elias :

1. **Adresse de base ORS (#7).** Utiliser `https://api.heigit.org/openrouteservice` (l'ancienne adresse est dépréciée).
   L'app appelle trois services sur trois adresses (Open-Meteo, Nominatim, ORS) : `apiClient.js` doit accepter des
   adresses complètes, et les adresses de base doivent être regroupées dans un seul fichier de constantes.
2. **Recherche d'adresses (#11).** L'autocomplétion à chaque frappe n'est pas autorisée sur le serveur public Nominatim
   (1 requête/seconde pour toute l'application). Proposition : lancer la recherche à la validation (bouton ou touche
   Entrée), avec 3 caractères minimum, et mettre les résultats en cache. Améliorations possibles : suggestions locales
   depuis les arrêts de `casablancaLines.js`, ou géocodage d'ORS conçu pour l'autocomplétion (quota gratuit de
   1000 requêtes/jour et 100/minute, non testé).
3. **Ordre des coordonnées.** Nominatim : latitude puis longitude. ORS : longitude puis latitude. Proposition : dans toute
   l'app, représenter un point par un objet `{ latitude, longitude }` et ne convertir en `[longitude, latitude]`
   qu'à l'intérieur de `routingService.js`.
