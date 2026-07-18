import { ClockIcon, CurrencyDollarIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const FormationCard = ({ formation }) => {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300"
    >
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-bma-dark to-bma-light opacity-90 group-hover:opacity-100 transition-opacity" />
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <h3 className="text-2xl font-heading font-bold text-white text-center">
            {formation.title}
          </h3>
        </div>
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-bma-accent text-bma-dark text-xs font-bold rounded-full">
            {formation.category}
          </span>
        </div>
      </div>

      <div className="p-6">
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {formation.description}
        </p>

        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center">
            <ClockIcon className="h-4 w-4 mr-1 text-bma-light" />
            {formation.duration}
          </div>
          <div className="flex items-center">
            <UserGroupIcon className="h-4 w-4 mr-1 text-bma-light" />
            {formation.enrolled_count || 0} inscrits
          </div>
          <div className="flex items-center font-bold text-bma-light">
            <CurrencyDollarIcon className="h-4 w-4 mr-1" />
            {formation.price > 0 ? `$${formation.price}` : 'Gratuit'}
          </div>
        </div>

        <Link
          to={`/formations/${formation.slug}`}
          className="block w-full text-center py-3 bg-bma-dark text-white rounded-xl font-semibold hover:bg-bma-dark/90 transition-all"
        >
          En savoir plus
        </Link>
      </div>
    </motion.div>
  );
};

export default FormationCard;
