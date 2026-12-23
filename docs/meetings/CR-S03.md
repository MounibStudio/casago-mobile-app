# Compte-rendu — Réunion finale Sprint 3.5 / Sprint 5 (CR-S03)

**Projet :** CasaGo (4IIR – Groupe 1, EMSI)  
**Date :** 23 décembre 2026  
**Présents :** Mounib Afailal (responsable), Oualaeddine Ejjed, Kamal Ballage, Elias Chakroun

---

## Objectif de la réunion
Faire le bilan du dernier sprint d'accélération avant la soutenance : valider les nouvelles fonctionnalités multimodales, rassembler les livrables de documentation/tests et préparer une version simplifiée du code que toute l'équipe peut expliquer devant le jury.

---

## Travail finalisé par chacun

- **Kamal (`@Knizmo`) :**
  Il a terminé le calcul multi-modes avec estimation du tarif **Petit Taxi** (jour/nuit) et trajets Tramway/Busway/Bus en 3 étapes (`#48`, PR `#70`), puis le comparateur de trajets avec tri (*plus pertinent*, *moins cher*, *plus rapide*) et filtres budget, marche et taxi (`#51`, PR `#72`). Il a aussi rédigé sa fiche récapitulative (`#34`, PR `#73`).

- **Oualaeddine (`@Oualaeddineejj`) :**
  Il a développé le moteur d'heures de pointe et de classement multi-modes (`#47`, PR `#67`), ajouté la mini-carte SVG du tracé GeoJSON sur les détails d'un trajet ainsi que la carte trafic sur l'Accueil (`#52`, PR `#68`). Il a également rédigé la documentation technique L3 (`#29`, PR `#69`) et sa fiche individuelle (`#33`, PR `#71`).

- **Elias (`@Yushi5058`) :**
  Il a rassemblé les données locales des agences commerciales, tarifs et cartes d'abonnement de Casablanca (`#49`, PR `#62`) et créé l'écran *Agences, tarifs & abonnements* accessible depuis Lignes et Profil (`#53`, PR `#63`). Il a aussi rédigé le manuel utilisateur L3 (`#30`, PR `#64`) et sa fiche individuelle (`#35`, PR `#65`).

- **Mounib (`@MounibStudio`) :**
  Il a développé le service GPS `expo-location`, le bouton *« Ma position »* dans la recherche d'itinéraire et le choix du critère préféré dans le Profil (`#50` et `#54`, PRs `#66` et `#75`). Il a unifié tous les tests unitaires dans `docs/tests/casago-test.mjs` (PR `#74`), préparé sa fiche (`#32`), ce compte-rendu (`CR-S03`) et le rapport de tests (L4), puis lancé la branche de simplification `refactor/simplify-app`.

---

## Décisions prises pour la soutenance

1. **Test de la branche simplifiée (`refactor/simplify-app`) :**
   Comme l'application contenait beaucoup de code d'animation et de styles complexes difficilement justifiables à l'oral, l'équipe a décidé de simplifier les écrans et composants sur `refactor/simplify-app` en gardant uniquement les notions vues en TP (`TP2` à `TP6`) et trois bibliothèques complémentaires (`NetInfo`, `expo-location`, `react-native-svg`).
2. **Validation avant release finale :**
   Chaque membre teste `refactor/simplify-app` sur son téléphone ou navigateur (`npx expo start` + `npm test`). Une fois tout validé, la branche sera fusionnée dans `develop`, puis la version finale sera portée sur `main`.
3. **Préparation orale :**
   Chaque membre relit sa fiche individuelle, le rapport de tests (L4) et la répartition des écrans afin de pouvoir répondre sur n'importe quelle partie de l'application pendant les 10 à 15 minutes de présentation.
