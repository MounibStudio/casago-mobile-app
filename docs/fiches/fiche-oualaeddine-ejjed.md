# Fiche récapitulative individuelle — CasaGo

## 1. Informations générales

- Étudiant : Ejjed Oualaeddine
- Établissement : EMSI Casablanca
- Niveau : 4ème année du cycle ingénieur
- Module : Développement mobile
- Projet : CasaGo
- GitHub : Oualaeddineejj
- Année universitaire : 2026-2027
- Date : 23 décembre 2026

## 2. Mon rôle dans le projet

Ma contribution au projet CasaGo porte principalement sur
les recommandations intelligentes de mobilité, la gestion
des données météorologiques, les services API, le fonctionnement
hors-ligne et l'amélioration de l'expérience utilisateur.

J'ai également participé au développement du classement
des itinéraires, à leur visualisation géographique et
à la rédaction de la documentation technique.

## 3. Sprint 0 — Moteur de recommandation météo (#3)

J'ai étudié l'API Open-Meteo et développé un moteur de
recommandation adapté aux conditions météorologiques
et aux distances de déplacement.

Travaux réalisés :

- Implémentation des règles R1 à R8.
- Gestion des priorités entre les règles.
- Validation des données météorologiques.
- Gestion des données absentes ou incorrectes.
- Création des fonctions de formatage.
- Développement des tests automatisés.

Fichiers créés :

- `src/utils/recommendationEngine.js`
- `src/utils/formatters.js`
- `docs/tests/recommendation-test.mjs`
- `docs/tests/formatters-test.mjs`
- `docs/tests/open-meteo-test.md`

Résultat : 33 tests du moteur de recommandation validés.

Pull Request : #18 — Fusionnée.

## 4. Sprint 1 — Client HTTP et service météo

### Issue #7 — Client HTTP Axios

J'ai créé un client HTTP centralisé pour faciliter
la communication avec les API externes.

- Configuration Axios commune.
- Timeout de 8 secondes.
- Gestion des erreurs réseau et HTTP.
- Gestion des annulations.
- Messages d'erreur normalisés en français.

Fichiers concernés :

- `src/services/apiClient.js`
- `src/utils/constants.js`
- `docs/tests/api-client-test.mjs`

Résultat : 19 tests validés.

Pull Request : #38 — Fusionnée.

### Issue #10 — WeatherContext

J'ai développé le service météo et son contexte React
afin de partager les données entre les écrans.

- Récupération des données Open-Meteo.
- Normalisation des données météorologiques.
- Conversion des précipitations en mm/h.
- Intégration du moteur de recommandation.
- Création de WeatherContext et du hook useWeather.
- Cache local AsyncStorage valable 6 heures.
- Gestion des requêtes concurrentes.

Fichiers concernés :

- `src/services/weatherService.js`
- `src/context/WeatherContext.js`
- `src/utils/weatherState.js`
- `App.js`
- `docs/tests/weather-service-test.mjs`
- `docs/tests/weather-state-test.mjs`

Résultat : 17 tests du service météo et 13 tests
de gestion du cache validés.

Pull Request : #39 — Fusionnée.

## 5. Contribution supplémentaire — Atlantic Blue V1 et V2

J'ai participé à la refonte graphique de CasaGo afin
d'améliorer la cohérence et la qualité de son interface.

Travaux réalisés :

- Création du design system Atlantic Blue.
- Harmonisation des couleurs, espacements et typographies.
- Modernisation des boutons et des champs de saisie.
- Refonte des écrans de connexion et d'inscription.
- Refonte du profil utilisateur.
- Création d'une barre de navigation flottante.
- Ajout d'animations et d'interactions.
- Amélioration de l'accessibilité.

Principaux fichiers concernés :

- `src/theme/colors.js`
- `src/theme/typography.js`
- `src/theme/spacing.js`
- `src/theme/shadows.js`
- `src/components/common/CustomButton.js`
- `src/components/common/CustomInput.js`
- `src/components/common/LoadingSpinner.js`
- `src/components/common/FadeInView.js`
- `src/components/auth/AuthLayout.js`
- `src/components/transport/LineCard.js`
- `src/navigation/FloatingTabBar.js`
- `src/navigation/MainTabNavigator.js`
- `src/screens/auth/LoginScreen.js`
- `src/screens/auth/RegisterScreen.js`
- `src/screens/profile/ProfileScreen.js`

Pull Requests : #40 et #42 — Fusionnées.

## 6. Sprint 2 — Écran d'accueil (#21)

J'ai développé le tableau de bord principal afin de
présenter les informations essentielles à l'utilisateur
avant son déplacement.

- Salutation personnalisée.
- Affichage des conditions météorologiques.
- Température réelle et ressentie.
- Précipitations et vitesse du vent.
- Recommandations de mobilité.
- Actualisation des données météo.
- Aperçu dynamique des favoris.
- Raccourcis vers les itinéraires et les favoris.

