import { StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const FeedbackForm = ({ formationId, formationTitle, onClose }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Veuillez donner une note');
      return;
    }
    if (content.trim().length < 10) {
      toast.error('Votre commentaire doit contenir au moins 10 caractères');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/formations/${formationId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ rating, content }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');

      toast.success('✅ Merci pour votre feedback !');
      if (onClose) onClose();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full">
      <h3 className="text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
        Donner mon avis
      </h3>
      <p className="text-sm text-gray-500 mb-6">{formationTitle}</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Étoiles */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Votre note</label>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="transition-transform hover:scale-110"
              >
                {star <= (hoverRating || rating) ? (
                  <StarSolid className="h-10 w-10 text-yellow-400" />
                ) : (
                  <StarIcon className="h-10 w-10 text-gray-300" />
                )}
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-gray-500 mt-2">
              {rating === 5 ? '🌟 Excellent !' : rating === 4 ? '👍 Très bien' : rating === 3 ? '🙂 Bien' : rating === 2 ? '😐 Moyen' : '😞 Peut mieux faire'}
            </p>
          )}
        </div>

        {/* Commentaire */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Votre commentaire <span className="text-gray-400">(minimum 10 caractères)</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="Partagez votre expérience, ce que vous avez appris, vos suggestions..."
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all resize-none"
          />
        </div>

        <div className="flex space-x-3">
          <button type="submit" disabled={submitting}
            className="flex-1 py-3 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
            {submitting ? 'Envoi...' : 'Envoyer mon avis'}
          </button>
          {onClose && (
            <button type="button" onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors">
              Annuler
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );
};

export default FeedbackForm;
