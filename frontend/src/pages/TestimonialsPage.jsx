import { ChatBubbleBottomCenterTextIcon, SparklesIcon, StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const TestimonialsPage = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, averageRating: 0 });
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/testimonials`);
      const data = await res.json();
      const items = data?.data || data || [];
      setTestimonials(Array.isArray(items) ? items : []);

      const total = items.length;
      const avgRating = total > 0 ? (items.reduce((sum, t) => sum + (t.rating || 5), 0) / total).toFixed(1) : 0;
      setStats({ total, averageRating: avgRating });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}
            className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4 shadow-lg"
            style={{ background: 'rgba(2,43,63,0.1)', color: '#022B3F', border: '1px solid rgba(2,43,63,0.2)' }}>
            <StarIcon className="h-4 w-4 mr-2" /> Témoignages
          </motion.span>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
            Ils nous font <span style={{ color: '#009FFF' }}>confiance</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Découvrez ce que nos apprenants disent de leur expérience chez BestMe Academy
          </p>
        </motion.div>

        {/* Stats */}
        {testimonials.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {[
              { label: 'Témoignages', value: stats.total, icon: ChatBubbleBottomCenterTextIcon },
              { label: 'Note moyenne', value: `${stats.averageRating}/5`, icon: StarIcon },
              { label: 'Apprenants satisfaits', value: '98%', icon: SparklesIcon },
              { label: 'Formations notées', value: '15+', icon: StarSolid },
            ].map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + i * 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6 text-center border border-gray-100 hover:shadow-xl transition-shadow">
                <stat.icon className="h-8 w-8 mx-auto mb-3" style={{ color: '#009FFF' }} />
                <p className="text-2xl font-bold" style={{ color: '#022B3F' }}>{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Grille de témoignages */}
        {testimonials.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.id || index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100 relative group hover:shadow-2xl transition-all duration-300"
              >
                {/* Guillemets décoratifs */}
                <div className="absolute top-4 right-6 text-6xl font-serif opacity-5 group-hover:opacity-10 transition-opacity" style={{ color: '#022B3F' }}>
                  "
                </div>

                {/* Étoiles */}
                <div className="flex mb-6">
                  {[...Array(5)].map((_, i) => (
                    i < (t.rating || 5) ? (
                      <StarSolid key={i} className="h-5 w-5 text-yellow-400" />
                    ) : (
                      <StarIcon key={i} className="h-5 w-5 text-gray-300" />
                    )
                  ))}
                </div>

                {/* Contenu */}
                <p className="text-gray-600 text-sm leading-relaxed mb-6 italic relative z-10">
                  "{t.content}"
                </p>

                {/* Auteur */}
                <div className="flex items-center pt-6 border-t border-gray-100">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md mr-4"
                    style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                    {t.name?.[0] || 'A'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{t.name}</p>
                    {t.formation && (
                      <p className="text-sm text-gray-500">{t.formation}</p>
                    )}
                  </div>
                </div>

                {/* Badge "Vérifié" */}
                <div className="absolute bottom-4 right-4">
                  <span className="text-xs text-green-600 font-medium flex items-center">
                    <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Vérifié
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20">
            <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 3, repeat: Infinity }}>
              <div className="w-32 h-32 mx-auto mb-8 rounded-full flex items-center justify-center shadow-2xl"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                <StarIcon className="h-14 w-14 text-white/60" />
              </div>
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Aucun témoignage pour le moment
            </h2>
            <p className="text-gray-500 max-w-md mx-auto">
              Les témoignages de nos apprenants apparaîtront ici. Soyez le premier à partager votre expérience !
            </p>
          </motion.div>
        )}

        {/* CTA - Donner son avis */}
        {testimonials.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="mt-16 text-center">
            <div className="inline-block p-8 rounded-3xl shadow-xl" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
              <h3 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Vous aussi, partagez votre expérience !
              </h3>
              <p className="text-white/80 mb-6">Votre avis inspire d'autres personnes à se former</p>
              {user ? (
                <div className="text-center mb-12">
                  <Link to="/donner-mon-avis"
                    className="inline-flex items-center px-8 py-4 text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all"
                    style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                    <StarIcon className="h-5 w-5 mr-2" /> Je donne mon témoignage
                  </Link>
                </div>
                ) : (
                  <a href="/inscription"
                    className="inline-flex items-center px-8 py-4 bg-white text-[#022B3F] rounded-xl font-bold text-lg hover:shadow-2xl transition-all">
                    <StarIcon className="h-5 w-5 mr-2" /> Rejoindre BestMe Academy
                  </a>
                )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default TestimonialsPage;
