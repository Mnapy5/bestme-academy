import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  UserCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { logout } from '../../store/slices/authSlice';


const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Récupérer l'utilisateur depuis Redux
  const { user, token } = useSelector((state) => state.auth);
  const isAuthenticated = !!token && !!user;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fermer le menu mobile lors du changement de page
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.log('Logout error:', error);
    }
    dispatch(logout());
    navigate('/');
  };

  const navLinks = [
    { name: 'Accueil', path: '/' },
    { name: 'Formations', path: '/formations' },
    { name: 'Events', path: '/evenements' },
    { name: 'À propos', path: '/a-propos' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/contact' },
    { name: 'Avis', path: '/temoignages' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'shadow-lg'
          : ''
      }`}
      style={{
        backgroundColor: isScrolled ? 'rgba(2, 43, 63, 0.95)' : '#022B3F',
        backdropFilter: isScrolled ? 'blur(10px)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <AcademicCapIcon className="h-8 w-8 text-blue-400" />
            <span className="text-xl lg:text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>
              <span style={{ color: '#009FFF' }}>BestMe</span>
              <span style={{ color: 'white' }}> Academy</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  location.pathname === link.path
                    ? 'text-blue-400 bg-white/10'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden lg:flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                {/* Dashboard link */}
                {user && (
                  <div className="flex items-center space-x-4">
                    <Link
                      to={user.role === 'admin' ? '/admin' : user.role === 'formateur' ? '/formateur' : '/apprenant'}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Tableau de bord
                    </Link>
                    <button onClick={handleLogout} className="text-white hover:text-blue-400 text-sm transition-colors">
                      Déconnexion
                    </button>
                  </div>
                )}

                {/* User info */}
                <div className="text-white text-sm">
                  <span className="text-gray-400">👋</span>{' '}
                  <span className="font-medium">{user?.first_name}</span>
                </div>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-red-500/20 transition-colors"
                  title="Déconnexion"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors"
                >
                  Se connecter
                </Link>
                <Link
                  to="/inscription"
                  className="px-6 py-2.5 rounded-lg font-semibold text-sm transition-all hover:scale-105"
                  style={{ background: '#FFFF00', color: '#022B3F' }}
                >
                  S'inscrire
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {isOpen ? (
              <XMarkIcon className="h-6 w-6" />
            ) : (
              <Bars3Icon className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden border-t border-white/10"
            style={{ backgroundColor: '#022B3F' }}
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`block px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                    location.pathname === link.path
                      ? 'text-blue-400 bg-white/10'
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              {/* Mobile Auth */}
              <div className="pt-4 mt-4 border-t border-white/10 space-y-2">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 text-gray-300 text-sm">
                      👋 Connecté en tant que <span className="font-medium text-white">{user?.first_name}</span>
                    </div>
                    <Link
                      to="/dashboard"
                      className="flex items-center space-x-2 px-4 py-3 rounded-lg text-white bg-blue-500/20 hover:bg-blue-500/30 transition-colors"
                    >
                      <UserCircleIcon className="h-5 w-5" />
                      <span>Tableau de bord</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <ArrowRightOnRectangleIcon className="h-5 w-5" />
                      <span>Déconnexion</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block px-4 py-3 rounded-lg text-center text-white hover:bg-white/10 transition-colors"
                    >
                      Se connecter
                    </Link>
                    <Link
                      to="/inscription"
                      className="block px-4 py-3 rounded-lg text-center font-semibold transition-colors"
                      style={{ background: '#FFFF00', color: '#022B3F' }}
                    >
                      S'inscrire
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
