# CasaGo — Rapport de tests (Livrable 4)

**Projet :** CasaGo — Mobilité urbaine intelligente à Casablanca  
**Formation :** 4IIR – Groupe 1, EMSI  
**Date :** 23 décembre 2026  
**Dépôt :** [MounibStudio/casago-mobile-app](https://github.com/MounibStudio/casago-mobile-app)

---

## 1. Stratégie de test

Pour vérifier la fiabilité de l'application avant la soutenance, trois niveaux de contrôle ont été mis en place :

1. **Tests unitaires automatisés hors-ligne (`npm test`) :** script unique `docs/tests/casago-test.mjs` exécuté avec Node.js (`node:assert/strict`), couvrant les moteurs métier, les données locales, les favoris et les utilitaires sans dépendre d'Internet.
2. **Tests des API REST externes (Sprint 0) :** vérification manuelle et par scripts des réponses d'**Open-Meteo**, **Nominatim** et **OpenRouteService** (`docs/tests/open-meteo-test.md` et `docs/tests/api-routing-tests.md`).
3. **Vérification de compilation et tests fonctionnels :** export Expo Web (`npx expo export --platform web`) et parcours manuel des 9 écrans de l'application.

---

## 2. Résultats des tests unitaires automatisés (`npm test`)

Commande exécutée : `node docs/tests/casago-test.mjs`

| # | Scénario testé | Ce qui est vérifié | Statut |
|---|---|---|---|
| 1 | **Moteur météo (`R1`–`R8`)** | Règles pluie forte/faible, chaleur, vent, marche courte/longue, froid et mode hors-ligne | **PASS** |
| 2 | **Service météo & cache** | Normalisation sur 15 min (`900 s`), validité du cache 6 h et repli hors-ligne | **PASS** |
| 3 | **Réseau et API** | Timeout HTTP fixé à `8000 ms`, messages d'erreur (`ECONNABORTED`, `404`), détection `NetInfo` | **PASS** |
| 4 | **Favoris hors-ligne** | Clés normalisées (`lineId:stopName`), ajout/suppression (`toggleFavoriteInList`) et migration | **PASS** |
| 5 | **GPS, arrêts et préférences** | Zone Casablanca (incluant Ouest BW2, rejetant Rabat), normalisation des préférences et `findNearestStop` | **PASS** |
| 6 | **Agences, tarifs et abonnements** | Jeu de données local (`>= 6` agences, `>= 4` tarifs, `>= 4` abonnements) et filtres | **PASS** |
| 7 | **Heures de pointe, tri & GeoJSON** | Détection semaine/week-end, tri multi-modes avec badges et extraction du tracé SVG | **PASS** |

**Bilan automatisé :** **7 tests réussis, 0 échec, Total : 7**.

---

## 3. Résultats des tests d'API externes (Sprint 0 — 13/12/2026)

- **Open-Meteo (`#3`, `docs/tests/open-meteo-test.md`) :** appel validé pour Casablanca (`33.5731`, `-7.5898`, fuseau `Africa/Casablanca`, intervalle `900 s`). Données récupérées : température `12.6 °C`, précipitations `0.00 mm`, vent `4.1 km/h`, code météo `0`.
- **Nominatim (`#4`, `docs/tests/api-routing-tests.md`) :** recherche bornée sur Casablanca (`viewbox`, `bounded=1`, `User-Agent` personnalisé, limite `1 req/s`). Les lieux de Casablanca (*Maârif*, *Gare Casa-Port*) remontent correctement et les lieux hors zone (*Tour Hassan* à Rabat) sont filtrés.
- **OpenRouteService (`#4`, `docs/tests/api-routing-tests.md`) :** itinéraire GeoJSON validé sur *Maârif → Gare Casa-Port* (`HTTP 200`, `3 489,9 m`, `2 512,7 s`, `47` étapes, `158` points de géométrie).

---

## 4. Compilation et parcours fonctionnels

- **Export Expo Web (`npx expo export --platform web`) :** bundle compilé avec succès sur la branche de test simplifiée `refactor/simplify-app` (**743 modules**, sortie `dist/`).
- **Parcours vérifiés dans l'interface :**
  - Connexion / inscription locale et persistance de session après rechargement ;
  - Accueil météo, recommandation dynamique et état du trafic ;
  - Recherche d'itinéraire avec bouton *« Ma position »* (GPS), suggestions locales et inversion Départ/Arrivée ;
  - Comparateur multi-modes (À pied, Tramway, Busway, Bus, Petit Taxi), filtres, carte SVG et mise en favori ;
  - Consultation des lignes/arrêts, écran *Agences, tarifs & abonnements*, gestion des favoris hors-ligne et réglages du Profil.

---

## 5. Conclusion

L'ensemble des tests unitaires (`7 / 7`) et les vérifications de compilation passent sans erreur. L'application répond aux exigences du cahier des charges et est prête pour la validation finale de l'équipe sur `refactor/simplify-app` avant le passage sur `main`.
