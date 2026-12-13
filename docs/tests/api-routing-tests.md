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
  `viewbox=-7.75,33.70,-7.45,33.45` (lon,lat : gauche,haut,droite,bas), `bounded=1`, `accept-language=fr`.
- La zone `viewbox` est une approximation de Casablanca, à valider avec l'équipe.
- En-tête `User-Agent` personnalisé obligatoire (ici : `CasaGo-EMSI-student-project/1.0 (URL du dépôt)`).
- Règles du serveur public : 1 requête/seconde maximum pour toute l'application, User-Agent personnalisé,
  attribution OSM et cache des résultats, **pas d'autocomplétion côté client**.
  Politique : https://operations.osmfoundation.org/policies/nominatim/

Résultats obtenus :

| Recherche | Résultat |
|---|---|
| "Maarif Casablanca" | 2 résultats : arrondissement du Maârif (33.5708072, -7.6282984) et quartier Maârif (33.5836296, -7.6367005) |
| "Gare Casa Port" | 1 résultat : Gare Casa-Port (33.5996196, -7.6141997) |
| "Tour Hassan" (Rabat) | 0 résultat : hors de la zone, `bounded=1` fonctionne |
| "Rabat" | 5 résultats : des rues "Route de Rabat" situées dans Casablanca (pas la ville de Rabat) |

Remarques :
- La recherche libre renvoie aussi des rues, des quartiers et des arrondissements.
- Sans `accept-language=fr`, les noms sont très longs (français + arabe + tifinagh).
- Nominatim renvoie **latitude puis longitude**.

## 3. OpenRouteService (itinéraire à pied)

- Endpoint : `POST https://api.heigit.org/openrouteservice/v2/directions/foot-walking`
- L'ancienne adresse `api.openrouteservice.org` est dépréciée (arrêt annoncé le 28/09/2026) :
  https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912
- Authentification : en-tête `Authorization: <clé API>`.
- Corps JSON : `{ "coordinates": [[lon, lat], [lon, lat]] }`. **ORS attend longitude puis latitude.**

Test : Maârif → Gare Casa-Port. Résultat : HTTP 200, 3479 m, 42 min, 47 étapes.

Structure de la réponse :

- Racine : `bbox`, `metadata`, `routes`
- `routes[0]` : `bbox`, `geometry`, `segments`, `summary`, `warnings`, `way_points`
- `routes[0].summary` : `distance` (mètres), `duration` (secondes)
- `routes[0].segments[0].steps[]` : `distance`, `duration`, `instruction`, `name`, `type`, `way_points`

Exemple de première étape :

    {"distance":27.5,"duration":19.8,"instruction":"Head northwest","name":"-","type":11,"way_points":[0,2]}

Remarques :
- Les instructions sont en anglais par défaut : vérifier l'option de langue pour le français (#11).
- Test fait avec Node : le comportement depuis le navigateur (Expo web, CORS) n'est pas testé.

## 4. Correspondance avec casablancaLines.js

ORS (profil `foot-walking`) ne connaît pas les lignes de tramway ou de bus : il ne donne que le trajet à pied.
La méthode pour rapprocher un trajet des lignes de `casablancaLines.js` sera définie quand l'issue #5 aura fixé
le format des arrêts (par exemple s'ils contiennent des coordonnées).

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
