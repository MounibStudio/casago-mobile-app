# Compte-rendu de réunion — Semaine 1 (CR-S01)

- **Projet :** CasaGo (4IIR – Groupe 1, EMSI)
- **Date :** 14 décembre 2026
- **Responsable de réunion :** Mounib Afailal
- **Présents :** Mounib Afailal, Oualaeddine Ejjed, Kamal Ballage, Elias Chakroun

---

## 1. Pourquoi on s'est réunis ?
Cette première réunion de la semaine 1 avait pour but de lancer officiellement le projet **CasaGo**, de valider notre Cahier des Charges, de vérifier que tout le monde maîtrise le fonctionnement de GitHub (Issues, branches et Pull Requests) et de faire le point sur ce que chacun a terminé pour le **Sprint 0**.

---

## 2. Comment on s'est organisé en équipe ?
Pour que personne ne touche aux fichiers des autres et qu'on travaille à parts égales (25 % chacun), on s'est réparti le projet comme suit :

- **Mounib :** mise en place du projet Expo, couleurs/thème, navigation entre les écrans, puis connexion / inscription / profil, et suivi du groupe.
- **Oualaeddine :** tout ce qui concerne la météo (API Open-Meteo), les règles qui conseillent le meilleur transport, l'écran d'accueil et la gestion des appels réseau.
- **Kamal :** recherche d'adresses et calcul d'itinéraires (Nominatim et OpenRouteService), gestion des erreurs API et écrans de recherche / détails d'un trajet.
- **Elias :** liste des lignes et arrêts de Casablanca, sauvegarde hors-ligne sur le téléphone (`AsyncStorage`), composants réutilisables (boutons, champs) et écran des favoris.

On s'est aussi mis d'accord sur deux règles simples pour GitHub :
1. On ne code pas directement sur `main` : chaque tâche a sa propre Issue et sa propre branche, puis on ouvre une Pull Request vers `develop` pour que tout soit relu avant d'être validé.
2. On ne met jamais le fichier `.env` (qui contient les clés API) sur GitHub — on partage seulement `.env.example`.

---

## 3. Ce qu'on a réussi à faire cette semaine (Sprint 0)
Toutes les tâches prévues pour démarrer le projet ont été terminées et validées sur `develop` :

- **Mounib (`#1` et `#2`) :** création du projet Expo et des dossiers, mise en place de `main` et `develop`, création du thème (couleurs, tailles de texte) et des 8 écrans de base reliés avec React Navigation.
- **Oualaeddine (`#3`) :** test de l'API Open-Meteo pour Casablanca et écriture du moteur de recommandation météo/transport (les 33 cas de test passent sans erreur).
- **Kamal (`#4`) :** test des APIs Nominatim et OpenRouteService avec des scripts de vérification et un document récapitulatif pour l'équipe.
- **Elias (`#5`) :** création du fichier des 11 lignes de Casablanca (Tramway T1–T4, Busway BW1–BW2 et 5 lignes de Bus, soit 157 arrêts) et du système de sauvegarde locale sécurisée (`storageService`).

**Petite avance bonus :** Elias a déjà pris de l'avance sur le Sprint 1 en terminant les boutons/champs communs (`#8`) et l'écran **Lignes & Arrêts** (`#12`).

---

## 4. Petits problèmes vus et réglés ensemble
- Lors des tests de l'écran **Lignes & Arrêts** sur navigateur Web, les boutons de filtres (`Tous`, `Tramway`, `Busway`, `Bus`) changeaient de taille et `LineCard` affichait un avertissement parce qu'un bouton était imbriqué dans un autre. Mounib a corrigé l'affichage directement sur `develop`.
- Côté itinéraires, Kamal a confirmé qu'OpenRouteService donne le trajet et la distance à pied, donc on s'appuiera sur notre fichier `casablancaLines.js` pour proposer la correspondance Tram/Busway adaptée.

---

## 5. Ce qu'on fait la semaine prochaine (Sprint 1)
1. **Oualaeddine (`#7` en priorité, puis `#10`) :** préparer le fichier commun `apiClient.js` pour les appels API (attendu par Kamal), puis connecter la vraie météo dans `WeatherContext`.
2. **Mounib (`#9`) :** coder les vrais écrans Connexion, Inscription et Profil avec sauvegarde de session.
3. **Kamal (`#11`) :** coder les services de recherche d'adresse / trajet et le bandeau d'erreur (`ErrorBanner`).
4. **Elias :** comme il a déjà fini son Sprint 1, il va pouvoir aider sur les relectures de code et préparer la suite (écran des Favoris hors-ligne).
