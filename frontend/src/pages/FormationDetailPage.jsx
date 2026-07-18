import {
  AcademicCapIcon,
  ArrowLeftIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  StarIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const FormationDetailPage = () => {
  const { slug } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [formation, setFormation] = useState(null);
  const [formationStats, setFormationStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);

  const loadFormation = async () => {
    try {
      const res = await fetch(`${API_URL}/formations/${slug}`);

      if (!res.ok) {
        if (res.status === 500) {
          throw new Error('Le serveur rencontre un problème. Veuillez réessayer plus tard.');
        } else if (res.status === 404) {
          throw new Error('Formation non trouvée');
        } else if (res.status === 422) {
          throw new Error('Données de formation invalides');
        } else {
          throw new Error(`Erreur ${res.status}: Impossible de charger la formation`);
        }
      }

      const data = await res.json();
      if (data.success && data.data) {
        setFormation(data.data);
      } else if (data.data) {
        setFormation(data.data);
      } else if (data.id) {
        setFormation(data);
      } else {
        setError('Formation non trouvée');
      }
    } catch (error) {
      console.error('Error loading formation:', error);
      setError(error.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const res = await fetch(`${API_URL}/formations/${slug}/stats`, { headers });
      const data = await res.json();
      if (data.success) {
        setFormationStats(data.data);
      }
    } catch {
      console.log('Stats non disponibles');
      // Fallback : calculer depuis les données de la formation
      if (formation) {
        setFormationStats({
          formation_id: formation.id,
          formation_title: formation.title,
          max_students: formation.max_students || null,
          total_inscrits: formation.enrolled_count || 0,
          confirmed: 0,
          pending: 0,
          completed: 0,
          available_spots: formation.max_students ? formation.max_students - (formation.enrolled_count || 0) : null,
          is_full: false,
          enrollment_rate: formation.max_students ? Math.round(((formation.enrolled_count || 0) / formation.max_students) * 100) : null,
        });
      }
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
        ? formations.find(ins => ins.formation?.slug === slug || ins.formation_id === formation?.id)
        : null;

      if (found) setAlreadyEnrolled(true);
    } catch (err) {
      console.error('Error checking enrollment:', err);
    }
  };

  useEffect(() => {
    loadFormation();
    loadStats();
    if (user) checkEnrollment();
  }, [slug, user]);

  if (loading) return <LoadingSpinner />;
  if (error || !formation) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <AcademicCapIcon className="h-24 w-24 text-gray-300 mx-auto mb-6" />
        <h2 className="text-3xl font-bold text-gray-900 mb-4">{error || 'Formation non trouvée'}</h2>
        <Link to="/formations" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold">
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Voir toutes les formations
        </Link>
      </div>
    </div>
  );

  const objectives = (() => {
    try {
      return typeof formation.objectives === 'string' ? JSON.parse(formation.objectives || '[]') : (formation.objectives || []);
    } catch {
      return [];
    }
  })();

  const prerequisites = (() => {
    try {
      return typeof formation.prerequisites === 'string' ? JSON.parse(formation.prerequisites || '[]') : (formation.prerequisites || []);
    } catch {
      return [];
    }
  })();

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4">
        {/* Fil d'Ariane */}
        <Link to="/formations" className="inline-flex items-center text-gray-600 hover:text-[#009FFF] mb-8 transition-colors">
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour aux formations
        </Link>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8">
          <div className="p-8 md:p-12 text-white" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
            <span className="inline-block px-4 py-2 bg-yellow-400 text-yellow-900 rounded-full text-sm font-bold mb-4">
              {formation.category}
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {formation.title}
            </h1>
            <p className="text-white/90 text-lg">{formation.description?.substring(0, 200)}...</p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contenu principal */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>📖 Description</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{formation.description}</p>
            </div>

            {/* Objectifs */}
            {objectives.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>🎯 Objectifs</h2>
                <div className="space-y-3">
                  {objectives.map((obj, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      className="flex items-start space-x-3 p-3 bg-gray-50 rounded-xl">
                      <CheckCircleIcon className="h-6 w-6 text-green-500 mt-0.5 flex-shrink-0" />
                      <p className="text-gray-700">{typeof obj === 'string' ? obj : obj.description || JSON.stringify(obj)}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Prérequis */}
            {prerequisites.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>📋 Prérequis</h2>
                <div className="space-y-2">
                  {prerequisites.map((prereq, i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-xl">
                      <DocumentTextIcon className="h-5 w-5 text-blue-500 flex-shrink-0" />
                      <span className="text-blue-800">{typeof prereq === 'string' ? prereq : prereq.description || JSON.stringify(prereq)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Infos rapides */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center space-x-4">
                <ClockIcon className="h-8 w-8 text-blue-500 flex-shrink-0" />
                <div><p className="text-sm text-gray-500">Durée</p><p className="font-semibold text-gray-900">{formation.duration || 'Flexible'}</p></div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center space-x-4">
                <UserGroupIcon className="h-8 w-8 text-green-500 flex-shrink-0" />
                <div><p className="text-sm text-gray-500">Places</p><p className="font-semibold text-gray-900">{formation.max_students || 'Illimité'}</p></div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 flex items-center space-x-4">
                <CurrencyDollarIcon className="h-8 w-8 text-yellow-500 flex-shrink-0" />
                <div><p className="text-sm text-gray-500">Prix</p><p className="font-semibold text-[#009FFF]">{formation.price > 0 ? `${formation.price} $` : 'Gratuit'}</p></div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Carte d'inscription */}
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-[#009FFF]">
                  {formation.price > 0 ? `${formation.price} $` : 'Gratuit'}
                </div>
                {formation.price > 0 && <p className="text-gray-500 text-sm mt-1">Paiement unique</p>}
              </div>

              {/* Alerte places limitées */}
              {formationStats && formationStats.available_spots !== null && formationStats.available_spots <= 5 && formationStats.available_spots > 0 && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-4 flex items-center space-x-2">
                  <ExclamationTriangleIcon className="h-5 w-5 text-orange-500 flex-shrink-0" />
                  <p className="text-orange-700 text-sm">Plus que {formationStats.available_spots} place(s) !</p>
                </div>
              )}

              {formationStats?.is_full && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-center">
                  <p className="text-red-700 text-sm font-semibold">❌ Formation complète</p>
                </div>
              )}

              {/* Bouton d'inscription */}
              {alreadyEnrolled ? (
                <Link to={`/formations/${formation.slug}/learn`}
                  className="block w-full py-4 text-center rounded-xl text-white font-bold text-lg bg-green-500 hover:bg-green-600 transition-all">
                  ✅ Déjà inscrit - Continuer la formation
                </Link>
              ) : user ? (
                <Link to={`/inscription-rapide/${formation.slug}`}
                  className="block w-full py-4 text-center rounded-xl text-white font-bold text-lg hover:shadow-xl transition-all"
                  style={{ background: formationStats?.is_full ? '#9CA3AF' : 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {formationStats?.is_full ? 'Complet' : 'S\'inscrire maintenant'}
                </Link>
              ) : (
                <Link to={`/inscription?formation=${formation.slug}`}
                  className="block w-full py-4 text-center rounded-xl text-white font-bold text-lg hover:shadow-xl transition-all"
                  style={{ background: formationStats?.is_full ? '#9CA3AF' : 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {formationStats?.is_full ? 'Complet' : 'Créer un compte et s\'inscrire'}
                </Link>
              )}

              {/* WhatsApp */}
              <div className="mt-4 text-center">
                <a href="https://wa.me/243000000000" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center text-green-600 hover:text-green-700 text-sm">
                  <ChatBubbleLeftRightIcon className="h-4 w-4 mr-1" /> Questions ? WhatsApp
                </a>
              </div>
            </div>

            {/* Statistiques */}
            {formationStats && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                  <ChartBarIcon className="h-5 w-5 mr-2 text-[#009FFF]" /> Statistiques
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total inscrits</span>
                    <span className="font-semibold">{formationStats.total_inscrits}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Confirmés</span>
                    <span className="font-semibold text-green-600">{formationStats.confirmed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">En attente</span>
                    <span className="font-semibold text-yellow-600">{formationStats.pending}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Terminés</span>
                    <span className="font-semibold text-blue-600">{formationStats.completed}</span>
                  </div>
                  {formationStats.max_students && (
                    <>
                      <hr className="my-2" />
                      <div className="flex justify-between">
                        <span className="text-gray-500">Places totales</span>
                        <span className="font-semibold">{formationStats.max_students}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Restantes</span>
                        <span className={`font-semibold ${formationStats.available_spots <= 5 ? 'text-red-600' : 'text-green-600'}`}>
                          {formationStats.available_spots}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className={`h-2 rounded-full transition-all duration-500 ${
                          formationStats.enrollment_rate >= 80 ? 'bg-red-500' :
                          formationStats.enrollment_rate >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                        }`} style={{ width: `${formationStats.enrollment_rate}%` }} />
                      </div>
                      <p className="text-xs text-gray-500 text-center mt-1">{formationStats.enrollment_rate}% rempli</p>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Témoignages */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                <StarIcon className="h-5 w-5 mr-2 text-yellow-400" /> Avis des apprenants
              </h3>
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center mb-2">
                    <div className="w-8 h-8 bg-[#009FFF] rounded-full flex items-center justify-center text-white text-xs font-bold mr-3">JM</div>
                    <div>
                      <p className="font-semibold text-sm">Jean M.</p>
                      <div className="flex text-yellow-400">{[...Array(5)].map((_, i) => <StarIcon key={i} className="h-3 w-3 fill-current" />)}</div>
                    </div>
                  </div>
                  <p className="text-gray-600 text-xs italic">"Excellente formation, très bien structurée !"</p>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center mb-2">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold mr-3">SK</div>
                    <div>
                      <p className="font-semibold text-sm">Sarah K.</p>
                      <div className="flex text-yellow-400">{[...Array(5)].map((_, i) => <StarIcon key={i} className="h-3 w-3 fill-current" />)}</div>
                    </div>
                  </div>
                  <p className="text-gray-600 text-xs italic">"J'ai beaucoup appris. Je recommande !"</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormationDetailPage;
