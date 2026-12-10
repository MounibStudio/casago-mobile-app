# CasaGo — Mobilité urbaine intelligente à Casablanca

Application mobile multiplateforme développée en **React Native (Expo / JavaScript)** dans le cadre du module Développement Mobile (4IIR – G1, EMSI).

## Équipe
- **Mounib Afailal** (`MounibStudio`) — Responsable du groupe
- **Oualaeddine Ejjed** (`Oualaeddineejj`)
- **Kamal Ballage** (`Knizmo`)
- **Elias Chakroun** (`Yushi5058`)

## Démarrage rapide (pour les membres du groupe)

1. **Cloner le dépôt et installer les dépendances :**
   ```bash
   git clone https://github.com/MounibStudio/casago-mobile-app.git
   cd casago-mobile-app
   npm install
   ```
2. **Configurer les variables d'environnement :**
   ```bash
   cp .env.example .env
   ```
   Puis renseignez votre clé OpenRouteService dans `.env` (`EXPO_PUBLIC_ORS_API_KEY=...`). **Ne commitez jamais `.env`.**
3. **Lancer l'application :**
   ```bash
   npx expo start
   ```

## Workflow Git & GitHub (obligatoire)
- **`main`** : branche stable (releases uniquement).
- **`develop`** : branche d'intégration commune.
- **Avant de coder une Issue (`#X`) :**
  ```bash
  git checkout develop
  git pull origin develop
  git checkout -b feature/<numero>-<nom-court>
  ```
- **Commits réguliers :** utilisez le format *Conventional Commits* (`feat(auth): ...`, `fix(weather): ...`, `docs: ...`).
- **Pull Request :** ouvrez une PR vers `develop` en ajoutant `Closes #<numero>` dans la description.
