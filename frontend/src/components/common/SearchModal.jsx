import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../../hooks/useDebounce';

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ formations: [], events: [], posts: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const debouncedQuery = useDebounce(query, 300);
  const hasQuery = debouncedQuery.length >= 2;

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const searchAll = async (queryString) => {
    setLoading(true);
    try {
      const response = await api.get(`/search?q=${queryString}`);
      setResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasQuery) {
      return;
    }

    const timeoutId = setTimeout(() => {
      searchAll(debouncedQuery);
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [debouncedQuery, hasQuery]);

  const handleSelect = (item) => {
    navigate(item.url);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <MagnifyingGlassIcon className="h-6 w-6 text-gray-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher des formations, événements, articles..."
                  className="flex-1 text-lg border-none focus:ring-0"
                />
                <kbd className="px-2 py-1 text-xs bg-gray-100 rounded text-gray-500">
                  ESC
                </kbd>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {loading && (
                <div className="p-8 text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-bma-light border-t-transparent rounded-full mx-auto" />
                </div>
              )}

              {results.formations?.length > 0 && (
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">
                    Formations
                  </h3>
                  {results.formations.map((formation) => (
                    <button
                      key={formation.id}
                      onClick={() => handleSelect(formation)}
                      className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <p className="font-medium text-gray-900">{formation.title}</p>
                      <p className="text-sm text-gray-500">{formation.category}</p>
                    </button>
                  ))}
                </div>
              )}

              {results.events?.length > 0 && (
                <div className="p-4 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">
                    Événements
                  </h3>
                  {results.events.map((event) => (
                    <button
                      key={event.id}
                      onClick={() => handleSelect(event)}
                      className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <p className="font-medium text-gray-900">{event.title}</p>
                      <p className="text-sm text-gray-500">{event.location}</p>
                    </button>
                  ))}
                </div>
              )}

              {results.posts?.length > 0 && (
                <div className="p-4 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">
                    Articles
                  </h3>
                  {results.posts.map((post) => (
                    <button
                      key={post.id}
                      onClick={() => handleSelect(post)}
                      className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <p className="font-medium text-gray-900">{post.title}</p>
                      <p className="text-sm text-gray-500">{post.excerpt}</p>
                    </button>
                  ))}
                </div>
              )}

              {query.length >= 2 && !loading &&
                !results.formations?.length &&
                !results.events?.length &&
                !results.posts?.length && (
                <div className="p-8 text-center text-gray-500">
                  <p>Aucun résultat pour "{query}"</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
