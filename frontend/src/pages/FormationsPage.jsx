import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FormationCard from '../components/home/FormationCard';
import api from '../services/api';

const FormationsPage = () => {
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFormations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getFormations();
      const data = response?.data?.data || response?.data || response || [];
      if (Array.isArray(data)) {
        setFormations(data);
        setFilteredFormations(data);
        const uniqueCategories = [...new Set(data.map(f => f.category).filter(Boolean))];
        setCategories(uniqueCategories);
      } else {
        setError('Format de données incorrect');
      }
    } catch (error) {
      console.error('Error fetching formations:', error);
      setError('Impossible de charger les formations. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const filterFormations = () => {
    let filtered = [...formations];
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(f => f.category === selectedCategory);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(f =>
        f.title?.toLowerCase().includes(term) ||
        f.description?.toLowerCase().includes(term) ||
        f.category?.toLowerCase().includes(term)
      );
    }
    setFilteredFormations(filtered);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
  };

  const hasActiveFilters = searchTerm || selectedCategory !== 'all';

  useEffect(() => {
    loadFormations();
  }, []);

  useEffect(() => {
    filterFormations();
  }, [searchTerm, selectedCategory, formations]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="container mx-auto px-4" style={{ maxWidth: '1280px' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: 'rgba(0,159,255,0.1)', color: '#009FFF' }}>
            📚 Catalogue
          </span>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4"
            style={{ fontFamily: "'Poppins', sans-serif" }}>
            Nos Formations
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Découvrez notre catalogue de formations conçues pour vous aider à développer
            vos compétences et atteindre vos objectifs professionnels.
          </p>
        </motion.div>

        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une formation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={() => setSelectedCategory('all')}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: selectedCategory === 'all' ? '#022B3F' : 'white',
                color: selectedCategory === 'all' ? 'white' : '#374151',
                border: selectedCategory === 'all' ? 'none' : '1px solid #D1D5DB',
              }}
            >
              Toutes
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: selectedCategory === category ? '#009FFF' : 'white',
                  color: selectedCategory === category ? 'white' : '#374151',
                  border: selectedCategory === category ? 'none' : '1px solid #D1D5DB',
                }}
              >
                {category}
              </button>
            ))}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
              >
                ✕ Effacer les filtres
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {filteredFormations.length > 0 ? (
          <>
            <p className="text-gray-500 mb-6">
              {filteredFormations.length} formation(s) trouvée(s)
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredFormations.map((formation, index) => (
                <motion.div
                  key={formation.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <FormationCard formation={formation} />
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <svg className="h-16 w-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xl text-gray-500 mb-2">Aucune formation trouvée</p>
            <p className="text-gray-400">
              Essayez de modifier vos critères de recherche
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 px-6 py-3 rounded-xl text-white font-semibold"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
              >
                Voir toutes les formations
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FormationsPage;