Fichiers concernés :

- `src/screens/home/HomeScreen.js`
- `src/components/transport/WeatherRecommendationCard.js`

Résultat : 100 tests automatisés réussis lors
des vérifications de cette contribution.

Pull Request : #55 — Fusionnée.

## 7. Sprint 3 — Mode hors-ligne (#24)

J'ai mis en place un système permettant à CasaGo
de continuer à fournir les informations disponibles
lorsque la connexion Internet est interrompue.

- Surveillance de la connexion avec NetInfo.
- Bannière globale de mode hors-ligne.
- Utilisation des dernières données météo enregistrées.
- Gestion du cache valable 6 heures.
- Application de la règle R8.
- Gestion du cache absent, expiré ou invalide.
- Actualisation au retour de la connexion.

Fichiers concernés :

- `App.js`
- `src/context/WeatherContext.js`
- `src/utils/weatherState.js`
- `src/utils/networkStatus.js`
- `src/components/common/OfflineNotice.js`
- `docs/tests/network-status-test.mjs`
- `docs/tests/offline-weather-test.mjs`

Résultat : 117 tests automatisés réussis lors
des vérifications de cette contribution.

Pull Request : #56 — Fusionnée.

## 8. Sprint 3.5 — Moteur Rush Hour (#47)

J'ai développé un moteur permettant de prendre en compte
les périodes de forte circulation à Casablanca.

- Détection des heures de pointe.
- Gestion des jours ouvrables et des week-ends.
- Utilisation du fuseau horaire Africa/Casablanca.
- Ajustement des durées selon le mode de transport.
- Prise en compte des conditions météorologiques.
- Prise en compte des préférences utilisateur.
- Classement selon le coût, la rapidité et la pertinence.
- Attribution automatique des badges correspondants.

Les coefficients de circulation sont des hypothèses
de modélisation et non des mesures de trafic en temps réel.

Fichiers créés :

- `src/utils/rushHourEngine.js`
- `docs/tests/rush-hour-ranking-test.mjs`

Résultat : 24 nouveaux tests et 33 tests
de non-régression météo validés.

Pull Request : #67 — En attente de fusion.

## 9. Sprint 3.5 — Carte et indicateur de trafic (#52)

J'ai développé la visualisation géographique des trajets
et un indicateur de circulation sur l'écran d'accueil.

- Indicateur automatique des heures de pointe.
- Recommandations combinant météo et trafic estimé.
- Traitement des données GeoJSON.
- Projection des coordonnées géographiques.
- Cadrage automatique du trajet.
- Marqueurs de départ et d'arrivée.
- Prise en charge des stations intermédiaires.
- Gestion des géométries absentes ou invalides.
- Visualisation avec react-native-svg.

Fichiers concernés :

- `src/components/transport/TrafficStatusCard.js`
- `src/components/transport/RouteMapCard.js`
- `src/utils/routeMapGeometry.js`
- `src/screens/home/HomeScreen.js`
- `src/screens/details/RouteDetailsScreen.js`
- `docs/tests/route-map-geometry-test.mjs`
- `package.json`
- `package-lock.json`

### Validation du 23 décembre 2026

