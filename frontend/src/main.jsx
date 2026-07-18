import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './store';
import { setToken, setUser } from './store/slices/authSlice';
import './styles/index.css';

// ============================================
// RESTAURATION DE LA SESSION AU CHARGEMENT
// ============================================
const initApp = async () => {
  const token = localStorage.getItem('token');

  if (token) {
    // Mettre le token dans le store
    store.dispatch(setToken(token));

    // Essayer de récupérer les infos utilisateur
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
      const res = await fetch(`${API_URL}/user`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success && data.data) {
        store.dispatch(setUser(data.data));
      } else {
        // Token invalide, on le supprime
        localStorage.removeItem('token');
        store.dispatch(setToken(null));
      }
    } catch (error) {
      console.log('Impossible de restaurer la session, continue sans...');
      // On garde le token, l'utilisateur devra peut-être se reconnecter
    }
  }

  // Rendre l'application
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </React.StrictMode>
  );
};

// Démarrer l'application
initApp();
