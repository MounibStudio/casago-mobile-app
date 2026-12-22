# Manuel utilisateur — CasaGo

**Application mobile CasaGo — Mobilité urbaine intelligente à Casablanca**
Version 1.0 — Livrable 3 (Sprint 4)

---

## 1. Présentation

CasaGo est une application mobile Android / iOS (et Web) qui aide les habitants de Casablanca à se déplacer :

- **Météo actuelle et conseil de mobilité** sur l'écran d'accueil ;
- **Recherche d'itinéraire** entre deux adresses ou quartiers ;
- **Catalogue des lignes** Tramway, Busway et Bus de Casablanca (recherche et filtres) ;
- **Favoris hors-ligne** : trajets, lignes et arrêts enregistrés sur l'appareil ;
- **Agences, tarifs et cartes d'abonnement** consultables sans connexion ;
- **Profil** : préférence de transport, statistiques locales et déconnexion.

L'application fonctionne avec des **données locales sur l'appareil** (AsyncStorage). Une connexion Internet est nécessaire pour la météo en direct, la recherche d'adresse et le calcul d'itinéraire ; le reste (favoris, lignes, agences, tarifs) reste consultable hors-ligne.

---

## 2. Première ouverture : créer un compte et se connecter

### 2.1 Créer un compte

1. Ouvrir CasaGo : l'écran de **connexion** s'affiche.
2. Toucher le lien **« Créer un compte »** en bas de l'écran.
3. Remplir les champs :
   - **Nom complet** (ex. « Yassine El Amrani ») ;
   - **Adresse e-mail** (ex. `yassine@email.com`) ;
   - **Mot de passe** (minimum **6 caractères**) ;
   - **Confirmer le mot de passe** (identique au premier).
4. Toucher **« Créer mon compte »**.
5. Le compte est créé localement et la session s'ouvre automatiquement sur l'écran d'accueil.

> Les comptes sont stockés uniquement sur l'appareil (pas de serveur en V1). Les favoris et l'historique restent disponibles après déconnexion.

### 2.2 Se connecter

1. Saisir l'**adresse e-mail** et le **mot de passe** du compte créé.
2. Toucher **« Se connecter »**.
3. En cas d'erreur (e-mail inconnu, mot de passe incorrect, champ vide), un message clair s'affiche sous le champ concerné.
4. La session est conservée : à la réouverture de l'application, l'utilisateur arrive directement sur l'accueil.

---

## 3. Écran d'accueil : météo et conseil de mobilité

L'onglet **Accueil** affiche un tableau de bord pour Casablanca :

1. **Salutation personnalisée** (« Bonjour, Prénom ») et ville.
2. **Carte météo** : température, conditions et ressenti à Casablanca, avec l'heure de mise à jour.
3. **Conseil de mobilité** adapté à la météo (règles R1 à R8) :
   - fortes pluies / orage → privilégier Tramway ou Busway ;
   - pluie fine → transport couvert, limiter la marche ;
   - forte chaleur → Tramway / Busway climatisés ;
   - vent fort → transport abrité ;
   - temps clément et trajet court → marche à pied ;
   - temps frais, etc.
4. **Raccourci de recherche d'itinéraire** vers l'onglet Itinéraire.
5. **Aperçu des favoris récents** (3 derniers) avec accès à l'onglet Favoris.

### Actualiser la météo

- **Tirer l'écran vers le bas** (pull-to-refresh) pour actualiser la météo.
- Si Internet est coupé, un **bandeau « Mode hors-ligne »** apparaît en haut de l'application.
- CasaGo utilise alors la **dernière météo enregistrée** si elle a moins de **6 heures** : le conseil affiché précise l'heure d'enregistrement (règle R8). Au-delà de 6 heures, le conseil se base uniquement sur la distance.

---

## 4. Rechercher un itinéraire

