import { ArrowLeftIcon, BookOpenIcon, CalendarDaysIcon, ClockIcon, ShareIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const BlogDetailPage = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    window.scrollTo(0, 0);
  }, [slug]);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/blog/${slug}`);
      const data = await res.json();
      if (data.success && data.data) {
        setPost(data.data.post || data.data);
        setRelatedPosts(data.data.related_posts || []);
      } else if (data.data) {
        setPost(data.data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, text: post?.excerpt, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Lien copié !');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!post) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
          <BookOpenIcon className="h-10 w-10 text-white/60" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>Article non trouvé</h2>
        <Link to="/blog" className="inline-flex items-center px-6 py-3 text-white rounded-xl font-semibold shadow-lg" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour au blog
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8">
          <Link to="/blog" className="inline-flex items-center text-gray-600 hover:text-[#022B3F] transition-colors font-medium">
            <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour au blog
          </Link>
          <button onClick={handleShare} className="flex items-center text-gray-600 hover:text-[#009FFF] transition-colors">
            <ShareIcon className="h-4 w-4 mr-1" /> Partager
          </button>
        </motion.div>

        <motion.article initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          {/* Image de couverture */}
          {post.image && (
            <div className="rounded-3xl overflow-hidden mb-8 shadow-2xl">
              <img src={post.image.startsWith('http') ? post.image : `/storage/${post.image}`} alt={post.title}
                className="w-full h-64 md:h-96 object-cover" />
            </div>
          )}

          {/* En-tête */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {post.category && (
                <span className="px-3.5 py-1.5 text-white text-xs font-bold rounded-full shadow-md" style={{ background: '#022B3F' }}>
                  {post.category}
                </span>
              )}
              <span className="flex items-center text-sm text-gray-500">
                <CalendarDaysIcon className="h-4 w-4 mr-1.5" />
                {post.published_at
                  ? new Date(post.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
                  : new Date(post.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span className="flex items-center text-sm text-gray-500">
                <ClockIcon className="h-4 w-4 mr-1.5" />
                {post.reading_time || 5} min de lecture
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight"
              style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
              {post.title}
            </h1>

            {/* Auteur */}
            <div className="flex items-center space-x-3 py-5 px-6 rounded-2xl mb-8"
              style={{ background: 'linear-gradient(135deg, rgba(2,43,63,0.03), rgba(0,159,255,0.03))', border: '1px solid rgba(2,43,63,0.1)' }}>
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                {post.author?.first_name?.[0] || 'B'}{post.author?.last_name?.[0] || 'A'}
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {post.author?.first_name || 'BestMe'} {post.author?.last_name || 'Academy'}
                </p>
                <p className="text-sm text-gray-500">BestMe Academy</p>
              </div>
            </div>
          </div>

          {/* Contenu */}
          <div className="prose prose-lg max-w-none mb-16 prose-headings:text-[#022B3F] prose-a:text-[#009FFF]">
            <div dangerouslySetInnerHTML={{ __html: post.content }} />
          </div>
        </motion.article>

        {/* Séparateur */}
        <div className="flex items-center justify-center my-12">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
          <span className="px-6 text-sm font-semibold text-gray-400 uppercase tracking-wider">Articles similaires</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
        </div>

        {/* Articles similaires */}
        {relatedPosts.length > 0 && (
          <div className="grid md:grid-cols-3 gap-6">
            {relatedPosts.map((rp, i) => (
              <motion.div
                key={rp.id || i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link to={`/blog/${rp.slug}`}
                  className="block bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group border border-gray-100"
                  style={{ transform: 'translateY(0)' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div className="h-40 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                    {rp.image ? (
                      <img src={rp.image.startsWith('http') ? rp.image : `/storage/${rp.image}`} alt={rp.title} className="w-full h-full object-cover" />
                    ) : (
                      <BookOpenIcon className="h-10 w-10 text-white/30 group-hover:scale-125 transition-transform duration-500" />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 group-hover:text-[#009FFF] transition-colors">
                      {rp.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(rp.published_at || rp.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogDetailPage;
