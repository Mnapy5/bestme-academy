import {
  AcademicCapIcon,
  HeartIcon,
  LightBulbIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const AboutPage = () => {
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  const values = [
    {
      icon: AcademicCapIcon,
      title: 'Excellence',
      description: 'Nous visons l\'excellence dans tout ce que nous entreprenons.',
    },
    {
      icon: LightBulbIcon,
      title: 'Innovation',
      description: 'Nous adoptons les dernières technologies et méthodes pédagogiques.',
    },
    {
      icon: HeartIcon,
      title: 'Passion',
      description: 'Nous sommes passionnés par le développement de la jeunesse.',
    },
    {
      icon: UserGroupIcon,
      title: 'Communauté',
      description: 'Nous construisons une communauté solidaire et engagée.',
    },
  ];

  const timeline = [
    {
      year: '2020',
      title: 'Création de BestMe Academy',
      description: 'Fondée avec la vision de transformer la jeunesse congolaise.',
    },
    {
      year: '2021',
      title: 'Première cohorte',
      description: 'Lancement des premières formations avec 50 apprenants.',
    },
    {
      year: '2022',
      title: 'Expansion',
      description: 'Développement de nouveaux programmes et partenariats.',
    },
    {
      year: '2023',
      title: 'Digitalisation',
      description: 'Lancement de la plateforme en ligne et des formations à distance.',
    },
    {
      year: '2024',
      title: '500+ Apprenants',
      description: 'Plus de 500 jeunes formés et transformés.',
    },
  ];

  return (
    <div className="min-h-screen bg-white pt-24">
      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-bma-dark to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            <h1 className="text-4xl lg:text-6xl font-heading font-bold text-white mb-6">
              À propos de BestMe Academy
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Découvrez notre histoire, notre mission et notre vision pour la jeunesse congolaise.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            <motion.div
              ref={ref}
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeInUp}
              className="bg-gradient-to-br from-bma-light to-blue-600 text-white rounded-2xl p-8"
            >
              <h2 className="text-3xl font-heading font-bold mb-4">Notre Mission</h2>
              <p className="text-lg leading-relaxed">
                Former, inspirer et transformer la jeunesse congolaise en leaders compétents,
                éthiques et engagés pour le développement de la République Démocratique du Congo.
              </p>
            </motion.div>

            <motion.div
              initial="hidden"
              animate={inView ? "visible" : "hidden"}
              variants={fadeInUp}
              className="bg-gray-50 rounded-2xl p-8"
            >
              <h2 className="text-3xl font-heading font-bold text-gray-900 mb-4">Notre Vision</h2>
              <p className="text-lg leading-relaxed text-gray-600">
                Devenir le centre de référence en matière de formation et de développement
                personnel en Afrique, en formant une nouvelle génération de leaders capables
                de relever les défis du 21ème siècle.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-heading font-bold text-gray-900 mb-4">
              Nos Valeurs
            </h2>
            <p className="text-xl text-gray-600">
              Les principes qui guident chacune de nos actions
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeInUp}
                whileHover={{ y: -10 }}
                className="bg-white rounded-2xl shadow-lg p-8 text-center"
              >
                <value.icon className="h-12 w-12 text-bma-light mx-auto mb-4" />
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-heading font-bold text-gray-900 mb-4">
              Notre Parcours
            </h2>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-px h-full w-0.5 bg-gray-200" />

            <div className="space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeInUp}
                  className={`relative flex items-center ${
                    index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-12 text-right' : 'pl-12'}`}>
                    <div className="bg-white rounded-xl shadow-lg p-6">
                      <span className="text-bma-light font-bold text-lg">{item.year}</span>
                      <h3 className="text-xl font-heading font-bold text-gray-900 mt-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 mt-2">{item.description}</p>
                    </div>
                  </div>

                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-bma-light rounded-full border-4 border-white shadow" />

                  <div className="w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-bma-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: '500+', label: 'Apprenants formés' },
              { number: '15+', label: 'Formations' },
              { number: '50+', label: 'Événements' },
              { number: '95%', label: 'Satisfaction' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl lg:text-5xl font-heading font-bold text-bma-light mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
