# CasaGo — Documentation technique

**Livrable 3 — Projet Développement Mobile**

- Établissement : EMSI
- Groupe : 4IIR — G1
- Année universitaire : 2026-2027
- Responsable du projet : Mounib Afailal
- Rédaction technique : Oualaeddine Ejjed
- Version : 1.0 — préparation de la release
- Date de rédaction : 22 décembre 2026
- Référence du code analysé : develop, commit 2e6f2a3

---

## 1. Présentation du projet

CasaGo est une application de mobilité urbaine intelligente
destinée aux déplacements dans la ville de Casablanca.

Elle centralise les informations relatives aux différents
moyens de transport, facilite la recherche d'itinéraires
et propose des recommandations adaptées aux conditions
météorologiques.

L'application a été développée dans le cadre du module
Développement Mobile à l'EMSI.

### 1.1 Équipe de développement

| Membre | Identifiant GitHub |
|---|---|
| Mounib Afailal — Responsable | MounibStudio |
| Oualaeddine Ejjed | Oualaeddineejj |
| Kamal Ballage | Knizmo |
| Elias Chakroun | Yushi5058 |

Dépôt GitHub :

https://github.com/MounibStudio/casago-mobile-app

### 1.2 Objectifs techniques

- Développer une application multiplateforme.
- Consommer des API REST externes.
- Centraliser la gestion des états de l'application.
- Enregistrer les données localement.
- Proposer des recommandations intelligentes de mobilité.
- Maintenir certaines fonctionnalités hors connexion.
- Assurer une interface cohérente et responsive.

---

## 2. Technologies utilisées

| Technologie | Version ou utilisation |
|---|---|
| JavaScript | Langage principal |
| React | 19.3.0 |
| React Native | 0.88.2 |
| Expo | SDK 58 |
| React Navigation | Version 7 |
| Axios | 1.22.x |
| AsyncStorage | 2.2.0 |
| NetInfo | 12.0.1 |
| React Native Web | 0.21.x |
| Expo Vector Icons | Bibliothèque d'icônes |
| Node.js / npm | Environnement de développement |
| Git / GitHub | Gestion des versions et collaboration |

Les fonctionnalités du Sprint 3.5 introduisent également :