L'intégration locale avec la contribution de Kamal
(PR #70, issue #48) a été réalisée sans conflit.

Le tracé GeoJSON Casa Port → Twin Centre a été validé
sur le Web avec OpenRouteService.

Le trajet affichait une distance de 3,1 km et une
durée de 37 minutes à pied.

Les marqueurs et le cadrage automatique sont fonctionnels.

87 tests automatisés ont réussi, sans aucun échec.

La validation selon le mode sélectionné et les tests
sur appareil physique restent à effectuer.

Pull Request : #68 — En attente de fusion.

## 10. Sprint 4 — Documentation technique (#29)

J'ai rédigé la documentation technique de CasaGo
pour faciliter la compréhension, l'installation
et la maintenance du projet.

Contenu :

- Architecture et organisation du projet.
- Technologies utilisées.
- Navigation et contextes React.
- Communication avec les API REST.
- Moteur de recommandation météo.
- Stockage local et fonctionnement hors-ligne.
- Moteur Rush Hour.
- Visualisation GeoJSON.
- Design system Atlantic Blue.
- Guide d'installation et de configuration.
- Stratégie de tests.
- Limites techniques et perspectives.

Fichier créé :

- `docs/DOCUMENTATION_TECHNIQUE.md`

Pull Request : #69 — En attente de fusion.

## 11. Récapitulatif des contributions GitHub

| Issue | Contribution | PR | État au 23/12/2026 |
|---|---|---|---|
| #3 | Moteur météo R1-R8 | #18 | Fusionnée |
| #7 | Client HTTP Axios | #38 | Fusionnée |
| #10 | Service météo et contexte | #39 | Fusionnée |
| - | Atlantic Blue V1 | #40 | Fusionnée |
| - | Atlantic Blue V2 | #42 | Fusionnée |
| #21 | Tableau de bord | #55 | Fusionnée |
| #24 | Mode hors-ligne | #56 | Fusionnée |
| #47 | Rush Hour et classement | #67 | En attente |
| #52 | Carte et trafic | #68 | En attente |
| #29 | Documentation technique | #69 | En attente |
| #33 | Fiche individuelle | À publier | En cours |

## 12. Principaux commits

| Commit | Description |
|---|---|
| `9f583bd` | Documentation Open-Meteo |
| `cebc3c3` | Fonctions de formatage |
| `84148f3` | Moteur R1-R8 |
| `67cb2c4` | Validation météo |
| `ee09cea` | Configuration du timeout HTTP |
| `b4a2bd5` | Client Axios |
| `f5e1b5a` | Service Open-Meteo |
| `aadfa93` | WeatherContext et cache |
| `b4a7647` | Design Atlantic Blue |
| `61dcd92` | Amélioration de la navigation |
| `443cd9b` | Modernisation des composants |
| `d031548` | Refonte de l'authentification |
| `5b36fdd` | Refonte du profil |
| `f1a3735` | Extension du thème |
| `3032d5f` | Animations et interactions |
| `0f4d1af` | Interface de connexion V2 |
| `68320fc` | Navigation flottante |
| `6de4f24` | Profil V2 |
| `825ad82` | Tableau de bord météo |
| `f2fc19a` | NetInfo et fonctionnement hors-ligne |
| `cd39ec2` | Moteur Rush Hour |
| `d4d6369` | Carte GeoJSON et trafic |
| `ba297f4` | Documentation technique |

## 13. Tests automatisés

| Suite de tests | Tests réussis |
|---|---:|
| Moteur de recommandation | 33 |
| Client HTTP | 19 |
| Service météo | 17 |
| Gestion du cache météo | 13 |
| Détection réseau | 8 |
| Météo hors-ligne | 9 |
| Rush Hour et classement | 24 |
| Géométrie des trajets | 12 |
| Total | 135 |

Ces résultats représentent les cas de tests validés
au cours des différentes étapes de mes contributions.

Le dernier test d'intégration locale avec le service
de routage de Kamal a donné 87 tests réussis sur 87,
en incluant les tests de non-régression des favoris.

La validation globale de la version finale reste à réaliser.

## 14. Compétences mobilisées

### Développement mobile

- React Native et Expo.
- JavaScript ES6+.
- Hooks React et Context API.
- React Navigation.
- Composants réutilisables.
- Animations et design d'interfaces.

### Communication et stockage

- API REST et Axios.
- Open-Meteo et OpenRouteService.
- AsyncStorage.
- NetInfo.
- Gestion des erreurs réseau.
- Mise en cache.

### Algorithmique

- Règles métier et priorités.
- Classement multicritère.
- Modélisation des heures de pointe.
- Traitement de données GeoJSON.
- Projection et cadrage géographiques.

### Qualité et collaboration

- Tests automatisés.
- Tests de non-régression.
- Git et GitHub.
- Gestion des branches et Pull Requests.
- Organisation par sprints.
- Documentation technique.

## 15. Difficultés rencontrées

L'une des principales difficultés était de récupérer
et de normaliser les données des API afin de les
utiliser correctement dans le moteur de recommandation.

J'ai également travaillé sur la continuité de
fonctionnement de l'application en l'absence
de connexion Internet.

Pour la carte, le principal problème était l'absence
de géométrie dans les résultats du service de routage
initial. L'intégration locale avec le travail de Kamal
a permis de valider l'affichage du tracé réel.

Ces difficultés m'ont permis de mieux comprendre
l'importance de séparer les fonctionnalités et
de tester leur intégration progressivement.

## 16. Vérifications restantes

- Validation du tracé selon le mode de transport sélectionné.
- Tests complémentaires sur appareil physique.
- Vérification complète du retour de connexion.
- Analyse des vulnérabilités des dépendances npm.
- Validation de la version finale après assemblage.

## 17. Bilan personnel

Ce projet m'a permis de renforcer mes compétences
en développement mobile, en algorithmique et en
intégration de services externes.

J'ai particulièrement apprécié la transformation
des données météorologiques et des informations
de mobilité en recommandations utiles.

Le travail en groupe m'a également permis de mieux
maîtriser GitHub, la gestion des branches et
l'organisation du développement par sprints.

Cette expérience m'a appris à développer des
fonctionnalités indépendantes, à les tester et
à faciliter leur intégration dans un projet collectif.

---

Réalisé par Ejjed Oualaeddine
CasaGo — EMSI Casablanca — 2026-2027