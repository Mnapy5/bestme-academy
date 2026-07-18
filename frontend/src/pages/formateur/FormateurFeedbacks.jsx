import {
  AcademicCapIcon,
  ChatBubbleLeftRightIcon,
  StarIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const FormateurFeedbacks = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFormation, setSelectedFormation] = useState('all');
  const [formations, setFormations] = useState([]);
  const [stats, setStats] = useState({ total: 0, averageRating: 0 });

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/formateur/feedbacks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const fb = data?.data || data || [];
      setFeedbacks(Array.isArray(fb) ? fb : []);

      // Extraire les formations uniques
      const uniqueFormations = [...new Set(fb.map(f => f.formation_title || f.formation?.title).filter(Boolean))];
      setFormations(uniqueFormations);

      // Calculer les stats
      const total = fb.length;
      const avgRating = total > 0 ? (fb.reduce((sum, f) => sum + (f.rating || 0), 0) / total).toFixed(1) : 0;
      setStats({ total, averageRating: avgRating });
    } catch (error) {
      console.error('Error:', error);
      toast.error('Erreur de chargement des feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const filteredFeedbacks = selectedFormation === 'all'
    ? feedbacks
    : feedbacks.filter(f => (f.formation_title || f.formation?.title) === selectedFormation);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
          💬 Feedbacks des apprenants
        </h2>
        <p className="text-gray-500 text-sm mt-1">Avis et évaluations laissés par vos apprenants</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total feedbacks', value: stats.total, icon: ChatBubbleLeftRightIcon, color: 'bg-blue-500' },
          { label: 'Note moyenne', value: `${stats.averageRating}/5`, icon: StarIcon, color: 'bg-yellow-500' },
          { label: 'Formations', value: formations.length, icon: AcademicCapIcon, color: 'bg-green-500' },
          { label: 'Apprenants', value: [...new Set(feedbacks.map(f => f.user_name || f.user?.first_name))].length, icon: UserGroupIcon, color: 'bg-purple-500' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-4">
            <div className={`${stat.color} p-2 rounded-xl inline-block mb-2`}>
              <stat.icon className="h-5 w-5 text-white" />
            </div>
            <p className="text-xs text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Filtre par formation */}
      {formations.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setSelectedFormation('all')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              selectedFormation === 'all' ? 'text-white shadow-lg' : 'bg-white text-gray-600 border border-gray-200'
            }`}
            style={selectedFormation === 'all' ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}>
            Toutes les formations
          </button>
          {formations.map((f) => (
            <button key={f} onClick={() => setSelectedFormation(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedFormation === f ? 'text-white shadow-lg' : 'bg-white text-gray-600 border border-gray-200'
              }`}
              style={selectedFormation === f ? { background: '#009FFF' } : {}}>
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Liste des feedbacks */}
      {filteredFeedbacks.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredFeedbacks.map((fb, index) => (
            <motion.div key={fb.id || index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">

              {/* En-tête avec avatar et nom */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md"
                    style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                    {fb.user_name?.[0] || fb.user?.first_name?.[0] || 'A'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {fb.user_name || `${fb.user?.first_name || 'Apprenant'} ${fb.user?.last_name || ''}`}
                    </p>
                    <p className="text-sm text-gray-500">{fb.formation_title || fb.formation?.title || 'Formation'}</p>
                    <p className="text-xs text-gray-400">
                      {fb.created_at ? new Date(fb.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                    </p>
                  </div>
                </div>
                {/* Étoiles */}
                <div className="flex space-x-0.5">
                  {[...Array(5)].map((_, i) => (
                    i < (fb.rating || 5) ? (
                      <StarSolid key={i} className="h-5 w-5 text-yellow-400" />
                    ) : (
                      <StarIcon key={i} className="h-5 w-5 text-gray-300" />
                    )
                  ))}
                </div>
              </div>

              {/* Contenu du feedback */}
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-700 text-sm leading-relaxed italic">
                  "{fb.content || fb.message || 'Aucun commentaire'}"
                </p>
              </div>

              {/* Badge approuvé */}
              <div className="mt-3 flex justify-end">
                {fb.is_approved ? (
                  <span className="text-xs text-green-600 font-medium">✅ Approuvé</span>
                ) : (
                  <span className="text-xs text-yellow-600 font-medium">⏳ En attente</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <ChatBubbleLeftRightIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
          </motion.div>
          <h3 className="text-lg font-semibold text-gray-500 mb-2">Aucun feedback pour le moment</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Les feedbacks de vos apprenants apparaîtront ici lorsqu'ils auront terminé vos formations et laissé leur avis.
          </p>
        </div>
      )}

      {/* Résumé des notes */}
      {feedbacks.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📊 Répartition des notes</h3>
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = feedbacks.filter(f => f.rating === star).length;
              const percentage = feedbacks.length > 0 ? Math.round((count / feedbacks.length) * 100) : 0;
              return (
                <div key={star} className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1 w-16">
                    <span className="text-sm font-medium text-gray-700">{star}</span>
                    <StarSolid className="h-4 w-4 text-yellow-400" />
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2.5">
                    <div className="h-2.5 rounded-full" style={{
                      width: `${percentage}%`,
                      background: star >= 4 ? '#10B981' : star >= 3 ? '#F59E0B' : '#EF4444'
                    }} />
                  </div>
                  <span className="text-sm text-gray-500 w-10 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default FormateurFeedbacks;
