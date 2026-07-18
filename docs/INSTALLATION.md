# Guide d'Installation - BestMe Academy

## 📋 Prérequis

- PHP 8.3+
- Composer 2.x
- Node.js 18+
- NPM 9+
- SQLite (ou MySQL/PostgreSQL)
- Git

---

## 🔧 Installation Backend (Laravel)

### 1. Cloner le repository
```bash
git clone <url-du-repo>
cd bestme-academy/backend
```

### 2. Installer les dépendances
```bash
composer install
```

### 3. Configuration de l'environnement
```bash
cp .env.example .env
php artisan key:generate
```

### 4. Configurer la base de données
Éditer le fichier `.env`:
```env
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

Créer la base de données SQLite:
```bash
touch database/database.sqlite
```

### 5. Exécuter les migrations
```bash
php artisan migrate
```

### 6. Créer un utilisateur admin
```bash
php artisan tinker
>>> \App\Models\User::create([
...     'first_name' => 'Admin',
...     'last_name' => 'User',
...     'email' => 'admin@bestmeacademy.cd',
...     'password' => bcrypt('password123'),
...     'role' => 'admin',
...     'is_active' => true
... ]);
>>> \Spatie\Permission\Contracts\Role::findByName('admin')->givePermissionTo('admin');
```

### 7. Démarrer le serveur
```bash
php artisan serve
```

Le backend sera accessible sur `http://localhost:8000`

---

## 🎨 Installation Frontend (React + Vite)

### 1. Aller dans le dossier frontend
```bash
cd ../frontend
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configuration de l'environnement
Créer un fichier `.env`:
```env
VITE_API_URL=http://localhost:8000/api/v1
```

### 4. Démarrer le serveur de développement
```bash
npm run dev
```

Le frontend sera accessible sur `http://localhost:5173`

---

## 🚀 Build de Production

### Frontend
```bash
npm run build
```

Les fichiers de build seront dans le dossier `dist/`

### Backend
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## 📦 Structure du Projet

```
bestme-academy/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   └── Api/
│   │   │   │       └── V1/          # Contrôleurs API
│   │   │   │           ├── AuthController.php
│   │   │   │           ├── FormationController.php
│   │   │   │           ├── EventController.php
│   │   │   │           ├── TestimonialController.php
│   │   │   │           ├── DashboardController.php
│   │   │   │           ├── AdminController.php
│   │   │   │           └── InscriptionController.php
│   │   │   └── Middleware/
│   │   │       └── CheckRole.php    # Middleware de rôles
│   │   └── Models/
│   │       ├── User.php
│   │       ├── Formation.php
│   │       ├── Event.php
│   │       ├── Testimonial.php
│   │       ├── Inscription.php
│   │       └── Payment.php
│   ├── database/
│   │   └── migrations/
│   │       ├── 2024_01_01_000001_create_formations_table.php
│   │       ├── 2024_01_01_000002_create_events_table.php
│   │       ├── 2024_01_01_000003_create_testimonials_table.php
│   │       ├── 2024_01_01_000004_create_inscriptions_table.php
│   │       └── 2024_01_01_000005_create_payments_table.php
│   └── routes/
│       └── api.php                   # Routes API v1
│
├── frontend/                # React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # Composants réutilisables
│   │   │   │   ├── LoadingSpinner.jsx
│   │   │   │   ├── SearchModal.jsx
│   │   │   │   └── NotificationBell.jsx
│   │   │   ├── layout/              # Layout components
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Footer.jsx
│   │   │   ├── forms/               # Formulaires
│   │   │   │   └── InscriptionForm.jsx
│   │   │   └── ui/                  # Composants UI
│   │   │       ├── SafeText.jsx     # Sanitization XSS
│   │   │       └── Skeleton.jsx      # Loading skeletons
│   │   ├── pages/
│   │   │   ├── admin/               # Pages admin
│   │   │   │   └── AdminDashboard.jsx
│   │   │   ├── formateur/           # Pages formateur
│   │   │   │   └── FormateurDashboard.jsx
│   │   │   ├── apprenant/           # Pages apprenant
│   │   │   │   └── ApprenantDashboard.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── FormationsPage.jsx
│   │   │   ├── FormationDetailPage.jsx
│   │   │   ├── EventsPage.jsx
│   │   │   ├── BlogPage.jsx
│   │   │   ├── ContactPage.jsx
│   │   │   └── InscriptionPage.jsx
│   │   ├── store/                   # Redux store
│   │   │   ├── index.js
│   │   │   └── slices/
│   │   │       ├── authSlice.js
│   │   │       └── uiSlice.js
│   │   ├── services/
│   │   │   └── api.js               # Instance Axios centralisée
│   │   └── utils/
│   │       └── constants.js         # Constantes API
│   └── package.json
│
└── docs/                    # Documentation
    ├── API.md
    ├── DATABASE.md
    ├── DEPLOYMENT.md
    └── INSTALLATION.md
```