- Expo Location pour la géolocalisation GPS (#50).
- React Native SVG pour la visualisation GeoJSON (#52).

Ces deux fonctionnalités sont en cours d'intégration
à la date de rédaction.

---

## 3. Architecture générale

CasaGo utilise une architecture modulaire séparant
les interfaces, les services, les données et la logique métier.

L'application ne possède pas de serveur métier dédié
dans sa version actuelle.

Elle communique directement avec les API externes
et utilise AsyncStorage pour la persistance locale.

### 3.1 Schéma d'architecture

```mermaid
flowchart TD
    U[Utilisateur] --> UI[Écrans React Native]
    UI --> CTX[Context API]
    UI --> SERVICES[Services]
    CTX --> SERVICES
    CTX --> ENGINE[Moteur de recommandation]
    SERVICES --> AXIOS[Client Axios]
    SERVICES --> STORAGE[AsyncStorage]
    AXIOS --> WEATHER[Open-Meteo]
    AXIOS --> GEO[Nominatim]
    AXIOS --> ORS[OpenRouteService]
    NET[NetInfo] --> CTX
    DATA[Données locales Casablanca] --> UI
    DATA --> SERVICES
```

### 3.2 Structure du projet

```text
casago-mobile-app/
├── App.js
├── index.js
├── app.json
├── package.json
├── package-lock.json
├── .env.example
├── assets/
├── docs/
│   ├── DOCUMENTATION_TECHNIQUE.md
│   ├── MANUEL_UTILISATEUR.md
│   ├── fiches/
│   ├── meetings/
│   └── tests/
└── src/
    ├── components/
    │   ├── auth/
    │   ├── common/
    │   └── transport/
    ├── context/
    ├── data/
    ├── navigation/
    ├── screens/
    │   ├── auth/
    │   ├── home/
    │   ├── search/
    │   ├── details/
    │   ├── lines/
    │   ├── favorites/
    │   └── profile/
    ├── services/
    ├── theme/
    └── utils/
```

### 3.3 Responsabilités des dossiers

| Dossier | Responsabilité |
|---|---|
| components | Composants réutilisables |
| context | Gestion globale des états |
| data | Données locales de transport |
| navigation | Organisation de la navigation |
| screens | Interfaces utilisateur |
| services | Communications API et stockage |
| theme | Identité visuelle et styles |
| utils | Fonctions utilitaires et logique métier |
| docs | Documentation et tests |

---

## 4. Navigation de l'application

La navigation repose sur React Navigation.

Le fichier RootNavigator.js détermine l'écran à afficher
selon l'état de la session utilisateur.

### 4.1 Navigation principale

```text
RootNavigator
├── AuthNavigator
│   ├── LoginScreen
│   └── RegisterScreen
└── MainTabNavigator
    ├── Accueil
    ├── Itinéraire
    ├── Lignes et arrêts
    ├── Favoris
    └── Profil
```

Les quatre premiers onglets utilisent des piles de navigation
permettant notamment d'accéder aux détails d'un trajet.

L'onglet Profil présente les préférences,
les informations de stockage et la déconnexion.

Un écran de consultation des agences,
tarifs et abonnements complète la navigation.

### 4.2 Gestion de la session

Au lancement :

1. AuthContext recherche une session locale.
2. Un indicateur de chargement est affiché.
3. Si une session existe, les onglets principaux sont affichés.
4. Sinon, l'utilisateur est dirigé vers l'authentification.

---

## 5. Gestion des états avec React Context

L'application utilise trois contextes principaux.

Ils sont installés dans App.js et accessibles
depuis les différents écrans.

### 5.1 AuthContext

Fichier : `src/context/AuthContext.js`

Responsabilités :

- Inscription.
- Connexion.
- Déconnexion.
- Restauration de la session.
- Mise à disposition du profil utilisateur.

Le hook useAuth() expose notamment :

```javascript
{
  user,
  userToken,
  isLoading,
  login,
  register,
  logout
}
```

L'authentification actuelle est locale et pédagogique.

Les comptes et mots de passe sont enregistrés dans
AsyncStorage. Le jeton de session est généré localement
et ne correspond pas à un JWT signé par un serveur.

Cette architecture ne constitue donc pas un système
d'authentification adapté à une application de production.

### 5.2 WeatherContext

Fichier : `src/context/WeatherContext.js`

Responsabilités :

- Charger les conditions météorologiques.
- Actualiser les informations.
- Calculer les recommandations de mobilité.
- Détecter les changements de connexion.
- Utiliser les données météo enregistrées hors-ligne.
- Éviter qu'une ancienne requête remplace une requête récente.

Les informations sont accessibles via useWeather().

### 5.3 FavoritesContext

Fichier : `src/context/FavoritesContext.js`

Responsabilités :

- Charger les favoris enregistrés.
- Ajouter ou supprimer des trajets et arrêts favoris.
- Synchroniser les écrans.
- Migrer les anciens formats de stockage.
- Maintenir les favoris disponibles sans connexion.

Le hook useFavorites() fournit les routes,
les arrêts favoris et les opérations de gestion.

---

## 6. Client HTTP et gestion des erreurs

Fichier : `src/services/apiClient.js`

Toutes les requêtes vers les API externes
utilisent une instance commune d'Axios.

Le délai maximal est défini dans constants.js :

```javascript
export const API_TIMEOUT_MS = 8000;
```

Un intercepteur normalise les erreurs retournées.

| Erreur | Traitement |
|---|---|
| ERR_NETWORK | Problème de connexion |
| ECONNABORTED | Délai dépassé |
| ETIMEDOUT | Délai dépassé |
| 400 | Requête incorrecte |
| 401 | Authentification nécessaire |
| 403 | Accès refusé |
| 404 | Ressource introuvable |
| 429 | Trop de requêtes |
| 5xx | Erreur du serveur distant |
| ERR_CANCELED | Requête annulée |

Les erreurs sont affichées en français afin
de faciliter leur compréhension par l'utilisateur.

Les écrans peuvent proposer une nouvelle tentative
grâce au composant ErrorBanner.

---

## 7. API Open-Meteo

### 7.1 Objectif

Récupérer les conditions météorologiques
actuelles de Casablanca.

Fichier : `src/services/weatherService.js`

### 7.2 Endpoint

```http
GET https://api.open-meteo.com/v1/forecast
```

### 7.3 Paramètres

| Paramètre | Valeur |
|---|---|
| latitude | 33.5731 |
| longitude | -7.5898 |
| timezone | Africa/Casablanca |
| temperature_unit | celsius |
| wind_speed_unit | kmh |
| precipitation_unit | mm |

Les variables météo demandées sont :

- temperature_2m
- apparent_temperature
- precipitation
- weather_code
- wind_speed_10m

### 7.4 Normalisation

La fonction normalizeWeatherData()
transforme la réponse de l'API en un objet
utilisable par le moteur de recommandation.

```javascript
{
  temperature: 18,
  apparentTemperature: 17,
  precipitation: 0,
  weatherCode: 2,
  windSpeed: 12,
  time: "2026-12-22T15:00"
}
```

Cet objet est un exemple de format,
et non une mesure météo réelle.

Les précipitations sont converties en mm/h
à partir de l'intervalle fourni par l'API.

Les valeurs reçues sont validées avant utilisation.

### 7.5 Gestion du cache

Les données météo sont conservées pendant six heures.

Si l'API devient indisponible, l'application consulte
la dernière météo valide enregistrée.

---

## 8. API Nominatim

### 8.1 Objectif

Transformer une adresse ou un lieu saisi
en coordonnées géographiques.

Fichier : `src/services/geocodingService.js`

### 8.2 Endpoint

```http
GET https://nominatim.openstreetmap.org/search
```

### 8.3 Paramètres principaux

| Paramètre | Valeur |
|---|---|
| q | Adresse recherchée |
| format | jsonv2 |
| limit | 5 |
| countrycodes | ma |
| bounded | 1 |
| accept-language | fr |

La recherche est limitée à la zone définie
de Casablanca grâce au paramètre viewbox :

```text
-7.70,33.63,-7.48,33.50
```

### 8.4 Optimisations

- Recherche à partir de trois caractères.
- Requêtes espacées d'au moins une seconde dans le service.
- Cache des résultats pendant sept jours.
- Suggestions locales à partir des lieux et arrêts connus.

Exemple de résultat normalisé :

```javascript
{
  id: 123,
  label: "Casa-Port, Casablanca",
  latitude: 33.59,
  longitude: -7.61
}
```

Les coordonnées présentées ici sont illustratives.

---

## 9. API OpenRouteService

### 9.1 Objectif

Calculer un itinéraire entre un point de départ
et un point d'arrivée.

Fichier : `src/services/routingService.js`

### 9.2 Endpoint actuellement intégré

```http
POST https://api.heigit.org/openrouteservice/v2/directions/foot-walking/geojson
```

### 9.3 Configuration

Le service nécessite une clé API définie
dans une variable d'environnement :

```env
EXPO_PUBLIC_ORS_API_KEY=VOTRE_CLE
```

La clé est transmise dans l'en-tête Authorization.

### 9.4 Format de la requête

```json
{
  "coordinates": [
    [-7.61, 33.59],
    [-7.63, 33.58]
  ],
  "language": "fr"
}
```

Les coordonnées GeoJSON respectent l'ordre :

```text
[longitude, latitude]
```

### 9.5 Traitement de la réponse

Le service extrait notamment :

- La distance totale.
- La durée à pied.
- Les instructions de navigation.
- Les différentes étapes.
- Des estimations de durée par mode de transport.

Les durées de transport en commun de la version
intégrée sont calculées à partir de vitesses moyennes
et d'une estimation du temps d'attente.

| Transport | Vitesse moyenne utilisée |
|---|---|
| Tramway | 19 km/h |
| Busway | 18 km/h |
| Bus | 12 km/h |

Ces durées sont indicatives et ne correspondent
pas à des horaires de circulation en temps réel.

### 9.6 Extension multimodale — Sprint 3.5

L'issue #48 prévoit :

- Le profil driving-car pour le Petit Taxi.
- Le calcul d'un tarif estimé.
- Les itinéraires combinant marche et transports.
- La conservation des géométries GeoJSON.
- Le cache des options selon le mode de transport.

Cette extension est en attente d'intégration
à la date de rédaction.

---

## 10. Moteur de recommandation météo R1–R8

Fichier : `src/utils/recommendationEngine.js`

Il s'agit d'un moteur déterministe basé sur des règles.

Il ne repose pas sur un modèle de machine learning.

La fonction principale reçoit la météo,
la distance et les informations relatives
au fonctionnement hors-ligne.

```javascript
getRecommendation(weather, distanceKm, options)
```

### 10.1 Règles métier

| Règle | Condition | Recommandation |
|---|---|---|
| R1 | Pluie >= 2 mm/h ou code météo de pluie forte/orage retenu par le moteur | Tramway / Busway |
| R2 | Pluie de 0,1 à moins de 2 mm/h ou bruine | Tramway / Busway / Bus |
| R3 | Température >= 32 °C | Tramway / Busway |
| R4 | Vent >= 35 km/h | Tramway / Busway |
| R5 | Météo clémente et distance <= 1,5 km | Marche à pied |
| R6 | Météo clémente et distance > 1,5 km | Tramway / Busway / Bus |
| R7 | Température < 15 °C, pluie < 0,1 mm/h et distance > 1 km | Tramway / Bus |
| R8 | Mode hors-ligne | Cache météo valide ou conseil basé sur la distance |

Les règles sont évaluées selon un ordre prioritaire.

R8 est traité en premier lorsque le mode hors-ligne
est activé. En ligne, la pluie forte est prioritaire
sur la chaleur et les autres conditions.

Le brouillard est traité séparément par une règle DEFAULT.

Les données invalides déclenchent également
une recommandation de secours DEFAULT.

### 10.2 Résultat du moteur

```javascript
{
  rule: "R1",
  mode: "Tramway / Busway",
  message: "Fortes pluies détectées..."
}
```

### 10.3 Exemple de fonctionnement

```mermaid
flowchart TD
    A[Entrée météo et distance] --> B{Mode hors-ligne ?}
    B -->|Oui| C{Cache valide ?}
    C -->|Oui| D[Conseil R8 basé sur le cache]
    C -->|Non| E[Conseil R8 basé sur la distance]
    B -->|Non| F{Données valides ?}
    F -->|Non| G[Recommandation DEFAULT]
    F -->|Oui| H[Évaluation des règles R1 à R7]
    H --> I[Mode recommandé et message]
```

---

## 11. Stockage local avec AsyncStorage

Fichier : `src/services/storageService.js`

Le stockage local centralise la persistance
des données de l'application.

Les valeurs sont sérialisées en JSON.

### 11.1 Fonctions disponibles

- getItem()
- setItem()
- removeItem()
- clearKey()
- clearAppStorage()

Les erreurs de lecture, d'écriture ou de conversion JSON
sont interceptées afin de limiter les interruptions
de fonctionnement.

### 11.2 Schéma des clés de stockage

| Clé | Contenu | Conservation |
|---|---|---|
| @casago_users_db | Comptes locaux | Persistante |
| @casago_auth_token | Jeton de session local | Jusqu'à déconnexion |
| @casago_user_profile | Profil utilisateur actif | Jusqu'à déconnexion |
| @casago_favorites | Favoris centralisés | Jusqu'à suppression |
| @casago_favorite_lines | Ancien format des favoris | Migration |
| @casago_favorite_routes | Ancien format des trajets | Migration |
| @casago_recent_searches | Dix recherches récentes maximum | Jusqu'à suppression |
| @casago_preferences | Préférences de mobilité | Persistante |
| @casago_weather_cache | Dernière météo enregistrée | Validité de 6 heures |
| @casago_geocoding_cache | Résultats de géocodage | Validité de 7 jours |
| @casago_routing_cache | Cache de routage prévu | Validité définie de 24 heures |

La clé de routage est déclarée dans les constantes,
mais son exploitation complète reste liée
aux évolutions du service multimodal.

### 11.3 Format du cache météo

```javascript
{
  weather: {
    temperature: 18,
    apparentTemperature: 17,
    precipitation: 0,
    weatherCode: 2,
    windSpeed: 12,
    time: "2026-12-22T15:00"
  },
  cachedAt: 1797951600000
}
```

Les valeurs sont données à titre d'exemple.

### 11.4 Format des favoris

```javascript
{
  version: 1,
  routes: [],
  stops: []
}
```

La centralisation des favoris facilite
leur synchronisation entre les différents écrans.

Les anciens formats sont migrés automatiquement.
Les anciens trajets peuvent ne pas contenir
de géométrie cartographique.

---

## 12. Fonctionnement hors-ligne

La détection de connexion repose sur NetInfo.

Fichiers principaux :

- src/components/common/OfflineNotice.js
- src/context/WeatherContext.js
- src/utils/networkStatus.js
- src/utils/weatherState.js

### 12.1 Perte de connexion

1. NetInfo détecte la perte de connexion.
2. Le bandeau global Mode hors-ligne apparaît.
3. WeatherContext consulte le cache local.
4. Le moteur applique la règle R8.
5. Les écrans utilisant des données locales restent accessibles.

### 12.2 Expiration du cache

Si le cache météo dépasse six heures,
les anciennes données ne sont plus utilisées.

Le conseil de mobilité est alors basé uniquement
sur la distance du trajet.

### 12.3 Retour de connexion

Lorsqu'une connexion est de nouveau détectée,
WeatherContext déclenche une nouvelle actualisation.

### 12.4 Limites

Les favoris, lignes, arrêts et données enregistrées
peuvent être consultés hors-ligne.

Une nouvelle recherche d'adresse non enregistrée
ou un nouvel itinéraire nécessitant une API distante
peut cependant être indisponible.

---

## 13. Données locales de transport

Le dossier src/data/ contient les informations
utilisées pour les transports de Casablanca.

### 13.1 Réseau de transport

Fichier : `casablancaLines.js`

- Codes des lignes.
- Types de transport.
- Couleurs.
- Terminus.
- Fréquences estimées.
- Liste des principaux arrêts.

### 13.2 Coordonnées des arrêts

Fichier : `stopCoordinates.js`

Ces données permettent d'identifier les arrêts
les plus proches d'un point géographique.

### 13.3 Agences et tarification

Fichier : `agenciesAndPricing.js`

Cette base locale permet de consulter
les agences, tarifs, cartes et abonnements disponibles.

Les informations restent accessibles hors-ligne
et peuvent nécessiter une actualisation périodique.

---

## 14. Évolutions du Sprint 3.5

Cette section décrit les fonctionnalités développées
ou prévues mais pas encore toutes intégrées à develop.

### 14.1 Moteur des heures de pointe — Issue #47

Fichier : `src/utils/rushHourEngine.js`

Pull Request : #67.

Le moteur analyse l'heure locale de Casablanca
et distingue trois périodes de pointe en semaine :

| Période | Horaires | Niveau |
|---|---|---|
| Matin | 07h30 à 09h30 | High |
| Midi | 12h00 à 14h00 | Medium |
| Soir | 17h00 à 19h30 | High |

En dehors de ces périodes et pendant le week-end,
le niveau est considéré comme faible.

Les coefficients appliqués aux transports
sont des hypothèses de modélisation.

Il ne s'agit pas d'une API de circulation en temps réel.

Le classement des trajets repose sur trois critères :

- Le moins cher.
- Le plus rapide.
- Le plus pertinent.

Le score de pertinence combine :

| Critère | Pondération |
|---|---|
| Durée | 40 % |
| Prix | 25 % |
| Météo | 25 % |
| Impact du trafic estimé | 10 % |

L'option ayant le score le plus faible
est considérée comme la plus pertinente.

### 14.2 Carte du trajet — Issue #52

Pull Request : #68.

Fichiers développés :

- src/components/transport/RouteMapCard.js
- src/components/transport/TrafficStatusCard.js
- src/utils/routeMapGeometry.js

Le moteur cartographique convertit les coordonnées
GeoJSON en coordonnées d'affichage.

Il effectue un cadrage automatique du trajet
et permet de représenter :

- Le départ.
- L'arrivée.
- Les stations intermédiaires.
- Les différentes portions du trajet.

Le tracé est dessiné avec React Native SVG
sans fond cartographique externe.

Une géométrie déjà disponible peut donc être
représentée sans télécharger de carte.

Un état de secours est affiché lorsqu'aucune
géométrie valide n'est disponible.

La sélection du tracé selon le mode de transport
reste à valider après l'intégration des issues #48 et #51.

### 14.3 Géolocalisation — Issue #50

Cette évolution prévoit la récupération
de la position GPS de l'utilisateur
et la sauvegarde de son critère de trajet préféré.

### 14.4 Comparateur — Issue #51

Le comparateur doit permettre de visualiser
les différentes options de transport,
leurs durées, leurs coûts et leurs badges.

---

## 15. Design et expérience utilisateur

L'identité graphique de CasaGo
repose sur le thème Atlantic Blue.

Les styles sont centralisés dans src/theme/.

| Couleur | Code |
|---|---|
| Bleu principal | #1554C0 |
| Bleu nuit | #0B1F3A |
| Fond | #F4F7FC |
| Surface | #FFFFFF |
| Accent safran | #E8A317 |
| Succès | #087F5B |
| Erreur | #B91C1C |

Les principes retenus sont :

- Hiérarchie visuelle claire.
- Composants réutilisables.
- Cohérence des espacements.
- Lisibilité des informations.
- Adaptation aux différentes tailles d'écran.
- Affichage des états de chargement et d'erreur.
- Prise en compte de l'accessibilité.

---

## 16. Guide d'installation

### 16.1 Prérequis

- Git.
- Node.js compatible avec Expo SDK 58.
- npm.
- Visual Studio Code ou un autre éditeur.
- Expo Go ou un environnement de développement compatible.

### 16.2 Cloner le projet

```bash
git clone https://github.com/MounibStudio/casago-mobile-app.git
cd casago-mobile-app
git checkout develop
npm ci
```

### 16.3 Variables d'environnement

Sous Windows PowerShell :

```powershell
Copy-Item .env.example .env
```

Sous Linux ou macOS :

```bash
cp .env.example .env
```

Renseigner sa clé OpenRouteService dans .env :

```env
EXPO_PUBLIC_ORS_API_KEY=VOTRE_CLE_API
```

Le fichier .env ne doit pas être publié sur GitHub.

Les variables EXPO_PUBLIC_ étant intégrées au code client,
une architecture de production devra protéger les
identifiants sensibles par un service serveur adapté.

### 16.4 Démarrer le projet

```bash
npx expo start
```

Pour le Web :

```bash
npx expo start --web
```

Pour Android :

```bash
npx expo start --android
```

Pour iOS, dans un environnement compatible :

```bash
npx expo start --ios
```

### 16.5 Diagnostic

En cas de problème de cache Metro :

```bash
npx expo start --clear
```

Pour vérifier les dépendances :

```bash
npx expo install --check
npx expo-doctor
```

---

## 17. Tests et validation

Les tests sont regroupés dans docs/tests/.

### 17.1 Tests intégrés

| Fichier | Objectif |
|---|---|
| formatters-test.mjs | Formatage des unités |
| recommendation-test.mjs | Règles R1–R8 |
| api-client-test.mjs | Gestion des erreurs HTTP |
| weather-service-test.mjs | Normalisation de la météo |
| weather-state-test.mjs | Gestion du cache |
| network-status-test.mjs | État de connexion |
| offline-weather-test.mjs | Repli hors-ligne |
| favorites-test.mjs | Gestion des favoris |
| nominatim-test.mjs | Géocodage |
| ors-test.mjs | Calcul des itinéraires |
| offline-responsive-test.mjs | Vérifications hors-ligne et responsives |
| agencies-pricing-test.mjs | Données des agences et tarifs |
| agencies-screen-test.mjs | Vérifications de l'écran des agences |

### 17.2 Tests du Sprint 3.5

| Suite | Résultat local |
|---|---|
| rush-hour-ranking-test.mjs | 24/24 |
| route-map-geometry-test.mjs | 12/12 |
| recommendation-test.mjs | 33/33 |

Ces trois suites ont produit 69 réussites
et aucun échec sur la branche de l'issue #52.

Les exports Web, Android et iOS ont également réussi.

Cela confirme la génération des bundles,
mais ne remplace pas les essais sur appareils physiques
et la validation des API réelles.

### 17.3 Exécution d'un test

```bash
node docs/tests/recommendation-test.mjs
node docs/tests/weather-service-test.mjs
node docs/tests/offline-weather-test.mjs
```

Certains tests d'intégration nécessitent
une connexion Internet ou une clé API valide.

### 17.4 Génération des bundles

```bash
npx expo export --platform web
npx expo export --platform android
npx expo export --platform ios
```

Ces commandes génèrent les bundles de l'application.
Elles ne produisent pas directement un APK signé
ou une application iOS distribuable.

---

## 18. Organisation du développement

Le projet suit un workflow Git collaboratif.

- main : branche stable destinée aux releases.
- develop : branche d'intégration.
- feature/* : développement des fonctionnalités.
- docs/* : rédaction des documents et livrables.

Chaque fonctionnalité est rattachée à une issue GitHub.

Les modifications sont proposées au moyen
de Pull Requests examinées par l'équipe.

Les commits suivent le format Conventional Commits.

Exemples :

```text
feat(weather): implement recommendation engine
feat(routing): implement rush hour ranking
feat(map): implement route map visualization
docs: add technical documentation
```

---

## 19. Limites et perspectives

CasaGo est actuellement un projet académique.

Plusieurs améliorations sont envisageables :

- Authentification sécurisée avec un serveur dédié.
- Hachage sécurisé des mots de passe côté serveur.
- Gestion sécurisée des clés API.
- Isolation des favoris et préférences par utilisateur.
- Intégration de véritables données de trafic.
- Amélioration des données du réseau de transport.
- Conservation des géométries dans les favoris.
- Validation sur davantage de téléphones physiques.
- Analyse et correction des vulnérabilités npm.
- Finalisation du comparateur multimodal.

Les vulnérabilités signalées lors de l'installation
de React Native SVG doivent être analysées avec l'équipe.
Une rétrogradation forcée des dépendances n'a pas été
appliquée, afin de préserver la compatibilité de l'environnement.

---

## 20. Conclusion

CasaGo propose une architecture modulaire,
une interface multiplateforme et des fonctionnalités
adaptées aux besoins de mobilité à Casablanca.

Le projet combine la consommation d'API REST,
la gestion globale des états, le stockage local,
la navigation imbriquée et les recommandations météo.

Les évolutions du Sprint 3.5 enrichissent cette base
avec le classement multimodal, les heures de pointe
et la visualisation géographique des trajets.

L'objectif final est de fournir une application cohérente,
accessible et fonctionnelle, tout en respectant
les exigences du cahier des charges.

---

**Documentation rédigée par Oualaeddine Ejjed.**

Références :

- https://github.com/MounibStudio/casago-mobile-app
- https://docs.expo.dev/
- https://reactnative.dev/
- https://reactnavigation.org/
- https://open-meteo.com/
- https://nominatim.org/
- https://openrouteservice.org/