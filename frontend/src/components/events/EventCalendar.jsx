import { CalendarDaysIcon, ClockIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const EventCalendar = ({ events = [] }) => {
  if (!events || events.length === 0) {
    return (
      <div className="card text-center py-8">
        <CalendarDaysIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Aucun événement à venir pour le moment</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-heading font-bold text-gray-900">
          📅 Événements à venir
        </h3>
        <Link to="/evenements" className="text-bma-light hover:text-bma-dark text-sm font-medium">
          Voir tout →
        </Link>
      </div>

      <div className="space-y-4">
        {events.slice(0, 5).map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-bma-dark to-bma-light rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0 shadow-lg">
              <span className="text-lg font-bold">
                {event.start_date ? format(new Date(event.start_date), 'dd') : '--'}
              </span>
              <span className="text-xs uppercase">
                {event.start_date ? format(new Date(event.start_date), 'MMM', { locale: fr }) : '---'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 truncate">{event.title}</h4>
              <div className="mt-1 space-y-1">
                <div className="flex items-center text-sm text-gray-500">
                  <ClockIcon className="h-4 w-4 mr-1 flex-shrink-0" />
                  {event.start_date ? format(new Date(event.start_date), 'HH:mm') : '--:--'}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <MapPinIcon className="h-4 w-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{event.location || 'Lieu à confirmer'}</span>
                </div>
              </div>
            </div>
            <Link
              to={`/evenements/${event.slug}`}
              className="text-bma-light hover:text-bma-dark text-sm font-medium flex-shrink-0 self-center"
            >
              Détails
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default EventCalendar;
