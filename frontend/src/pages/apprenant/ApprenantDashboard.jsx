import {
  AcademicCapIcon,
  ArrowRightIcon,
  BellIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  CameraIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CloudArrowDownIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  PlayCircleIcon,
  QuestionMarkCircleIcon,
  ShareIcon,
  SparklesIcon,
  StarIcon,
  TrophyIcon,
  UserCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FeedbackForm from '../../components/feedback/FeedbackForm';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erreur');
  return data;
}

const ApprenantDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Données réelles
  const [dashboardData, setDashboardData] = useState(null);
  const [formations, setFormations] = useState([]);
  const [quizSummary, setQuizSummary] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);
  const [quizStats, setQuizStats] = useState([
    { name: 'Réussis', value: 0, color: '#10B981' },
    { name: 'Échoués', value: 0, color: '#EF4444' },
    { name: 'À faire', value: 0, color: '#F59E0B' },
  ]);
  const [showQuizDetails, setShowQuizDetails] = useState(true);
  const [progressData, setProgressData] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [publicTestimonials, setPublicTestimonials] = useState([]);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [selectedCertificateDetail, setSelectedCertificateDetail] = useState(null);
  const [showCertificateDetail, setShowCertificateDetail] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    city: '',
    commune: '',
    quarter: '',
    profession: '',
  });

  const loadAllData = async () => {
    setLoading(true);
    try {
      const dashRes = await fetchAPI('/dashboard/apprenant');
      const currentFormations = dashRes.data?.active_formations || [];
      setDashboardData(dashRes.data);
      setFormations(currentFormations);
      setCertificates(dashRes.data?.certificates || []);
      setMyEvents(dashRes.data?.my_events || dashRes.data?.upcoming_events || []);

      const qs = dashRes.data?.quiz_stats || { passed: 0, failed: 0, pending: 0 };
      setQuizStats([
        { name: 'Réussis', value: qs.passed, color: '#10B981' },
        { name: 'Échoués', value: qs.failed, color: '#EF4444' },
        { name: 'À faire', value: qs.pending, color: '#F59E0B' },
      ]);

      await Promise.allSettled([
        loadQuizSummary(),
        loadQuizHistory(currentFormations),
        loadProgress(),
        loadMyEvents(),
        loadMyFeedbacks(),
        loadTestimonials(),
        loadCertificates(),
      ]);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  // Charger le nombre de notifications non lues
  const loadUnreadCounts = async () => {
    try {
      const token = localStorage.getItem('token');

      // Notifications non lues
      const notifRes = await fetch(`${API_URL}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const notifData = await notifRes.json();
      setUnreadNotifications(notifData?.unread_count || 0);

      // Messages non lus (contacts avec réponse admin)
      const msgRes = await fetch(`${API_URL}/my-messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const msgData = await msgRes.json();
      const messages = msgData?.data || msgData || [];
      const unread = messages.filter(m => m.replied_at && !m.read_at).length;
      setUnreadMessages(unread);

    } catch (error) {
      console.log('Erreur compteurs');
    }
  };

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
        city: user.city || '',
        commune: user.commune || '',
        quarter: user.quarter || '',
        profession: user.profession || '',
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('✅ Profil mis à jour !');
        setShowEditProfile(false);
        // Recharger les données
        loadAllData();
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const loadQuizSummary = async () => {
    try {
      const res = await fetchAPI('/quizzes/summary');
      if (res.data) {
        setQuizSummary(res.data);
        setQuizStats([
          { name: 'Réussis', value: res.data.passed || 0, color: '#10B981' },
          { name: 'Échoués', value: res.data.failed || 0, color: '#EF4444' },
          { name: 'À faire', value: res.data.pending || 0, color: '#F59E0B' },
        ]);
      }
    } catch (error) {
      console.warn('Unable to load quiz summary:', error);
    }
  };

  // Fonction pour charger les certificats depuis l'API
  const loadCertificates = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/certificates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (data.success && data.data) {
        setCertificates(data.data);
      }
    } catch (error) {
      console.log('Certificats non disponibles');
      // Fallback : certificats depuis le dashboard
      if (dashboardData?.certificates) {
        setCertificates(dashboardData.certificates);
      }
    }
  };

   // Fonction pour télécharger un certificat
  const downloadCertificate = async (certId) => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Veuillez vous reconnecter');
        return;
      }

      // Nettoyer le token (enlever le préfixe "Bearer " si présent, et les pipes)
      const cleanToken = token.replace('Bearer ', '').split('|')[1] || token.split('|')[1] || token;

      console.log('Token pour téléchargement:', cleanToken.substring(0, 10) + '...');

      // Créer l'URL avec le token
      const url = `${API_URL}/apprenant/certificates/${certId}/download?token=${encodeURIComponent(cleanToken)}`;

      // Ouvrir dans un nouvel onglet
      window.open(url, '_blank');

    } catch (error) {
      console.error('Erreur téléchargement:', error);
      toast.error('Erreur lors du téléchargement');
    }
  };

  // Fonction pour partager un certificat
  const shareCertificate = async (certId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/certificates/${certId}/share`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (data.success) {
        if (navigator.share) {
          navigator.share({
            title: 'Mon certificat BestMe Academy',
            text: data.data.message,
            url: data.data.share_url,
          }).catch(() => {});
        } else {
          navigator.clipboard.writeText(data.data.share_url);
          toast.success('Lien copié ! Vous pouvez le partager.');
        }
      }
    } catch (error) {
      toast.error('Erreur lors du partage');
    }
  };

  // Vérifier le statut de certification d'une formation
  const checkCertificationStatus = async (formationId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/formations/${formationId}/certification-status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      return data?.data;
    } catch (error) {
      return null;
    }
  };

  const loadTestimonials = async () => {
    try {
      const res = await fetch(`${API_URL}/testimonials`);
      const data = await res.json();
      setPublicTestimonials(data?.data || data || []);
    } catch (error) {
      console.log('Témoignages non disponibles', error);
    }
  };

  const loadMyFeedbacks = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/feedbacks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setMyFeedbacks(data?.data || data || []);
    } catch (error) {
      console.log('Feedbacks non disponibles');
    }
  };

  // Ajouter dans le useEffect qui charge les données
  useEffect(() => {
    if (user) {
      loadAllData();
      loadMyFeedbacks();
      loadTestimonials();
      loadUnreadCounts();
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(loadUnreadCounts, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const loadQuizHistory = async (currentFormations = formations) => {
    const allResults = [];
    for (const ins of (currentFormations || [])) {
      try {
        const res = await fetchAPI(`/formations/${ins.formation_id}/quizzes`);
        if (res.data) {
          for (const quiz of res.data) {
            try {
              const resultRes = await fetchAPI(`/quizzes/${quiz.id}/results`);
              const attempts = resultRes.data?.attempts || [];
              if (attempts.length > 0) {
                const last = attempts[0];
                allResults.push({
                  id: quiz.id,
                  quiz: quiz.title,
                  formation: ins.formation?.title || 'Formation',
                  formation_slug: ins.formation?.slug || '',
                  date: new Date(last.completed_at || last.created_at).toLocaleDateString('fr-FR'),
                  score: last.score,
                  passed: last.passed,
                  total_attempts: resultRes.data.total_attempts || attempts.length,
                  best_score: resultRes.data.best_score || last.score,
                  pending: false,
                });
              } else {
                allResults.push({
                  id: quiz.id,
                  quiz: quiz.title,
                  formation: ins.formation?.title || 'Formation',
                  formation_slug: ins.formation?.slug || '',
                  pending: true,
                  total_attempts: 0,
                });
              }
            } catch (error) {
              console.warn('Quiz history item failed:', error);
              allResults.push({
                id: quiz.id,
                quiz: quiz.title,
                formation: ins.formation?.title || 'Formation',
                formation_slug: ins.formation?.slug || '',
                pending: true,
                total_attempts: 0,
              });
            }
          }
        }
      } catch (error) {
        console.warn('Loading quizzes failed for formation', ins.formation_id, error);
      }
    }

    allResults.sort((a, b) => {
      if (a.pending && b.pending) return 0;
      if (a.pending) return 1;
      if (b.pending) return -1;
      return new Date(b.date) - new Date(a.date);
    });

    setQuizHistory(allResults);
  };

  const loadProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/apprenant/progress`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (data.success && data.data && data.data.length > 0) {
        setProgressData(data.data.map(p => ({
          name: p.formation_title?.substring(0, 15) || 'Formation',
          progression: p.progress || 0,
        })));
      } else {
        // Fallback
        setProgressData((formations || []).map((ins, i) => ({
          name: ins.formation?.title?.substring(0, 15) || `F${i+1}`,
          progression: ins.status === 'completed' ? 100 : 30 + i * 15,
        })));
      }
    } catch (error) {
      // Fallback silencieux
      setProgressData((formations || []).map((ins, i) => ({
        name: ins.formation?.title?.substring(0, 15) || `F${i+1}`,
        progression: ins.status === 'completed' ? 100 : 30 + i * 15,
      })));
    }
  };

  // On récupère les données et stats des événements auxquels l'apprenant est inscrit
  const loadMyEvents = async () => {
    try {
      const res = await fetchAPI('/events',);
      if (res.data) {
        setMyEvents(res.data);
      }
    } catch (error) {
      console.warn('Loading my events failed:', error);
    }
  };

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadAllData();
  }, [user]);

  useEffect(() => {
    const savedNotes = localStorage.getItem('user_notes');
    if (savedNotes) setNotes(savedNotes);
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = [
    { title: 'Formations en cours', value: formations.length, icon: AcademicCapIcon, color: 'bg-blue-500', bg: 'bg-blue-50' },
    { title: 'Formations terminées', value: dashboardData?.stats?.completed_formations || 0, icon: CheckCircleIcon, color: 'bg-green-500', bg: 'bg-green-50' },
    { title: 'Quiz réussis', value: `${quizStats[0]?.value || 0}/${quizHistory.length || 0}`, icon: TrophyIcon, color: 'bg-yellow-500', bg: 'bg-yellow-50' },
    { title: 'Certificats', value: certificates.length, icon: DocumentTextIcon, color: 'bg-purple-500', bg: 'bg-purple-50' },
    { title: 'Progression', value: `${dashboardData?.stats?.overall_progress || 0}%`, icon: ChartBarIcon, color: 'bg-orange-500', bg: 'bg-orange-50' },
    { title: 'Événements', value: myEvents.length, icon: CalendarDaysIcon, color: 'bg-pink-500', bg: 'bg-pink-50' },
  ];

  const tabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: BookOpenIcon },
    { id: 'formations', label: 'Mes formations', icon: AcademicCapIcon },
    { id: 'quizzes', label: 'Quiz & Tests', icon: QuestionMarkCircleIcon },
    { id: 'progress', label: 'Progression', icon: ChartBarIcon },
    { id: 'certificates', label: 'Certificats', icon: DocumentTextIcon },
    { id: 'feedbacks', label: 'Mes Feedbacks', icon: ChatBubbleLeftRightIcon },
    { id: 'testimonials', label: 'Témoignages', icon: StarIcon },
    { id: 'messages', label: 'Messages', icon: EnvelopeIcon, link: '/mes-messages' },
    { id: 'notifications', label: 'Notifications', icon: BellIcon, link: '/notifications' },
    { id: 'profile', label: 'Mon profil', icon: UserCircleIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4 lg:px-6">
        <Link to="/" className="text-xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>
          <span style={{ color: '#009FFF' }}>BestMe</span>
          <span style={{ color: '#022B3F' }}> Academy</span>
        </Link>
        <div className="flex items-center space-x-3 lg:space-x-4">
          <button className="relative p-2 text-gray-400 hover:text-gray-600">
            <BellIcon className="h-5 w-5" />
            {quizHistory.some(q => q.pending) && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
          </button>
          <span className="hidden sm:block text-sm text-gray-600">{user?.first_name} {user?.last_name}</span>
          <div className="w-9 h-9 lg:w-10 lg:h-10 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white font-bold text-sm">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
        </div>
        <div className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4 lg:px-6">
          <Link to="/" className="text-xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>
            <span style={{ color: '#009FFF' }}>BestMe</span>
            <span style={{ color: '#022B3F' }}> Academy</span>
          </Link>

          <div className="flex items-center space-x-3 lg:space-x-4">
          {/* Cloche notifications */}
          <Link to="/notifications" className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <BellIcon className="h-5 w-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </Link>

          {/* Messages */}
          <Link to="/mes-messages" className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <EnvelopeIcon className="h-5 w-5" />
            {unreadMessages > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#009FFF] text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </Link>

          <span className="hidden sm:block text-sm text-gray-600">{user?.first_name} {user?.last_name}</span>
            <div className="w-9 h-9 lg:w-10 lg:h-10 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white font-bold text-sm">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
          </div>
        </div>
      </div>


      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 bg-white shadow-lg min-h-[calc(100vh-4rem)] fixed left-0 border-r border-gray-200 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.link) {
                    navigate(tab.link);
                  } else {
                    setActiveTab(tab.id);
                  }
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-left ${
                  activeTab === tab.id && !tab.link
                  ? 'bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white shadow-lg'
                  : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span className="font-medium text-sm">{tab.label}</span>
                {tab.id === 'notifications' && unreadNotifications > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">{unreadNotifications}</span>
                )}
                {tab.id === 'messages' && unreadMessages > 0 && (
                  <span className="ml-auto bg-[#009FFF] text-white text-xs rounded-full px-2 py-0.5">{unreadMessages}</span>
                )}
              </button>
            ))}
            <hr className="my-4 border-gray-200" />
            <button onClick={() => { localStorage.removeItem('token'); navigate('/login'); }}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all text-left">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="font-medium text-sm">Déconnexion</span>
            </button>
          </nav>
        </aside>

        <main className="flex-1 lg:ml-64 p-4 lg:p-8 min-h-[calc(100vh-4rem)]">
          <div className="lg:hidden flex overflow-x-auto space-x-2 mb-6 pb-2">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === tab.id ? 'bg-[#022B3F] text-white' : 'bg-white text-gray-600 border'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ============================================ */}
          {/* VUE D'ENSEMBLE */}
          {/* ============================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center space-x-4 mb-2">
                  <div className="w-14 h-14 lg:w-16 lg:h-16 bg-gradient-to-br from-[#022B3F] to-[#009FFF] rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {user?.photo ? (
                    <img
                      src={user.photo.startsWith('http') ? user.photo : `/storage/${user.photo}`}
                      alt="Photo de profil"
                      className="w-24 h-24 rounded-full object-cover border-4 border-[#009FFF] shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {user?.first_name?.[0]}{user?.last_name?.[0]}
                    </div>
                  )}
                  </div>
                  <div>
                    <h1 className="text-2xl lg:text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      Bonjour, {user?.first_name} ! 👋
                    </h1>
                    <p className="text-gray-500 mt-1">Bienvenue sur votre espace d'apprentissage</p>
                  </div>
                </div>
              </motion.div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
                {stats.map((stat, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-xl transition-all">
                    <div className={`${stat.bg} p-2 rounded-xl inline-block mb-3`}>
                      <stat.icon className={`h-5 w-5 ${stat.color.replace('bg-', 'text-')}`} />
                    </div>
                    <p className="text-xs text-gray-500">{stat.title}</p>
                    <p className="text-xl lg:text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </motion.div>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-900">📚 Formations en cours</h2>
                    <Link to="/formations" className="text-[#009FFF] text-sm font-medium hover:underline">Catalogue →</Link>
                  </div>
                  {formations.length > 0 ? (
                    <div className="space-y-4">
                      {formations.slice(0, 3).map((ins) => (
                        <div key={ins.id} className="p-4 bg-gray-50 rounded-xl">
                          <div className="flex justify-between items-start mb-3">
                            <div><h3 className="font-semibold text-gray-900">{ins.formation?.title}</h3><p className="text-sm text-gray-500 mt-1">{ins.formation?.duration}</p></div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${ins.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{ins.status === 'completed' ? 'Terminé' : 'En cours'}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mb-3"><div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] h-2 rounded-full" style={{ width: ins.status === 'completed' ? '100%' : '50%' }} /></div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-gray-500">Inscrit le {new Date(ins.created_at).toLocaleDateString('fr-FR')}</span>
                            <Link to={`/formations/${ins.formation?.slug}/learn`} className="text-[#009FFF] text-sm font-medium hover:underline flex items-center"><PlayCircleIcon className="h-4 w-4 mr-1" /> Continuer</Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <AcademicCapIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 mb-4">Aucune formation en cours</p>
                      <Link to="/formations" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold"><PlayCircleIcon className="h-5 w-5 mr-2" /> Découvrir les formations</Link>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-gray-900">🎯 Quiz récents</h2>
                    <button onClick={() => setActiveTab('quizzes')} className="text-[#009FFF] text-sm font-medium hover:underline">Voir tout →</button>
                  </div>
                  {quizHistory.filter(q => !q.pending).length > 0 ? (
                    <div className="space-y-3">
                      {quizHistory.filter(q => !q.pending).slice(0, 3).map((quiz, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${quiz.passed ? 'bg-green-100' : 'bg-red-100'}`}>{quiz.passed ? <CheckCircleIcon className="h-5 w-5 text-green-600" /> : <XCircleIcon className="h-5 w-5 text-red-600" />}</div>
                            <div><p className="font-semibold text-gray-900 text-sm">{quiz.quiz}</p><p className="text-xs text-gray-500">{quiz.date}</p></div>
                          </div>
                          <p className={`text-lg font-bold ${quiz.passed ? 'text-green-600' : 'text-red-600'}`}>{quiz.score}%</p>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-gray-500 text-center py-8">Aucun quiz pour le moment</p>}
                </div>
              <div className="bg-white rounded-2xl shadow-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-900">📊 Résumé des quiz</h2>
                  <button onClick={() => setShowQuizDetails((prev) => !prev)} className="text-[#009FFF] text-sm font-medium hover:underline">
                    {showQuizDetails ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                {showQuizDetails ? (
                  quizSummary ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
                        <p className="text-sm text-gray-500">Total de quiz</p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">{quizSummary.total_quizzes}</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
                        <p className="text-sm text-gray-500">Score moyen</p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">{quizSummary.average_score}%</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
                        <p className="text-sm text-gray-500">Total de tentatives</p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">{quizSummary.total_attempts || 0}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500">Chargement des statistiques...</p>
                  )
                ) : (
                  <p className="text-sm text-gray-500">Les statistiques de quiz sont masquées.</p>
                )}
              </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-6">📅 Événements</h2>
                  {myEvents.length > 0 ? (
                    <div className="space-y-3">
                      {myEvents.slice(0, 3).map((ev) => (
                        <div key={ev.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-xl">
                          <div className="w-14 h-14 bg-gradient-to-br from-[#022B3F] to-[#009FFF] rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0"><span className="text-lg font-bold">{new Date(ev.start_date).getDate()}</span><span className="text-xs">{new Date(ev.start_date).toLocaleString('fr-FR', { month: 'short' })}</span></div>
                          <div className="flex-1 min-w-0"><p className="font-semibold text-gray-900 truncate">{ev.title}</p><p className="text-sm text-gray-500">{ev.location}</p></div>
                          <Link to={`/evenements/${ev.slug}`} className="text-[#009FFF] text-sm font-medium">Détails</Link>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-gray-500 text-center py-8">Aucun événement</p>}
                </div>
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-6">📈 Progression</h2>
                  {progressData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={progressData}><CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" /><XAxis dataKey="name" stroke="#999" fontSize={12} /><YAxis stroke="#999" fontSize={12} domain={[0, 100]} /><Tooltip /><Line type="monotone" dataKey="progression" stroke="#009FFF" strokeWidth={3} dot={{ fill: '#009FFF', r: 5 }} /></LineChart>
                    </ResponsiveContainer>
                  ) : <p className="text-gray-500 text-center py-16">Chargement...</p>}
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* FORMATIONS / QUIZZES / RESOURCES / PROGRESS / CERTIFICATS / PROFILE */}
          {/* (Le reste des onglets est identique à la version précédente) */}
          {/* ============================================ */}

          {activeTab === 'formations' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center"><h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Mes formations</h2><Link to="/formations" className="text-[#009FFF] text-sm font-medium hover:underline">Catalogue →</Link></div>
              <div className="grid md:grid-cols-2 gap-6">
                {formations.map((ins) => (
                  <motion.div key={ins.id} whileHover={{ y: -3 }} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                    <div className="flex justify-between items-start mb-4"><h3 className="font-bold text-gray-900 text-lg">{ins.formation?.title}</h3><span className={`px-3 py-1 rounded-full text-xs font-semibold ${ins.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{ins.status}</span></div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{ins.formation?.description}</p>
                    <div className="flex items-center text-sm text-gray-500 mb-4"><ClockIcon className="h-4 w-4 mr-1" /> {ins.formation?.duration}<span className="mx-2">•</span><AcademicCapIcon className="h-4 w-4 mr-1" /> {ins.formation?.category}</div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4"><div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] h-2.5 rounded-full" style={{ width: ins.status === 'completed' ? '100%' : '50%' }} /></div>
                    <Link to={`/formations/${ins.formation?.slug}/learn`} className="block w-full text-center py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">{ins.status === 'completed' ? 'Revoir' : 'Continuer'}</Link>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'quizzes' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>🎯 Quiz & Tests</h2>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Résumé</h3>
                <div className="flex items-center justify-center flex-wrap">
                  <ResponsiveContainer width={250} height={250}><PieChart><Pie data={quizStats} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">{quizStats.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
                  <div className="space-y-3 ml-6">{quizStats.map((item, i) => <div key={i} className="flex items-center space-x-3"><div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-sm text-gray-600">{item.name} : {item.value}</span></div>)}</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Historique</h3>
                {quizHistory.length > 0 ? (
                  <div className="space-y-4">
                    {quizHistory.map((quiz, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${quiz.pending ? 'bg-yellow-100' : quiz.passed ? 'bg-green-100' : 'bg-red-100'}`}>{quiz.pending ? <ClockIcon className="h-6 w-6 text-yellow-600" /> : quiz.passed ? <TrophyIcon className="h-6 w-6 text-green-600" /> : <XCircleIcon className="h-6 w-6 text-red-600" />}</div>
                          <div><p className="font-semibold text-gray-900">{quiz.quiz}</p><p className="text-sm text-gray-500">{quiz.formation}{quiz.date ? ` • ${quiz.date}` : ' • En attente'}</p></div>
                        </div>
                        <div className="text-right">{quiz.pending ? <span className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium">À faire</span> : <><p className={`text-xl font-bold ${quiz.passed ? 'text-green-600' : 'text-red-600'}`}>{quiz.score}%</p><span className={`text-xs font-semibold ${quiz.passed ? 'text-green-600' : 'text-red-600'}`}>{quiz.passed ? 'Réussi ✅' : 'Échoué ❌'}</span></>}</div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-gray-500 text-center py-8">Aucun quiz</p>}
              </div>
              {quizHistory.some(q => q.pending) && (
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl shadow-lg p-6 border border-yellow-200">
                  <div className="flex items-center space-x-3 mb-4"><ExclamationTriangleIcon className="h-6 w-6 text-yellow-600" /><h3 className="text-lg font-bold text-yellow-800">Quiz en attente</h3></div>
                  <p className="text-yellow-700 mb-4">Vous avez {quizHistory.filter(q => q.pending).length} quiz en attente.</p>
                  <Link to="/formations" className="inline-flex items-center px-6 py-3 bg-yellow-500 text-white rounded-xl font-semibold">Accéder aux formations <ArrowRightIcon className="h-5 w-5 ml-2" /></Link>
                </div>
              )}
            </div>
          )}


          {activeTab === 'progress' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>📈 Progression</h2>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Progression globale</h3>
                {progressData.length > 0 ? <ResponsiveContainer width="100%" height={300}><LineChart data={progressData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis domain={[0, 100]} /><Tooltip /><Line type="monotone" dataKey="progression" stroke="#009FFF" strokeWidth={3} dot={{ fill: '#009FFF', r: 6 }} /></LineChart></ResponsiveContainer> : <p className="text-gray-500 text-center py-16">Chargement...</p>}
              </div>
              <div className="space-y-4">
                {formations.map((ins, i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex justify-between items-center mb-3"><h3 className="font-bold text-gray-900">{ins.formation?.title}</h3><span className="text-sm font-semibold text-[#009FFF]">{ins.status === 'completed' ? '100%' : `${30 + i * 15}%`}</span></div>
                    <div className="w-full bg-gray-200 rounded-full h-3"><div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] h-3 rounded-full" style={{ width: ins.status === 'completed' ? '100%' : `${30 + i * 15}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* CERTIFICATS */}
          {/* ============================================ */}
          {activeTab === 'certificates' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                🏆 Mes Certificats
              </h2>

              {certificates.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {certificates.map((cert, i) => (
                    <motion.div
                      key={cert.id || i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ y: -5 }}
                      className="relative overflow-hidden rounded-2xl shadow-xl"
                    >
                      {/* Fond décoratif */}
                      <div className="absolute inset-0 opacity-10"
                        style={{
                          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                          backgroundSize: '60px 60px'
                        }}
                      />

                        {/* Contenu */}
                        <div className="relative p-8 text-white"
                          style={{ background: 'linear-gradient(135deg, #1a3a4a 0%, #022B3F 30%, #009FFF 100%)' }}>

                          {/* Sceau */}
                          <div className="absolute top-6 right-6 opacity-20">
                            <TrophyIcon className="h-24 w-24" />
                          </div>

                          {/* Numéro de certificat */}
                          <p className="text-xs text-white/60 font-mono mb-4">
                            N° {cert.certificate_number}
                          </p>

                          {/* Titre */}
                          <h3 className="text-xl font-bold mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                            {cert.formation_title || cert.formation?.title}
                          </h3>

                          {/* Mention */}
                          <div className="flex items-center space-x-2 mb-4">
                            <span className="px-3 py-1 bg-yellow-400/30 text-yellow-200 rounded-full text-xs font-semibold border border-yellow-400/30">
                              {cert.grade === 'Excellent' && '🌟 '}
                              {cert.grade === 'Très Bien' && '👍 '}
                              {cert.grade === 'Bien' && '🙂 '}
                              {cert.grade || 'Satisfaisant'}
                            </span>
                          </div>

                          {/* Date */}
                          <div className="flex items-center text-sm text-white/70 mb-6">
                            <CalendarDaysIcon className="h-4 w-4 mr-2" />
                            Délivré le {new Date(cert.issue_date).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </div>

                          {/* Informations complémentaires */}
                          <div className="grid grid-cols-2 gap-3 mb-6 text-sm text-white/60">
                            {cert.formation_duration && (
                              <div className="flex items-center">
                                <ClockIcon className="h-4 w-4 mr-1" />
                                {cert.formation_duration}
                              </div>
                            )}
                            {cert.formation_category && (
                              <div className="flex items-center">
                                <AcademicCapIcon className="h-4 w-4 mr-1" />
                                {cert.formation_category}
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex space-x-2 pt-4 border-t border-white/20">
                            <button
                              onClick={() => downloadCertificate(cert.id)}
                              className="flex-1 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center"
                            >
                              <CloudArrowDownIcon className="h-4 w-4 mr-2" />
                              Télécharger
                            </button>
                            <button
                              onClick={() => shareCertificate(cert.id)}
                              className="flex-1 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center"
                            >
                              <ShareIcon className="h-4 w-4 mr-2" />
                              Partager
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCertificateDetail(cert);
                                setShowCertificateDetail(true);
                              }}
                              className="py-2.5 px-3 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-medium transition-colors"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                    <motion.div
                      animate={{ y: [0, -10, 0] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      <DocumentTextIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      Aucun certificat pour le moment
                    </h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">
                      Complétez toutes les formations et réussissez les quiz pour obtenir vos certificats !
                    </p>
                    <Link
                      to="/formations"
                      className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                    >
                      <SparklesIcon className="h-5 w-5 mr-2" />
                      Découvrir les formations
                    </Link>
                  </div>
                )}

                {/* Certification en attente */}
                {certificates.length === 0 && dashboardData?.active_formations?.some(ins => ins.status === 'completed') && (
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl shadow-lg p-6 border border-yellow-200">
                    <div className="flex items-center space-x-3 mb-4">
                      <ClockIcon className="h-6 w-6 text-yellow-600" />
                      <h3 className="text-lg font-bold text-yellow-800">Certification en cours</h3>
                    </div>
                    <p className="text-yellow-700 mb-4">
                      Vous avez terminé une formation ! Votre certificat est en cours d'émission par notre équipe.
                    </p>
                    <p className="text-yellow-600 text-sm">
                      ⏳ Délai moyen : 24-48 heures après validation par l'administrateur.
                    </p>
                  </div>
                )}

                {/* Modal Détail Certificat */}
                {showCertificateDetail && selectedCertificateDetail && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                  onClick={() => setShowCertificateDetail(false)}>
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6"
                    onClick={e => e.stopPropagation()}
                  >
                    <div className="text-center mb-6">
                      <TrophyIcon className="h-16 w-16 text-yellow-400 mx-auto mb-3" />
                      <h3 className="text-xl font-bold text-gray-900">Détail du Certificat</h3>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-sm text-gray-500">Numéro</p>
                        <p className="font-mono font-bold text-gray-900">{selectedCertificateDetail.certificate_number}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-sm text-gray-500">Formation</p>
                        <p className="font-semibold text-gray-900">{selectedCertificateDetail.formation_title}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-sm text-gray-500">Mention</p>
                        <p className="font-semibold text-yellow-600">{selectedCertificateDetail.grade}</p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-sm text-gray-500">Date d'émission</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(selectedCertificateDetail.issue_date).toLocaleDateString('fr-FR', {
                            day: 'numeric', month: 'long', year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex space-x-3 mt-6">
                      <button
                        onClick={() => downloadCertificate(selectedCertificateDetail.id)}
                        className="flex-1 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold"
                      >
                        <CloudArrowDownIcon className="h-5 w-5 inline mr-2" />
                        Télécharger PDF
                      </button>
                      <button
                        onClick={() => setShowCertificateDetail(false)}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl"
                      >
                        Fermer
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          )}

          {/* ============================================ */}
          {/* MES FEEDBACKS */}
          {/* ============================================ */}
          {activeTab === 'feedbacks' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                💬 Mes Feedbacks
              </h2>

              {/* Formations où je peux donner un feedback */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">📝 Donner mon avis</h3>
                <p className="text-sm text-gray-500 mb-6">Partagez votre expérience pour aider les autres apprenants</p>

                {(dashboardData?.active_formations || []).filter(ins => ins.status === 'completed' || ins.status === 'confirmed').length > 0 ? (
                  <div className="space-y-4">
                    {(dashboardData?.active_formations || [])
                      .filter(ins => ins.status === 'completed' || ins.status === 'confirmed')
                      .map(ins => (
                        <div key={ins.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                         <div>
                           <p className="font-semibold text-gray-900">{ins.formation?.title}</p>
                           <p className="text-sm text-gray-500">Formation {ins.status === 'completed' ? 'terminée' : 'en cours'}</p>
                         </div>
                         <button
                           onClick={() => {
                             setSelectedFormation(ins);
                             setShowFeedbackForm(true);
                           }}
                           className="px-4 py-2 text-white rounded-lg text-sm font-medium"
                           style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                           ⭐ Donner mon avis
                         </button>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ChatBubbleLeftRightIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">Terminez une formation pour pouvoir donner votre avis</p>
                  </div>
                )}
              </div>

              {/* Mes feedbacks déjà donnés */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">📋 Feedbacks déjà donnés</h3>
                {myFeedbacks.length > 0 ? (
                  <div className="space-y-4">
                    {myFeedbacks.map((fb, i) => (
                      <div key={fb.id || i} className="p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-semibold text-gray-900">{fb.formation_title || fb.formation?.title}</p>
                            <p className="text-xs text-gray-500">{new Date(fb.created_at).toLocaleDateString('fr-FR')}</p>
                          </div>
                          <div className="flex">
                            {[...Array(5)].map((_, j) => (
                              j < (fb.rating || 0) ? (
                                <StarIcon key={j} className="h-5 w-5 text-yellow-400 fill-current" />
                              ) : (
                                <StarIcon key={j} className="h-5 w-5 text-gray-300" />
                              )
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm italic">"{fb.content}"</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Vous n'avez pas encore donné de feedback</p>
                  </div>
                )}
              </div>

              {/* Modal Feedback Form */}
              {showFeedbackForm && selectedFormation && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                  <FeedbackForm
                    formationId={selectedFormation.formation_id}
                    formationTitle={selectedFormation.formation?.title}
                    onClose={() => {
                      setShowFeedbackForm(false);
                      setSelectedFormation(null);
                      loadMyFeedbacks();
                    }}
                  />
                </div>
               )}
            </div>
          )}

          {/* ============================================ */}
          {/* TÉMOIGNAGES PUBLICS */}
          {/* ============================================ */}
          {activeTab === 'testimonials' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                ⭐ Témoignages
              </h2>

              <div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-2xl shadow-lg p-8 text-white text-center">
                <h3 className="text-xl font-bold mb-3">Partagez votre expérience !</h3>
                <p className="text-white/80 mb-6">Votre avis compte et inspire d'autres apprenants à se lancer</p>
                <button
                 onClick={() => setActiveTab('feedbacks')}
                 className="inline-flex items-center px-6 py-3 bg-white text-[#022B3F] rounded-xl font-bold hover:shadow-xl transition-all">
                 <StarIcon className="h-5 w-5 mr-2" /> Donner mon avis
                </button>
              </div>

              {/* Témoignages publics */}
              <div className="grid md:grid-cols-2 gap-6">
                {publicTestimonials.length > 0 ? (
                  publicTestimonials.map((t, i) => (
                    <motion.div key={t.id || i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3"
                        style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                        {t.name?.[0] || 'A'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{t.name}</p>
                        <p className="text-sm text-gray-500">{t.formation}</p>
                      </div>
                    </div>
                    <div className="flex mb-3">
                      {[...Array(5)].map((_, j) => (
                        j < (t.rating || 5) ? (
                          <StarSolid key={j} className="h-5 w-5 text-yellow-400" />
                        ) : (
                          <StarIcon key={j} className="h-5 w-5 text-gray-300" />
                        )
                      ))}
                    </div>
                    <p className="text-gray-600 text-sm italic">"{t.content}"</p>
                    </motion.div>
                  ))
                ) : (
                  <div className="col-span-2 bg-white rounded-2xl shadow-lg p-12 text-center">
                    <StarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Aucun témoignage public pour le moment</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* PROFIL */}
          {/* ============================================ */}
          {activeTab === 'profile' && (
            <div className="space-y-8 max-w-2xl">
            <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>👤 Mon Profil</h2>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              {/* Photo et nom */}
              <div className="flex items-center space-x-6 mb-8">
                <div className="relative group">
                  {user?.photo ? (
                    <img
                      src={user.photo.startsWith('http') ? user.photo : `/storage/${user.photo}`}
                      alt="Photo de profil"
                      className="w-24 h-24 rounded-full object-cover border-4 border-[#009FFF] shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {user?.first_name?.[0]}{user?.last_name?.[0]}
                    </div>
                  )}
                  <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                    <CameraIcon className="h-8 w-8 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const formData = new FormData();
                          formData.append('photo', file);
                          try {
                            const token = localStorage.getItem('token');
                            const res = await fetch(`${API_URL}/apprenant/profile/photo`, {
                              method: 'POST',
                              headers: { 'Authorization': `Bearer ${token}` },
                              body: formData,
                            });
                            const data = await res.json();
                            if (data.success) {
                              toast.success('Photo mise à jour !');
                              // Recharger les données utilisateur
                              const userRes = await fetch(`${API_URL}/apprenant/profile`, {
                                headers: { 'Authorization': `Bearer ${token}` }
                              });
                              const userData = await userRes.json();
                              if (userData.success) {
                                // Mettre à jour le user dans le store Redux si nécessaire
                              }
                            }
                          } catch (error) {
                            toast.error('Erreur lors du changement de photo');
                          }
                        }
                      }}
                    />
                  </label>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{user?.first_name} {user?.last_name}</h3>
                  <p className="text-gray-500">{user?.email}</p>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold mt-2 inline-block capitalize">{user?.role}</span>
                </div>
              </div>

              {/* Informations */}
              <div className="grid grid-cols-2 gap-6 text-sm mb-8">
                <div><span className="text-gray-500 block mb-1">Téléphone</span><p className="font-medium">{user?.phone || 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Email</span><p className="font-medium">{user?.email || 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Ville</span><p className="font-medium">{user?.city || 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Commune</span><p className="font-medium">{user?.commune || 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Quartier</span><p className="font-medium">{user?.quarter || 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Date de naissance</span><p className="font-medium">{user?.birth_date ? new Date(user.birth_date).toLocaleDateString('fr-FR') : 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Niveau d'étude</span><p className="font-medium">{user?.education_level || 'Non renseigné'}</p></div>
                <div><span className="text-gray-500 block mb-1">Profession</span><p className="font-medium">{user?.profession || 'Non renseigné'}</p></div>
              </div>

              {/* Bouton modifier */}
              <button
                onClick={() => setShowEditProfile(true)}
                className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                ✏️ Modifier mon profil
              </button>
            </div>

            {/* Modal Édition Profil */}
            {showEditProfile && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowEditProfile(false)}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                  <h3 className="text-xl font-bold mb-4">Modifier mon profil</h3>
                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">Prénom</label>
                        <input type="text" value={profileForm.first_name} onChange={e => setProfileForm({...profileForm, first_name: e.target.value})}
                          className="w-full p-3 border rounded-xl" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">Nom</label>
                        <input type="text" value={profileForm.last_name} onChange={e => setProfileForm({...profileForm, last_name: e.target.value})}
                          className="w-full p-3 border rounded-xl" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Téléphone</label>
                      <input type="tel" value={profileForm.phone} onChange={e => setProfileForm({...profileForm, phone: e.target.value})}
                        className="w-full p-3 border rounded-xl" />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">Ville</label>
                        <input type="text" value={profileForm.city} onChange={e => setProfileForm({...profileForm, city: e.target.value})}
                          className="w-full p-3 border rounded-xl" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">Commune</label>
                        <input type="text" value={profileForm.commune} onChange={e => setProfileForm({...profileForm, commune: e.target.value})}
                          className="w-full p-3 border rounded-xl" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-700 mb-1">Quartier</label>
                        <input type="text" value={profileForm.quarter} onChange={e => setProfileForm({...profileForm, quarter: e.target.value})}
                          className="w-full p-3 border rounded-xl" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-700 mb-1">Profession</label>
                      <input type="text" value={profileForm.profession} onChange={e => setProfileForm({...profileForm, profession: e.target.value})}
                        className="w-full p-3 border rounded-xl" />
                    </div>
                    <button type="submit"
                      className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                      Sauvegarder les modifications
                    </button>
                  </form>
                </motion.div>
              </div>
            )}
           </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ApprenantDashboard;
