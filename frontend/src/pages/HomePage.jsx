import { ChevronRightIcon, PlayCircleIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Autoplay, EffectCoverflow, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

const HomePage = () => {
  const [formations, setFormations] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [formationsRes, testimonialsRes, eventsRes] = await Promise.all([
          axios.get('/api/v1/formations'),
          axios.get('/api/v1/testimonials'),
          axios.get('/api/v1/events'),
        ]);
        setFormations(formationsRes.data.data.slice(0, 6));
        setTestimonials(testimonialsRes.data.data);
        setEvents(eventsRes.data.data.filter(e => e.is_featured));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  };

  const staggerChildren = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background avec parallax */}
        <div className="absolute inset-0 bg-gradient-to-br from-bma-dark via-gray-900 to-black">
          <div className="absolute inset-0 bg-[url('/images/pattern.svg')] opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-bma-dark/90 to-transparent" />

          {/* Particules animées */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-bma-light/20 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0.2, 0.8, 0.2],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerChildren}
              className="space-y-8"
            >
              <motion.div variants={fadeInUp} className="space-y-4">
                <span className="inline-flex items-center px-4 py-2 rounded-full bg-bma-light/20 text-bma-light text-sm font-medium">
                  🚀 Bienvenue chez BestMe Academy
                </span>
                <h1 className="text-5xl lg:text-7xl font-heading font-bold text-white leading-tight">
                  Former –{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-bma-light to-bma-accent">
                    Inspirer
                  </span>{' '}
                  – Transformer
                </h1>
                <p className="text-xl text-gray-300 leading-relaxed">
                  Rejoignez la première académie qui forme et transforme la jeunesse congolaise
                  en leaders de demain. Des formations innovantes pour un avenir brillant.
                </p>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
                <Link
                  to="/inscription"
                  className="group relative inline-flex items-center px-8 py-4 bg-bma-accent text-bma-dark font-semibold rounded-xl overflow-hidden transition-all hover:shadow-2xl hover:shadow-bma-accent/25"
                >
                  <span className="relative z-10 flex items-center">
                    Rejoindre la prochaine cohorte
                    <ChevronRightIcon className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-white"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </Link>
                <a
                  href="#formations"
                  className="inline-flex items-center px-8 py-4 border-2 border-white/30 text-white rounded-xl hover:border-bma-light hover:text-bma-light transition-all"
                >
                  <PlayCircleIcon className="h-5 w-5 mr-2" />
                  Découvrir nos formations
                </a>
              </motion.div>

              {/* Stats */}
              <motion.div variants={fadeInUp} className="grid grid-cols-3 gap-6 pt-8">
                {[
                  { number: '500+', label: 'Apprenants formés' },
                  { number: '15+', label: 'Formations' },
                  { number: '95%', label: 'Taux de satisfaction' },
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    className="text-center"
                  >
                    <div className="text-3xl font-bold text-bma-light">{stat.number}</div>
                    <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Image/Animation 3D */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="hidden lg:block relative"
            >
              <div className="relative w-full h-[600px]">
                <div className="absolute inset-0 bg-gradient-to-br from-bma-light/20 to-transparent rounded-3xl backdrop-blur-sm border border-white/10" />
                <motion.img
                  src="/images/hero-students.jpg"
                  alt="Étudiants BMA"
                  className="absolute inset-0 w-full h-full object-cover rounded-3xl"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                />
                {/* Floating elements */}
                <motion.div
                  className="absolute -top-10 -right-10 w-24 h-24 bg-bma-accent rounded-2xl"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  style={{ opacity: 0.1 }}
                />
                <motion.div
                  className="absolute -bottom-10 -left-10 w-32 h-32 bg-bma-light rounded-full"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  style={{ opacity: 0.1 }}
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 bg-white/50 rounded-full animate-bounce" />
          </div>
        </motion.div>
      </section>

      {/* Formations Section */}
      <section id="formations" className="relative py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <span className="text-bma-light font-semibold text-sm uppercase tracking-wider">
              Nos Formations
            </span>
            <h2 className="mt-4 text-4xl lg:text-5xl font-heading font-bold text-gray-900">
              Développez vos compétences avec nos
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-bma-dark to-bma-light">
                {' '}formations d'excellence
              </span>
            </h2>
            <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
              Des programmes conçus par des experts pour vous aider à exceller dans votre carrière
              et devenir un leader de demain.
            </p>
          </motion.div>

          <motion.div
            variants={staggerChildren}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {formations.map((formation) => (
              <FormationCard key={formation.id} formation={formation} />
            ))}
          </motion.div>

          <motion.div
            className="text-center mt-12"
            whileHover={{ scale: 1.05 }}
          >
            <Link
              to="/formations"
              className="inline-flex items-center px-8 py-4 bg-bma-dark text-white rounded-xl hover:bg-bma-dark/90 transition-all"
            >
              Voir toutes nos formations
              <ChevronRightIcon className="ml-2 h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Témoignages Section */}
      <section className="relative py-24 bg-bma-dark overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-bma-dark to-black opacity-50" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <span className="text-bma-accent font-semibold text-sm uppercase tracking-wider">
              Témoignages
            </span>
            <h2 className="mt-4 text-4xl lg:text-5xl font-heading font-bold text-white">
              Ce que disent nos apprenants
            </h2>
          </motion.div>

          <Swiper
            effect="coverflow"
            grabCursor={true}
            centeredSlides={true}
            slidesPerView="auto"
            coverflowEffect={{
              rotate: 50,
              stretch: 0,
              depth: 100,
              modifier: 1,
              slideShadows: true,
            }}
            pagination={{ clickable: true }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            modules={[EffectCoverflow, Pagination, Autoplay]}
            className="pb-12"
          >
            {testimonials.map((testimonial) => (
              <SwiperSlide key={testimonial.id} className="max-w-lg">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
                >
                  <div className="flex items-center mb-6">
                    <img
                      src={testimonial.photo || '/images/default-avatar.png'}
                      alt={testimonial.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-bma-light"
                    />
                    <div className="ml-4">
                      <h4 className="text-white font-semibold">{testimonial.name}</h4>
                      <p className="text-bma-light text-sm">{testimonial.formation}</p>
                    </div>
                  </div>
                  <p className="text-gray-300 italic">"{testimonial.content}"</p>
                  <div className="flex mt-4">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`h-5 w-5 ${
                          i < testimonial.rating ? 'text-bma-accent' : 'text-gray-600'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </motion.div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* Section CTA */}
      <section className="relative py-24 bg-gradient-to-r from-bma-light to-blue-600">
        <div className="absolute inset-0 bg-[url('/images/cta-pattern.svg')] opacity-10" />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="relative max-w-4xl mx-auto text-center px-4"
        >
          <h2 className="text-4xl lg:text-5xl font-heading font-bold text-white mb-6">
            Prêt à transformer votre avenir ?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Rejoignez des centaines d'apprenants qui ont déjà choisi BestMe Academy
            pour développer leurs compétences et réussir.
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              to="/inscription"
              className="inline-flex items-center px-12 py-5 bg-bma-accent text-bma-dark font-bold rounded-xl text-lg shadow-2xl hover:shadow-bma-accent/50 transition-all"
            >
              Commencer maintenant
              <ChevronRightIcon className="ml-2 h-6 w-6" />
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* WhatsApp Button */}
      <a
        href="https://wa.me/243000000000"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-50 bg-green-500 text-white p-4 rounded-full shadow-lg hover:bg-green-600 transition-all hover:scale-110"
      >
        <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </div>
  );
};

// Formation Card Component
const FormationCard = ({ formation }) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0 },
      }}
      whileHover={{ y: -10 }}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={formation.image || '/images/default-formation.jpg'}
          alt={formation.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bma-dark/80 to-transparent" />
        <div className="absolute bottom-4 left-4">
          <span className="px-3 py-1 bg-bma-accent text-bma-dark text-xs font-semibold rounded-full">
            {formation.category}
          </span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">
          {formation.title}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {formation.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-500">
            <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {formation.duration}
          </div>
          <div className="text-bma-light font-bold">
            {formation.price > 0 ? `$${formation.price}` : 'Gratuit'}
          </div>
        </div>

        <Link
          to={`/formations/${formation.slug}`}
          className="mt-4 block w-full text-center py-3 bg-bma-dark text-white rounded-xl hover:bg-bma-dark/90 transition-all"
        >
          En savoir plus
        </Link>
      </div>
    </motion.div>
  );
};

export default HomePage;
