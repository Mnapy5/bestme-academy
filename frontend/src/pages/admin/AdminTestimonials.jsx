import {
  ChatBubbleBottomCenterTextIcon,
  CheckCircleIcon,
  EyeSlashIcon,
  StarIcon,
  TrashIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const AdminTestimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, approved, pending
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0 });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/testimonials`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const items = data?.data || data || [];
      setTestimonials(Array.isArray(items) ? items : []);

      setStats({
        total: items.length,
        approved: items.filter(t => t.is_approved == 1 || t.is_approved === true).length,
        pending: items.filter(t => t.is_approved != 1 && t.is_approved !== true).length,
      });
    } catch (error) {
      console.error('Error:', error);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  // Approuver un témoignage
  const handleApprove = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/testimonials/${id}/approve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Erreur');

      setTestimonials(prev => prev.map(t =>
        t.id === id ? { ...t, is_approved: true } : t
      ));
      toast.success('Témoignage approuvé ✅');
      fetchTestimonials();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  // Refuser/désapprouver un témoignage
  const handleReject = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/testimonials/${id}/reject`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Erreur');

      setTestimonials(prev => prev.map(t =>
        t.id === id ? { ...t, is_approved: false } : t
      ));
      toast.success('Témoignage refusé');
      fetchTestimonials();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  // Supprimer un témoignage
  const handleDelete = async (id) => {
    if (!confirm('Supprimer définitivement ce témoignage ?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/testimonials/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setTestimonials(prev => prev.filter(t => t.id !== id));
      toast.success('Témoignage supprimé');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const filteredTestimonials = testimonials.filter(t => {
    if (filter === 'approved') return t.is_approved == 1 || t.is_approved === true;
    if (filter === 'pending') return t.is_approved != 1 && t.is_approved !== true;
    return true;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
          ⭐ Modération des témoignages
        </h2>
        <p className="text-gray-500 text-sm mt-1">Approuvez ou refusez les témoignages soumis par les utilisateurs</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total', value: stats.total, icon: ChatBubbleBottomCenterTextIcon, color: 'bg-blue-500' },
          { label: 'Approuvés', value: stats.approved, icon: CheckCircleIcon, color: 'bg-green-500' },
          { label: 'En attente', value: stats.pending, icon: EyeSlashIcon, color: 'bg-yellow-500' },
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
          { value: 'pending', label: '⏳ En attente' },
          { value: 'approved', label: '✅ Approuvés' },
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

      {/* Liste des témoignages */}
      {filteredTestimonials.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredTestimonials.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-2xl shadow-lg p-6 border relative ${
                t.is_approved == 1 ? 'border-green-200' : 'border-yellow-200'
              }`}>

              {/* Badge statut */}
              <div className="absolute top-4 right-4">
                {t.is_approved == 1 || t.is_approved === true ? (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">✅ Approuvé</span>
                ) : (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">⏳ En attente</span>
                )}
              </div>

              {/* Auteur */}
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3"
                  style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {t.name?.[0] || 'A'}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{t.name}</p>
                  <p className="text-sm text-gray-500">{t.formation || 'Formation non spécifiée'}</p>
                  <p className="text-xs text-gray-400">
                    {t.created_at ? new Date(t.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                  </p>
                </div>
              </div>

              {/* Étoiles */}
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  i < (t.rating || 5) ? (
                    <StarSolid key={i} className="h-5 w-5 text-yellow-400" />
                  ) : (
                    <StarIcon key={i} className="h-5 w-5 text-gray-300" />
                  )
                ))}
              </div>

              {/* Contenu */}
              <p className="text-gray-600 text-sm italic mb-4 line-clamp-4">"{t.content}"</p>

              {/* Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <span className="text-xs text-gray-400">
                  {t.user_id ? '👤 Utilisateur enregistré' : '👤 Anonyme'}
                </span>
                <div className="flex space-x-2">
                  {t.is_approved != 1 && t.is_approved !== true ? (
                    <>
                      <button
                        onClick={() => handleApprove(t.id)}
                        className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-medium hover:bg-green-600 transition-colors flex items-center">
                        <CheckCircleIcon className="h-4 w-4 mr-1" /> Approuver
                      </button>
                      <button
                        onClick={() => handleReject(t.id)}
                        className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-colors flex items-center">
                        <XCircleIcon className="h-4 w-4 mr-1" /> Refuser
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleReject(t.id)}
                      className="px-3 py-1.5 bg-yellow-500 text-white rounded-lg text-xs font-medium hover:bg-yellow-600 transition-colors flex items-center">
                      <XCircleIcon className="h-4 w-4 mr-1" /> Désapprouver
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors flex items-center">
                    <TrashIcon className="h-4 w-4 mr-1" /> Supprimer
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <ChatBubbleBottomCenterTextIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Aucun témoignage à modérer</p>
        </div>
      )}
    </div>
  );
};

export default AdminTestimonials;
