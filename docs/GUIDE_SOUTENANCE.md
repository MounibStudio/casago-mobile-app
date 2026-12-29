# Guide de soutenance — CasaGo

Ce guide explique le code de la branche `refactor/soutenance-simple-code`.
Quand une notion ne figure pas dans les supports de cours, elle est signalée **hors TP**.

## 1. L'application en 30 secondes

CasaGo aide à se déplacer à Casablanca. L'utilisateur se connecte, voit la météo et un conseil de transport, cherche un itinéraire, compare les trajets (marche, taxi, tramway, busway, bus), consulte les lignes et garde ses favoris. Une partie reste disponible sans Internet.

## 2. Architecture

```
App.js                 les 3 contextes + la navigation
└─ src/
   ├─ navigation/      quel écran afficher
   ├─ screens/         les écrans
   ├─ components/      les morceaux d'interface réutilisables
   ├─ context/         les données partagées : utilisateur, météo, favoris
   ├─ services/        les accès extérieurs : API, GPS, stockage
   ├─ utils/           les calculs, sans React
   ├─ data/            lignes, arrêts, agences et tarifs (données locales)
   └─ theme/           couleurs, espacements, textes
```

**Phrase à retenir :** « Un écran affiche, un contexte partage, un service va chercher, un utilitaire calcule. »

Exemple, au démarrage : `WeatherContext` → `weatherState` → `weatherService` (API Open-Meteo) → `recommendationEngine` (conseil) → `HomeScreen` (affichage).

## 3. Rôle des fichiers principaux

| Fichier | Rôle |
|---|---|
| `App.js` | Entoure l'application avec les trois Providers et `NavigationContainer` |
| `navigation/RootNavigator.js` | Connecté : les onglets. Sinon : connexion et inscription |
| `navigation/MainTabNavigator.js` | Les 5 onglets ; 4 ont leur propre pile (Stack) |
| `context/AuthContext.js` | Utilisateur connecté, `login`, `register`, `logout` |
| `context/WeatherContext.js` | Météo, conseil et état de la connexion |
| `context/FavoritesContext.js` | Favoris, enregistrés à chaque modification |
| `services/apiClient.js` | Client axios commun : délai de 8 s et erreurs en français |
| `services/weatherService.js` | Météo (Open-Meteo) |
| `services/geocodingService.js` | Adresse → coordonnées GPS (Nominatim) |
| `services/routingService.js` | Trajets à pied et en taxi (OpenRouteService), tramway/busway/bus (calcul local) |
| `services/storageService.js` | Lecture et écriture dans AsyncStorage, et cache |
| `utils/recommendationEngine.js` | Règles météo R1 à R8 |
| `utils/rushHourEngine.js` | Heures de pointe et classement des trajets |
| `utils/routeMapGeometry.js` | Coordonnées GPS → points à dessiner |

## 4. Les fonctionnalités

| Fonctionnalité | Comment ça marche |
|---|---|
| Connexion | `validators.js` vérifie les champs, `authService.js` cherche le compte, `AuthContext` change `userToken`, et `RootNavigator` affiche les onglets |
| Accueil | Lit la météo et les favoris dans les contextes, affiche les 3 favoris les plus récents |
| Recherche | Vérifie la saisie → trouve les coordonnées → calcule les trajets → enregistre l'historique → ouvre Détails |
| Détails | Filtre les trajets, les classe, affiche la carte et la feuille de route |
| Lignes | `filter` sur les données locales, selon le texte et le type |
| Favoris | Une étoile ajoute ou retire, puis on enregistre la liste |
| Profil | Préférences, historique, déconnexion |

## 5. Les algorithmes, étape par étape

### 5.1 Conseil météo — `getRecommendation`

Les règles sont testées de la plus urgente à la moins urgente. **La première vraie gagne**, grâce au `return`.

| Règle | Condition | Conseil |
|---|---|---|
| R1 | Pluie ≥ 2 mm/h, ou code de forte pluie / orage | Tramway / Busway |
| R2 | Pluie ≥ 0,1 mm/h, ou bruine | Tramway / Busway / Bus |
| R3 | Température ≥ 32 °C | Tramway / Busway |
| R4 | Vent ≥ 35 km/h | Tramway / Busway |
| — | Brouillard | Transport en commun |
| R5 | ≥ 15 °C et trajet ≤ 1,5 km | Marche à pied |
| R6 | ≥ 15 °C et trajet > 1,5 km | Tous les transports |
| R7 | < 15 °C et trajet > 1 km | Tramway / Bus |
| R8 | Hors-ligne | Dernière météo de moins de 6 h, sinon la distance |

