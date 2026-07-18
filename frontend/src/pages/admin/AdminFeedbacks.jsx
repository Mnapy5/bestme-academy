import {
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  EyeSlashIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const AdminFeedbacks = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0, averageRating: 0 });

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/admin/feedbacks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    // CORRECTION : s'assurer que fb est un tableau
    const fb = data?.data || data || [];
    const feedbacksArray = Array.isArray(fb) ? fb : [];

    setFeedbacks(feedbacksArray);

    // Calculer les stats
    const total = feedbacksArray.length;
    const approved = feedbacksArray.filter(f => f.is_approved).length;
    const pending = total - approved;
    const avgRating = total > 0 ? (feedbacksArray.reduce((sum, f) => sum + (f.rating || 0), 0) / total).toFixed(1) : 0;
    setStats({ total, approved, pending, averageRating: avgRating });

  } catch (error) {
    console.error('Error:', error);
    setFeedbacks([]);
    setStats({ total: 0, approved: 0, pending: 0, averageRating: 0 });
  } finally {
    setLoading(false);
  }
};

  const toggleApproval = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/feedbacks/${id}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ is_approved: !currentStatus }),
      });
      setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, is_approved: !currentStatus } : f));
      toast.success(currentStatus ? 'Feedback masqué' : 'Feedback approuvé');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce feedback ?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/feedbacks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setFeedbacks(prev => prev.filter(f => f.id !== id));
      toast.success('Feedback supprimé');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const filteredFeedbacks = feedbacks.filter(f => {
    if (filter === 'approved') return f.is_approved;
    if (filter === 'pending') return !f.is_approved;
    return true;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
          💬 Feedbacks
        </h2>
        <p className="text-gray-500 text-sm mt-1">Avis et évaluations des apprenants</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, icon: ChatBubbleLeftRightIcon, color: 'bg-blue-500' },
          { label: 'Approuvés', value: stats.approved, icon: CheckCircleIcon, color: 'bg-green-500' },
          { label: 'En attente', value: stats.pending, icon: EyeSlashIcon, color: 'bg-yellow-500' },
          { label: 'Note moyenne', value: `${stats.averageRating}/5`, icon: StarIcon, color: 'bg-purple-500' },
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

      {/* Filtres */}
      <div className="flex gap-2">
        {[
          { value: 'all', label: 'Tous' },
          { value: 'approved', label: 'Approuvés' },
          { value: 'pending', label: 'En attente' },
        ].map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.value ? 'text-white shadow-lg' : 'bg-white text-gray-600 border border-gray-200'
            }`}
            style={filter === f.value ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste des feedbacks */}
      <div className="grid md:grid-cols-2 gap-6">
        {filteredFeedbacks.length > 0 ? (
          filteredFeedbacks.map((fb) => (
            <motion.div key={fb.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                    style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                    {fb.user_name?.[0] || fb.user?.first_name?.[0] || 'A'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {fb.user_name || `${fb.user?.first_name || 'Apprenant'} ${fb.user?.last_name || ''}`}
                    </p>
                    <p className="text-sm text-gray-500">{fb.formation_title || fb.formation?.title || 'Formation'}</p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    i < (fb.rating || 5) ? (
                      <StarSolid key={i} className="h-5 w-5 text-yellow-400" />
                    ) : (
                      <StarIcon key={i} className="h-5 w-5 text-gray-300" />
                    )
                  ))}
                </div>
              </div>

              <p className="text-gray-600 text-sm mb-4 leading-relaxed">"{fb.content || fb.message}"</p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <span className="text-xs text-gray-400">
                  {fb.created_at ? new Date(fb.created_at).toLocaleDateString('fr-FR') : ''}
                </span>
                <div className="flex space-x-2">
                  <button onClick={() => toggleApproval(fb.id, fb.is_approved)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      fb.is_approved
                        ? 'bg-green-50 text-green-700 hover:bg-green-100'
                        : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                    }`}>
                    {fb.is_approved ? '✅ Approuvé' : '👁️ Approuver'}
                  </button>
                  <button onClick={() => handleDelete(fb.id)}
                    className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">
                    Supprimer
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-2 bg-white rounded-2xl shadow-lg p-12 text-center">
            <ChatBubbleLeftRightIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Aucun feedback pour le moment</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFeedbacks;
