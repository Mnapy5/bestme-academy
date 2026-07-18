import { ChevronRightIcon, PlayCircleIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EventCalendar from '../components/events/EventCalendar';
import FormationCard from '../components/formations/FormationCard';
import TestimonialCarousel from '../components/home/TestimonialCarousel';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const HomePage = () => {
  const [formations, setFormations] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    try {
      // Appels API parallèles
      const [formationsRes, testimonialsRes, eventsRes] = await Promise.allSettled([
        fetch(`${API_URL}/formations`).then(r => r.json()).catch(() => ({ success: true, data: [] })),
        fetch(`${API_URL}/testimonials`).then(r => r.json()).catch(() => ({ success: true, data: [] })),
        fetch(`${API_URL}/events?is_featured`).then(r => r.json()).catch(() => ({ success: true, data: [] })),
      ]);

      // Extraire les données
      const formationsData = formationsRes.status === 'fulfilled'
        ? (formationsRes.value?.data || formationsRes.value || [])
        : [];
      const testimonialsData = testimonialsRes.status === 'fulfilled'
        ? (testimonialsRes.value?.data || testimonialsRes.value || [])
        : [];
      const eventsData = eventsRes.status === 'fulfilled'
        ? (eventsRes.value?.data || eventsRes.value || [])
        : [];

      setFormations(Array.isArray(formationsData) ? formationsData.slice(0, 6) : []);
      setTestimonials(Array.isArray(testimonialsData) ? testimonialsData : []);
      setEvents(Array.isArray(eventsData) ? eventsData.filter(e => e.is_featured == 1 || e.is_featured === true) : []);

    } catch (error) {
      console.error('Erreur globale:', error);
    } finally {
      setLoading(false);
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  const staggerChildren = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen">
      {/* ============================================ */}
      {/* HERO SECTION */}
      {/* ============================================ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #022B3F 0%, #001a2e 50%, #009FFF 100%)' }}>

        {/* Background Image */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'url("/images/studying.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.15
        }} />

        {/* Background Pattern */}
        <div className="absolute inset-0" style={{ opacity: 0.05, backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />

        {/* Particules animées */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(25)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 6 + 2}px`,
                height: `${Math.random() * 6 + 2}px`,
                backgroundColor: i % 3 === 0 ? '#009FFF' : i % 3 === 1 ? '#FFFF00' : '#ffffff',
                opacity: 0.3,
              }}
              animate={{ y: [0, -30, 0], opacity: [0.1, 0.5, 0.1], scale: [1, 1.5, 1] }}
              transition={{ duration: 3 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
            />
          ))}
        </div>

        <div className="relative container mx-auto px-4 py-32" style={{ maxWidth: '1280px' }}>
          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* Texte */}
            <motion.div initial="hidden" animate="visible" variants={staggerChildren} className="space-y-8">
              <motion.div variants={fadeInUp} className="space-y-6">
                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ background: 'rgba(0,159,255,0.2)', color: '#009FFF', border: '1px solid rgba(0,159,255,0.3)' }}>
                  <span className="w-2 h-2 mr-2 rounded-full animate-pulse" style={{ background: '#FFFF00' }} />
                  🚀 Bienvenue chez BestMe Academy
                </span>

                <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  Former –{' '}
                  <span style={{ background: 'linear-gradient(to right, #009FFF, #FFFF00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Inspirer
                  </span>{' '}
                  – Transformer
                </h1>

                <p className="text-xl text-gray-300 leading-relaxed max-w-2xl">
                  Rejoignez la première académie qui forme et transforme la jeunesse congolaise
                  en leaders de demain. Des formations innovantes pour un avenir brillant.
                </p>
              </motion.div>

              {/* Boutons */}
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
                <Link to="/inscription"
                  className="inline-flex items-center px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105"
                  style={{ background: '#FFFF00', color: '#022B3F' }}>
                  Rejoindre la prochaine cohorte
                  <ChevronRightIcon className="ml-2 h-5 w-5" />
                </Link>
                <a href="#formations"
                  className="inline-flex items-center px-8 py-4 rounded-xl font-semibold transition-all hover:scale-105"
                  style={{ border: '2px solid rgba(255,255,255,0.3)', color: 'white' }}>
                  <PlayCircleIcon className="h-5 w-5 mr-2" />
                  Découvrir nos formations
                </a>
              </motion.div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="grid grid-cols-3 gap-6 pt-8">
                {[
                  { number: '500+', label: 'Apprenants formés' },
                  { number: '15+', label: 'Formations' },
                  { number: '95%', label: 'Satisfaction' },
                ].map((stat, index) => (
                  <div key={index}
                    className="text-center p-4 rounded-2xl"
                    style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                    <div className="text-3xl font-bold" style={{ color: '#009FFF' }}>{stat.number}</div>
                    <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Visuel droite avec logo */}
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.5 }}
              className="hidden lg:flex items-center justify-center">
              <div className="relative w-80 h-80">
                <div className="absolute inset-0 rounded-full animate-float-slow"
                  style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <img src="/images/LOGO BMA.png" alt="BestMe Academy Logo" className="h-48 w-48 object-contain" />
                </div>
                {/* Badges flottants */}
                {['Leadership', 'IA', 'Marketing', 'Finance'].map((badge, i) => (
                  <motion.div key={badge}
                    className="absolute px-4 py-2 rounded-full text-xs font-semibold text-white"
                    style={{ top: `${20 + i * 25}%`, left: i % 2 === 0 ? '5%' : '55%', background: 'rgba(0,159,255,0.3)', backdropFilter: 'blur(5px)' }}
                    animate={{ y: [0, -15, 0] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}>
                    {badge}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div className="absolute bottom-8 left-1/2 transform -translate-x-1/2" animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <div className="w-6 h-10 rounded-full flex items-start justify-center p-2" style={{ border: '2px solid rgba(255,255,255,0.3)' }}>
            <motion.div className="w-1.5 h-3 rounded-full" style={{ background: '#009FFF' }} animate={{ y: [0, 12, 0] }} transition={{ duration: 2, repeat: Infinity }} />
          </div>
        </motion.div>
      </section>

      {/* ============================================ */}
      {/* FORMATIONS SECTION */}
      {/* ============================================ */}
      {formations.length > 0 && (
        <section id="formations" className="py-24" style={{ background: '#f9fafb' }}>
          <div className="container mx-auto px-4" style={{ maxWidth: '1280px' }}>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="text-center mb-16">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold" style={{ background: 'rgba(0,159,255,0.1)', color: '#009FFF' }}>
                Nos Formations
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold mt-4 mb-6" style={{ fontFamily: "'Poppins', sans-serif", color: '#111827' }}>
                Développez vos compétences avec nos{' '}
                <span style={{ background: 'linear-gradient(to right, #022B3F, #009FFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  formations d'excellence
                </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Des programmes conçus par des experts pour vous aider à exceller et devenir un leader de demain.
              </p>
            </motion.div>

            <motion.div variants={staggerChildren} initial="hidden" whileInView="visible" viewport={{ once: true }}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {formations.map((formation) => (
                <FormationCard key={formation.id} formation={formation} />
              ))}
            </motion.div>

            <motion.div className="text-center mt-12" whileHover={{ scale: 1.05 }}>
              <Link to="/formations"
                className="inline-flex items-center px-8 py-4 rounded-xl text-white font-semibold text-lg transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                Voir toutes nos formations
                <ChevronRightIcon className="ml-2 h-5 w-5" />
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* ============================================ */}
      {/* TÉMOIGNAGES SECTION */}
      {/* ============================================ */}
      {testimonials.length > 0 && (
        <section className="py-24 relative" style={{ background: '#022B3F', color: 'white' }}>
          <div className="container mx-auto px-4" style={{ maxWidth: '1280px' }}>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="text-center mb-16">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold" style={{ background: 'rgba(255,255,0,0.2)', color: '#FFFF00' }}>
                Témoignages
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold mt-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Ce que disent nos apprenants
              </h2>
            </motion.div>
            <div style={{ maxWidth: '48rem', margin: '0 auto' }}>
              <TestimonialCarousel testimonials={testimonials} />
            </div>
          </div>
        </section>
      )}

      {/* ============================================ */}
      {/* ÉVÉNEMENTS SECTION */}
      {/* ============================================ */}
      {events.length > 0 && (
        <section className="py-24" style={{ background: '#f9fafb' }}>
          <div className="container mx-auto px-4" style={{ maxWidth: '1280px' }}>
            <div style={{ maxWidth: '48rem', margin: '0 auto' }}>
              <EventCalendar events={events} />
            </div>
          </div>
        </section>
      )}

      {/* ============================================ */}
      {/* CTA SECTION */}
      {/* ============================================ */}
      <section className="py-24 relative" style={{ background: 'linear-gradient(135deg, #009FFF, #0066cc)' }}>
        <div className="container mx-auto px-4 text-center" style={{ maxWidth: '1280px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp}>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Prêt à transformer votre avenir ?
            </h2>
            <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
              Rejoignez des centaines d'apprenants qui ont déjà choisi BestMe Academy pour développer leurs compétences et réussir.
            </p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link to="/inscription"
                className="inline-flex items-center px-12 py-5 rounded-xl font-bold text-xl transition-all hover:scale-105"
                style={{ background: '#FFFF00', color: '#022B3F' }}>
                Commencer maintenant
                <ChevronRightIcon className="ml-2 h-6 w-6" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* WhatsApp Button */}
      <a href="https://wa.me/243000000000" target="_blank" rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-50 bg-green-500 text-white p-4 rounded-full shadow-lg hover:bg-green-600 transition-all hover:scale-110"
        style={{ boxShadow: '0 4px 15px rgba(34,197,94,0.4)' }}>
        <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
        </svg>
      </a>
    </div>
  );
};

export default HomePage;
