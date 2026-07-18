import { ChevronLeftIcon, ChevronRightIcon, StarIcon } from '@heroicons/react/24/solid';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

const TestimonialCarousel = ({ testimonials = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!testimonials || testimonials.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        Aucun témoignage pour le moment
      </div>
    );
  }

  const next = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <div className="relative glass-card rounded-2xl p-8 md:p-12">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="flex justify-center mb-6">
            {[...Array(5)].map((_, i) => (
              <StarIcon
                key={i}
                className={`h-6 w-6 ${
                  i < (testimonials[currentIndex]?.rating || 5)
                    ? 'text-bma-accent'
                    : 'text-gray-600'
                }`}
              />
            ))}
          </div>

          <blockquote className="text-white/90 text-lg md:text-xl italic mb-8 leading-relaxed">
            "{testimonials[currentIndex]?.content}"
          </blockquote>

          <div>
            <div className="w-16 h-16 bg-bma-light rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-white text-2xl font-bold">
                {testimonials[currentIndex]?.name?.charAt(0) || '?'}
              </span>
            </div>
            <h4 className="text-white font-semibold text-lg">
              {testimonials[currentIndex]?.name}
            </h4>
            <p className="text-bma-light text-sm">
              {testimonials[currentIndex]?.formation}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-center items-center mt-8 space-x-4">
        <button onClick={prev} className="btn-ghost text-white hover:bg-white/20 p-2 rounded-full">
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
        <div className="flex space-x-2">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`transition-all rounded-full ${
                index === currentIndex
                  ? 'w-8 h-2 bg-bma-accent'
                  : 'w-2 h-2 bg-white/30 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
        <button onClick={next} className="btn-ghost text-white hover:bg-white/20 p-2 rounded-full">
          <ChevronRightIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};

export default TestimonialCarousel;
