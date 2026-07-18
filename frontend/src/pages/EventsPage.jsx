import { CalendarDaysIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EventCard from '../components/events/EventCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const loadEvents = async () => {
  setLoading(true);
  try {
    const params = new URLSearchParams();
    if (filter === 'upcoming') params.append('upcoming', '1');
    if (filter === 'ongoing') params.append('status', 'ongoing');
    if (filter === 'completed') params.append('status', 'completed');

    const res = await fetch(`${API_URL}/events?${params.toString()}`);
    const data = await res.json();

    let eventsData = data?.data || data || [];

    // FILTRER : ne garder que les événements dont la date de fin n'est pas passée
    // (sauf si le filtre "completed" est sélectionné)
    if (filter !== 'completed') {
      const now = new Date();
      eventsData = eventsData.filter(ev => new Date(ev.end_date) >= now);
    }

    // Pour le filtre "À venir", ne garder que ceux dont la date de début est future
    if (filter === 'upcoming') {
      const now = new Date();
      eventsData = eventsData.filter(ev => new Date(ev.start_date) > now);
    }

    setEvents(Array.isArray(eventsData) ? eventsData : []);
  } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = [...events];

    // Filtre par statut
    if (filter === 'upcoming') {
      const now = new Date();
      filtered = filtered.filter(e => new Date(e.start_date) > now);
    } else if (filter !== 'all') {
      filtered = filtered.filter(e => e.status === filter);
    }

    // Filtre par recherche
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(e =>
        e.title?.toLowerCase().includes(term) ||
        e.description?.toLowerCase().includes(term) ||
        e.location?.toLowerCase().includes(term) ||
        e.type?.toLowerCase().includes(term)
      );
    }

    setFilteredEvents(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilter('all');
  };

  const hasActiveFilters = searchTerm || filter !== 'all';

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [filter, searchTerm, events]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="container mx-auto px-4" style={{ maxWidth: '1280px' }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: 'rgba(0,159,255,0.1)', color: '#009FFF' }}>
            📅 Nos Activités
          </span>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Événements & Activités
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Découvrez nos événements et rejoignez la communauté BestMe Academy
          </p>
        </motion.div>

        {/* Barre de recherche et filtres */}
        <div className="mb-8 space-y-4">
          {/* Recherche */}
          <div className="relative max-w-md mx-auto">
            <input
              type="text"
              placeholder="Rechercher un événement..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-300 bg-white focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <XMarkIcon className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap justify-center gap-2 items-center">
            {[
              { value: 'all', label: '🌐 Tous les événements' },
              { value: 'upcoming', label: '📅 À venir' },

              { value: 'completed', label: '✅ Terminés' },
            ].map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: filter === f.value ? '#022B3F' : 'white',
                  color: filter === f.value ? 'white' : '#374151',
                  border: filter === f.value ? 'none' : '1px solid #D1D5DB',
                }}
              >
                {f.label}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all flex items-center"
              >
                <XMarkIcon className="h-4 w-4 mr-1" /> Effacer les filtres
              </button>
            )}
          </div>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Résultats */}
        {filteredEvents.length > 0 ? (
          <>
            <p className="text-gray-500 mb-6 text-center">
              {filteredEvents.length} événement(s) trouvé(s)
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((event, index) => (
                <motion.div
                  key={event.id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <EventCard event={event} />
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <CalendarDaysIcon className="h-20 w-20 text-gray-300 mx-auto mb-6" />

            {hasActiveFilters ? (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun résultat trouvé</h3>
                <p className="text-gray-500 mb-6">
                  Essayez de modifier vos critères de recherche ou de changer le filtre.
                </p>
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  <XMarkIcon className="h-5 w-5 mr-2" /> Effacer les filtres
                </button>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun événement pour le moment</h3>
                <p className="text-gray-500 mb-6">
                  Revenez bientôt pour découvrir nos prochains événements !
                </p>
                <Link
                  to="/contact"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  Nous contacter
                </Link>
              </>
            )}
          </div>
        )}

        {/* CTA */}
        {filteredEvents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 text-center bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-3xl p-12 text-white"
          >
            <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Vous organisez un événement ?
            </h2>
            <p className="text-white/80 mb-6 max-w-xl mx-auto">
              Vous souhaitez proposer un atelier, une conférence ou un événement à la communauté BestMe Academy ?
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center px-8 py-4 bg-yellow-400 text-yellow-900 rounded-xl font-bold text-lg hover:bg-yellow-300 transition-all"
            >
              Proposer un événement
              <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
