import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  TagIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const EventCard = ({ event, variant = 'default' }) => {
  // Déterminer la couleur selon le type d'événement
  const getEventTypeStyle = (type) => {
    const styles = {
      conference: {
        bg: '#EBF5FF',
        text: '#1E40AF',
        icon: '🎤',
        label: 'Conférence',
      },
      workshop: {
        bg: '#ECFDF5',
        text: '#065F46',
        icon: '🛠️',
        label: 'Atelier',
      },
      apero_business: {
        bg: '#FEF3C7',
        text: '#92400E',
        icon: '🥂',
        label: 'Apéro Business',
      },
      competition: {
        bg: '#FEE2E2',
        text: '#991B1B',
        icon: '🏆',
        label: 'Concours',
      },
      marche_sante: {
        bg: '#EDE9FE',
        text: '#5B21B6',
        icon: '🏃',
        label: 'Marche de Santé',
      },
      other: {
        bg: '#F3F4F6',
        text: '#374151',
        icon: '📅',
        label: 'Autre',
      },
    };
    return styles[type] || styles.other;
  };

  const typeStyle = getEventTypeStyle(event.type);

  // Formater la date
  const formatEventDate = (dateString) => {
    try {
      return format(parseISO(dateString), 'dd MMMM yyyy', { locale: fr });
    } catch {
      return dateString;
    }
  };

  const formatEventTime = (dateString) => {
    try {
      return format(parseISO(dateString), 'HH:mm');
    } catch {
      return '';
    }
  };

  // Calculer les places restantes
  const remainingSpots = event.max_participants
    ? event.max_participants - (event.participants_count || 0)
    : null;

  const isFull = remainingSpots !== null && remainingSpots <= 0;
  const isAlmostFull = remainingSpots !== null && remainingSpots <= 5;

  if (variant === 'compact') {
    return (
      <Link
        to={`/evenements/${event.slug}`}
        className="block bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-200 overflow-hidden"
      >
        <div className="flex">
          <div
            className="w-24 flex-shrink-0 flex flex-col items-center justify-center text-white p-4"
            style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
          >
            <span className="text-2xl font-bold">
              {event.start_date ? format(parseISO(event.start_date), 'dd') : '--'}
            </span>
            <span className="text-xs uppercase">
              {event.start_date ? format(parseISO(event.start_date), 'MMM', { locale: fr }) : '---'}
            </span>
          </div>
          <div className="flex-1 p-4">
            <h4 className="font-semibold text-gray-900 line-clamp-1">{event.title}</h4>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <MapPinIcon className="h-3 w-3 mr-1" />
              <span className="line-clamp-1">{event.location}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Variant default (carte complète)
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300"
    >
      {/* En-tête avec dégradé */}
      <div
        className="p-4 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />

        <div className="relative flex justify-between items-start">
          <div>
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
              style={{ background: typeStyle.bg, color: typeStyle.text }}
            >
              <TagIcon className="h-3 w-3 mr-1" />
              {typeStyle.label}
            </span>
          </div>
          {event.is_featured && (
            <span className="px-2 py-1 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full">
              ⭐ En vedette
            </span>
          )}
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4 line-clamp-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
          {event.title}
        </h3>

        {/* Informations */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <CalendarDaysIcon className="h-5 w-5 mr-3 text-blue-500 flex-shrink-0" />
            <div>
              <span className="font-medium">{formatEventDate(event.start_date)}</span>
            </div>
          </div>

          <div className="flex items-center text-sm text-gray-600">
            <ClockIcon className="h-5 w-5 mr-3 text-blue-500 flex-shrink-0" />
            <span>
              {formatEventTime(event.start_date)} - {formatEventTime(event.end_date)}
            </span>
          </div>

          <div className="flex items-center text-sm text-gray-600">
            <MapPinIcon className="h-5 w-5 mr-3 text-red-500 flex-shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>

          <div className="flex items-center text-sm text-gray-600">
            <UserGroupIcon className="h-5 w-5 mr-3 text-green-500 flex-shrink-0" />
            <span>
              {event.participants_count || 0} participant(s)
              {event.max_participants && ` / ${event.max_participants} max`}
            </span>
          </div>
        </div>

        {/* Places restantes */}
        {isAlmostFull && !isFull && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 mb-4">
            <p className="text-orange-700 text-xs font-medium">
              ⚠️ Plus que {remainingSpots} place(s) disponible(s) !
            </p>
          </div>
        )}

        {isFull && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            <p className="text-red-700 text-xs font-medium">
              ❌ Complet
            </p>
          </div>
        )}

        <p className="text-gray-600 text-sm mb-6 line-clamp-3">
          {event.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="text-lg font-bold" style={{ color: '#009FFF' }}>
            {event.price > 0 ? (
              <span>{event.price} $</span>
            ) : (
              <span className="text-green-600">Gratuit</span>
            )}
          </div>

          <Link
            to={`/evenements/${event.slug}`}
            className="inline-flex items-center px-4 py-2 rounded-lg text-white text-sm font-semibold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
          >
            Détails
            <svg className="ml-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default EventCard;
