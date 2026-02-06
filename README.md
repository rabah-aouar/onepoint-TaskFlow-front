# TaskFlow Frontend

Frontend moderne en Vue.js pour l'application TaskFlow.

## Fonctionnalités Implémentées

*   **Interface Utilisateur** :
    *   Design Premium avec esthétique Glassmorphism.
    *   Mise en page réactive (Responsive) utilisant **Tailwind CSS**.
    *   Transitions fluides et micro-interactions.
*   **Authentification** :
    *   Vues de Connexion et d'Inscription.
    *   Stockage sécurisé des tokens JWT (localStorage).
    *   Injection automatique du token dans les requêtes API (Intercepteurs Axios).
*   **Tableau de Bord des Tâches** :
    *   Liste paginée des tâches.
    *   Filtrage par statut (À FAIRE, EN COURS, TERMINÉ).
    *   Fonctionnalité de recherche.
    *   Création et modification de tâches via des modales intuitives.
*   **Gestion d'État** : État centralisé utilisant **Pinia** (Auth Store, Task Store).
*   **Tests** : Tests unitaires pour les Vues et les Stores utilisant **Vitest**.

## Comment Lancer le Projet

### Prérequis
*   Node.js (LTS recommandé)
*   npm ou yarn

### Installation

Installez les dépendances :

```bash
npm install
# OU
yarn install
```

### Serveur de Développement

Lancez le serveur de développement avec Hot Module Replacement (HMR) :

```bash
npm run dev
# OU
yarn dev
```

L'application sera accessible sur `http://localhost:5173` (port Vite par défaut).

### Exécution des Tests

Lancez les tests unitaires avec Vitest :

```bash
npm run test
# OU
yarn test
```

### Build pour la Production

Compilez et minifiez pour la production :

```bash
npm run build
```
