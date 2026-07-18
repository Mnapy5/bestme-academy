import { motion } from 'framer-motion';

/**
 * Composant Skeleton pour afficher un état de chargement
 * @param {Object} props
 * @param {string} props.className - Classes CSS additionnelles
 * @param {string} props.variant - Variante du skeleton ('text' | 'circular' | 'rectangular')
 * @param {number} props.width - Largeur personnalisée
 * @param {number} props.height - Hauteur personnalisée
 */
const Skeleton = ({
  className = '',
  variant = 'rectangular',
  width,
  height,
  ...props
}) => {
  const baseStyles = 'bg-gray-200 animate-pulse';

  const variantStyles = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  const style = {
    width: width || (variant === 'text' ? '100%' : undefined),
    height: height || (variant === 'text' ? '1rem' : undefined),
  };

  return (
    <motion.div
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      style={style}
      animate={{ opacity: [0.4, 0.8, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      {...props}
    />
  );
};

/**
 * Composant CardSkeleton pour afficher un skeleton de carte
 */
export const CardSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
    <Skeleton variant="rectangular" height={200} />
    <Skeleton variant="text" />
    <Skeleton variant="text" width="60%" />
  </div>
);

/**
 * Composant TableSkeleton pour afficher un skeleton de tableau
 * @param {number} rows - Nombre de lignes à afficher
 */
export const TableSkeleton = ({ rows = 5 }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
    <Skeleton variant="text" height={32} />
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex space-x-4">
        <Skeleton variant="text" width="30%" />
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" width="20%" />
        <Skeleton variant="text" width="10%" />
      </div>
    ))}
  </div>
);

/**
 * Composant TextSkeleton pour afficher un skeleton de texte
 * @param {number} lines - Nombre de lignes à afficher
 */
export const TextSkeleton = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton
        key={index}
        variant="text"
        width={index === lines - 1 ? '60%' : '100%'}
      />
    ))}
  </div>
);

export default Skeleton;
