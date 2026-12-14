# Compte-rendu de réunion — Semaine 1 (CR-S01)

- **Projet :** CasaGo — Mobilité urbaine intelligente à Casablanca (4IIR – G1, EMSI)
- **Sprint :** Sprint 0 — Cadrage, socle technique & validation des APIs
- **Issue associée :** `#6`
- **Date :** 14 décembre 2026
- **Animateur / Responsable :** Mounib Afailal (`MounibStudio`)
- **Membres présents :**
  - Mounib Afailal (`MounibStudio`)
  - Oualaeddine Ejjed (`Oualaeddineejj`)
  - Kamal Ballage (`Knizmo`)
  - Elias Chakroun (`Yushi5058`)

---

## 1. Ordre du jour
1. Validation finale du Cahier des Charges (Livrable 1) et du périmètre V1.
2. Mise en place de l'organisation GitHub (Issues, branches `main` / `develop` / `feature/*`, Pull Requests).
3. Bilan des réalisations du Sprint 0 par chacun des 4 membres.
4. Points techniques relevés lors de l'intégration sur `develop`.
5. Planification et priorités du Sprint 1.

---

## 2. Décisions prises & Répartition des périmètres (25 % chacun)
Le groupe a validé la répartition équilibrée suivante :
- **Mounib Afailal (`MounibStudio`) :** Architecture globale, thème (`src/theme/`), navigation imbriquée (`RootNavigator`, `AuthNavigator`, `MainTabNavigator`), authentification locale (`AuthContext`, `authService`, `validators`), écrans `LoginScreen`, `RegisterScreen`, `ProfileScreen`, coordination et comptes-rendus.
- **Oualaeddine Ejjed (`Oualaeddineejj`) :** API météo Open-Meteo, client HTTP `apiClient.js`, `WeatherContext` avec cache local 6h, moteur de recommandation `recommendationEngine.js` (R1–R8), `formatters.js`, composants `WeatherRecommendationCard`, `OfflineNotice`, et écran `HomeScreen`.
- **Kamal Ballage (`Knizmo`) :** APIs Nominatim & OpenRouteService, `geocodingService.js`, `routingService.js`, `ErrorBanner`, `RouteStepItem`, historique de recherche, et écrans `SearchRouteScreen` et `RouteDetailsScreen`.
- **Elias Chakroun (`Yushi5058`) :** Référentiel `casablancaLines.js`, couche `storageService.js` (`AsyncStorage`), `FavoritesContext`, composants communs (`CustomButton`, `CustomInput`, `LoadingSpinner`), `LineCard`, `FavoriteItemCard`, et écrans `LinesStopsScreen` et `FavoritesScreen`.

**Règles GitHub adoptées :**
- Aucun push direct de fonctionnalités sur `main` ; intégration via Pull Requests vers `develop` (revues par le responsable avant merge).
- Format *Conventional Commits* (`feat(...)`, `fix(...)`, `docs(...)`, `chore(...)`).
- `.env` ignoré dans `.gitignore` ; utilisation du modèle `.env.example` avec `EXPO_PUBLIC_ORS_API_KEY`.

---

## 3. Bilan d'avancement du Sprint 0

| Issue | Responsable | Tâche | Statut |
|---|---|---|---|
| `#1` | Mounib Afailal | Initialisation Expo (`template blank` JS), dépendances socles, arborescence `src/`, branches `main`/`develop` | Terminée |
| `#2` | Mounib Afailal | Thème global (`src/theme/`) et squelette React Navigation (8 écrans + Tabs + Stacks) | Terminée (PR `#13`) |
| `#3` | Oualaeddine Ejjed | Test Open-Meteo Casablanca, `recommendationEngine.js` (33/33 tests validés) et `formatters.js` | Terminée (PR `#18`) |
| `#4` | Kamal Ballage | Tests Nominatim & OpenRouteService (`docs/tests/api-routing-tests.md`, scripts `.mjs`) | Terminée (PR `#14`) |
| `#5` | Elias Chakroun | Dataset `casablancaLines.js` (11 lignes, 157 arrêts), `constants.js`, `storageService.js` | Terminée (PR `#15`) |
| `#8` | Elias Chakroun | Composants UI communs (`CustomButton`, `CustomInput`, `LoadingSpinner`) *(avance Sprint 1)* | Terminée (PR `#16`) |
| `#12` | Elias Chakroun | `LineCard.js` et écran `LinesStopsScreen.js` *(avance Sprint 1)* | Terminée (PR `#17`) |

---

## 4. Points techniques & correctifs réalisés
- **Correction UI & accessibilité Web (`LinesStopsScreen.js` / `LineCard.js`) :** correction de l'étirement/écrasement du `ScrollView` horizontal des filtres (`flexGrow: 0, flexShrink: 0`) et séparation des deux `<Pressable>` dans `LineCard` pour éviter l'imbrication de boutons sur React Native Web.
- **Précision moteur météo (`recommendationEngine.js`) :** seuil de précipitation ajusté à `< 0.1` pour R5–R7, prise en compte du brouillard (codes WMO `45`/`48`) et cas `DEFAULT` sécurisé.
- **Clarification routage multimodal (issue `#4`) :** OpenRouteService `foot-walking` fournit le trajet et la distance de référence ; la suggestion de lignes Tram/Busway sera associée localement via `casablancaLines.js`.

---

## 5. Objectifs de la semaine suivante (Sprint 1)
1. **Oualaeddine (`#7` — prioritaire) :** livrer `src/services/apiClient.js` (Axios + `timeout: 8000` + intercepteur d'erreurs) afin de débloquer `#10` et `#11`, puis implémenter `#10` (`weatherService.js` + `WeatherContext.js`).
2. **Mounib (`#9`) :** implémenter `validators.js`, `authService.js`, `AuthContext.js`, `LoginScreen`, `RegisterScreen` et `ProfileScreen`.
3. **Kamal (`#11`) :** implémenter `ErrorBanner.js`, `geocodingService.js` et `routingService.js` (en s'appuyant sur `apiClient.js`).
4. **Elias :** préparer l'avance sur le module Favoris hors-ligne (`FavoritesContext` + `FavoritesScreen`) pour le Sprint 2 et participer aux revues de PR.
5. **Suivi GitHub :** vérifier la mise à jour du tableau Kanban (GitHub Projects) et le suivi des commits individuels avant le prochain point hebdomadaire (`CR-S02`).
