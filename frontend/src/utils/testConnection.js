import { realApi } from '../services/api';

export const testBackendConnection = async () => {
  console.log('🔍 Test de connexion au backend...');

  try {
    const response = await realApi.get('/formations');
    console.log('✅ Backend connecté !', response.status);
    console.log('📊 Données reçues :', response.data);
    return true;
  } catch (error) {
    console.log('❌ Backend non disponible :', error.message);
    console.log('ℹ️  Utilisation des données mock en attendant...');
    return false;
  }
};

// Exécuter au démarrage
testBackendConnection();
