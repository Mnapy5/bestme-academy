import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ClockIcon, UserGroupIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const FormationCard = ({ formation }) => {
  const [stats, setStats] = useState({ enrolled_count: 0, completed_count: 0, available_spots: null });

  useEffect(() => {
    if (!formation?.slug) return;

    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_URL}/formations/${formation.slug}/stats`);
        const data = await res.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch {
        // Fallback sur les données de la prop
        setStats({
          enrolled_count: formation.enrolled_count || 0,
          completed_count: formation.completed_count || 0,
          available_spots: formation.max_students ? formation.max_students - (formation.enrolled_count || 0) : null,
        });
      }
    };

    fetchStats();
  }, [formation.slug]);

  const enrolledCount = stats.enrolled_count || 0;
  const maxStudents = formation.max_students;
  const isAlmostFull = maxStudents && (maxStudents - enrolledCount) <= 5 && (maxStudents - enrolledCount) > 0;
  const isFull = maxStudents && enrolledCount >= maxStudents;

  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100"
    >
      {/* En-tête avec dégradé */}
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#022B3F] to-[#009FFF] opacity-90 group-hover:opacity-100 transition-opacity" />

        {/* Pattern décoratif */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="absolute inset-0 flex items-center justify-center p-6">
          <h3 className="text-2xl font-bold text-white text-center leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
            {formation.title}
          </h3>
        </div>

        {/* Badge catégorie */}
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-[#FFFF00] text-[#022B3F] text-xs font-bold rounded-full shadow-lg">
            {formation.category || 'Formation'}
          </span>
        </div>

        {/* Badge prix */}
        <div className="absolute top-4 right-4">
          <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full">
            {formation.price > 0 ? `${formation.price}$` : 'Gratuit'}
          </span>
        </div>
      </div>

      {/* Contenu */}
      <div className="p-6">
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {formation.description || 'Aucune description disponible.'}
        </p>

        {/* Statistiques */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center" title="Durée">
            <ClockIcon className="h-4 w-4 mr-1 text-[#009FFF]" />
            <span>{formation.duration || 'Durée flexible'}</span>
          </div>
          <div className="flex items-center" title="Nombre d'inscrits">
            <UserGroupIcon className="h-4 w-4 mr-1 text-[#009FFF]" />
            <span>{enrolledCount} inscrit(s)</span>
          </div>
          <div className="flex items-center font-bold text-[#009FFF]" title="Prix">
            <CurrencyDollarIcon className="h-4 w-4 mr-1" />
            <span>{formation.price > 0 ? `${formation.price}$` : 'Gratuit'}</span>
          </div>
        </div>

        {/* Alerte places restantes */}
        {isAlmostFull && !isFull && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 mb-4">
            <p className="text-orange-700 text-xs font-medium text-center">
              ⚠️ Plus que {maxStudents - enrolledCount} place(s) !
            </p>
          </div>
        )}

        {isFull && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            <p className="text-red-700 text-xs font-medium text-center">
              ❌ Complet
            </p>
          </div>
        )}

        {/* Bouton */}
        <Link
          to={`/formations/${formation.slug}`}
          className={`block w-full text-center py-3 rounded-xl font-semibold transition-all ${
            isFull
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-[#022B3F] text-white hover:bg-[#022B3F]/90 hover:shadow-lg'
          }`}
          onClick={(e) => isFull && e.preventDefault()}
        >
          {isFull ? 'Complet' : 'En savoir plus'}
        </Link>
      </div>
    </motion.div>
  );
};

export default FormationCard;
