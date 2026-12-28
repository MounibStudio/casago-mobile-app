# Fiche récapitulative individuelle — Mounib Afailal

**Projet :** CasaGo — Mobilité urbaine intelligente à Casablanca  
**Formation :** 4IIR – Groupe 1, EMSI  
**Rôle dans l'équipe :** Responsable du groupe, architecture & navigation, authentification, profil, géolocalisation GPS et tests  
**Compte GitHub :** [@MounibStudio](https://github.com/MounibStudio)

---

## 1. Mission générale

En tant que responsable du groupe, j'ai assuré la coordination de l'équipe, la gestion du dépôt GitHub (répartition des issues, relecture et validation des Pull Requests, résolution des conflits et comptes-rendus de réunion).  
Sur le plan technique, j'ai mis en place la structure initiale du projet Expo, le thème visuel, la navigation complète entre les écrans, l'authentification locale, l'écran Profil, le service GPS (*Ma position*), la suite de tests unitaires et la simplification finale du code pour la soutenance.

---

## 2. Tâches réalisées

### Initialisation & Sprint 0 — Architecture, thème et navigation

- **Initialisation du projet (`#1`, commit `5ec2b9a`) :** création du dépôt Expo CasaGo, configuration de `.env.example`, `.gitignore`, `README.md` et de l'arborescence de base (`src/` et `docs/`).
- **Thème & Navigation (`#2`, PR `#13`) :** création du design system (`src/theme/colors.js`, `spacing.js`, `typography.js`) et du squelette React Navigation (`RootNavigator`, `AuthNavigator`, `MainTabNavigator`) reliant les 8 écrans de l'application.
- **Suivi d'équipe (`#6`, PR `#19`) :** rédaction du compte-rendu de réunion `docs/meetings/CR-S01.md`.

### Sprint 1 — Authentification locale et écran Profil (`#9`, PR `#37`)

- `authService.js` et `AuthContext.js` : inscription, connexion, persistance de session locale avec `AsyncStorage` et déconnexion.
- `validators.js` : validation des formulaires (nom, e-mail, mot de passe).
- Écrans `LoginScreen.js`, `RegisterScreen.js` et `ProfileScreen.js`, ainsi que les composants communs `AuthLayout.js`, `CustomButton.js` et `CustomInput.js`.

### Sprint 2 & Sprint 3 — Intégration et suivi d'avancement

- **Intégration (`#23`, PR `#57`) :** liaison des statistiques du Profil (*Favoris*, *Lignes / Arrêts*) avec `FavoritesContext`, ouverture correcte de la fiche d'une ligne depuis `RouteDetailsScreen` et titre dynamique de l'écran.
- **Finition Profil & recherches récentes (`#25`, PR `#61`) :** filtrage des recherches récentes invalides au chargement dans `SearchRouteScreen`, mise à jour du libellé *Lignes / Arrêts* et rédaction de `docs/meetings/CR-S02-S03.md`.

### Sprint 4 — Géolocalisation GPS et préférence de trajet

- **Service GPS & préférence (`#50`, PR `#66`) :**
  - `locationService.js` et `locationHelpers.js` : récupération de la position GPS via `expo-location` avec contrôle de la zone géographique de Casablanca ;
  - `GpsLocationButton.js` : bouton réutilisable *« Ma position »* ;
  - ajout du choix du **critère de trajet préféré** (*Plus pertinent*, *Moins cher*, *Plus rapide*) sur `ProfileScreen.js` et tests dans `docs/tests/location-preferences-test.mjs`.
- **Intégration Recherche (`#54`, PR `#75`) :** branchement de `GpsLocationButton` dans le champ Départ de `SearchRouteScreen.js`, ajustement de la zone Ouest de Casablanca (Busway BW2) et ajout des permissions de localisation dans `app.json`.

### Sprint 5 — Tests unifiés, documentation finale et simplification

- **Unification des tests (PR `#74`) :** regroupement des anciens scripts dispersés dans un unique fichier hors-ligne `docs/tests/casago-test.mjs` lancé avec `npm test`.
- **Livrables finaux (`#32`, `CR-S03-S04`, L4) :** rédaction du compte-rendu final `docs/meetings/CR-S03-S04.md`, du rapport de tests `docs/RAPPORT_TESTS.md` et de la présente fiche récapitulative.
- **Branche de test et simplification (`refactor/simplify-app`) :** allègement de la base de code pour la soutenance (retrait des animations/hooks hors cours, regroupement des styles en bas de chaque fichier dans `StyleSheet.create` et ajout de commentaires en français) sans perte de fonctionnalités.

---

## 3. Fichiers principaux créés ou modifiés

| Fichier | Rôle |
|---|---|
| `App.js` et `src/navigation/` | Point d'entrée et navigation (Auth Stack + Bottom Tabs) |
| `src/theme/` | Palette de couleurs (`colors.js`), espacements et typographie |
| `src/context/AuthContext.js` | Gestion globale de l'utilisateur connecté et de la session |
| `src/services/authService.js` | Inscription, connexion et stockage local du compte |
| `src/services/locationService.js` | Permissions et position GPS via `expo-location` |
| `src/utils/locationHelpers.js` | Zone Casablanca et normalisation des préférences utilisateur |
| `src/utils/validators.js` | Validation des champs de formulaire |
| `src/screens/auth/LoginScreen.js` & `RegisterScreen.js` | Écrans de connexion et d'inscription |
| `src/screens/profile/ProfileScreen.js` | Profil, préférences de transport/critère, cache et déconnexion |
| `src/components/transport/GpsLocationButton.js` | Bouton GPS dans la recherche d'itinéraire |
| `docs/tests/casago-test.mjs` | Suite unique de 7 tests unitaires (`npm test`) |
| `docs/meetings/` & `docs/RAPPORT_TESTS.md` | Comptes-rendus (`CR-S01`, `CR-S02-S03`, `CR-S03-S04`) et rapport de tests (L4) |

---

## 4. Pull Requests principales

| PR | Sujet | Issue | État |
|---|---|---|---|
| `#13` | Thème global et squelette React Navigation | `#2` | Mergée |
| `#19` | Compte-rendu de réunion `CR-S01` | `#6` | Mergée |
| `#37` | Authentification locale, `AuthContext` et Profil/Auth | `#9` | Mergée |
| `#57` | Liaison favoris Profil et intégration Sprint 2 | `#23` | Mergée |
| `#61` | Filtrage recherches récentes et finition Profil | `#25` | Mergée |
| `#66` | Service `expo-location`, `GpsLocationButton` et critère préféré | `#50` | Mergée |
| `#74` | Unification des tests dans `casago-test.mjs` | — | Mergée |
| `#75` | Intégration bouton GPS dans `SearchRouteScreen` | `#54` | Mergée |

---

## 5. Compétences mobilisées

- **React Native & Navigation :** composants fonctionnels, `StyleSheet.create`, `Stack` et `BottomTabs`, passage de paramètres entre écrans.
- **Gestion d'état & stockage :** `useState`, `useEffect`, `useContext` (`AuthContext`), persistance locale avec `AsyncStorage`.
- **Services & matériel :** géolocalisation avec `expo-location` et gestion des permissions dans `app.json`.
- **Tests & qualité :** écriture d'assertions Node.js (`node:assert/strict`) exécutables hors-ligne via `npm test`.
- **Gestion de projet Git/GitHub :** branches par issue, revues de code, résolution de conflits et animation des réunions d'équipe.

---

## 6. Difficultés rencontrées

- **Coordination GitHub et conflits :** au début des Sprints 2 et 3, plusieurs branches modifiaient les mêmes écrans en parallèle. La mise en place de Pull Requests en *Draft*, de relectures systématiques avant fusion et d'un ordre clair entre tâches dépendantes a permis de supprimer les blocages.
- **Lisibilité du code pour la soutenance :** l'application ayant accumulé beaucoup d'effets visuels et de hooks avancés, une passe de simplification dédiée sur une branche de test (`refactor/simplify-app`) a été nécessaire pour que chaque membre maîtrise l'ensemble du code présenté.
