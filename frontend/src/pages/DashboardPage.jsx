import {
  AcademicCapIcon,
  CalendarDaysIcon,
  CurrencyDollarIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get('/api/v1/dashboard/apprenant');
      setDashboard(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Bienvenue, {user?.first_name} ! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Voici votre tableau de bord personnel. Suivez votre progression et gérez vos formations.
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              title: 'Formations actives',
              value: dashboard?.active_formations?.length || 0,
              icon: AcademicCapIcon,
              color: 'bg-blue-500',
            },
            {
              title: 'Formations complétées',
              value: dashboard?.stats?.completed_formations || 0,
              icon: DocumentTextIcon,
              color: 'bg-green-500',
            },
            {
              title: 'Paiements en attente',
              value: `$${dashboard?.pending_payments || 0}`,
              icon: CurrencyDollarIcon,
              color: 'bg-yellow-500',
            },
            {
              title: 'Certificats obtenus',
              value: dashboard?.certificates_count || 0,
              icon: AcademicCapIcon,
              color: 'bg-purple-500',
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-xl`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            {['overview', 'formations', 'payments', 'certificates'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-medium border-b-2 transition-all ${
                  activeTab === tab
                    ? 'border-bma-dark text-bma-dark'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'overview' && 'Vue d\'ensemble'}
                {tab === 'formations' && 'Mes formations'}
                {tab === 'payments' && 'Paiements'}
                {tab === 'certificates' && 'Certificats'}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Active Formations */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-6">
                  Formations en cours
                </h2>
                <div className="space-y-4">
                  {dashboard?.active_formations?.map((inscription) => (
                    <div
                      key={inscription.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-bma-light rounded-xl flex items-center justify-center">
                          <AcademicCapIcon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {inscription.formation.title}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Inscrit le {new Date(inscription.created_at).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        inscription.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {inscription.status === 'completed' ? 'Terminé' : 'En cours'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Events */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-6">
                  Événements à venir
                </h2>
                <div className="space-y-4">
                  {dashboard?.upcoming_events?.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl"
                    >
                      <CalendarDaysIcon className="h-8 w-8 text-bma-light" />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{event.title}</h3>
                        <p className="text-sm text-gray-500">
                          {new Date(event.start_date).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <Link
                        to={`/evenements/${event.slug}`}
                        className="text-bma-light hover:text-bma-dark text-sm font-medium"
                      >
                        Détails
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'formations' && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-6">
                Toutes mes formations
              </h2>
              {/* Detailed formation list with progress bars */}
              {dashboard?.active_formations?.map((inscription) => (
                <div key={inscription.id} className="mb-6 p-4 border border-gray-200 rounded-xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {inscription.formation.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {inscription.formation.duration}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-bma-light">
                      {inscription.status === 'completed' ? '100%' : '45%'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-bma-dark to-bma-light h-2 rounded-full"
                      style={{ width: inscription.status === 'completed' ? '100%' : '45%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-6">
                Historique des paiements
              </h2>
              <p className="text-gray-500">Aucun paiement pour le moment.</p>
            </div>
          )}

          {activeTab === 'certificates' && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-6">
                Mes certificats
              </h2>
              <p className="text-gray-500">
                Complétez vos formations pour obtenir vos certificats.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
