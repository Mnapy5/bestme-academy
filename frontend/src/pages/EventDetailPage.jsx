import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClockIcon, MapPinIcon,
  ShareIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const EventDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    loadEvent();
    if (user) checkRegistration();
  }, [slug, user]);

  const loadEvent = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/events/${slug}`);
      const data = await res.json();
      if (data.success && data.data) {
        setEvent(data.data);
      } else if (data.data) {
        setEvent(data.data);
      } else {
        setError('Événement non trouvé');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  // Vérifier si l'utilisateur est déjà inscrit
  const checkRegistration = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/my-events`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const myEvents = data?.data || data || [];

      const found = Array.isArray(myEvents)
        ? myEvents.find(ev => ev.slug === slug || ev.id === event?.id)
        : null;

      if (found) setIsRegistered(true);
    } catch (error) {
      console.log('Erreur vérification inscription');
    }
  };

  // S'inscrire à l'événement
  const handleRegister = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setRegistering(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/events/${slug}/register`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Erreur');

      toast.success('✅ Inscription réussie !');
      setIsRegistered(true);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setRegistering(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: event?.title,
        text: event?.description?.substring(0, 100),
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Lien copié !');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error || !event) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <CalendarDaysIcon className="h-24 w-24 text-gray-300 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{error || 'Événement non trouvé'}</h2>
        <Link to="/evenements" className="inline-flex items-center px-6 py-3 text-white rounded-xl font-semibold"
          style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
          <ArrowLeftIcon className="h-5 w-5 mr-2" /> Voir tous les événements
        </Link>
      </div>
    </div>
  );

  const eventDate = new Date(event.start_date);
  const isPast = new Date(event.end_date) < new Date();

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4">
        <Link to="/evenements" className="inline-flex items-center text-gray-600 hover:text-[#009FFF] mb-8">
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour aux événements
        </Link>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8">

          {/* Hero */}
          <div className="p-8 md:p-12 text-white" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-semibold capitalize">
                {event.type?.replace('_', ' ')}
              </span>
              {event.is_featured == 1 && (
                <span className="px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-sm font-semibold">⭐ En vedette</span>
              )}
              {isPast && (
                <span className="px-3 py-1 bg-red-400 text-white rounded-full text-sm font-semibold">Terminé</span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
              {event.title}
            </h1>
            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              <div className="flex items-center"><CalendarDaysIcon className="h-5 w-5 mr-2" />{eventDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <div className="flex items-center"><ClockIcon className="h-5 w-5 mr-2" />{eventDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(event.end_date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
              <div className="flex items-center"><MapPinIcon className="h-5 w-5 mr-2" />{event.location}</div>
              <div className="flex items-center"><UserGroupIcon className="h-5 w-5 mr-2" />{event.participants_count || 0} participant(s)</div>
            </div>
          </div>

          {/* Contenu */}
          <div className="p-8 md:p-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>À propos de cet événement</h2>
            <div className="prose max-w-none text-gray-600 whitespace-pre-line">{event.description}</div>

            {/* Actions */}
            <div className="mt-8 pt-8 border-t border-gray-200 flex flex-col sm:flex-row gap-4">
              {isPast ? (
                <div className="flex-1 p-4 bg-gray-100 rounded-xl text-center">
                  <p className="text-gray-600 font-semibold">Cet événement est terminé</p>
                </div>
              ) : isRegistered ? (
                <div className="flex-1 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center space-x-3">
                  <CheckCircleIcon className="h-6 w-6 text-green-500" />
                  <div>
                    <p className="text-green-700 font-semibold">Vous êtes inscrit à cet événement !</p>
                    <p className="text-green-600 text-sm">Rendez-vous le {eventDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à {eventDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              ) : (
                <button onClick={handleRegister} disabled={registering}
                  className="flex-1 py-4 text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {registering ? 'Inscription...' : user ? 'S\'inscrire maintenant' : 'Connectez-vous pour vous inscrire'}
                </button>
              )}
              <button onClick={handleShare}
                className="px-6 py-4 border-2 border-gray-300 rounded-xl text-gray-700 font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center">
                <ShareIcon className="h-5 w-5 mr-2" /> Partager
              </button>
            </div>

            {/* Prix */}
            <div className="mt-4 text-center text-lg">
              <span className="font-bold" style={{ color: '#009FFF' }}>
                {event.price > 0 ? `${event.price} $` : '🎉 Gratuit'}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default EventDetailPage;
