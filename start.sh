#!/bin/bash

echo "🚀 Démarrage de BestMe Academy..."

# Vérifier si les dépendances sont installées
if [ ! -d "backend/vendor" ]; then
    echo "📦 Installation des dépendances PHP..."
    cd backend
    composer install
    cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installation des dépendances Node.js..."
    cd frontend
    npm install
    cd ..
fi

# Vérifier si le .env existe
if [ ! -f "backend/.env" ]; then
    echo "⚙️ Configuration du backend..."
    cd backend
    cp .env.example .env
    php artisan key:generate
    cd ..
fi

# Démarrer les services
echo "🔧 Démarrage du backend..."
cd backend
php artisan serve &
BACKEND_PID=$!
cd ..

echo "🎨 Démarrage du frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ BestMe Academy est en cours d'exécution !"
echo "📡 Backend : http://localhost:8000"
echo "🎨 Frontend : http://localhost:5173"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter."

# Attendre l'interruption
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
