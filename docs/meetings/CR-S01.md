# Compte-rendu de réunion — Bilan Sprints 0 & 1 (CR-S01)

- **Projet :** CasaGo — Mobilité urbaine à Casablanca (4IIR – G1, EMSI)
- **Date :** 14 décembre 2026
- **Responsable :** Mounib Afailal
- **Présents :** Mounib Afailal, Oualaeddine Ejjed, Kamal Ballage, Elias Chakroun

---

## 1. But de la réunion
Faire le point sur le travail terminé pendant les **Sprints 0 et 1**, vérifier que toute l'équipe est bien synchronisée sur GitHub (`develop`) et préparer la suite (Sprint 2).

---

## 2. Répartition du groupe (25 % chacun)
- **Mounib :** mise en place du projet, navigation entre les écrans, connexion / inscription / profil, validation des Pull Requests et comptes-rendus.
- **Oualaeddine :** météo en direct, règles qui conseillent le meilleur transport, cache météo hors-ligne, gestion des appels API et design.
- **Kamal :** recherche d'adresses à Casablanca, calcul d'itinéraire, gestion des erreurs et futurs écrans de recherche / trajet.
- **Elias :** liste des lignes de Casablanca, sauvegarde sur le téléphone (`AsyncStorage`), composants réutilisables (boutons, champs) et écran Lignes & Arrêts.

---

## 3. Ce qui est terminé et validé (12 tâches sur 12)

### Sprint 0 — Base du projet & tests (`#1` à `#6`)
- Création du projet Expo (JavaScript) et de l'arborescence sur GitHub (`main` et `develop`).
- Navigation complète entre les 8 écrans et thème visuel de l'application.
- Tests des 3 APIs (météo Open-Meteo, adresses Nominatim, trajets OpenRouteService) et écriture des règles météo/transport (33 tests réussis).
- Base locale des 11 lignes de Casablanca (Tramway T1–T4, Busway BW1–BW2, Bus) et système de sauvegarde locale.

### Sprint 1 — Services & premiers écrans (`#7` à `#12`)
- **Connexion, Inscription et Profil (`Mounib`) :** formulaires vérifiés, sauvegarde du compte sur le téléphone, reconnexion automatique à l'ouverture et déconnexion qui garde les favoris.
- **Lignes & Arrêts (`Elias`) :** écran complet avec recherche instantanée, filtres par transport et mise en favori.
- **Météo & Appels réseau (`Oualaeddine`) :** client réseau commun avec gestion des erreurs, connexion à Open-Meteo et sauvegarde météo pendant 6 heures en cas de coupure Internet.
- **Cartographie & Erreurs (`Kamal`) :** recherche d'adresses à Casablanca, calcul de trajet à pied avec estimation du temps selon le transport, et bandeau d'erreur avec bouton « Réessayer ».
- **Design (`Mounib` & `Oualaeddine`) :** modernisation de l'interface (barre d'onglets flottante, animations, écrans Auth et Profil).

---

## 4. Question à poser à l'encadrante
Pour le moment, les comptes utilisateurs sont sauvegardés localement sur chaque téléphone (`AsyncStorage`). On souhaite lui demander si on garde cette solution simple pour la V1, ou s'il vaut mieux utiliser un service en ligne (comme Firebase) pour que les utilisateurs puissent changer de téléphone.

---

## 5. Prochaines étapes (Sprint 2)
- **Elias :** écran des Favoris hors-ligne.
- **Oualaeddine :** écran d'Accueil avec la carte météo et le conseil transport.
- **Kamal :** écrans de Recherche et Détails d'un trajet.
- **Mounib :** assemblage final de l'application, suivi GitHub et prochain compte-rendu.