1. Ouvrir l'onglet **Itinéraire**.
2. Saisir le **Départ** et l'**Arrivée** (ex. « Maârif », « Casa-Port »).
   - Des **suggestions locales** apparaissent pendant la saisie : dernières recherches et noms d'arrêts du réseau (avec le type de transport : Tramway, Busway, Bus).
   - Toucher une suggestion pour la reprendre.
3. Utiliser le bouton **échanger (⇅)** pour inverser Départ et Arrivée.
4. Toucher **« Rechercher l'itinéraire »** (ou la touche Entrée de l'arrivée).
5. CasaGo géocode les adresses (OpenStreetMap / Nominatim) puis calcule le trajet (OpenRouteService).
6. En cas d'erreur (adresse introuvable, réseau, délai dépassé), un bandeau rouge **ErrorBanner** s'affiche avec **« Réessayer »**.

### Historique des recherches

- Les **10 dernières recherches** sont enregistrées sur l'appareil et affichées sous le formulaire.
- Toucher une recherche récente la relance automatiquement.
- Toucher **« Effacer »** supprime tout l'historique (aussi possible depuis Profil).

### Limites

- Minimum **3 caractères** par lieu ; le départ et l'arrivée doivent être différents.
- La recherche d'adresse et le calcul d'itinéraire nécessitent Internet.
- Les étapes du trajet sont calculées **à pied** (OpenRouteService) ; les durées Tramway/Busway/Bus sont des estimations (vitesse moyenne + attente moyenne) et ne constituent pas des horaires réels.

---

## 5. Consulter les détails d'un trajet et l'enregistrer en favori

Après une recherche, l'écran **Détails du trajet** affiche :

1. **Récapitulatif** : Départ → Arrivée, distance totale et durée à pied.
2. **Conseil météo** avec la distance réelle du trajet.
3. **Durée estimée par mode** : marche, tramway, busway, bus.
4. **Arrêts du réseau** : arrêt le plus proche du départ et de l'arrivée (ligne, type, distance) ou rapprochement par nom si le lieu n'a pas de coordonnées.
5. **Étapes à pied** : liste détaillée des instructions (virage, rond-point, direction, arrivée).

### Sauvegarder le trajet

- Toucher l'**étoile** en haut du récapitulatif :
  - étoile pleine → trajet ajouté aux favoris ;
  - re-toucher l'étoile → trajet retiré des favoris.
- Le trajet est enregistré avec ses informations utiles (départ, arrivée, distance, durée, étapes) pour être consulté **hors-ligne**.

> Un favori de ligne ou d'arrêt (enregistré depuis l'écran Lignes) ouvre sa **fiche locale** : informations de la ligne, arrêts principaux et arrêt sélectionné, sans aucun appel réseau.

---

## 6. Parcourir les lignes et arrêts de Casablanca

Ouvrir l'onglet **Lignes** :

1. **Recherche instantanée** : numéro de ligne (`T1`, `BW2`, `L07`…) ou nom d'arrêt (`Nations-Unies`, `Anoual`…). La recherche ignore les accents et la casse.
2. **Filtres par mode** : Tous, Tramway, Busway, Bus.
3. **Liste des lignes** : chaque carte indique le badge de la ligne, son nom, son type, ses terminus, sa fréquence, sa longueur et une **étoile** pour l'ajouter aux favoris.
4. Toucher une ligne pour ouvrir sa **fiche complète** (terminus, fréquence, longueur, nombre de stations, liste ordonnée des arrêts).
5. Le compteur affiche le nombre de lignes trouvées ; un bouton **« Réinitialiser les filtres »** apparaît si la recherche ne donne rien.

### Agences, tarifs et abonnements

