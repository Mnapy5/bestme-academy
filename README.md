# 🎓 BestMe Academy

Plateforme de formation en ligne pour la jeunesse congolaise.

## 📊 Stack Technique

### Frontend
- **React 19.2.6** - Framework UI
- **Vite** - Build tool
- **Redux Toolkit** - State management
- **React Router DOM v7** - Routing
- **Tailwind CSS v4** - Styling
- **Axios** - HTTP client
- **Framer Motion** - Animations
- **React Hook Form + Yup** - Formulaires et validation
- **Recharts** - Graphiques
- **React Hot Toast** - Notifications

### Backend
- **Laravel 13** - Framework PHP
- **Laravel Sanctum** - Authentification API
- **Spatie Laravel Permission** - Gestion des rôles
- **SQLite/MySQL** - Base de données

---

## ✨ Fonctionnalités

### Pour les Apprenants
- 📚 Catalogue de formations
- 📝 Inscription en ligne
- 📊 Suivi de progression
- 🎓 Certificats
- 💳 Paiements en ligne
- 📅 Événements

### Pour les Formateurs
- 👨‍🏫 Gestion des formations
- 👥 Suivi des apprenants
- 📄 Supports de cours
- 💬 Feedbacks

### Pour les Administrateurs
- 📊 Tableau de bord avec statistiques
- 👤 Gestion des utilisateurs
- 📚 Gestion des formations
- 💰 Gestion des paiements
- 📅 Gestion des événements

---

## 🚀 Démarrage Rapide

### Prérequis
- PHP 8.3+, Composer 2.x
- Node.js 18+, NPM 9+
- SQLite

### Installation

```bash
# Backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve

# Frontend (nouveau terminal)
cd frontend
npm install
npm run dev
```

### Accès
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- Documentation API: http://localhost:8000/api/v1

---

## 📁 Structure du Projet

```
bestme-academy/
├── backend/          # API Laravel
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/V1/  # 7 contrôleurs
│   │   │   └── Middleware/CheckRole.php
│   │   └── Models/   # 6 modèles Eloquent
│   ├── database/migrations/  # 5 migrations
│   └── routes/api.php  # 25 routes API
│
├── frontend/         # React + Vite
│   ├── src/
│   │   ├── components/  # Composants réutilisables
│   │   ├── pages/       # Pages de l'application
│   │   ├── store/       # Redux slices
│   │   ├── services/api.js  # Axios instance
│   │   └── utils/constants.js
│   └── dist/            # Build production
│
└── docs/             # Documentation
    ├── API.md
    ├── DATABASE.md
    ├── DEPLOYMENT.md
    └── INSTALLATION.md
```

---

## 🔧 Configuration

### Variables d'environnement

**Backend (.env)**
```env
APP_URL=http://localhost:8000
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

**Frontend (.env)**
```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## 🛡️ Sécurité

- ✅ Authentification via Laravel Sanctum
- ✅ Gestion des rôles (admin, formateur, apprenant)
- ✅ Protection XSS (DOMPurify)
- ✅ CSP (Content Security Policy)
- ✅ Tokens en sessionStorage
- ✅ Validation des formulaires
- ✅ Sanitization des entrées

---

## 🎨 Design

- **Tailwind CSS v4** avec thème personnalisé
- **Couleurs:**
  - Bleu foncé: `#022B3F`
  - Bleu clair: `#009FFF`
  - Jaune accent: `#FFFF00`
- **Glassmorphism** et effets modernes
- **Animations** avec Framer Motion
- **Responsive** (mobile-first)

---

## 📊 API Endpoints

### Authentification
- `POST /api/v1/register` - Inscription
- `POST /api/v1/login` - Connexion
- `POST /api/v1/logout` - Déconnexion
- `GET /api/v1/user` - Utilisateur connecté

### Formations
- `GET /api/v1/formations` - Liste des formations
- `GET /api/v1/formations/{slug}` - Détail d'une formation
- `POST /api/v1/formateur/formations` - Créer (formateur)
- `GET /api/v1/formateur/formations` - Mes formations (formateur)

### Événements
- `GET /api/v1/events` - Liste des événements
- `GET /api/v1/events/featured` - Événements mis en avant
- `GET /api/v1/events/{slug}` - Détail d'un événement

### Dashboard
- `GET /api/v1/dashboard/admin` - Stats admin
- `GET /api/v1/dashboard/formateur` - Stats formateur
- `GET /api/v1/dashboard/apprenant` - Stats apprenant

### Administration
- `GET /api/v1/admin/users` - Liste des utilisateurs
- `DELETE /api/v1/admin/users/{id}` - Supprimer un utilisateur
- `GET /api/v1/admin/formations` - Toutes les formations
- `GET /api/v1/admin/inscriptions` - Toutes les inscriptions
- `GET /api/v1/admin/payments` - Tous les paiements

---

## 🧪 Tests

### Backend
```bash
php artisan test
```

### Frontend
```bash
npm test
```

---

## 📦 Build Production

### Frontend
```bash
npm run build
# Résultat dans dist/
```

### Backend
```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## 🚢 Déploiement

Voir [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) pour les instructions complètes.

---

## 🤝 Contribution

Les contributions sont les bienvenues! Voir [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 📝 Licence

MIT © BestMe Academy

---

## 👥 Équipe

- **Responsable Technique:** [Mnapy5]
- **Développement:** [Mnapy5]
- **Design:** [Mnapy5]

---

## 📞 Contact

- **Email:** contact@bestmeacademy.cd
- **WhatsApp:** +243 000 000 000
- **Adresse:** 123 Avenue de la Libération, Kinshasa/Gombe, RDC

---

## 🙏 Remerciements

Merci à tous ceux qui contribuent au développement de BestMe Academy et à la formation de la jeunesse congolaise! 🇨🇩

---

**Fait avec ❤️ à Kinshasa**
