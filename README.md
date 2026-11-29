# Dari – site immobilier (React + PHP + SQLite/MySQL)

```
dari-react/
├─ src/          front React (Vite)
└─ backend/      API PHP + base SQLite (ou MySQL)
   ├─ database/  schema_sqlite.sql, schema.sql (MySQL), seed_properties.sql
   ├─ public/    index.php (point d'entrée), .htaccess, uploads/
   ├─ src/       bootstrap.php (DB, auth, helpers), routes.php (toute la logique)
   └─ install.php
```

## Lancer en local (Windows / VS Code, sans rien installer d'autre que PHP et Node)

La base est **SQLite** par défaut : un simple fichier `backend/database/dari.sqlite`, créé par `install.php`.
Prérequis : PHP ≥ 8.1 avec l'extension `pdo_sqlite` (activée par défaut dans PHP) et Node.js.

1. **Backend** (un terminal, dans le dossier `backend`) :
   ```bash
   cd backend
   php install.php                                  # tables + 29 annonces + compte agent@dari.ma / dari1234
   php -S localhost:8000 -t public public/index.php # API sur http://localhost:8000/api
   ```
2. **Front** (un 2e terminal, à la racine du projet) :
   ```bash
   npm install
   npm run dev        # http://localhost:5173  (le proxy Vite envoie /api et /uploads vers PHP)
   ```
Test rapide : http://localhost:8000/api/properties doit afficher du JSON.
Repartir de zéro : arrêter PHP, supprimer `backend/database/dari.sqlite`, relancer `php install.php`.

### Option : MySQL / MariaDB
Définir `DB_DRIVER=mysql` puis `DB_HOST DB_PORT DB_NAME DB_USER DB_PASS` (voir `backend/.env.example`), créer la base
(`CREATE DATABASE dari CHARACTER SET utf8mb4;` + un utilisateur), activer `pdo_mysql`, et lancer `php install.php`.

## Fonctionnalités ajoutées
- Comptes (inscription / connexion, mots de passe hachés, jeton Bearer 30 jours)
- Annonces en base : publier, modifier, supprimer, upload de photos
- Favoris liés au compte (fusion avec les favoris faits avant connexion)
- **Comparateur** de 2–3 biens (prix, prix/m², surface, note… meilleur valeur surlignée)
- **Réservation de visite** : le propriétaire génère des créneaux, le visiteur en réserve un, le propriétaire confirme/refuse, le visiteur peut annuler (le créneau est libéré). Réservation protégée contre les doubles réservations (transaction + verrou).
- **Avis** : 1 à 5 étoiles + commentaire facultatif, un avis par personne et par bien (modifiable), note moyenne sur les cartes
- **Calcul des mensualités** : prix − apport ÷ nombre de mois (taux 0 %) ou formule de crédit avec taux annuel
- Formulaires de contact enregistrés dans la table `messages`

## Production
- `npm run build`, servir `dist/` ; Apache/Nginx : `/api` et `/uploads` → `backend/public` (le `.htaccess` fourni gère Apache), tout le reste → `index.html`.
- Définir `FRONTEND_ORIGIN` (CORS) si front et API sont sur des domaines différents, et changer le mot de passe du compte agent.
