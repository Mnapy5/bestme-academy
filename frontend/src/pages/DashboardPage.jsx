import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DashboardPage = () => {
  const { user, token } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attendre que le state Redux soit chargé
    const timer = setTimeout(() => {
      if (!token || !user) {
        // Pas connecté, rediriger vers login
        navigate('/login');
        return;
      }

      // Rediriger selon le rôle
      switch (user.role) {
        case 'admin':
          navigate('/admin', { replace: true });
          break;
        case 'formateur':
          navigate('/formateur', { replace: true });
          break;
        case 'apprenant':
        default:
          navigate('/apprenant', { replace: true });
          break;
      }

      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [user, token, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-gray-600">Redirection vers votre espace...</p>
        </div>
      </div>
    );
  }

  return null;
};

export default DashboardPage;