- Une bannière **« Agences, tarifs & abonnements »** en haut de l'écran Lignes (et un raccourci dans **Profil**) ouvre l'écran dédié :
  - **Agences** : 6 agences commerciales Casatramway/Casabusway (+ points de vente Casabus), filtrables par réseau et par quartier, avec adresse, horaires, téléphone, lignes à proximité et services ;
  - **Tarifs** : tickets unitaires, carte rechargeable, correspondance gratuite, grille Casabus et repères indicatifs Petit Taxi ;
  - **Abonnements** : toutes les formules (hebdomadaire, mensuel, étudiant, Casabus entreprise/étudiant) avec tarif, critères d'éligibilité, **checklist des pièces à fournir** et démarches.
- Ces informations sont intégrées à l'application et fonctionnent **100 % hors-ligne**.

---

## 7. Utiliser les favoris hors-ligne

Ouvrir l'onglet **Favoris** :

1. Un bandeau vert **« Disponible hors-ligne »** rappelle que les favoris sont enregistrés sur cet appareil.
2. Deux segments :
   - **Trajets** : itinéraires enregistrés depuis l'écran Détails ;
   - **Arrêts & Lignes** : lignes et arrêts mis en favori depuis l'écran Lignes.
3. Toucher un favori pour l'ouvrir (trajet hors-ligne ou fiche de ligne) ; toucher la **corbeille** pour le retirer.
4. **États vides** :
   - aucun trajet → bouton **« Rechercher un itinéraire »** ;
   - aucune ligne → bouton **« Voir les lignes »**.

### Mode hors-ligne

- Le bandeau global **« Mode hors-ligne »** (détection NetInfo) apparaît automatiquement quand la connexion est perdue.
- Les favoris, lignes et agences/tarifs restent consultables.
- Les trajets favoris enregistrés s'ouvrent sans appel réseau.
- La météo bascule sur le cache local de moins de 6 heures (règle R8).

---

## 8. Profil et déconnexion

Ouvrir l'onglet **Profil** :

1. **Carte CasaGo** : nom, initiales, e-mail, badge « Session active ».
2. **Chiffres clés** : nombre de favoris, lignes/arrêts et recherches enregistrées.
3. **Préférences de mobilité** : choisir le transport préféré (Tramway, Busway, Bus, Multimodale) — le choix est enregistré sur l'appareil.
4. **Infos pratiques** : raccourci vers **Agences, tarifs & abonnements**.
5. **Stockage hors-ligne** : état du cache météo (valide / expiré), nombre de favoris enregistrés, bouton **« Vider l'historique de recherche »**.
6. **Se déconnecter** : une confirmation est demandée ; la déconnexion conserve le compte, les favoris et les données locales.

---

## 9. Dépannage rapide

| Problème | Solution |
|---|---|
| La météo ne se met pas à jour | Vérifier Internet, tirer l'écran d'accueil vers le bas. Hors-ligne, la dernière météo (< 6 h) est utilisée. |
| « Adresse introuvable » | Essayer un nom de quartier ou de rue plus simple (3 caractères minimum). |
| Aucun itinéraire trouvé | Vérifier que Départ et Arrivée sont différents et que la clé OpenRouteService est configurée (`.env`). |
| Ligne ou arrêt introuvable | Effacer la recherche, vérifier le filtre de transport, réessayer avec le code de ligne. |
| L'étoile n'apparaît pas sur un trajet | L'étoile est sur l'écran **Détails du trajet** ; elle enregistre le trajet courant. |
| Mode hors-ligne bloqué | Attendre quelques secondes ou revenir au premier plan : NetInfo vérifie la connexion au retour dans l'application. |

---

## 10. Confidentialité et données

- Toutes les données utilisateur (compte local, favoris, historique, cache météo) sont stockées dans **AsyncStorage** sur l'appareil, sauf la météo et les appels de géocodage/itinéraire qui interrogent les services externes (Open-Meteo, Nominatim, OpenRouteService).
- Les données de lignes/arrêts proviennent du référentiel local CasaGo, complété avec les plans officiels Casa Tramway / Casa Busway et **© contributeurs OpenStreetMap (ODbL)**.
- Le bouton « Vider l'historique de recherche » efface uniquement les recherches récentes ; les favoris restent enregistrés.
