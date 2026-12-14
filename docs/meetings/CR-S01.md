# Compte-rendu de réunion — Bilan Sprint 0 & Sprint 1 (CR-S01)

- **Projet :** CasaGo — Mobilité urbaine intelligente à Casablanca (4IIR – Groupe 1, EMSI)
- **Date :** 14 décembre 2026
- **Responsable du groupe :** Mounib Afailal (`MounibStudio`)
- **Membres présents :**
  - Mounib Afailal (`MounibStudio`)
  - Oualaeddine Ejjed (`Oualaeddineejj`)
  - Kamal Ballage (`Knizmo`)
  - Elias Chakroun (`Yushi5058`)

---

## 1. Objectif de la réunion
Faire le point complet après la fin des **Sprints 0 et 1**, vérifier l'intégration du code de chaque membre sur `develop` et préparer le premier bilan d'avancement à transmettre à notre encadrante.

---

## 2. Organisation de l'équipe et règles GitHub
Pour travailler sans conflits et garder une répartition équitable (25 % chacun), nous avons découpé le projet par modules indépendants :
- **Mounib :** initialisation du projet, thème & navigation globale, authentification locale (`AuthContext`), écrans Connexion / Inscription / Profil, gestion des PRs et comptes-rendus.
- **Oualaeddine :** client HTTP Axios (`apiClient`), API Open-Meteo (`weatherService`, `WeatherContext` avec cache 6h), moteur de recommandation R1–R8, formatage des unités et améliorations UI/UX.
- **Kamal :** tests et services cartographiques (Nominatim & OpenRouteService), gestion d'erreurs (`ErrorBanner`), futurs écrans Recherche & Détails d'un trajet.
- **Elias :** référentiel local des lignes de Casablanca (`casablancaLines.js`), couche `AsyncStorage` (`storageService`), composants UI communs, écran Lignes & Arrêts et futur écran Favoris.

**Fonctionnement GitHub :**
- Toutes les tâches sont suivies via des **Issues** classées par Sprint (Milestones Sprint 0 à Sprint 5).
- Chaque tâche se fait sur une branche dédiée puis est relue et fusionnée dans `develop` via une **Pull Request** (`main` reste réservée aux versions stables).

---

## 3. Travail réalisé et validé (Sprint 0 + Sprint 1 : 12 / 12 issues terminées)

### Sprint 0 — Cadrage, socle technique & tests APIs (`#1` à `#6`)
- **`#1` (Mounib) :** création du projet Expo (JavaScript pur, sans TypeScript), installation des bibliothèques de base, arborescence `src/` et `docs/`, configuration `.gitignore` / `.env.example`, mise en place de `main` et `develop`.
- **`#2` (Mounib) :** création du thème global (`src/theme/`) et de la navigation imbriquée (`RootNavigator`, `AuthNavigator`, `MainTabNavigator` avec 5 onglets et 8 écrans).
- **`#3` (Oualaeddine) :** test réel d'Open-Meteo pour Casablanca, moteur de recommandation R1–R8 (`recommendationEngine.js`) et formatters (`formatters.js`), validés par **33 tests automatiques**.
- **`#4` (Kamal) :** tests des APIs Nominatim et OpenRouteService avec scripts de vérification et document d'analyse (`docs/tests/api-routing-tests.md`).
- **`#5` (Elias) :** base locale des **11 lignes de Casablanca** (T1–T4, BW1–BW2, 5 bus = 157 arrêts) et wrapper sécurisé `storageService.js` autour d'`AsyncStorage`.
- **`#6` (Mounib) :** rédaction du suivi et compte-rendu.

### Sprint 1 — Briques socles, services & premiers écrans (`#7` à `#12`)
- **`#7` (Oualaeddine) :** client HTTP centralisé `apiClient.js` avec Axios (`timeout: 8000` ms) et normalisation des erreurs réseau/HTTP en français (**19 tests réussis**).
- **`#8` (Elias) :** composants UI réutilisables (`CustomButton`, `CustomInput` avec affichage/masquage du mot de passe, `LoadingSpinner`).
- **`#9` (Mounib) :** validation des formulaires (`validators.js`), service d'authentification locale (`authService.js`), `AuthContext` avec reconnexion automatique au démarrage et préservation des favoris à la déconnexion, écrans `LoginScreen`, `RegisterScreen` et `ProfileScreen`.
- **`#10` (Oualaeddine) :** `weatherService.js`, `weatherState.js` et `WeatherContext.js` (appel réel Open-Meteo + cache local de 6h dans `AsyncStorage`, **30 tests réussis**).
- **`#11` (Kamal) :** `geocodingService.js` (Nominatim restreint à Casablanca, cache 7 jours, 1 req/s), `routingService.js` (OpenRouteService `foot-walking` + durées estimées par mode) et composant `ErrorBanner.js`.
- **`#12` (Elias) :** `LineCard.js` et écran `LinesStopsScreen.js` (recherche instantanée, filtres par mode et favoris enregistrés localement).
- **Améliorations transverses intégrées :** correction du layout des filtres et boutons imbriqués sur Web (`LinesStopsScreen` / `LineCard`) et refonte UI/UX v2 (barre d'onglets flottante, animations d'apparition, cartes profil et écrans Auth modernisés).

---

## 4. Point d'attention relevé pour l'encadrante
- **Stockage des comptes utilisateurs (`@casago_users_db`) :** conformément au Cahier des Charges V1 et au caractère optionnel du stockage distant, les comptes sont actuellement stockés localement dans `AsyncStorage`. Nous souhaitons demander l'avis de l'encadrante : faut-il conserver ce fonctionnement local pour la V1 ou basculer vers une base distante (type Firebase Auth) afin de permettre la connexion multi-appareils et le suivi des inscrits ?

---

## 5. Prochaines étapes (Sprint 2)
- **Elias (`#20`) :** `FavoritesContext.js`, `FavoriteItemCard.js` et écran `FavoritesScreen.js`.
- **Oualaeddine (`#21`) :** `WeatherRecommendationCard.js` et écran `HomeScreen.js`.
- **Kamal (`#22`) :** `RouteStepItem.js`, `SearchRouteScreen.js` et `RouteDetailsScreen.js`.
- **Mounib (`#23`) :** intégration finale des Contextes dans `App.js`, revues des Pull Requests et compte-rendu suivant.
