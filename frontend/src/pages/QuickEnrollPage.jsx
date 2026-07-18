import { AcademicCapIcon, ArrowLeftIcon, CheckCircleIcon, ExclamationCircleIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const QuickEnrollPage = () => {
  const { slug } = useParams();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [formation, setFormation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [motivation, setMotivation] = useState('');
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate(`/inscription?formation=${slug}`);
      return;
    }
    loadFormation();
    checkEnrollment();
  }, [slug, user]);

  const loadFormation = async () => {
    try {
      const res = await fetch(`${API_URL}/formations/${slug}`);
      const data = await res.json();
      if (data.success && data.data) {
        setFormation(data.data);
      } else if (data.data) {
        setFormation(data.data);
      } else {
        setFormation(data);
      }
    } catch (error) {
      console.error('Error loading formation:', error);
      setError('Impossible de charger la formation');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/formations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const formations = data.data || data || [];

      const found = Array.isArray(formations)
        ? formations.find(ins => ins.formation?.slug === slug)
        : null;

      if (found) setAlreadyEnrolled(true);
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  };

  const handleEnroll = async () => {
    if (!motivation.trim() || motivation.trim().length < 20) {
      toast.error('Veuillez écrire une motivation d\'au moins 20 caractères');
      return;
    }

    setEnrolling(true);
    try {
      const token = localStorage.getItem('token');

      const res = await fetch(`${API_URL}/apprenant/enroll/${slug}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          motivation: motivation.trim(),
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Erreur lors de l\'inscription');
      }

      toast.success('✅ Inscription réussie ! Vous pouvez maintenant suivre votre formation.');

      setTimeout(() => {
        navigate('/apprenant');
      }, 1500);

    } catch (error) {
      toast.error(error.message);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <ExclamationCircleIcon className="h-24 w-24 text-red-300 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{error}</h2>
        <Link to="/formations" className="text-[#009FFF] hover:underline">Voir toutes les formations</Link>
      </div>
    </div>
  );
  if (!formation) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <AcademicCapIcon className="h-24 w-24 text-gray-300 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900">Formation non trouvée</h2>
        <Link to="/formations" className="text-[#009FFF] hover:underline mt-4 inline-block">Voir toutes les formations</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4">
        <Link to={`/formations/${slug}`} className="inline-flex items-center text-gray-600 hover:text-[#009FFF] mb-8 transition-colors">
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour aux détails
        </Link>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-8 md:p-10">

          {alreadyEnrolled ? (
            <div className="text-center py-8">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}>
                <CheckCircleIcon className="h-24 w-24 text-green-500 mx-auto mb-6" />
              </motion.div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Déjà inscrit !
              </h2>
              <p className="text-gray-600 mb-8 text-lg">
                Vous êtes déjà inscrit à la formation <strong>{formation.title}</strong>.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to={`/formations/${formation.slug}/learn`}
                  className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all">
                  <AcademicCapIcon className="h-5 w-5 mr-2" /> Continuer la formation
                </Link>
                <Link to="/apprenant"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-bold text-lg hover:bg-gray-50 transition-all">
                  Tableau de bord
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-[#022B3F] to-[#009FFF] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <SparklesIcon className="h-10 w-10 text-white" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Inscription rapide
                </h1>
                <p className="text-gray-500 mt-2 text-lg">
                  Bonjour <span className="font-semibold text-[#009FFF]">{user?.first_name}</span> ! 👋
                </p>
              </div>

              <div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-2xl p-6 text-white mb-8 shadow-lg">
                <h3 className="font-bold text-xl mb-3">{formation.title}</h3>
                <div className="flex flex-wrap gap-4 text-sm opacity-90">
                  <span className="flex items-center">⏱️ {formation.duration}</span>
                  <span className="flex items-center">📚 {formation.category}</span>
                  <span className="flex items-center font-bold">
                    💰 {formation.price > 0 ? `${formation.price}$` : 'Gratuit'}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Pourquoi souhaitez-vous suivre cette formation ? *
                    <span className="text-gray-400 font-normal ml-2">(minimum 20 caractères)</span>
                  </label>
                  <textarea
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    rows={5}
                    placeholder="Expliquez brièvement vos motivations et ce que vous espérez accomplir grâce à cette formation..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all resize-none"
                  />
                  <div className="flex justify-between items-center mt-1">
                    <p className={`text-xs ${motivation.length >= 20 ? 'text-green-500' : 'text-gray-400'}`}>
                      {motivation.length}/20 caractères minimum
                    </p>
                    {motivation.length >= 20 && <CheckCircleIcon className="h-4 w-4 text-green-500" />}
                  </div>
                </div>

                <button
                  onClick={handleEnroll}
                  disabled={enrolling || motivation.trim().length < 20}
                  className="w-full py-4 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {enrolling ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Inscription en cours...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <CheckCircleIcon className="h-5 w-5 mr-2" />
                      Confirmer l'inscription
                    </span>
                  )}
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-200">
                <p className="text-center text-sm text-gray-500">
                  Ce n'est pas votre compte ?{' '}
                  <button
                    onClick={() => {
                      localStorage.removeItem('token');
                      navigate(`/inscription?formation=${slug}`);
                    }}
                    className="text-[#009FFF] hover:underline font-medium"
                  >
                    Se connecter avec un autre compte
                  </button>
                </p>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default QuickEnrollPage;
