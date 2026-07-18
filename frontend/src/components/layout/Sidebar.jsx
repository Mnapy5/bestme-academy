import {
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  CurrencyDollarIcon,
  EnvelopeIcon,
  HomeIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    { path: '/dashboard', icon: HomeIcon, label: 'Tableau de bord' },
    { path: '/formations', icon: AcademicCapIcon, label: 'Formations' },
    { path: '/evenements', icon: CalendarDaysIcon, label: 'Événements' },
    { path: '/blog', icon: BookOpenIcon, label: 'Blog' },
    { path: '/contact', icon: EnvelopeIcon, label: 'Contact' },
  ];

  const adminItems = [
    { path: '/admin', icon: ChartBarIcon, label: 'Administration' },
    { path: '/admin/users', icon: UserGroupIcon, label: 'Utilisateurs' },
    { path: '/admin/payments', icon: CurrencyDollarIcon, label: 'Paiements' },
    { path: '/admin/settings', icon: Cog6ToothIcon, label: 'Paramètres' },
  ];

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: isOpen ? 0 : -320,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed top-0 left-0 z-50 w-72 h-full bg-white shadow-2xl lg:hidden"
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center space-x-2">
                <span className="text-2xl font-heading font-bold">
                  <span className="text-bma-light">BestMe</span>
                  <span className="text-bma-dark"> Academy</span>
                </span>
              </Link>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-bma-dark text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}

            {user?.role === 'admin' && (
              <>
                <hr className="my-4 border-gray-200" />
                <p className="px-4 text-xs font-semibold text-gray-400 uppercase">
                  Administration
                </p>
                {adminItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                        isActive
                          ? 'bg-bma-dark text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}
              </>
            )}
          </div>

          <div className="p-4 border-t border-gray-200">
            <button
              onClick={() => {
                // Logout logic
                localStorage.removeItem('token');
                window.location.href = '/';
              }}
              className="flex items-center space-x-3 px-4 py-3 w-full text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              <span className="font-medium">Déconnexion</span>
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