---

## 🔐 Variables d'Environnement Backend

### Fichier `.env` backend

```env
APP_NAME=BestMe Academy
APP_ENV=local
APP_KEY=base64:VOTRE_CLE_ICI
APP_DEBUG=true
APP_URL=http://localhost:8000

LOG_CHANNEL=stack
LOG_LEVEL=debug

DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120

# Sanctum (API Authentication)
SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DOMAIN=localhost

# CORS (si nécessaire en production)
CORS_ALLOWED_ORIGINS=http://localhost:5173,https://votre-domaine.com
```

---

## 🔑 Rôles et Permissions

### Rôles disponibles
- **admin** - Accès complet à toutes les fonctionnalités
- **formateur** - Gestion de ses formations, apprenants
- **apprenant** - Accès aux formations, inscriptions
- **partenaire** - Accès limité (à définir)

### Permissions par rôle

#### Admin
- Gestion des utilisateurs (CRUD)
- Gestion des formations (CRUD)
- Gestion des événements (CRUD)
- Gestion des inscriptions
- Gestion des paiements
- Voir les statistiques

#### Formateur
- Voir ses formations
- Créer/modifier ses formations
- Voir ses apprenants
- Gérer les supports de cours

#### Apprenant
- Voir les formations publiées
- S'inscrire aux formations
- Voir ses inscriptions
- Accéder aux supports

---

## 🛠️ Commandes Utiles

### Backend
```bash
# Installer les dépendances
composer install

# Exécuter les migrations
php artisan migrate

# Exécuter les seeders
php artisan db:seed

# Démarrer le serveur
php artisan serve

# Nettoyer le cache
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Voir les routes
php artisan route:list

# Créer un contrôleur
php artisan make:controller Api/V1/NomController

# Créer un modèle
php artisan make:model Nom

# Créer une migration
php artisan make:migration create_nom_table
```

### Frontend
```bash
# Installer les dépendances
npm install

# Démarrer le serveur de dev
npm run dev

# Build production
npm run build

# Preview du build
npm run preview

# Linter
npm run lint

# Formater le code
npm run format
```

---

## 🧪 Tests

### Backend
```bash
# Exécuter tous les tests
php artisan test

# Exécuter un test spécifique
php artisan test --filter=NomTest
```

### Frontend
```bash
# Installer Vitest (si pas déjà fait)
npm install -D vitest @testing-library/react @testing-library/jest-dom

# Exécuter les tests
npm test
```

---

## 🚢 Déploiement en Production

### Backend

1. **Configurer le serveur web** (Nginx/Apache)
2. **Configurer HTTPS** (Let's Encrypt)
3. **Configurer CORS** pour le domaine de production
4. **Optimiser Laravel:**
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
5. **Configurer les jobs queues** (Redis/Beanstalkd)
6. **Configurer les backups** de la base de données

### Frontend

1. **Build de production:**
   ```bash
   npm run build
   ```

2. **Déployer le dossier `dist/`** sur un serveur web (Nginx/Apache) ou CDN

3. **Configurer le proxy reverse** pour les appels API

---

## 🐛 Dépannage

### Erreur CORS
- Vérifier que le backend est démarré sur le port 8000
- Vérifier que le proxy Vite est configuré dans `vite.config.js`
- Vérifier les headers CORS dans `bootstrap/app.php`

### Erreur 404 sur les routes API
- Vérifier que `bootstrap/app.php` charge bien `routes/api.php`
- Vérifier que les contrôleurs existent
- Exécuter `php artisan route:list` pour voir les routes

### Erreur de migration
- Vérifier que la base de données existe
- Vérifier les credentials dans `.env`
- Exécuter `php artisan migrate:fresh` pour recommencer

### Build frontend échoue
- Vérifier les imports (pas de `axios` direct, utiliser `api`)
- Vérifier les chemins des fichiers
- Exécuter `npm run lint` pour voir les erreurs

---

## 📚 Documentation Supplémentaire

- [Laravel Documentation](https://laravel.com/docs)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [Spatie Laravel Permission](https://spatie.be/docs/laravel-permission)

---

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/amelioration`)
3. Commit (`git commit -m 'Ajout d'une fonctionnalité'`)
4. Push (`git push origin feature/amelioration`)
5. Ouvrir une Pull Request

---

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

## 👥 Équipe

- **Responsable Technique:** [Votre nom]
- **Développement:** [Noms des développeurs]

---

## 📞 Support

Pour toute question ou problème:
- Email: support@bestmeacademy.cd
- WhatsApp: +243 000 000 000
