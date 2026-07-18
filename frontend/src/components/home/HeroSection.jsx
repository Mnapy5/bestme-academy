import { ChevronRightIcon, PlayCircleIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  const [particles] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      width: `${Math.random() * 6 + 2}px`,
      height: `${Math.random() * 6 + 2}px`,
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2,
      color: i % 3 === 0 ? '#009FFF' : i % 3 === 1 ? '#FFFF00' : '#ffffff',
    }))
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section className="relative min-h-screen flex items-center bg-gradient-to-br from-bma-dark via-gray-900 to-black overflow-hidden">
      {/* Background animations */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[url('/images/grid.svg')] opacity-10" />
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.width,
              height: particle.height,
              backgroundColor: particle.color,
              opacity: 0.3,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
            }}
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl"
        >
          <motion.div variants={itemVariants}>
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-bma-light/20 text-bma-light text-sm font-medium mb-6">
              🚀 Bienvenue chez BestMe Academy
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-5xl lg:text-7xl font-heading font-bold text-white leading-tight mb-6"
          >
            Former –{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-bma-light to-bma-accent">
              Inspirer
            </span>{' '}
            – Transformer
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl text-gray-300 mb-10 leading-relaxed"
          >
            Rejoignez la première académie qui forme et transforme la jeunesse congolaise
            en leaders de demain.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
            <Link
              to="/inscription"
              className="group relative inline-flex items-center px-8 py-4 bg-bma-accent text-bma-dark font-bold rounded-xl overflow-hidden transition-all hover:shadow-2xl hover:shadow-bma-accent/25"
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
            <Link
              to="/formations"
              className="inline-flex items-center px-8 py-4 border-2 border-white/30 text-white rounded-xl hover:border-bma-light hover:text-bma-light transition-all"
            >
              <PlayCircleIcon className="h-5 w-5 mr-2" />
              Découvrir nos formations
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
