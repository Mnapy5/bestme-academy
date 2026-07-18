import {
  AcademicCapIcon,
  ArrowLeftIcon,
  BellAlertIcon,
  BellIcon,
  CalendarDaysIcon, ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  TrophyIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const NotificationsPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setNotifications(data?.data || data || []);
      setUnreadCount(data?.unread_count || 0);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/notifications/${id}/read`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date() } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/notifications/read-all`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date() })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      formation: AcademicCapIcon,
      event: CalendarDaysIcon,
      message: ChatBubbleLeftRightIcon,
      certificate: TrophyIcon,
      payment: ExclamationTriangleIcon,
      quiz: CheckCircleIcon,
      default: BellIcon,
    };
    return icons[type] || icons.default;
  };

  const getNotificationColor = (type) => {
    const colors = {
      formation: 'bg-blue-100 text-blue-600',
      event: 'bg-orange-100 text-orange-600',
      message: 'bg-green-100 text-green-600',
      certificate: 'bg-purple-100 text-purple-600',
      payment: 'bg-red-100 text-red-600',
      quiz: 'bg-yellow-100 text-yellow-600',
      default: 'bg-gray-100 text-gray-600',
    };
    return colors[type] || colors.default;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <Link to="/apprenant" className="inline-flex items-center text-gray-600 hover:text-[#009FFF]">
            <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour
          </Link>
          {unreadCount > 0 && (
            <button onClick={markAllAsRead}
              className="text-sm text-[#009FFF] hover:underline font-medium">
              Tout marquer comme lu
            </button>
          )}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
              style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
              {unreadCount > 0 ? (
                <BellAlertIcon className="h-6 w-6 text-white" />
              ) : (
                <BellIcon className="h-6 w-6 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Notifications
              </h1>
              {unreadCount > 0 && (
                <p className="text-[#009FFF] text-sm font-medium">{unreadCount} non lue{unreadCount > 1 ? 's' : ''}</p>
              )}
            </div>
          </div>
        </motion.div>

        {notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notif) => {
              const Icon = getNotificationIcon(notif.type);
              const colorClass = getNotificationColor(notif.type);

              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => !notif.read_at && markAsRead(notif.id)}
                  className={`bg-white rounded-2xl shadow-lg p-4 cursor-pointer hover:shadow-xl transition-all border ${
                    !notif.read_at ? 'border-l-4 border-[#009FFF] bg-blue-50/30' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-2 rounded-xl ${colorClass}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-gray-900">{notif.title}</h4>
                        {!notif.read_at && (
                          <span className="w-2 h-2 bg-[#009FFF] rounded-full flex-shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(notif.created_at).toLocaleString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <BellIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-500">Aucune notification</h3>
            <p className="text-gray-400 text-sm mt-1">Vous recevrez des notifications pour vos formations, événements et messages</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
