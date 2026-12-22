# Fiche récapitulative individuelle — Elias Chakroun

**Projet :** CasaGo — Mobilité urbaine intelligente à Casablanca  
**Formation :** 4IIR – Groupe 1, EMSI  
**Rôle dans l'équipe :** données du réseau, écrans Lignes & Arrêts / Favoris, mode hors-ligne  
**Compte GitHub :** [@Yushi5058](https://github.com/Yushi5058)

---

## 1. Mission générale

J'ai été responsable du **référentiel local du réseau de transport de Casablanca**, de la **couche de persistance AsyncStorage**, des **composants UI communs**, puis des **écrans Lignes & Arrêts et Favoris** avec leur fonctionnement **100 % hors-ligne**. J'ai également participé à la **validation des données** du réseau (plans officiels et OpenStreetMap) et aux **revues de PR** de l'équipe.

---

## 2. Tâches réalisées

### Sprint 0 — Base de données locale et stockage

- **Issue #5 / PR #15** : création de `src/data/casablancaLines.js` (Tramway T1–T4, Busway BW1–BW2, lignes Bus) et de `src/services/storageService.js` (wrapper AsyncStorage sécurisé : `getItem`, `setItem`, `removeItem`, `clearKey`, `clearAppStorage`, fallback sur données corrompues).
- Définition des clés de stockage `@casago_*` et des durées de cache dans `src/utils/constants.js`.

### Sprint 0/1 — Composants UI communs

- **Issue #8 / PR #16** : création de `CustomButton`, `CustomInput` et `LoadingSpinner` (design system Atlantic Blue, accessibilité, états chargement/désactivation).

### Sprint 1 — Écran Lignes & Arrêts

- **Issue #12 / PR #17** : création de `LineCard` et de l'écran `LinesStopsScreen` :
  - recherche instantanée tolérante aux accents et à la casse (code de ligne, nom, arrêt) ;
  - filtres par mode de transport (Tous / Tramway / Busway / Bus) ;
  - compteur de résultats, état vide avec réinitialisation ;
  - mise en favori des lignes via étoile.

### Sprint 2 — Favoris hors-ligne

- **Issue #20 / PR #44** :
  - `src/utils/favorites.js` : helpers purs (identifiants composites `line:T1`, `stop:t2:anoual`, `route:...`, validation, migration des anciennes clés, payload versionné) ;
  - `src/context/FavoritesContext.js` : contexte global `routes` / `stops`, `toggleRouteFavorite`, `toggleStopFavorite`, `isRouteFavorite`, `isStopFavorite`, `removeFavorite`, persistance immédiate dans `@casago_favorites` ;
  - `FavoriteItemCard` : carte de favori (trajet, ligne ou arrêt) avec suppression accessible ;
  - `FavoritesScreen` : segments **Trajets** / **Arrêts & Lignes**, compteurs, états vides et appels à l'action ;
  - migration automatique des anciennes clés `@casago_favorite_lines` / `@casago_favorite_routes` ;
  - tests `docs/tests/favorites-test.mjs` (18 assertions).

### Sprint 3 — Validation hors-ligne et ergonomie mobile

- **Issue #27 / PR #46** :
  - bandeau **« Disponible hors-ligne »** sur `FavoritesScreen` avec label d'accessibilité ;
  - `SafeAreaView`, listes en `flex: 1`, gestion du clavier et du défilement sur `FavoritesScreen` et `LinesStopsScreen` ;
  - fiche locale `OfflineLineDetails` dans `RouteDetailsScreen` pour les favoris ligne/arrêt (infos ligne, arrêts principaux, arrêt sélectionné, aucun appel réseau) ;
  - titre d'en-tête dynamique via `params.title` ;
  - intégration de l'implémentation #24 (NetInfo / `OfflineNotice`) et du conseil météo hors-ligne R8 dans `RouteDetailsScreen` ;
  - `docs/tests/offline-responsive-test.mjs` (12 assertions).

### Sprint 3 — Correction des données du réseau (hors-ligne / OpenStreetMap)

- **PR #60** : audit et correction complète de `src/data/casablancaLines.js` :
  - alignement des listes d'arrêts et terminus T1–T4 / BW1–BW2 sur les **plans officiels Casa Tramway / Casa Busway** ;
  - correction des lignes Bus L07, L11, L38, L56 et L97B d'après **OpenStreetMap** (vraies lignes, arrêts complets, longueurs et `stationCount` recalculés) ;
  - attribution ODbL / sources ajoutée en tête du fichier ;
  - validation : `stationCount === stops.length`, terminus cohérents, aucun doublon par ligne.
- **Contribution OpenStreetMap** (changeset [193529579](https://www.openstreetmap.org/changeset/193529579), compte `yushi_61`) : ajout des arrêts manquants T1 (`Technopark` replacé), BW1 (`Jardin Sunday`, `Sidi Maârouf`, `Lahrizi`), BW2 (`Yaacoub Al Mansour`, `Aéropostale`), T3 (`Idriss El Allam`), T4 (`Driss El Harti`, `Attacharouk` → `Zone industrielle`).

### Revues et vie d'équipe

- Relectures et revues constructives des PR de l'équipe (#57, #59, #61), signalement des points à corriger (garde-fous `recents`, libellés de compteurs, cohérence des données) et suivi des réponses sur GitHub.
- Proposition d'une base locale agences / tarifs / abonnements et d'un écran dédié (issues #49 et #53, en cours).

---

## 3. Fichiers créés / modifiés

### Fichiers créés

| Fichier | Rôle |
|---|---|
| `src/data/casablancaLines.js` | Référentiel local des lignes et arrêts de Casablanca |
| `src/services/storageService.js` | Couche de persistance AsyncStorage |
| `src/utils/favorites.js` | Helpers purs des favoris (IDs, migration, payload) |
| `src/context/FavoritesContext.js` | Contexte global des favoris hors-ligne |
| `src/components/transport/LineCard.js` | Carte réutilisable d'une ligne |
| `src/components/transport/FavoriteItemCard.js` | Carte d'un favori (trajet/ligne/arrêt) |
| `src/components/common/CustomButton.js` | Bouton commun |
| `src/components/common/CustomInput.js` | Champs de formulaire communs |
| `src/components/common/LoadingSpinner.js` | Indicateur de chargement |
| `docs/tests/favorites-test.mjs` | Tests des helpers de favoris |
| `docs/tests/offline-responsive-test.mjs` | Vérifications statiques hors-ligne / ergonomie |
| `src/data/agenciesAndPricing.js` | Agences, tarifs et abonnements (issue #49) |
| `src/screens/lines/AgenciesSubscriptionsScreen.js` | Écran Agences / Tarifs / Abonnements (issue #53) |
| `docs/tests/agencies-pricing-test.mjs` | Tests de la base agences/tarifs |
| `docs/tests/agencies-screen-test.mjs` | Vérifications de l'écran agences/tarifs |

### Fichiers modifiés

- `src/screens/lines/LinesStopsScreen.js` (recherche, filtres, favoris, ergonomie, bannière agences/tarifs) ;
- `src/screens/favorites/FavoritesScreen.js` (favoris, bandeau hors-ligne, états vides) ;
- `src/screens/details/RouteDetailsScreen.js` (fiche ligne locale, titre dynamique, étoile favori, mode hors-ligne R8) ;
- `src/screens/profile/ProfileScreen.js` (compteurs reliés aux favoris, infos pratiques) ;
- `src/navigation/MainTabNavigator.js` (écran Agences & Tarifs) ;
- `src/utils/constants.js` (clés `@casago_*`).

---

## 4. Pull Requests et commits

| PR | Titre | Issue | État |
|---|---|---|---|
| #15 | feat(data): dataset des lignes de Casablanca et wrapper AsyncStorage | #5 | Mergée |
| #16 | feat(ui): composants communs CustomButton, CustomInput et LoadingSpinner | #8 | Mergée |
| #17 | feat(lines): LineCard et écran Lignes & Arrêts avec recherche et filtres | #12 | Mergée |
| #44 | feat(favorites): FavoritesContext, FavoriteItemCard et écran favoris hors-ligne | #20 | Mergée |
| #46 | feat(offline): bandeau hors-ligne, fiche ligne locale et ergonomie mobile | #27 | Mergée |
| #60 | fix(data): corriger les lignes et arrêts de casablancaLines.js (officiel + OSM) | #43 | Mergée |
| — | Base agences/tarifs et écran Agences, tarifs & abonnements | #49 / #53 | En cours |

**Commits principaux :**

- `e73492c` — `feat(data): dataset des lignes de Casablanca et wrapper AsyncStorage`
- `bbb49f8` — `feat(ui): composants communs CustomButton, CustomInput et LoadingSpinner`
- `b3ec5b2` — `feat(lines): LineCard et ecran Lignes & Arrets avec recherche et filtres`
- `b966dbf` — `feat(favorites): FavoritesContext, FavoriteItemCard et ecran favoris hors-ligne`
- `4f7b6be` — `feat(offline): bandeau hors-ligne, fiche ligne locale et ergonomie mobile (#27)`
- `fbecbfc` — `feat(offline): integrate global OfflineNotice and R8 advice in RouteDetails (#27)`
- `630e3a9` — `fix(data): corriger les lignes et arrêts de Casablanca (officiel + OSM)`

---

## 5. Compétences mobilisées

- **React Native / Expo (JavaScript)** : composants fonctionnels, hooks, styles `StyleSheet`, `SafeAreaView`, `FlatList` / `ScrollView`, accessibilité (`accessibilityRole`, `accessibilityLabel`).
- **Gestion d'état** : React Context (`FavoritesContext`), persistance et synchronisation de l'état avec AsyncStorage.
- **Mode hors-ligne** : conception offline-first, migration de données locales, fallback météo, intégration NetInfo.
- **Structuration de données** : conception d'un référentiel de transport, identifiants composites, validation et migration de formats versionnés.
- **Qualité des données** : croisement de sources officielles et OpenStreetMap, contribution OSM (changeset documenté, tags `public_transport=platform`, relations de lignes), licence ODbL.
- **Tests et vérifications** : scripts Node.js d'assertions (helpers purs + vérifications statiques d'écrans), `git diff --check`, parsing Babel des fichiers JSX.
- **UI/UX mobile** : hiérarchie visuelle Atlantic Blue, états vides, responsive petits/grands écrans, gestion clavier et défilement.
- **Travail collaboratif** : Git / GitHub (branches par issue, PR avec `Closes #N`, revues de code, résolution de conflits, Conventional Commits).

---

## 6. Bilan personnel

Ces sprints m'ont permis de consolider une démarche **offline-first** et rigoureuse sur la donnée : une application de mobilité n'est utile que si ses données de réseau sont justes et disponibles sans connexion. La correction complète des lignes et la contribution OpenStreetMap ont été les étapes les plus formatrices, car elles ont demandé de croiser plusieurs sources, de vérifier les noms d'arrêts et de documenter chaque modification pour l'équipe et pour la communauté OSM.
