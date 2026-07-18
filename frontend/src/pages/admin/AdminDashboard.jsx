import {
  AcademicCapIcon,
  ArrowTrendingUpIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  EnvelopeIcon,
  EyeIcon,
  PencilIcon,
  PhotoIcon,
  PlusIcon,
  SparklesIcon,
  StarIcon,
  TrashIcon,
  UsersIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AdminCertificates from './AdminCertificates';
import AdminContacts from './AdminContacts';
import AdminFeedbacks from './AdminFeedbacks';
import AdminTestimonials from './AdminTestimonials';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const TOKEN = () => localStorage.getItem('token');
const HEADERS = () => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  'Authorization': `Bearer ${TOKEN()}`,
});

async function fetchAdmin(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, { headers: HEADERS(), ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erreur');
  return data;
}

function extractData(response) {
  if (response?.data && Array.isArray(response.data)) return response.data;
  if (response?.data?.data && Array.isArray(response.data.data)) return response.data.data;
  if (Array.isArray(response)) return response;
  return [];
}

const AdminDashboard = () => {
  const location = useLocation();

  const sidebarLinks = [
    { path: '/admin', icon: ChartBarIcon, label: 'Tableau de bord', exact: true },
    { path: '/admin/users', icon: UsersIcon, label: 'Utilisateurs' },
    { path: '/admin/formations', icon: AcademicCapIcon, label: 'Formations' },
    { path: '/admin/inscriptions', icon: ArrowTrendingUpIcon, label: 'Inscriptions' },
    { path: '/admin/blog', icon: PencilIcon, label: 'Blog' },
    { path: '/admin/contacts', icon: EnvelopeIcon, label: 'Messages' },
    { path: '/admin/feedbacks', icon: ChatBubbleLeftRightIcon, label: 'Feedbacks' },
    { path: '/admin/testimonials', icon: StarIcon, label: 'Témoignages' },
    { path: '/admin/events', icon: CalendarDaysIcon, label: 'Événements' },
    { path: '/admin/payments', icon: CurrencyDollarIcon, label: 'Paiements' },
    { path: '/admin/certificates', icon: AcademicCapIcon, label: 'Certificats' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40 h-16 flex items-center px-6">
        <Link to="/" className="text-xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>
          <span style={{ color: '#009FFF' }}>BestMe</span>
          <span style={{ color: '#022B3F' }}> Academy</span>
        </Link>
        <span className="ml-4 px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">Admin</span>
      </div>

      <div className="flex pt-16">
        <aside className="hidden lg:block w-64 bg-white shadow-lg min-h-[calc(100vh-4rem)] fixed left-0 border-r border-gray-200">
          <nav className="p-4 space-y-1">
            {sidebarLinks.map((link) => {
              const isActive = link.exact ? location.pathname === link.path : location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <link.icon className="h-5 w-5" />
                  <span className="font-medium text-sm">{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 lg:ml-64 p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="formations" element={<AdminFormations />} />
            <Route path="inscriptions" element={<AdminInscriptions />} />
            <Route path="blog" element={<AdminBlog />} />
            <Route path="contacts" element={<AdminContacts />} />
            <Route path="certificates" element={<AdminCertificates />} />
            <Route path="feedbacks" element={<AdminFeedbacks />} />
            <Route path="testimonials" element={<AdminTestimonials />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="payments" element={<AdminPayments />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quizStats, setQuizStats] = useState({ total_quizzes: 0, total_attempts: 0, average_score: 0 });

  const loadStats = async () => {
    try {
      const [adminRes, quizRes] = await Promise.all([
        fetchAdmin('/dashboard/admin'),
        fetchAdmin('/quizzes/stats').catch(() => ({ data: null }))
      ]);
      setStats(adminRes.data);

      if (quizRes.data) {
        setQuizStats(quizRes.data);
      }
    } catch {
      toast.error('Erreur de chargement');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadStats(); }, []);

  if (loading) return <LoadingSpinner />;

  const cards = [
    { title: 'Utilisateurs', value: stats?.stats?.total_users || 0, icon: UsersIcon, color: 'from-blue-500 to-blue-600' },
    { title: 'Formations', value: stats?.stats?.active_formations || 0, icon: AcademicCapIcon, color: 'from-green-500 to-green-600' },
    { title: 'Inscriptions', value: stats?.stats?.total_inscriptions || 0, icon: ArrowTrendingUpIcon, color: 'from-yellow-500 to-orange-500' },
    { title: 'En attente', value: stats?.stats?.pending_inscriptions || 0, icon: CurrencyDollarIcon, color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Tableau de bord</h1>
        <p className="text-gray-500 mt-1">Vue d'ensemble de votre plateforme</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className={`bg-gradient-to-br ${card.color} rounded-2xl shadow-lg p-6 text-white`}>
            <card.icon className="h-8 w-8 mb-3 opacity-80" />
            <p className="text-sm opacity-90">{card.title}</p>
            <p className="text-3xl font-bold mt-1">{card.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Dernières inscriptions</h3>
        {stats?.recent_inscriptions?.length > 0 ? (
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-gray-500"><th className="pb-3">Apprenant</th><th className="pb-3">Formation</th><th className="pb-3">Date</th><th className="pb-3">Statut</th></tr></thead>
            <tbody>
              {stats.recent_inscriptions.slice(0, 5).map(ins => (
                <tr key={ins.id} className="border-b border-gray-50">
                  <td className="py-3 font-medium">{ins.user?.first_name} {ins.user?.last_name}</td>
                  <td className="py-3 text-gray-600">{ins.formation?.title}</td>
                  <td className="py-3 text-gray-600">{new Date(ins.created_at).toLocaleDateString('fr-FR')}</td>
                  <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${ins.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{ins.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="text-gray-500 text-center py-8">Aucune inscription</p>}
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold mb-4">Statistiques Quiz</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-[#009FFF]">{quizStats.total_quizzes || 0}</p>
            <p className="text-xs text-gray-500">Quiz créés</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-500">{quizStats.total_attempts || 0}</p>
            <p className="text-xs text-gray-500">Tentatives</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-purple-500">{quizStats.average_score || 0}%</p>
            <p className="text-xs text-gray-500">Réussite</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminFormations = () => {
  const [formations, setFormations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: '', duration: '', price: '', status: 'draft' });

  const load = async () => {
    try { const res = await fetchAdmin('/admin/formations'); setFormations(extractData(res)); }
    catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ title: '', description: '', category: '', duration: '', price: '', status: 'draft' }); setShowModal(true); };
  const openEdit = (f) => { setEditing(f); setForm(f); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await fetchAdmin(`/admin/formations/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Formation mise à jour !');
      } else {
        await fetchAdmin('/admin/formations', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Formation créée !');
      }
      setShowModal(false);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette formation ?')) return;
    try { await fetchAdmin(`/admin/formations/${id}`, { method: 'DELETE' }); toast.success('Supprimée !'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Formations</h2>
        <button onClick={openCreate} className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
          <PlusIcon className="h-5 w-5 mr-2" /> Nouvelle formation
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {formations.map(f => (
          <motion.div key={f.id} whileHover={{ y: -3 }} className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${f.status === 'published' ? 'bg-green-100 text-green-700' : f.status === 'draft' ? 'bg-gray-100 text-gray-700' : 'bg-red-100 text-red-700'}`}>{f.status}</span>
              <div className="flex space-x-1">
                <button onClick={() => openEdit(f)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><PencilIcon className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(f.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><TrashIcon className="h-4 w-4" /></button>
              </div>
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
            <p className="text-sm text-gray-500 line-clamp-2 mb-3">{f.description}</p>
            <div className="flex justify-between text-sm text-gray-500">
              <span>{f.category}</span>
              <span className="font-semibold text-[#009FFF]">{f.price > 0 ? `${f.price}$` : 'Gratuit'}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">{editing ? 'Modifier' : 'Nouvelle'} formation</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="h-6 w-6" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Titre *" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-3 border rounded-xl" required />
                <textarea placeholder="Description *" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full p-3 border rounded-xl" rows="3" required />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="Catégorie" value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="p-3 border rounded-xl" />
                  <input type="text" placeholder="Durée" value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} className="p-3 border rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" placeholder="Prix" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="p-3 border rounded-xl" />
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="p-3 border rounded-xl">
                    <option value="draft">Brouillon</option>
                    <option value="published">Publié</option>
                    <option value="archived">Archivé</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                  {editing ? 'Mettre à jour' : 'Créer la formation'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', type: 'conference', start_date: '', end_date: '', location: '', price: '', max_participants: '', status: 'upcoming', is_featured: 0 });

  const load = async () => {
    try { const res = await fetchAdmin('/admin/events'); setEvents(extractData(res)); }
    catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ title: '', description: '', type: 'conference', start_date: '', end_date: '', location: '', price: '', max_participants: '', status: 'upcoming', is_featured: 0 }); setShowModal(true); };
  const openEdit = (ev) => { setEditing(ev); setForm(ev); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await fetchAdmin(`/admin/events/${editing.id}`, { method: 'PUT', body: JSON.stringify(form) });
        toast.success('Événement mis à jour !');
      } else {
        await fetchAdmin('/admin/events', { method: 'POST', body: JSON.stringify(form) });
        toast.success('Événement créé !');
      }
      setShowModal(false);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet événement ?')) return;
    try { await fetchAdmin(`/admin/events/${id}`, { method: 'DELETE' }); toast.success('Supprimé !'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Événements</h2>
        <button onClick={openCreate} className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
          <PlusIcon className="h-5 w-5 mr-2" /> Nouvel événement
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr className="text-left text-gray-500"><th className="p-4">Titre</th><th className="p-4">Type</th><th className="p-4">Date</th><th className="p-4">Lieu</th><th className="p-4">Prix</th><th className="p-4">Statut</th><th className="p-4">Actions</th></tr></thead>
          <tbody>
            {events.map(ev => (
              <tr key={ev.id} className="border-t hover:bg-gray-50">
                <td className="p-4 font-medium">{ev.title}</td>
                <td className="p-4"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">{ev.type}</span></td>
                <td className="p-4 text-gray-600">{new Date(ev.start_date).toLocaleDateString('fr-FR')}</td>
                <td className="p-4 text-gray-600">{ev.location}</td>
                <td className="p-4 font-semibold text-[#009FFF]">{ev.price > 0 ? `${ev.price}$` : 'Gratuit'}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs ${ev.status === 'upcoming' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{ev.status}</span></td>
                <td className="p-4">
                  <button onClick={() => openEdit(ev)} className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg mr-1"><PencilIcon className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(ev.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded-lg"><TrashIcon className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">{editing ? 'Modifier' : 'Nouvel'} événement</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="h-6 w-6" /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input type="text" placeholder="Titre *" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-3 border rounded-xl" required />
                <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full p-3 border rounded-xl" rows="3" />
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full p-3 border rounded-xl">
                  <option value="conference">Conférence</option><option value="workshop">Atelier</option><option value="apero_business">Apéro Business</option><option value="competition">Concours</option><option value="marche_sante">Marche de Santé</option>
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input type="datetime-local" placeholder="Début" value={form.start_date} onChange={e => setForm({...form, start_date: e.target.value})} className="p-3 border rounded-xl" required />
                  <input type="datetime-local" placeholder="Fin" value={form.end_date} onChange={e => setForm({...form, end_date: e.target.value})} className="p-3 border rounded-xl" required />
                </div>
                <input type="text" placeholder="Lieu" value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full p-3 border rounded-xl" required />
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" placeholder="Prix" value={form.price} onChange={e => setForm({...form, price: e.target.value})} className="p-3 border rounded-xl" />
                  <input type="number" placeholder="Max participants" value={form.max_participants} onChange={e => setForm({...form, max_participants: e.target.value})} className="p-3 border rounded-xl" />
                </div>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" checked={form.is_featured == 1} onChange={e => setForm({...form, is_featured: e.target.checked ? 1 : 0})} className="rounded" />
                  <span className="text-sm">Mettre en vedette</span>
                </label>
                <button type="submit" className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold">
                  {editing ? 'Mettre à jour' : 'Créer l\'événement'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [form, setForm] = useState({
    first_name: '', last_name: '', middle_name: '', email: '', phone: '',
    password: '', role: 'apprenant', gender: 'M', birth_date: '',
    city: 'Kinshasa', commune: 'Gombe', quarter: '', education_level: 'licence',
    profession: '', is_active: true,
  });

  const loadUsers = async () => {
    try {
      const res = await fetchAdmin('/admin/users');
      setUsers(extractData(res));
    } catch {
      toast.error('Erreur chargement utilisateurs');
    } finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      first_name: '', last_name: '', middle_name: '', email: '', phone: '',
      password: '', role: 'apprenant', gender: 'M', birth_date: '',
      city: 'Kinshasa', commune: 'Gombe', quarter: '', education_level: 'licence',
      profession: '', is_active: true,
    });
    setShowModal(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      middle_name: user.middle_name || '',
      email: user.email || '',
      phone: user.phone || '',
      password: '',
      role: user.role || 'apprenant',
      gender: user.gender || 'M',
      birth_date: user.birth_date || '',
      city: user.city || '',
      commune: user.commune || '',
      quarter: user.quarter || '',
      education_level: user.education_level || '',
      profession: user.profession || '',
      is_active: user.is_active,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form };
      if (!data.password) delete data.password;

      if (editing) {
        await fetchAdmin(`/admin/users/${editing.id}`, { method: 'PUT', body: JSON.stringify(data) });
        toast.success('Utilisateur mis à jour !');
      } else {
        await fetchAdmin('/admin/users', { method: 'POST', body: JSON.stringify(data) });
        toast.success('Utilisateur créé !');
      }
      setShowModal(false);
      loadUsers();
    } catch (e) { toast.error(e.message); }
  };

  const handleDelete = async (id) => {
    try {
      await fetchAdmin(`/admin/users/${id}`, { method: 'DELETE' });
      toast.success('Utilisateur supprimé !');
      setShowDeleteConfirm(null);
      loadUsers();
    } catch (e) { toast.error(e.message); }
  };

  const toggleStatus = async (user) => {
    try {
      await fetchAdmin(`/admin/users/${user.id}/toggle-status`, { method: 'PATCH' });
      toast.success(user.is_active ? 'Utilisateur désactivé' : 'Utilisateur activé');
      loadUsers();
    } catch (e) { toast.error(e.message); }
  };

  const getRoleBadge = (role) => {
    const colors = {
      admin: 'bg-red-100 text-red-700',
      formateur: 'bg-purple-100 text-purple-700',
      apprenant: 'bg-blue-100 text-blue-700',
      partenaire: 'bg-green-100 text-green-700',
    };
    return colors[role] || 'bg-gray-100 text-gray-700';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Gestion des utilisateurs
          </h2>
          <p className="text-gray-500 text-sm mt-1">{users.length} utilisateur(s)</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
          <PlusIcon className="h-5 w-5 mr-2" /> Nouvel utilisateur
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr className="text-left text-gray-500">
                <th className="p-4 font-medium">Utilisateur</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Téléphone</th>
                <th className="p-4 font-medium">Rôle</th>
                <th className="p-4 font-medium">Ville</th>
                <th className="p-4 font-medium">Statut</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                        {u.first_name?.[0]}{u.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{u.first_name} {u.last_name}</p>
                        {u.middle_name && <p className="text-xs text-gray-400">{u.middle_name}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{u.email}</td>
                  <td className="p-4 text-gray-600">{u.phone || '-'}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{u.city || '-'}</td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleStatus(u)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        u.is_active
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-red-100 text-red-700 hover:bg-red-200'
                      }`}
                      title={u.is_active ? 'Cliquer pour désactiver' : 'Cliquer pour activer'}
                    >
                      {u.is_active ? '✅ Actif' : '❌ Inactif'}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-1">
                      <button onClick={() => openEdit(u)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Modifier">
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button onClick={() => setShowDeleteConfirm(u)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Supprimer">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>

              <div className="sticky top-0 bg-white rounded-t-2xl border-b p-6 flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">
                  {editing ? `Modifier ${editing.first_name} ${editing.last_name}` : 'Nouvel utilisateur'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                    <input type="text" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Post-nom</label>
                    <input type="text" value={form.middle_name} onChange={e => setForm({...form, middle_name: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                    <input type="text" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent" required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone *</label>
                    <input type="text" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent" required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mot de passe {editing ? '(laisser vide pour ne pas changer)' : '*'}
                    </label>
                    <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent"
                      required={!editing} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rôle *</label>
                    <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009FFF] focus:border-transparent">
                      <option value="apprenant">Apprenant</option>
                      <option value="formateur">Formateur</option>
                      <option value="admin">Admin</option>
                      <option value="partenaire">Partenaire</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
                    <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg">
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de naissance</label>
                    <input type="date" value={form.birth_date} onChange={e => setForm({...form, birth_date: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                    <input type="text" value={form.city} onChange={e => setForm({...form, city: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Commune</label>
                    <input type="text" value={form.commune} onChange={e => setForm({...form, commune: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quartier</label>
                    <input type="text" value={form.quarter} onChange={e => setForm({...form, quarter: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Niveau d'étude</label>
                    <select value={form.education_level} onChange={e => setForm({...form, education_level: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg">
                      <option value="secondaire">Secondaire</option>
                      <option value="graduat">Graduat</option>
                      <option value="licence">Licence</option>
                      <option value="master">Master</option>
                      <option value="doctorat">Doctorat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profession</label>
                    <input type="text" value={form.profession} onChange={e => setForm({...form, profession: e.target.value})}
                      className="w-full p-2.5 border border-gray-300 rounded-lg" />
                  </div>
                </div>

                {editing && (
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})}
                      className="rounded border-gray-300 text-[#009FFF] focus:ring-[#009FFF]" />
                    <span className="text-sm text-gray-700">Compte actif</span>
                  </label>
                )}

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button type="button" onClick={() => setShowModal(false)}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors">
                    Annuler
                  </button>
                  <button type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                    {editing ? 'Mettre à jour' : 'Créer l\'utilisateur'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowDeleteConfirm(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrashIcon className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Confirmer la suppression</h3>
                <p className="text-gray-500 mb-2">
                  Êtes-vous sûr de vouloir supprimer l'utilisateur :
                </p>
                <p className="font-semibold text-gray-900 mb-6">
                  {showDeleteConfirm.first_name} {showDeleteConfirm.last_name} ({showDeleteConfirm.email})
                </p>
                <div className="flex space-x-3">
                  <button onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors">
                    Annuler
                  </button>
                  <button onClick={() => handleDelete(showDeleteConfirm.id)}
                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors">
                    Supprimer
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminInscriptions = () => {
  const [inscriptions, setIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { const res = await fetchAdmin('/admin/inscriptions'); setIns(extractData(res)); }
    catch { toast.error('Erreur'); }
    finally { setLoading(false); }
  };
  const updateStatus = async (id, status) => {
    try { await fetchAdmin(`/admin/inscriptions/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }); toast.success('Statut mis à jour'); load(); }
    catch (e) { toast.error(e.message); }
  };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Inscriptions</h2>
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50"><tr className="text-left text-gray-500"><th className="p-4">Apprenant</th><th className="p-4">Formation</th><th className="p-4">Date</th><th className="p-4">Statut</th><th className="p-4">Actions</th></tr></thead>
          <tbody>
            {inscriptions.map(ins => (
              <tr key={ins.id} className="border-t hover:bg-gray-50">
                <td className="p-4 font-medium">{ins.user?.first_name || ins.first_name} {ins.user?.last_name || ins.last_name}</td>
                <td className="p-4 text-gray-600">{ins.formation?.title}</td>
                <td className="p-4 text-gray-600">{new Date(ins.created_at).toLocaleDateString('fr-FR')}</td>
                <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${ins.status === 'confirmed' ? 'bg-green-100 text-green-700' : ins.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{ins.status}</span></td>
                <td className="p-4">
                  {ins.status === 'pending' && (
                    <div className="flex space-x-2">
                      <button onClick={() => updateStatus(ins.id, 'confirmed')} className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600">Confirmer</button>
                      <button onClick={() => updateStatus(ins.id, 'rejected')} className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600">Rejeter</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    try { const res = await fetchAdmin('/admin/payments'); setPayments(extractData(res)); }
    catch { /* pas d'erreur visible */ }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  if (loading) return <LoadingSpinner />;
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Paiements</h2>
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {payments.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr className="text-left text-gray-500"><th className="p-4">Référence</th><th className="p-4">Montant</th><th className="p-4">Méthode</th><th className="p-4">Date</th><th className="p-4">Statut</th></tr></thead>
            <tbody>
              {payments.map(p => (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">{p.transaction_id}</td>
                  <td className="p-4 font-semibold text-[#009FFF]">{p.amount} {p.currency || '$'}</td>
                  <td className="p-4 text-gray-600">{p.payment_method}</td>
                  <td className="p-4 text-gray-600">{new Date(p.created_at).toLocaleDateString('fr-FR')}</td>
                  <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${p.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12">
            <CurrencyDollarIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucun paiement</p>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminBlog = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0, totalViews: 0 });

  const [form, setForm] = useState({
    title: '', content: '', excerpt: '', category: '', status: 'draft', image: null,
  });

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/blog`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const postsData = data?.data || data || [];
      setPosts(postsData);

      const total = postsData.length;
      const published = postsData.filter(p => p.status === 'published').length;
      const drafts = postsData.filter(p => p.status === 'draft').length;
      const totalViews = postsData.reduce((sum, p) => sum + (p.views || 0), 0);

      setStats({ total, published, drafts, totalViews });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const openCreate = () => {
    setEditingPost(null);
    setImagePreview(null);
    setForm({
      title: '',
      content: '',
      excerpt: '',
      category: '',
      status: 'draft',
      image: null
    });
    setShowEditor(true);
  };

  const openEdit = (post) => {
    setEditingPost(post);
    setImagePreview(post.image);
    setForm({
      title: post.title || '',
      content: post.content || '',
      excerpt: post.excerpt || '',
      category: post.category || '',
      status: post.status || 'draft',
      image: null
    });
    setShowEditor(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, image: file });
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('content', form.content);
      formData.append('excerpt', form.excerpt || form.content.substring(0, 150));
      formData.append('category', form.category);
      formData.append('status', form.status);

      // Ajouter l'image SEULEMENT si elle existe
      if (form.image && form.image instanceof File) {
        formData.append('image', form.image);
      }

      const url = editingPost
        ? `${API_URL}/admin/blog/${editingPost.id}`
        : `${API_URL}/admin/blog`;

      const res = await fetch(url, {
        method: editingPost ? 'PUT' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // NE PAS mettre Content-Type pour FormData !
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erreur');
      }

      toast.success(editingPost ? 'Article mis à jour !' : 'Article publié !');
      setShowEditor(false);
      fetchPosts();
    } catch (error) {
    toast.error(error.message);
    } finally {
    setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet article ?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/blog/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success('Article supprimé');
      fetchPosts();
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h2 className="text-4xl font-bold mb-2" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
              📝 Gestion du Blog
            </h2>
            <p className="text-gray-600">Publiez des articles pour la communauté BestMe Academy</p>
          </div>
          <button onClick={openCreate}
            className="flex items-center px-6 py-3.5 text-white rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
            <PlusIcon className="h-5 w-5 mr-2" /> Nouvel article
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total articles</p>
                <p className="text-3xl font-bold" style={{ color: '#022B3F' }}>{stats.total}</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,159,255,0.1)' }}>
                <BookOpenIcon className="h-6 w-6" style={{ color: '#009FFF' }} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Publiés</p>
                <p className="text-3xl font-bold text-green-600">{stats.published}</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-50">
                <EyeIcon className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Brouillons</p>
                <p className="text-3xl font-bold text-gray-600">{stats.drafts}</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-50">
                <PencilIcon className="h-6 w-6 text-gray-600" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Vues totales</p>
                <p className="text-3xl font-bold" style={{ color: '#009FFF' }}>{stats.totalViews}</p>
              </div>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'rgba(0,159,255,0.1)' }}>
                <ChartBarIcon className="h-6 w-6" style={{ color: '#009FFF' }} />
              </div>
            </div>
          </motion.div>
        </div>

        {posts.length > 0 && (
          <div className="flex justify-end items-center gap-2">
            <span className="text-sm text-gray-600">Affichage :</span>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              style={viewMode === 'grid' ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}
              title="Vue grille"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              style={viewMode === 'list' ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}
              title="Vue liste"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {posts.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
              >
                <div className="relative h-48 overflow-hidden">
                  {post.image ? (
                    <img
                      src={post.image.startsWith('http') ? post.image : `/storage/${post.image}`}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #022B3F 0%, #009FFF 100%)' }}>
                      <PhotoIcon className="h-16 w-16 text-white/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                    {post.category && (
                      <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-[#022B3F] text-xs font-bold rounded-full shadow-lg">
                        {post.category}
                      </span>
                    )}
                    <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-lg ${
                      post.status === 'published'
                        ? 'bg-green-500 text-white'
                        : 'bg-yellow-500 text-white'
                    }`}>
                      {post.status === 'published' ? 'Publié' : 'Brouillon'}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#009FFF] transition-colors" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    {post.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                    {post.excerpt || post.content?.replace(/<[^>]*>/g, '').substring(0, 100) + '...'}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center text-gray-500 text-xs">
                      <CalendarDaysIcon className="h-4 w-4 mr-1" />
                      {new Date(post.published_at || post.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </div>
                    <div className="flex items-center text-gray-500 text-xs">
                      <EyeIcon className="h-4 w-4 mr-1" />
                      {post.views || 0}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <Link to={`/blog/${post.slug}`} target="_blank"
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                      title="Voir">
                      <EyeIcon className="h-4 w-4 mr-1" /> Voir
                    </Link>
                    <button onClick={() => openEdit(post)}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-sm font-medium transition-colors"
                      title="Modifier">
                      <PencilIcon className="h-4 w-4 mr-1" /> Modifier
                    </button>
                    <button onClick={() => handleDelete(post.id)}
                      className="flex items-center justify-center px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors"
                      title="Supprimer">
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
            <div className="divide-y divide-gray-100">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                      {post.image ? (
                        <img
                          src={post.image.startsWith('http') ? post.image : `/storage/${post.image}`}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                          <PhotoIcon className="h-8 w-8 text-white/50" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-gray-900 mb-1 truncate">
                            {post.title}
                          </h3>
                          <p className="text-sm text-gray-500 line-clamp-2 mb-2">
                            {post.excerpt || post.content?.replace(/<[^>]*>/g, '').substring(0, 120) + '...'}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <span className="flex items-center">
                              <CalendarDaysIcon className="h-3.5 w-3.5 mr-1" />
                              {new Date(post.published_at || post.created_at).toLocaleDateString('fr-FR')}
                            </span>
                            <span className="flex items-center">
                              <EyeIcon className="h-3.5 w-3.5 mr-1" />
                              {post.views || 0} vues
                            </span>
                            {post.category && (
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                                {post.category}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            post.status === 'published'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {post.status === 'published' ? 'Publié' : 'Brouillon'}
                          </span>
                          <div className="flex items-center gap-1">
                            <Link to={`/blog/${post.slug}`} target="_blank"
                              className="p-2 text-gray-500 hover:text-[#022B3F] hover:bg-blue-50 rounded-lg transition-all"
                              title="Voir">
                              <EyeIcon className="h-4 w-4" />
                            </Link>
                            <button onClick={() => openEdit(post)}
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all"
                              title="Modifier">
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleDelete(post.id)}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all"
                              title="Supprimer">
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-lg p-16 text-center border border-gray-100"
        >
          <motion.div
            animate={{
              y: [0, -15, 0],
              rotate: [0, -5, 5, 0],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="relative inline-block mb-8"
          >
            <div className="w-28 h-28 rounded-2xl flex items-center justify-center shadow-2xl"
              style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
              <BookOpenIcon className="h-12 w-12 text-white/70" />
            </div>
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -top-3 -right-3"
            >
              <SparklesIcon className="h-8 w-8 text-yellow-400" />
            </motion.div>
          </motion.div>

          <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
            Aucun article pour le moment
          </h3>
          <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
            Commencez à publier du contenu inspirant pour la communauté BestMe Academy.
            Partagez vos connaissances, conseils et actualités !
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openCreate}
            className="inline-flex items-center px-8 py-4 text-white rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-shadow"
            style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}
          >
            <PlusIcon className="h-6 w-6 mr-2" />
            Créer votre premier article
          </motion.button>
        </motion.div>
      )}

      {showEditor && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto" onClick={() => setShowEditor(false)}>
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold" style={{ color: '#022B3F' }}>{editingPost ? 'Modifier l\'article' : 'Nouvel article'}</h3>
              <button onClick={() => setShowEditor(false)} className="text-gray-400 hover:text-gray-600"><XMarkIcon className="h-6 w-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Image de couverture</label>
                <div className="flex items-start space-x-6">
                  <div className="relative">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-40 h-28 object-cover rounded-xl shadow" />
                    ) : (
                      <div className="w-40 h-28 bg-gray-50 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                        <PhotoIcon className="h-8 w-8 text-gray-400" />
                      </div>
                    )}
                    {imagePreview && (
                      <button type="button" onClick={() => { setImagePreview(null); setForm({...form, image: null}); }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow"><XMarkIcon className="h-3 w-3" /></button>
                    )}
                  </div>
                  <label className="cursor-pointer px-4 py-2 border-2 border-gray-200 rounded-xl text-sm text-gray-600 hover:border-[#022B3F] hover:text-[#022B3F] transition-colors font-medium">
                    Choisir une image
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Titre *</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full p-3.5 border-2 border-gray-200 rounded-xl text-lg font-semibold focus:border-[#022B3F] focus:ring-4 focus:ring-[#022B3F]/10 outline-none transition-all" placeholder="Titre de l'article..." required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Catégorie</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                    className="w-full p-3.5 border-2 border-gray-200 rounded-xl focus:border-[#022B3F] outline-none transition-all">
                    <option value="">Sélectionner...</option>
                    <option value="Leadership">Leadership</option>
                    <option value="Entrepreneuriat">Entrepreneuriat</option>
                    <option value="Communication">Communication</option>
                    <option value="Marketing Digital">Marketing Digital</option>
                    <option value="IA & Numérique">IA & Numérique</option>
                    <option value="Finance">Finance</option>
                    <option value="Carrière">Carrière</option>
                    <option value="Motivation">Motivation</option>
                    <option value="Actualités">Actualités BMA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                    className="w-full p-3.5 border-2 border-gray-200 rounded-xl focus:border-[#022B3F] outline-none transition-all">
                    <option value="draft">📝 Brouillon</option>
                    <option value="published">✅ Publier</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Extrait (résumé)</label>
                <textarea value={form.excerpt} onChange={e => setForm({...form, excerpt: e.target.value})}
                  className="w-full p-3.5 border-2 border-gray-200 rounded-xl focus:border-[#022B3F] outline-none transition-all" rows={2} placeholder="Résumé de l'article..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contenu * <span className="text-gray-400 font-normal">(HTML supporté)</span></label>
                <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})}
                  className="w-full p-4 border-2 border-gray-200 rounded-xl font-mono text-sm focus:border-[#022B3F] outline-none transition-all" rows={15}
                  placeholder="<h2>Titre</h2><p>Votre contenu...</p>" required />
              </div>
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button type="submit" disabled={saving}
                  className="flex-1 py-3.5 text-white rounded-xl font-semibold hover:shadow-xl transition-all disabled:opacity-50 shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {saving ? 'Enregistrement...' : editingPost ? 'Mettre à jour' : 'Publier l\'article'}
                </button>
                <button type="button" onClick={() => setShowEditor(false)}
                  className="px-6 py-3.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 font-medium transition-colors">Annuler</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