Une distance invalide est remplacée par 3 km.

### 5.2 Heure de pointe — `getRushHour`

1. Lire le jour et l'heure **à Casablanca** (`Intl`, hors TP).
2. Convertir l'heure en minutes : 7 h 30 → 450.
3. Chercher la période avec `find` : 7 h 30–9 h 30 (fort), 12 h–14 h (moyen), 17 h–19 h 30 (fort).
4. Le week-end est toujours fluide.

C'est une **estimation par horaire**, pas du trafic en temps réel.

### 5.3 Classement des trajets — `rankTripOptions`

0. **Écarter** les trajets inutilisables : mode inconnu, durée invalide, trajet indisponible.
1. **Corriger la durée** : `durée ÷ vitesse`. En heure de pointe, le taxi garde 60 % de sa vitesse : 600 s deviennent 1000 s.
2. **Mettre à la même échelle** : on ne peut pas additionner des secondes et des dirhams. `toScale` donne 0 à la meilleure valeur et 1 à la moins bonne.
3. **Calculer le score** (le plus petit gagne) :

   `score = 0,40 × durée + 0,25 × prix + 0,25 × météo + 0,10 × trafic`

   Un prix inconnu compte comme le plus cher (1).
4. **Donner les badges** : moins cher, plus rapide, plus pertinent. Un prix inconnu n'est jamais « le moins cher ».
5. **Trier** selon le critère choisi. En cas d'égalité, `||` passe au critère suivant.

**Exemple** (sans météo ni trafic) :

| Trajet | Durée | Prix | Durée (0 à 1) | Prix (0 à 1) | Score |
|---|---|---|---|---|---|
| Marche | 3000 s | 0 DH | 1 | 0 | 0,40 |
| Tramway | 1200 s | 6 DH | 0,1 | 0,32 | **0,12** |
| Taxi | 1000 s | 18,5 DH (moyenne 15–22) | 0 | 1 | 0,25 |

Moins cher : marche. Plus rapide : taxi. Plus pertinent : tramway.

### 5.4 Trajet en tramway, busway ou bus — `buildLineTrip`

