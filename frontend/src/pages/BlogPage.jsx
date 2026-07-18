import { BookOpenIcon, CalendarDaysIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const BlogPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [hoveredPost, setHoveredPost] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/blog`);
      const data = await res.json();
      const postsData = data?.data || data || [];
      const postsArray = Array.isArray(postsData) ? postsData : [];
      setPosts(postsArray);
      const cats = [...new Set(postsArray.map(p => p.category).filter(Boolean))];
      setCategories(cats);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = searchTerm === '' ||
      post.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4 shadow-lg"
            style={{ background: 'rgba(2,43,63,0.1)', color: '#022B3F', border: '1px solid rgba(2,43,63,0.2)' }}
          >
            <BookOpenIcon className="h-4 w-4 mr-2" />
            Blog & Actualités
          </motion.span>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
            Blog <span style={{ color: '#009FFF' }}>BestMe Academy</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Articles, conseils et inspirations pour votre développement personnel et professionnel
          </p>
        </motion.div>

        {/* Recherche et filtres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12 space-y-6"
        >
          {/* Barre de recherche */}
          <div className="relative max-w-md mx-auto">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un article..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-gray-200 bg-white focus:border-[#022B3F] focus:ring-4 focus:ring-[#022B3F]/10 outline-none transition-all text-gray-700 shadow-sm"
            />
          </div>

          {/* Catégories */}
          {categories.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory('all')}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                  selectedCategory === 'all'
                    ? 'text-white shadow-lg'
                    : 'bg-white text-gray-600 border-2 border-gray-200 hover:border-[#022B3F] hover:text-[#022B3F]'
                }`}
                style={selectedCategory === 'all' ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}
              >
                🌐 Tous
              </motion.button>
              {categories.map((cat) => (
                <motion.button
                  key={cat}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                    selectedCategory === cat
                      ? 'text-white shadow-lg'
                      : 'bg-white text-gray-600 border-2 border-gray-200 hover:border-[#009FFF] hover:text-[#009FFF]'
                  }`}
                  style={selectedCategory === cat ? { background: '#009FFF' } : {}}
                >
                  {cat}
                </motion.button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Grille d'articles */}
        {filteredPosts.length > 0 ? (
          <>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-500 mb-8"
            >
              {filteredPosts.length} article{filteredPosts.length > 1 ? 's' : ''} trouvé{filteredPosts.length > 1 ? 's' : ''}
            </motion.p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post, index) => (
                <motion.article
                  key={post.id || index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onMouseEnter={() => setHoveredPost(post.id)}
                  onMouseLeave={() => setHoveredPost(null)}
                  className="group relative bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 border border-gray-100"
                  style={{
                    transform: hoveredPost === post.id ? 'translateY(-8px)' : 'translateY(0)',
                  }}
                >
                  {/* Image avec overlay */}
                  <div className="relative h-52 overflow-hidden">
                    {post.image ? (
                      <img
                        src={post.image.startsWith('http') ? post.image : `/storage/${post.image}`}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #022B3F 0%, #009FFF 100%)' }}>
                        <BookOpenIcon className="h-16 w-16 text-white/20 group-hover:scale-125 transition-transform duration-500" />
                      </div>
                    )}
                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#022B3F]/80 via-transparent to-transparent" />

                    {/* Catégorie */}
                    {post.category && (
                      <span className="absolute top-4 left-4 px-3.5 py-1.5 bg-white/90 backdrop-blur-sm text-[#022B3F] text-xs font-bold rounded-full shadow-lg">
                        {post.category}
                      </span>
                    )}

                    {/* Date sur l'image */}
                    <div className="absolute bottom-4 left-4 flex items-center text-white/90 text-xs">
                      <CalendarDaysIcon className="h-3.5 w-3.5 mr-1.5" />
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
                        : new Date(post.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-[#009FFF] transition-colors duration-300"
                      style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {post.title}
                    </h2>
                    <p className="text-gray-500 text-sm mb-5 line-clamp-3 leading-relaxed">
                      {post.excerpt || post.content?.replace(/<[^>]*>/g, '').substring(0, 150) + '...'}
                    </p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 shadow-md"
                          style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                          {post.author?.first_name?.[0] || 'B'}{post.author?.last_name?.[0] || 'A'}
                        </div>
                        <span className="text-sm text-gray-500">
                          {post.author?.first_name || 'BestMe'} {post.author?.last_name || 'Academy'}
                        </span>
                      </div>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="relative inline-flex items-center px-4 py-2 rounded-xl text-white text-sm font-semibold overflow-hidden group/link shadow-md"
                        style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
                      >
                        <span className="relative z-10">Lire</span>
                        <motion.span
                          className="absolute inset-0 bg-white/20"
                          initial={{ x: '-100%' }}
                          whileHover={{ x: 0 }}
                          transition={{ duration: 0.3 }}
                        />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center shadow-2xl"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                <BookOpenIcon className="h-14 w-14 text-white/60" />
              </div>
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Aucun article trouvé
            </h2>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              {searchTerm || selectedCategory !== 'all'
                ? 'Essayez de modifier vos critères de recherche pour trouver plus d\'articles.'
                : 'Revenez bientôt pour découvrir nos nouveaux articles inspirants !'}
            </p>
            {(searchTerm || selectedCategory !== 'all') && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setSearchTerm(''); setSelectedCategory('all'); }}
                className="px-6 py-3 text-white rounded-xl font-semibold shadow-lg"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
              >
                Voir tous les articles
              </motion.button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default BlogPage;
