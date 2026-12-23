# Fiche récapitulative individuelle — Kamal Ballage

**Projet :** CasaGo — Mobilité urbaine intelligente à Casablanca  
**Formation :** 4IIR – Groupe 1, EMSI  
**Rôle dans l'équipe :** recherche d'adresses, calcul d'itinéraires, écrans Recherche et Détails du trajet  
**Compte GitHub :** [@Knizmo](https://github.com/Knizmo)

---

## 1. Mission générale

J'ai été responsable de la partie **itinéraire** de CasaGo : trouver une adresse à Casablanca, calculer un trajet, comparer les moyens de transport et afficher la feuille de route. J'ai travaillé sur les services qui appellent les API, sur les coordonnées GPS des arrêts et sur les deux écrans qui affichent le résultat.

---

## 2. Tâches réalisées

### Sprint 0 — Test des API (issue #4, PR #14)

- Test de **Nominatim** (recherche d'adresses) et d'**OpenRouteService** (calcul d'itinéraire) avec des scripts Node.js.
- Documentation des paramètres, des réponses et des limites dans `docs/tests/api-routing-tests.md`.

### Sprint 1 — Services et gestion des erreurs (issue #11, PR #41)

- `geocodingService.js` : recherche d'adresses limitée à Casablanca, 3 caractères minimum, cache de 7 jours et une requête par seconde au maximum.
- `routingService.js` : trajet à pied avec distance, durée et étapes en français.
- `ErrorBanner.js` : message d'erreur avec bouton « Réessayer ».

### Sprint 2 — Écrans Recherche et Détails (issue #22, PR #45)

- `SearchRouteScreen` : champs Départ et Arrivée, suggestions locales, inversion, validation et historique des 10 dernières recherches.
- `RouteDetailsScreen` : récapitulatif, durée par mode, conseil météo et étapes.
- `RouteStepItem` : une étape du trajet avec son icône.

### Sprint 3 — Favoris et coordonnées des arrêts

- **Issue #26, PR #58** : bouton étoile pour enregistrer ou retirer un trajet favori, et vérification des erreurs réseau et du délai de 8 secondes.
- **Issue #43, PR #59** : `stopCoordinates.js`, avec les coordonnées GPS des **334 arrêts** du réseau, d'après OpenStreetMap, et la recherche de l'arrêt le plus proche.

### Sprint 3.5 — Calcul multi-mode et comparateur

- **Issue #48, PR #70** :
  - vrai trajet en voiture et estimation du prix en Petit Taxi, avec tarif de nuit ;
  - trajet Tramway, Busway ou Bus en 3 étapes : marche, transport, marche ;
  - liste unique de toutes les options et cache de 24 heures par mode.
- **Issue #51, PR #72** :
  - `TripOptionCard` : carte d'un trajet avec durée, prix et badges ;
  - tri (plus pertinent, moins cher, plus rapide) selon la préférence du profil ;
  - filtres : budget maximum, sans longue marche, sans taxi ;
  - changement de mode, avec mise à jour de la carte et des étapes.

---

## 3. Fichiers créés et modifiés

### Fichiers créés

| Fichier | Rôle |
|---|---|
| `src/services/geocodingService.js` | Recherche d'adresses avec Nominatim |
| `src/services/routingService.js` | Calcul des trajets, prix et cache |
| `src/data/stopCoordinates.js` | Coordonnées GPS des arrêts et arrêt le plus proche |
| `src/components/common/ErrorBanner.js` | Message d'erreur avec « Réessayer » |
| `src/components/transport/RouteStepItem.js` | Une étape de la feuille de route |
| `src/components/transport/TripOptionCard.js` | Carte d'une option de trajet |
| `docs/tests/api-routing-tests.md` | Documentation et résultats des tests d'API |
| `docs/tests/nominatim-test.mjs` | Script de test Nominatim |
| `docs/tests/ors-test.mjs` | Script de test OpenRouteService |

### Fichiers modifiés

- `src/screens/search/SearchRouteScreen.js` : écran complet à partir du squelette de départ ;
- `src/screens/details/RouteDetailsScreen.js` : écran du trajet, favoris, arrêts proches et comparateur ;
- `src/utils/constants.js` : vitesses des transports, tarifs et réglages de la marche ;
- `src/components/common/index.js` : export d'`ErrorBanner`.

---

## 4. Pull Requests et commits

| PR | Sujet | Issue | État |
|---|---|---|---|
| #14 | Tests Nominatim et OpenRouteService | #4 | Mergée |
| #41 | Services de géocodage et d'itinéraire, ErrorBanner | #11 | Mergée |
| #45 | Recherche d'itinéraire et détails du trajet | #22 | Mergée |
| #58 | Favoris depuis les détails et gestion des erreurs | #26 | Mergée |
| #59 | Coordonnées GPS des arrêts | #43 | Mergée |
| #70 | Calcul multi-mode, Petit Taxi et Tram/Bus | #48 | Mergée |
| #72 | Comparateur de trajets, tri et filtres | #51 | Mergée |

**Commits principaux :**

- `ff20436` — `test(routing): ajout du test Nominatim (viewbox Casablanca, User-Agent)`
- `6a041ec` — `feat(routing): geocodingService (Nominatim Casablanca, 3 caractères, cache 7 j, 1 requête/s)`
- `fd4e1e9` — `feat(routing): routingService (ORS foot-walking, étapes en français, durée estimée par mode)`
- `dba4c18` — `feat(search): écran de recherche d'itinéraire (suggestions locales avec type de transport, historique, validation)`
- `7f5523d` — `feat(details): écran de détails du trajet (récapitulatif, durées par mode, conseil météo, étapes, arrêts)`
- `c92db46` — `feat(details): bouton étoile Ajouter / Retirer des favoris relié à FavoritesContext (#26)`
- `6c438a5` — `feat(data): coordonnées GPS des arrêts (clé lineId:stopName) + getStopCoordinates et findNearestStop (#43)`
- `5143eab` — `feat(routing): trajet Tram/Busway/Bus en 3 étapes via findNearestStop (#48)`
- `6ab1fd4` — `feat(routing): liste unifiée des options de trajet et cache par mode (#48)`
- `d9d31ec` — `feat(details): comparer les trajets et changer de mode (#51)`
- `8f0cd3a` — `feat(details): tri par critère et filtres budget, marche, taxi (#51)`

---

## 5. Compétences mobilisées

- **React Native / Expo** : composants, props, `useState`, `useEffect`, navigation entre écrans et styles `StyleSheet`.
- **API REST** : appels asynchrones avec `async` / `await`, clé API dans `.env`, gestion des erreurs.
- **Stockage local** : cache et historique avec AsyncStorage.
- **Données géographiques** : coordonnées GPS, format GeoJSON, distance entre deux points, OpenStreetMap et licence ODbL.
- **JavaScript** : `map`, `filter`, `sort`, `slice`, fonctions courtes et réutilisables.
- **Git / GitHub** : une branche par issue, Pull Requests vers `develop` et Conventional Commits.

---

## 6. Difficultés rencontrées

- **Limite de Nominatim** : le serveur public n'autorise pas une requête à chaque lettre tapée. J'ai utilisé des suggestions locales, et la recherche en ligne se fait seulement à la validation.
- **Arrêts avec le même nom** : un même nom peut exister sur plusieurs lignes. Avec Elias, nous avons choisi une clé composée de la ligne et de l'arrêt, par exemple `T2:Anoual`.
- **Coordonnées manquantes** : au départ, seulement 118 arrêts sur 157 avaient des coordonnées. Après la correction des lignes par Elias, les 334 arrêts sont renseignés.

### Limites connues

- Les trajets en transport en commun sont directs, sans correspondance.
- Les durées et le prix du Petit Taxi sont des estimations.

---

## 7. Bilan personnel

Ce projet m'a appris comment une application mobile demande des données à une API, les transforme et les affiche à l'écran. La partie la plus intéressante a été le calcul des trajets en tramway, busway et bus, parce qu'il réunit les coordonnées des arrêts, les distances, les durées et les prix. J'ai aussi appris à travailler en équipe sur GitHub : mon travail dépendait des données d'Elias, du classement d'Oualaeddine et de l'intégration de Mounib.
