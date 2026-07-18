import { ArrowLeftIcon, StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const SubmitTestimonial = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState('');
  const [formation, setFormation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      toast.error('Veuillez donner une note');
      return;
    }
    if (content.trim().length < 20) {
      toast.error('Votre témoignage doit contenir au moins 20 caractères');
      return;
    }

    setSubmitting(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('token');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_URL}/submit-testimonial`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: user ? `${user.first_name} ${user.last_name}` : 'Anonyme',
          formation: formation || 'Non spécifiée',
          content: content.trim(),
          rating,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');

      toast.success('✅ Merci pour votre témoignage ! Il sera visible après validation.');
      setTimeout(() => navigate('/temoignages'), 1500);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const ratingLabels = ['', 'Peut mieux faire', 'Moyen', 'Bien', 'Très bien', 'Excellent !'];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-4">
        {/* Retour */}
        <Link to="/temoignages" className="inline-flex items-center text-gray-600 hover:text-[#009FFF] mb-8 transition-colors">
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour aux témoignages
        </Link>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-gray-100">

          {/* En-tête */}
          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl"
              style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
              <StarIcon className="h-10 w-10 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Partager mon expérience
            </h1>
            <p className="text-gray-500 mt-3 text-lg">
              Votre témoignage inspire d'autres personnes à se former chez BestMe Academy
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nom */}
            {user ? (
              <div className="p-5 rounded-2xl flex items-center space-x-4"
                style={{ background: 'linear-gradient(135deg, rgba(2,43,63,0.03), rgba(0,159,255,0.03))', border: '1px solid rgba(2,43,63,0.1)' }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md"
                  style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {user.first_name?.[0]}{user.last_name?.[0]}
                </div>
                <div>
                  <p className="text-sm text-gray-500">Témoignage de</p>
                  <p className="font-semibold text-gray-900 text-lg">{user.first_name} {user.last_name}</p>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Votre nom *</label>
                <input type="text" placeholder="Votre nom complet"
                  className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-[#009FFF] focus:ring-4 focus:ring-[#009FFF]/10 outline-none transition-all"
                  required />
              </div>
            )}

            {/* Formation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Formation suivie <span className="text-gray-400 font-normal">(optionnel)</span>
              </label>
              <input
                type="text"
                value={formation}
                onChange={e => setFormation(e.target.value)}
                placeholder="Ex: Leadership Transformationnel, Marketing Digital..."
                className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-[#009FFF] focus:ring-4 focus:ring-[#009FFF]/10 outline-none transition-all"
              />
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Votre note *</label>
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-125 focus:scale-110"
                    >
                      {star <= (hoverRating || rating) ? (
                        <StarSolid className="h-12 w-12 text-yellow-400 drop-shadow-lg" />
                      ) : (
                        <StarIcon className="h-12 w-12 text-gray-300" />
                      )}
                    </button>
                  ))}
                </div>
                {(hoverRating || rating) > 0 && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-lg font-semibold"
                    style={{ color: rating >= 4 ? '#10B981' : rating >= 3 ? '#F59E0B' : '#EF4444' }}
                  >
                    {ratingLabels[hoverRating || rating]}
                  </motion.span>
                )}
              </div>
            </div>

            {/* Témoignage */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Votre témoignage *
                <span className="text-gray-400 font-normal ml-2">(minimum 20 caractères)</span>
              </label>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={7}
                placeholder="Racontez votre expérience chez BestMe Academy... Qu'avez-vous appris ? Comment la formation vous a-t-elle aidé ? Que diriez-vous à quelqu'un qui hésite à s'inscrire ?"
                className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-[#009FFF] focus:ring-4 focus:ring-[#009FFF]/10 outline-none transition-all resize-none text-gray-700"
              />
              <div className="flex justify-between items-center mt-2">
                <p className={`text-xs ${content.length >= 20 ? 'text-green-500' : 'text-gray-400'}`}>
                  {content.length}/20 caractères minimum
                </p>
                {content.length >= 20 && (
                  <span className="text-green-500 text-xs">✅ Assez long</span>
                )}
              </div>
            </div>

            {/* Bouton */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 text-white rounded-2xl font-bold text-lg hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
            >
              {submitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Envoi en cours...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <StarIcon className="h-5 w-5 mr-2" />
                  Envoyer mon témoignage
                </span>
              )}
            </button>

            <p className="text-center text-xs text-gray-400">
              Votre témoignage sera examiné par notre équipe avant d'être publié.
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default SubmitTestimonial;