1. Trouver l'arrêt de la ligne le plus proche du départ, puis de l'arrivée.
2. Refuser la ligne s'il faut marcher plus de 1,5 km, ou si c'est le même arrêt.
3. Prendre les stations entre les deux (`reverse` dans l'autre sens).
4. Additionner les distances entre stations.
5. Temps = attente (moitié de la fréquence) + distance ÷ vitesse, plus la marche.

`getTransitOption` garde le trajet le plus rapide de chaque type. Il n'y a **pas de correspondance** entre deux lignes.

### 5.5 Prix du taxi — `estimateTaxiFare`

`7 DH + distance × 2 à 3 DH/km`, majoré de 50 % entre 21 h et 6 h. C'est une fourchette indicative.

### 5.6 Carte GeoJSON — `buildRouteMapModel`

**GeoJSON** est un format standard : `{ type: 'LineString', coordinates: [[longitude, latitude], ...] }`. Attention, **la longitude vient en premier**.

1. Rassembler tous les points.
2. Trouver le plus petit rectangle qui les contient (`Math.min`, `Math.max`).
3. Calculer l'échelle pour qu'il tienne dans le cadre.
4. Convertir chaque point GPS en point `(x, y)`.

`RouteMapCard` dessine ensuite une `Polyline` et des `Circle` (`react-native-svg`, hors TP). C'est un tracé, sans fond de carte.

### 5.7 Mode hors-ligne

1. `OfflineNotice` écoute NetInfo (hors TP) et prévient `WeatherContext`.
2. Connexion perdue : on lit la dernière météo enregistrée, si elle a moins de 6 h.
3. Connexion retrouvée : on rappelle l'API.
4. Restent disponibles : lignes, arrêts, agences, tarifs, favoris, profil.
5. Une **nouvelle** recherche demande Internet, sauf si l'adresse (7 jours) et le trajet (24 h) sont en cache.

### 5.8 Données abîmées et pannes

Les données lues sur le téléphone peuvent être anciennes, incomplètes ou illisibles. L'application ne leur fait donc jamais confiance :

| Problème | Réaction | Où |
|---|---|---|
| Texte JSON illisible | On le supprime et on utilise la valeur par défaut | `getItem` |
| Favori incomplet ou en double | On l'ignore et on garde les autres | `normalizeFavorites` |
| Favoris d'une ancienne version | On les convertit au format actuel | `migrateLegacyFavorites` |
| Météo de plus de 6 h, sans date ou incomplète | On ne l'utilise pas | `isWeatherCacheValid` |
| Écriture impossible | On affiche quand même la météo reçue | `loadWeatherState` |
| Erreur imprévue | Message et bouton « Réessayer » | `WeatherContext`, `HomeScreen` |

Ces cas sont vérifiés par `docs/tests/regression-test.mjs`. La commande `npm test` lance les 7 tests d'origine et les 21 tests de non-régression.

## 6. Notions des supports utilisées

| Notion | Support | Où dans CasaGo |
|---|---|---|
| `map`, `filter`, `find`, `some`, `reduce`, modules | TP1 | Partout, surtout `utils/` et `routingService.js` |
| Composants, props, `StyleSheet`, Flexbox | TP2 | `components/` |
| Stack, Bottom Tabs, paramètres | TP3 | `navigation/`, `RouteDetailsScreen` |
| Navigation conditionnelle | TP3 partie 8 | `RootNavigator` |
| `FlatList` | TP3, TP4 | `LinesStopsScreen`, `FavoritesScreen` |
| `useState`, `useEffect` et son nettoyage | TP4 | Écrans et contextes |
| `useContext` et hook personnalisé | TP4 partie 5 | `useAuth`, `useWeather`, `useFavorites` |
| `memo`, `useMemo`, `useCallback` | TP4 partie 7 | `RouteStepItem`, `LinesStopsScreen`, `WeatherContext` |
| axios, `try / catch / finally`, chargement et erreur | TP5 | `services/`, `SearchRouteScreen` |
| Météo Open-Meteo | TP5 partie 6 | `weatherService` |
| AsyncStorage et JSON | TP6 partie 1 | `storageService` |
| Variables `.env` | TP6 | `EXPO_PUBLIC_ORS_API_KEY` |

**Hors TP — à savoir justifier :**

| Notion | Explication courte |
|---|---|
| `useRef` | Garde une valeur entre deux affichages, sans redessiner l'écran |
| `Promise.all` | Lance deux demandes en même temps |
| Intercepteur axios | Traduit toutes les erreurs au même endroit |
| `Intl`, `normalize('NFD')` | Outils standards de JavaScript : fuseau horaire et accents |
| `slice`, `split`, `join`, `reverse`, `findIndex`, `Object.keys` | Méthodes standards des tableaux, textes et objets |
| NetInfo, expo-location, react-native-svg | Bibliothèques : connexion, GPS, dessin |

## 7. Simplifications réalisées

| Fichier | Avant | Maintenant | Support | Pourquoi c'est plus simple à expliquer |
|---|---|---|---|---|
| `AuthContext` | `useCallback`, `useMemo`, `isMounted` | Fonctions normales et `value={{ ... }}` | TP4 partie 5 | Même forme que le contexte du TP |
| `FavoritesContext` | 6 `useCallback`, 1 `useMemo`, 2 formats de paramètre | Fonctions normales, 1 format, une fonction `save` | TP4, TP6 (`sauver`) | Une modification = afficher + enregistrer |
| `WeatherContext` | 4 `useRef`, 4 `useCallback`, 1 `useMemo` | 4 `useRef`, 3 `useCallback`, `try / catch` commentés | TP4 partie 7, TP5 | Même sécurité, mais chaque valeur est expliquée |
| `rushHourEngine` | `flatMap`, conditions `? :` imbriquées | Petites fonctions, `map`, 3 étapes | TP1 | Une étape = un commentaire |
| `recommendationEngine` | Conditions répétées (`isMild`) | Une règle = un `if` et un `return` | TP5 (`decrire`) | Se lit comme le tableau des règles |
| `apiClient` | Suite de `else if` avec une variable | Fonction avec `return` directs | TP5 (`decrire`) | Une ligne par erreur |
| `SearchRouteScreen` | `Map`, `Set`, `flatMap`, `reduce` | `for...of`, `find`, `some` | TP1 | Un peu plus long, mais lisible ligne par ligne |
| `routingService`, `geocodingService` | Nettoyage du cache écrit deux fois | `isFresh` et `saveInCache` partagés | TP6 (services séparés) | Une seule règle de cache |
| 6 fichiers | Même fonction de suppression des accents | `normalizeText` dans `formatters.js` | TP1 (modules) | Écrite et expliquée une seule fois |

## 8. Questions possibles du professeur

**Pourquoi un contexte plutôt que des props ?**
Plusieurs écrans ont besoin de l'utilisateur, de la météo et des favoris. Le contexte évite de passer ces données à travers tous les composants.

**Pourquoi pas Redux ?**
Trois contextes simples suffisent pour cette taille d'application.

**À quoi sert le tableau `[]` de `useEffect` ?**
À lancer l'effet une seule fois, au premier affichage. Avec `[query]`, il serait relancé à chaque changement de `query`.

**Pourquoi un `return` dans un `useEffect` ?**
C'est le nettoyage : on arrête le minuteur ou l'écoute quand le composant disparaît.

**Que se passe-t-il si une API ne répond pas ?**
La requête est abandonnée après 8 s. L'intercepteur donne un message français, le `catch` l'affiche avec « Réessayer ». Pour la météo, on utilise le cache.

**Et si seul le taxi échoue ?**
On renvoie `null` pour le taxi, et les autres trajets restent affichés.

**Pourquoi des `useRef` dans la météo ?**
Si deux demandes partent, la plus ancienne peut répondre en dernier. Le numéro `requestId` permet de l'ignorer.

**Comment empêcher le retour dans l'application après la déconnexion ?**
Les onglets ne sont plus affichés du tout : `RootNavigator` choisit selon `userToken`.

**Pourquoi 40 / 25 / 25 / 10 dans le score ?**
C'est notre choix : la durée compte le plus. Ce sont des constantes, faciles à modifier.

**Les données de transport sont-elles en temps réel ?**
Non. Lignes, arrêts et tarifs sont enregistrés dans l'application ; durées et trafic sont estimés.

**La clé API est-elle en sécurité ?**
Elle est dans `.env`, ignoré par Git. Mais une variable `EXPO_PUBLIC_` se retrouve dans l'application compilée. En production, il faudrait passer par un serveur.

**Les mots de passe sont-ils protégés ?**
Non, et il faut le dire franchement : ils sont enregistrés en clair dans AsyncStorage. Le TP6 (partie 5) le déconseille. L'authentification est locale et sert à la démonstration. L'amélioration serait un hachage avec sel (`expo-crypto`) ou Firebase Authentication.

**Pourquoi un trajet favori n'affiche-t-il pas la carte ?**
On enregistre les étapes et les durées, mais pas le tracé.

**Comment savez-vous que la simplification n'a rien cassé ?**
Les mêmes tests passent sur l'ancienne et la nouvelle version, y compris avec des données abîmées. Une première simplification avait retiré des protections utiles : elles ont été remises et testées.

**Avez-vous utilisé une aide pour ce code ?**
Répondre honnêtement, selon les règles du cours, puis montrer que vous savez expliquer chaque fichier.

## 9. Le code à maîtriser en priorité

1. `rankTripOptions` : savoir refaire l'exemple du tableau à la main.
2. `getRecommendation` : l'ordre des règles.
3. `AuthContext` + `RootNavigator` : la connexion de bout en bout.
4. `search` dans `SearchRouteScreen` : les étapes et le `try / catch / finally`.
5. `loadWeatherState` : Internet d'abord, cache ensuite.
6. `getItem` et `setItem` : pourquoi `JSON.stringify` et `JSON.parse`.
7. `buildLineTrip` et `buildRouteMapModel` : les étapes, sans apprendre les formules par cœur.

## 10. Limites à connaître

- Pas de correspondance entre lignes.
- Trafic et temps d'attente estimés, pas mesurés.
- Comptes enregistrés seulement sur le téléphone, avec un mot de passe en clair.
- Carte sans fond ni rues.
