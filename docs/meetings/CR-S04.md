# Compte-rendu de réunion — Bilan final avant soutenance (CR-S04)

- **Projet :** CasaGo — Mobilité urbaine à Casablanca (4IIR – G1, EMSI)
- **Date :** 28 décembre 2026
- **Responsable :** Mounib Afailal
- **Présents :** Mounib Afailal, Oualaeddine Ejjed, Kamal Ballage, Elias Chakroun

---

## 1. But de la réunion

Faire le bilan final avant la soutenance : vérifier que toutes les fonctionnalités de l'application marchent ensemble, valider la simplification du code pour que tout le groupe maîtrise le projet à l'oral, et finaliser les livrables.

---

## 2. Ce qui est terminé et validé

### Dernières fonctionnalités de l'application

- **Kamal :** calcul des trajets en plusieurs modes (à pied, tramway, busway, bus et estimation Petit Taxi jour/nuit) avec un comparateur pour trier (*plus pertinent*, *moins cher*, *plus rapide*) et filtrer selon le budget, la marche ou le taxi.
- **Oualaeddine :** prise en compte des heures de pointe à Casablanca, affichage du tracé du trajet sur une mini-carte SVG et suivi du trafic sur l'écran d'Accueil.
- **Elias :** données et écran complet pour consulter les agences commerciales, les tarifs et les conditions des cartes d'abonnement.
- **Mounib :** bouton *« Ma position »* (GPS) dans la recherche d'itinéraire, choix du critère de trajet préféré dans le Profil et regroupement des tests dans un seul fichier (`npm test`).

### Simplification du code et préparation de la soutenance

- Tout le code des écrans et composants a été relu et simplifié sur `develop` (retrait des animations complexes, styles regroupés proprement en bas de chaque fichier et commentaires en français) pour rester aligné sur les notions vues en TP, sans perdre aucune fonctionnalité.
- Les vérifications passent sans erreur (`7 / 7` tests unitaires réussis et compilation Expo Web validée).

### Livrables terminés

- Manuel utilisateur, documentation technique, rapport de tests, comptes-rendus de réunions et fiches récapitulatives individuelles des 4 membres.

---

## 3. Dernières étapes

- Dernier test rapide par toute l'équipe sur `develop` avant de passer la version finale sur `main`.
- Préparation de la présentation orale (10 à 15 minutes) et révision des écrans par chacun.
