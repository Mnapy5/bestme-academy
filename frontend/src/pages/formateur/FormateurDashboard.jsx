import {
    AcademicCapIcon,
    BookOpenIcon,
    ChartBarIcon,
    ChatBubbleLeftRightIcon,
    CloudArrowDownIcon,
    CloudArrowUpIcon,
    DocumentTextIcon,
    PencilIcon,
    PlusIcon,
    QuestionMarkCircleIcon,
    SpeakerWaveIcon,
    StarIcon,
    TrashIcon, TrophyIcon,
    UserGroupIcon,
    VideoCameraIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_URL}/formateur${endpoint}`, {
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`, ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Erreur');
  return data;
}

const FormateurDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const [dashData, setDashData] = useState(null);
  const [formations, setFormations] = useState([]);
  const [students, setStudents] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [resources, setResources] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [showEditResource, setShowEditResource] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [stats, setStats] = useState({ totalFormations: 0, totalStudents: 0, totalQuizzes: 0, totalResources: 0, successRate: 78, totalFeedbacks: 0 });

  // Modals
  const [showAddFormation, setShowAddFormation] = useState(false);
  const [showAddQuiz, setShowAddQuiz] = useState(false);
  const [showAddResource, setShowAddResource] = useState(false);
  const [formationForm, setFormationForm] = useState({ title: '', category: '', duration: '', price: '', description: '', status: 'draft' });
  const [quizForm, setQuizForm] = useState({ formation_id: '', title: '', description: '', passing_score: 70, time_limit: '',});
  const [resourceForm, setResourceForm] = useState({ formation_id: '', title: '', type: 'document', description: '', external_url: '', file: null, selectedFileName: ''});
  const [showAddModule, setShowAddModule] = useState(false);
  const [modules, setModules] = useState([]);
  const [moduleForm, setModuleForm] = useState({
    formation_id: '',
    title: '',
    type: 'document',
    content: '',
    video_url: '',
    duration: '',
    order: 0,
    file: null,
    file_name: '',
  });
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    question: '',
    type: 'multiple_choice',
    points: 1,
    explanation: '',
    options: [
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
    ],
  });
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [quizResults, setQuizResults] = useState(null);


  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadAllData();
  }, [user]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const res = await fetchAPI('/dashboard');
      setDashData(res.data);
      const currentFormations = res.data?.formations || [];
      setFormations(currentFormations);
      setStudents(res.data?.recent_inscriptions || []);
      setFeedbacks(res.data?.feedbacks || []);
      setStats({
        totalFormations: res.data?.stats?.total_formations || 0,
        totalStudents: res.data?.stats?.total_students || 0,
        totalQuizzes: res.data?.stats?.total_quizzes || 0,
        totalResources: res.data?.stats?.total_resources || 0,
        successRate: res.data?.stats?.quiz_stats ? Math.round((res.data.stats.quiz_stats.passed / Math.max(1, res.data.stats.quiz_stats.passed + res.data.stats.quiz_stats.failed)) * 100) : 78,
        totalFeedbacks: res.data?.stats?.total_feedbacks || 0,
      });

      // Charger les quiz et le contenu immédiatement après les formations
      await Promise.allSettled([
        loadAllQuizzes(currentFormations),
        loadModules(currentFormations),
        loadResourcesData(currentFormations),
      ]);

    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Nouvelle fonction pour charger tous les quiz
  const loadAllQuizzes = async (formationsList) => {
    try {
      const all = [];
      for (const f of formationsList) {
        try {
          const res = await fetchAPI(`/formations/${f.id}/quizzes`);
          if (res.data) {
            const quizData = Array.isArray(res.data) ? res.data : [];
            quizData.forEach(q => all.push({ ...q, formation_title: f.title }));
          }
        } catch (e) {
          console.log(`Pas de quiz pour la formation ${f.id}`);
        }
      }
      setQuizzes(all);
    } catch (e) {
      console.error('Error loading quizzes:', e);
    }
  };

  const loadQuizzes = async () => {
    const all = [];
    for (const f of formations) {
      try {
        const res = await fetchAPI(`/formations/${f.id}/quizzes`);
        if (res.data) (Array.isArray(res.data) ? res.data : []).forEach(q => all.push({ ...q, formation_title: f.title }));
      } catch {
        // Continue to next formation
      }
    }
    setQuizzes(all);
  };

 const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: quizForm.title,
        description: quizForm.description || '',
        passing_score: quizForm.passing_score || 70,
        time_limit: quizForm.time_limit || null,
      };

      await fetchAPI(`/formations/${quizForm.formation_id}/quizzes`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      toast.success('✅ Quiz créé avec succès !');
      setShowAddQuiz(false);
      setSelectedQuiz(null);
      setQuizForm({ formation_id: '', title: '', description: '', passing_score: 70, time_limit: '' });

      // Recharger tous les quiz
      await loadAllQuizzes(formations);

    } catch (error) {
      toast.error(error.message || 'Erreur lors de la création du quiz');
    }
  };

  const handleDeleteQuiz = async (id) => {
    if (!confirm('Supprimer ce quiz et toutes ses questions ? Cette action est irréversible.')) return;
    try {
      await fetchAPI(`/quizzes/${id}`, { method: 'DELETE' });
      toast.success('Quiz supprimé');
      await loadAllQuizzes(formations);
    } catch (e) {
      toast.error(e.message);
    }
  };


  const loadQuizResults = async (quizId) => {
    try {
      const res = await fetchAPI(`/quizzes/${quizId}/results`);
      if (res.success) {
        setQuizResults(res.data);
      }
    } catch (e) {
       toast.error('Erreur de chargement des résultats');
    }
  };

  // Supprimer une question
  const handleDeleteQuestion = async (questionId) => {
    if (!confirm('Supprimer cette question ?')) return;
    try {
      await fetchAPI(`/questions/${questionId}`, { method: 'DELETE' });
      toast.success('Question supprimée');
      loadQuizzes(); // Recharger les quiz pour mettre à jour l'affichage
    } catch (e) {
      toast.error(e.message);
    }
  };

  const loadResourcesData = async (formationsList = formations) => {
    const all = [];
    for (const f of formationsList) {
      try {
        const res = await fetchAPI(`/formations/${f.id}/resources`);
        if (res.data) (Array.isArray(res.data) ? res.data : []).forEach(r => all.push({ ...r, formation_title: f.title }));
      } catch {
        // Continue to next formation
      }
    }
    setResources(all);
  };

  const handleCreateFormation = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/admin/formations`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(formationForm) });
      toast.success('Formation créée !');
      setShowAddFormation(false);
      setFormationForm({ title: '', category: '', duration: '', price: '', description: '', status: 'draft' });
      loadAllData();
    } catch (e) { toast.error(e.message); }
  };

  const handleDeleteFormation = async (id) => {
    if (!confirm('Supprimer ?')) return;
    try {
      await fetch(`${API_URL}/admin/formations/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
      toast.success('Supprimée');
      loadAllData();
    } catch (e) { toast.error(e.message); }
  };

  // Fonction pour charger les modules
  const loadModules = async (formationsList = formations) => {
    const allModules = [];
    for (const f of formationsList) {
      try {
        const res = await fetchAPI(`/formations/${f.id}/modules`);
        if (res.data) {
          (Array.isArray(res.data) ? res.data : []).forEach(m =>
              allModules.push({ ...m, formation_title: f.title })
          );
        }
      } catch {
        // Continue to next formation
      }
    }
    setModules(allModules);
  };

  // Fonction pour créer un module
  const handleCreateModule = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('formation_id', moduleForm.formation_id);
    formData.append('title', moduleForm.title);
    formData.append('type', moduleForm.type);
    formData.append('description', moduleForm.description || '');
    formData.append('content', moduleForm.content || '');
    formData.append('video_url', moduleForm.video_url || '');
    formData.append('duration', moduleForm.duration || '');
    formData.append('order', moduleForm.order || 0);

    // Ajouter le fichier si présent
    if (moduleForm.file) {
      formData.append('file', moduleForm.file);
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/formateur/formations/${moduleForm.formation_id}/modules`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData, // FormData pour l'upload
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Erreur');

      toast.success('Module créé !');
      setShowAddModule(false);
      setModuleForm({
        formation_id: '', title: '', type: 'document', content: '',
        video_url: '', duration: '', order: 0, file: null, file_name: ''
      });
      loadModules();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');

      // NOUVELLE URL : /formateur/quiz-questions (sans paramètre dans l'URL)
      const res = await fetch(`${API_URL}/formateur/quiz-questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          quiz_id: selectedQuiz.id,  // Envoyé dans le body
          question: questionForm.question,
          type: questionForm.type,
          points: questionForm.points,
          explanation: questionForm.explanation || '',
          options: questionForm.options.filter(opt => opt.text.trim() !== ''),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erreur lors de l\'ajout');
      }

      toast.success('✅ Question ajoutée avec succès !');
      setShowAddQuestion(false);
      setSelectedQuiz(null);

      // Réinitialiser le formulaire
      setQuestionForm({
        question: '',
        type: 'multiple_choice',
        points: 1,
        explanation: '',
        options: [
          { text: '', is_correct: false },
          { text: '', is_correct: false },
          { text: '', is_correct: false },
          { text: '', is_correct: false },
        ],
      });

      // Recharger les quiz
      loadQuizzes();

    } catch (error) {
      console.error('Error adding question:', error);
      toast.error(error.message || 'Erreur lors de l\'ajout de la question');
    }
  };

  const handleUploadResource = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('title', resourceForm.title);
    formData.append('type', resourceForm.type);
    formData.append('description', resourceForm.description || '');
    formData.append('external_url', resourceForm.external_url || '');
    formData.append('is_downloadable', resourceForm.is_downloadable ? '1' : '0');

    // Ajouter le fichier si présent
    const fileInput = document.getElementById('resource-file-input');
    if (fileInput && fileInput.files[0]) {
      formData.append('file', fileInput.files[0]);
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/formateur/formations/${resourceForm.formation_id}/resources`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // NE PAS définir Content-Type pour FormData !
          // Le navigateur le fera automatiquement avec le boundary
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Erreur');
      }

      toast.success('Ressource ajoutée !');
      setShowAddResource(false);
      setResourceForm({ formation_id: '', title: '', type: 'document', description: '', external_url: '', file: null, selectedFileName: '' });

      // Reset file input
      if (fileInput) {
        fileInput.value = '';
      }

      loadResourcesData();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const handleEditContent = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/formateur/resources/${editingResource.id}`, {
        method: 'PUT',
        headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content: editContent }),
      });

      toast.success('Contenu mis à jour !');
      setShowEditResource(false);
      setEditingResource(null);
      loadResourcesData();
    } catch (e) {
      toast.error(e.message);
    }
  };

  // La fonction pour basculer le téléchargement
  const toggleDownloadable = async (resource) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/formateur/resources/${resource.id}`, {
        method: 'PUT',
        headers: {
         'Content-Type': 'application/json',
         'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ is_downloadable: !resource.is_downloadable }),
      });
      toast.success(resource.is_downloadable ? 'Téléchargement désactivé' : 'Téléchargement activé');
      loadResourcesData();
    } catch (e) {
      toast.error(e.message);
    }
  };


  const handleDeleteResource = async (id) => {
    if (!confirm('Supprimer ?')) return;
    try {
      await fetchAPI(`/resources/${id}`, { method: 'DELETE' });
      toast.success('Supprimée');
      loadResourcesData();
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  const statCards = [
    { title: 'Mes formations', value: stats.totalFormations, icon: AcademicCapIcon, color: 'bg-blue-500' },
    { title: 'Total apprenants', value: stats.totalStudents, icon: UserGroupIcon, color: 'bg-green-500' },
    { title: 'Quiz créés', value: stats.totalQuizzes, icon: QuestionMarkCircleIcon, color: 'bg-yellow-500' },
    { title: 'Ressources', value: stats.totalResources, icon: DocumentTextIcon, color: 'bg-purple-500' },
    { title: 'Taux réussite', value: `${stats.successRate}%`, icon: TrophyIcon, color: 'bg-orange-500' },
    { title: 'Feedbacks', value: stats.totalFeedbacks, icon: ChatBubbleLeftRightIcon, color: 'bg-pink-500' },
  ];

  const studentsChartData = formations.map(f => ({
    name: f.title?.substring(0, 15) || 'Formation',
    students: students.filter(s => s.formation_id === f.id).length,
  }));

  const quizChartData = [
    { name: 'Réussite', value: 75, color: '#10B981' },
    { name: 'Échec', value: 15, color: '#EF4444' },
    { name: 'En cours', value: 10, color: '#F59E0B' },
  ];

  const tabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: ChartBarIcon },
    { id: 'formations', label: 'Formations', icon: AcademicCapIcon },
    { id: 'students', label: 'Apprenants', icon: UserGroupIcon },
    { id: 'quizzes', label: 'Quiz', icon: QuestionMarkCircleIcon },
    { id: 'materials', label: 'Supports', icon: DocumentTextIcon },
    { id: 'feedbacks', label: 'Feedbacks', icon: ChatBubbleLeftRightIcon },
    { id: 'modules', label: 'Modules', icon: BookOpenIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-4 lg:px-6">
        <Link to="/" className="text-xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}><span style={{ color: '#009FFF' }}>BestMe</span><span style={{ color: '#022B3F' }}> Academy</span></Link>
        <div className="flex items-center space-x-3 lg:space-x-4">
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">Formateur</span>
          <span className="hidden sm:block text-sm text-gray-600">{user?.first_name} {user?.last_name}</span>
          <div className="w-9 h-9 lg:w-10 lg:h-10 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white font-bold text-sm">{user?.first_name?.[0]}{user?.last_name?.[0]}</div>
        </div>
      </div>

      <div className="flex pt-16">
        <aside className="hidden lg:block w-64 bg-white shadow-lg min-h-[calc(100vh-4rem)] fixed left-0 border-r border-gray-200 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-left ${activeTab === tab.id ? 'bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white shadow-lg' : 'text-gray-600 hover:bg-gray-100'}`}><tab.icon className="h-5 w-5" /><span className="font-medium text-sm">{tab.label}</span></button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 lg:ml-64 p-4 lg:p-8 min-h-[calc(100vh-4rem)]">
          <div className="lg:hidden flex overflow-x-auto space-x-2 mb-6 pb-2">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeTab === tab.id ? 'bg-[#022B3F] text-white' : 'bg-white text-gray-600 border'}`}>{tab.label}</button>
            ))}
          </div>

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>Tableau de Bord 👨‍🏫</h1>
              </motion.div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
                {statCards.map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white rounded-2xl shadow-lg p-4 hover:shadow-xl">
                    <div className={`${s.color} p-2 rounded-xl inline-block mb-3`}><s.icon className="h-5 w-5 text-white" /></div>
                    <p className="text-xs text-gray-500">{s.title}</p><p className="text-xl lg:text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
                  </motion.div>
                ))}
              </div>
              <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">📊 Apprenants</h3>
                  {studentsChartData.length > 0 ? <ResponsiveContainer width="100%" height={300}><BarChart data={studentsChartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" fontSize={12} /><YAxis /><Tooltip /><Bar dataKey="students" fill="#009FFF" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer> : <p className="text-gray-500 text-center py-16">Aucune donnée</p>}
                </div>
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">🎯 Quiz</h3>
                  <div className="flex items-center justify-center">
                    <ResponsiveContainer width={250} height={250}><PieChart><Pie data={quizChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">{quizChartData.map((e,i)=><Cell key={i} fill={e.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6"><h3 className="text-lg font-bold">📚 Formations</h3><button onClick={() => setShowAddFormation(true)} className="flex items-center px-3 py-2 bg-[#022B3F] text-white rounded-lg text-sm"><PlusIcon className="h-4 w-4 mr-1" /> Nouvelle</button></div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {formations.map(f => (
                    <div key={f.id} className="p-4 bg-gray-50 rounded-xl">
                      <h4 className="font-semibold truncate">{f.title}</h4><p className="text-sm text-gray-500">{f.category} • {f.duration}</p>
                      <div className="flex justify-between mt-3"><span className={`px-2 py-0.5 rounded-full text-xs ${f.status==='published'?'bg-green-100 text-green-700':'bg-gray-100 text-gray-700'}`}>{f.status}</span><button onClick={()=>handleDeleteFormation(f.id)} className="text-red-600"><TrashIcon className="h-3 w-3" /></button></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FORMATIONS */}
          {activeTab === 'formations' && (
            <div className="space-y-6">
              <div className="flex justify-between"><h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>Formations</h2><button onClick={()=>setShowAddFormation(true)} className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl text-sm"><PlusIcon className="h-5 w-5 mr-2" /> Nouvelle</button></div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {formations.map(f => (
                  <div key={f.id} className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex justify-between mb-4"><span className={`px-2 py-1 rounded-full text-xs ${f.status==='published'?'bg-green-100 text-green-700':'bg-gray-100 text-gray-700'}`}>{f.status}</span><button onClick={()=>handleDeleteFormation(f.id)} className="text-red-600"><TrashIcon className="h-4 w-4" /></button></div>
                    <h3 className="font-bold mb-2">{f.title}</h3><p className="text-sm text-gray-500 line-clamp-2 mb-4">{f.description}</p>
                    <div className="flex justify-between text-sm text-gray-500"><span>{f.category}</span><span className="font-semibold text-[#009FFF]">{f.price>0?`${f.price}$`:'Gratuit'}</span></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'modules' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>📚 Modules</h2>
              <button onClick={() => setShowAddModule(true)}
                 className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
                 <PlusIcon className="h-5 w-5 mr-2" /> Ajouter un module
              </button>
            </div>

            {/* MODULES */}
            {formations.map(f => {
              const formationModules = modules.filter(m => m.formation_id === f.id);
              return (
                <div key={f.id} className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="font-bold text-gray-900 mb-4">{f.title}</h3>
                  {formationModules.length > 0 ? (
                    <div className="space-y-2">
                      {formationModules.sort((a,b) => (a.order||0) - (b.order||0)).map((mod, i) => (
                        <div key={mod.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                          <div className="flex items-center space-x-3">
                            <span className="w-8 h-8 bg-[#009FFF] text-white rounded-lg flex items-center justify-center text-xs font-bold">{i+1}</span>
                              <div>
                                <p className="font-medium text-gray-900">{mod.title}</p>
                                <p className="text-xs text-gray-500">{mod.type} • {mod.duration || 'N/A'}</p>
                              </div>
                            </div>
                            <div className="flex space-x-1">
                              <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"><PencilIcon className="h-4 w-4" /></button>
                              <button className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><TrashIcon className="h-4 w-4" /></button>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm py-4 text-center">Aucun module pour cette formation</p>
                  )}
                  <button onClick={() => { setModuleForm({...moduleForm, formation_id: f.id}); setShowAddModule(true); }}
                    className="mt-3 w-full py-2 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 text-sm hover:border-[#009FFF] hover:text-[#009FFF] transition-colors">
                     + Ajouter un module à cette formation
                  </button>
                </div>
              );
            })}

            {/* Modal ajout module - Version avec upload */}
            {showAddModule && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowAddModule(false)}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>

                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Ajouter un module</h3>
                    <button onClick={() => setShowAddModule(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                  </div>

                  <form onSubmit={handleCreateModule} className="space-y-4">
                    {/* Formation */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Formation *</label>
                      <select value={moduleForm.formation_id} onChange={e => setModuleForm({...moduleForm, formation_id: e.target.value})}
                        className="w-full p-3 border rounded-xl" required>
                        <option value="">Choisir une formation...</option>
                        {formations.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
                      </select>
                    </div>

                    {/* Titre */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Titre du module *</label>
                      <input type="text" value={moduleForm.title} onChange={e => setModuleForm({...moduleForm, title: e.target.value})}
                        className="w-full p-3 border rounded-xl" placeholder="Ex: Introduction au Leadership" required />
                    </div>

                    {/* Type de module */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Type de module *</label>
                      <select value={moduleForm.type} onChange={e => setModuleForm({...moduleForm, type: e.target.value})}
                        className="w-full p-3 border rounded-xl">
                        <option value="video">🎬 Vidéo (upload)</option>
                        <option value="audio">🎵 Audio (upload)</option>
                        <option value="document">📝 Document/PDF (upload)</option>
                        <option value="presentation">📊 Présentation (upload)</option>
                        <option value="quiz">❓ Quiz</option>
                        <option value="assignment">📋 Exercice/Devoir</option>
                        <option value="resource">📁 Ressource</option>
                      </select>
                    </div>

                    {/* Upload de fichier (pour vidéo, audio, document, présentation) */}
                    {['video', 'audio', 'document', 'presentation'].includes(moduleForm.type) && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Fichier {moduleForm.type === 'video' ? 'vidéo' : moduleForm.type === 'audio' ? 'audio' : 'document'}
                          <span className="text-gray-400 font-normal ml-2">
                            ({moduleForm.type === 'video' ? 'MP4, WebM, OGG - max 500MB' :
                              moduleForm.type === 'audio' ? 'MP3, WAV, OGG - max 100MB' :
                              'PDF, DOCX, PPTX - max 50MB'})
                          </span>
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#009FFF] transition-colors cursor-pointer"
                          onClick={() => document.getElementById('module-file-input').click()}>
                          {moduleForm.type === 'video' && <VideoCameraIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />}
                          {moduleForm.type === 'audio' && <SpeakerWaveIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />}
                          {(moduleForm.type === 'document' || moduleForm.type === 'presentation') &&
                            <DocumentTextIcon className="h-10 w-10 text-gray-400 mx-auto mb-2" />}
                          <p className="text-sm text-gray-500">
                            {moduleForm.file_name ? moduleForm.file_name : 'Cliquez pour sélectionner un fichier'}
                          </p>
                          <input
                            id="module-file-input"
                            type="file"
                            className="hidden"
                            accept={
                              moduleForm.type === 'video' ? '.mp4,.webm,.ogg,.avi,.mov' :
                              moduleForm.type === 'audio' ? '.mp3,.wav,.ogg,.aac,.webm' :
                              '.pdf,.doc,.docx,.ppt,.pptx'
                            }
                            onChange={(e) => {
                              if (e.target.files[0]) {
                                const file = e.target.files[0];
                                setModuleForm({
                                  ...moduleForm,
                                  file: file,
                                  file_name: file.name,
                                  title: moduleForm.title || file.name.replace(/\.[^/.]+$/, ''),
                                  duration: moduleForm.duration || (file.type.startsWith('video/') || file.type.startsWith('audio/') ? 'À calculer' : ''),
                                });
                              }
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* URL externe (alternative pour vidéos YouTube/Vimeo) */}
                    {moduleForm.type === 'video' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Ou lien vidéo externe (YouTube, Vimeo...)
                        </label>
                        <input type="url" value={moduleForm.video_url || ''}
                          onChange={e => setModuleForm({...moduleForm, video_url: e.target.value})}
                          className="w-full p-3 border rounded-xl" placeholder="https://www.youtube.com/watch?v=..." />
                        </div>
                      )}

                      {/* Contenu pour quiz et exercices */}
                      {['quiz', 'assignment'].includes(moduleForm.type) && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Description / Instructions</label>
                          <textarea value={moduleForm.content || ''}
                            onChange={e => setModuleForm({...moduleForm, content: e.target.value})}
                            className="w-full p-3 border rounded-xl" rows={4}
                            placeholder={moduleForm.type === 'quiz' ? 'Instructions pour le quiz...' : 'Consignes de l\'exercice...'} />
                        </div>
                      )}

                      {/* Durée et ordre */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Durée estimée</label>
                          <input type="text" value={moduleForm.duration || ''}
                            onChange={e => setModuleForm({...moduleForm, duration: e.target.value})}
                            className="w-full p-3 border rounded-xl" placeholder="Ex: 30 min" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Ordre</label>
                          <input type="number" value={moduleForm.order || ''}
                            onChange={e => setModuleForm({...moduleForm, order: e.target.value})}
                            className="w-full p-3 border rounded-xl" placeholder="1, 2, 3..." min="1" />
                        </div>
                      </div>

                      <button type="submit"
                        className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                        <PlusIcon className="h-5 w-5 inline mr-2" /> Créer le module
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </div>
          )}

          {/* STUDENTS */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>Apprenants</h2>
              <div className="bg-white rounded-2xl shadow-lg overflow-x-auto">
                <table className="w-full text-sm"><thead className="bg-gray-50"><tr className="text-left text-gray-500"><th className="p-4">Apprenant</th><th className="p-4">Formation</th><th className="p-4">Date</th><th className="p-4">Statut</th></tr></thead>
                  <tbody>{students.map(s=>(<tr key={s.id} className="border-t hover:bg-gray-50"><td className="p-4 font-medium">{s.user?.first_name||s.first_name} {s.user?.last_name||s.last_name}</td><td className="p-4 text-gray-600">{s.formation?.title||'-'}</td><td className="p-4 text-gray-600">{new Date(s.created_at).toLocaleDateString('fr-FR')}</td><td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.status==='confirmed'?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-700'}`}>{s.status}</span></td></tr>))}</tbody></table>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* ONGLET QUIZ & ÉVALUATIONS */}
          {/* ============================================ */}
          {activeTab === 'quizzes' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  🎯 Quiz & Évaluations
                </h2>
                <button onClick={() => { setShowAddQuiz(true); setSelectedQuiz(null); }}
                  className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
                  <PlusIcon className="h-5 w-5 mr-2" /> Créer un quiz
                </button>
              </div>

              {/* Liste des quiz par formation */}
              {formations.length > 0 ? (
                formations.map(f => {
                  const formationQuizzes = quizzes.filter(q => q.formation_id === f.id);
                  return (
                    <div key={f.id} className="bg-white rounded-2xl shadow-lg p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-900">{f.title}</h3>
                        <span className="text-sm text-gray-500">{formationQuizzes.length} quiz</span>
                      </div>

                      {formationQuizzes.length > 0 ? (
                        <div className="space-y-3">
                          {formationQuizzes.map(q => (
                            <div key={q.id} className="border border-gray-200 rounded-xl p-4 hover:border-[#009FFF] transition-colors">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-semibold text-gray-900">{q.title}</h4>
                                  <p className="text-sm text-gray-500 mt-1">
                                    {q.questions_count || q.questions?.length || 0} questions •
                                    Score minimum : {q.passing_score}% •
                                    {q.time_limit ? ` Temps limite : ${q.time_limit} min` : ' Sans limite de temps'}
                                  </p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${q.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                  {q.is_active ? 'Actif' : 'Inactif'}
                                </span>
                              </div>

                              {/* Questions existantes */}
                              {q.questions && q.questions.length > 0 && (
                                <div className="mb-3 space-y-1">
                                  <p className="text-xs font-medium text-gray-500 mb-2">Questions :</p>
                                  {q.questions.map((question, qi) => (
                                    <div key={question.id || qi} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                                        <span className="w-6 h-6 bg-[#009FFF] text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{qi + 1}</span>
                                        <span className="truncate">{question.question}</span>
                                        <span className="text-xs text-gray-400 flex-shrink-0">({question.points} pt{question.points > 1 ? 's' : ''})</span>
                                      </div>
                                      <button
                                        onClick={() => handleDeleteQuestion(question.id)}
                                        className="p-1 text-red-500 hover:bg-red-50 rounded flex-shrink-0 ml-2">
                                        <TrashIcon className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex space-x-2">
                                <button
                                  onClick={() => { setSelectedQuiz(q); setShowAddQuestion(true); }}
                                  className="flex-1 py-2 bg-[#009FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0088cc] transition-colors">
                                  + Ajouter une question
                                </button>
                                <button
                                  onClick={() => { setSelectedQuiz(q); loadQuizResults(q.id); setShowQuizResults(true);}}

                                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors">
                                  Résultats
                                </button>
                                <button
                                  onClick={() => handleDeleteQuiz(q.id)}
                                  className="px-4 py-2 border border-red-300 text-red-600 rounded-lg text-sm hover:bg-red-50 transition-colors">
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-sm py-8 text-center">Aucun quiz pour cette formation</p>
                      )}

                      <button
                        onClick={() => {
                          setQuizForm({ ...quizForm, formation_id: f.id });
                          setShowAddQuiz(true);
                          setSelectedQuiz(null);
                        }}
                        className="mt-4 w-full py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 text-sm hover:border-[#009FFF] hover:text-[#009FFF] transition-colors">
                        + Créer un quiz pour cette formation
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                  <QuestionMarkCircleIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-2">Aucune formation trouvée</p>
                  <p className="text-gray-400 text-sm">Créez d'abord une formation pour pouvoir y ajouter des quiz</p>
                </div>
              )}

              {/* ============================================ */}
              {/* MODAL : CRÉER/MODIFIER UN QUIZ */}
              {/* ============================================ */}
              {showAddQuiz && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowAddQuiz(false)}>
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>

                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold">
                        {selectedQuiz ? 'Modifier le quiz' : 'Créer un quiz'}
                      </h3>
                      <button onClick={() => { setShowAddQuiz(false); setSelectedQuiz(null); }} className="text-gray-400 hover:text-gray-600">✕</button>
                    </div>

                    <form onSubmit={handleCreateQuiz} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Formation *</label>
                        <select
                          value={quizForm.formation_id}
                          onChange={e => setQuizForm({...quizForm, formation_id: e.target.value})}
                          className="w-full p-3 border rounded-xl"
                          required
                          disabled={!!selectedQuiz}>
                          <option value="">Choisir une formation...</option>
                          {formations.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Titre du quiz *</label>
                        <input
                          type="text"
                          value={quizForm.title}
                          onChange={e => setQuizForm({...quizForm, title: e.target.value})}
                          className="w-full p-3 border rounded-xl"
                          placeholder="Ex: Quiz Final - Module 1"
                          required />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description (optionnel)</label>
                        <textarea
                          value={quizForm.description || ''}
                          onChange={e => setQuizForm({...quizForm, description: e.target.value})}
                          className="w-full p-3 border rounded-xl"
                          rows={2}
                          placeholder="Instructions pour les apprenants..." />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Score de réussite (%)</label>
                          <input type="number" value={quizForm.passing_score || 70} onChange={e => setQuizForm({...quizForm, passing_score: parseInt(e.target.value) || 70})}/>
                          <p className="text-xs text-gray-400 mt-1">Pourcentage minimum pour réussir</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Temps limite (minutes)</label>
                          <input type="number" value={quizForm.time_limit || ''} onChange={e => setQuizForm({...quizForm, time_limit: parseInt(e.target.value) || null})}/>
                          <p className="text-xs text-gray-400 mt-1">Laisser vide = pas de limite</p>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                        {selectedQuiz ? 'Mettre à jour le quiz' : 'Créer le quiz'}
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}

              {/* ============================================ */}
              {/* MODAL : AJOUTER UNE QUESTION */}
              {/* ============================================ */}
              {showAddQuestion && selectedQuiz && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => { setShowAddQuestion(false); setSelectedQuiz(null); }}>
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>

                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold">Ajouter une question</h3>
                      <button onClick={() => setShowAddQuestion(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
                      <p className="text-sm text-blue-700">
                        Quiz : <strong>{selectedQuiz.title}</strong> •
                        {selectedQuiz.questions_count || selectedQuiz.questions?.length || 0} question(s) existante(s)
                      </p>
                    </div>

                    <form onSubmit={handleAddQuestion} className="space-y-4">
                      {/* Question */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Question *</label>
                        <textarea
                          value={questionForm.question}
                          onChange={e => setQuestionForm({...questionForm, question: e.target.value})}
                          className="w-full p-3 border rounded-xl"
                          rows={3}
                          placeholder="Écrivez votre question ici..."
                          required />
                      </div>

                      {/* Type et Points */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Type de question</label>
                          <select
                            value={questionForm.type}
                            onChange={e => {
                              const newType = e.target.value;
                              let newOptions;
                              if (newType === 'true_false') {
                                newOptions = [
                                  { text: 'Vrai', is_correct: false },
                                  { text: 'Faux', is_correct: false },
                                ];
                              } else if (newType === 'multiple_choice') {
                                newOptions = [
                                  { text: '', is_correct: false },
                                  { text: '', is_correct: false },
                                  { text: '', is_correct: false },
                                  { text: '', is_correct: false },
                                ];
                              } else {
                                newOptions = [];
                              }
                              setQuestionForm({...questionForm, type: newType, options: newOptions});
                            }}
                            className="w-full p-3 border rounded-xl">
                            <option value="multiple_choice">📋 QCM (Choix multiples)</option>
                            <option value="true_false">✅ Vrai ou Faux</option>
                            <option value="short_answer">📝 Réponse courte</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Points</label>
                          <input
                            type="number"
                            value={questionForm.points}
                            onChange={e => setQuestionForm({...questionForm, points: parseInt(e.target.value)})}
                            className="w-full p-3 border rounded-xl"
                            min="1" />
                        </div>
                      </div>

                      {/* Options pour QCM et Vrai/Faux */}
                      {(questionForm.type === 'multiple_choice' || questionForm.type === 'true_false') && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-3">
                            Options de réponse
                            <span className="text-gray-400 font-normal ml-2">(sélectionnez la réponse correcte)</span>
                          </label>
                          <div className="space-y-2">
                            {questionForm.options.map((opt, i) => (
                              <div key={i} className="flex items-center space-x-2">
                                <span className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-bold text-gray-500 flex-shrink-0">
                                  {String.fromCharCode(65 + i)}
                                </span>
                                <input
                                  type="text"
                                  placeholder={`Option ${String.fromCharCode(65 + i)}`}
                                  value={opt.text}
                                  onChange={(e) => {
                                    const newOpts = [...questionForm.options];
                                    newOpts[i].text = e.target.value;
                                    setQuestionForm({...questionForm, options: newOpts});
                                  }}
                                  className="flex-1 p-2.5 border rounded-lg text-sm"
                                  disabled={questionForm.type === 'true_false'}
                                  required />
                                <label className="flex items-center space-x-1 cursor-pointer">
                                  <input
                                    type="radio"
                                    name="correct_option"
                                    checked={opt.is_correct}
                                    onChange={() => {
                                      const newOpts = questionForm.options.map((o, j) => ({...o, is_correct: j === i}));
                                      setQuestionForm({...questionForm, options: newOpts});
                                    }}
                                    className="text-green-500 focus:ring-green-500" />
                                  <span className="text-xs text-gray-500">✅ Correcte</span>
                                </label>
                                {questionForm.type === 'multiple_choice' && questionForm.options.length > 2 && (
                                  <button
                                    onClick={() => {
                                      const newOpts = questionForm.options.filter((_, j) => j !== i);
                                      setQuestionForm({...questionForm, options: newOpts});
                                    }}
                                    className="p-1 text-red-400 hover:text-red-600">
                                    <TrashIcon className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                          {questionForm.type === 'multiple_choice' && questionForm.options.length < 6 && (
                            <button
                              type="button"
                              onClick={() => setQuestionForm({
                                ...questionForm,
                                options: [...questionForm.options, { text: '', is_correct: false }]
                              })}
                              className="mt-2 text-sm text-[#009FFF] hover:underline">
                              + Ajouter une option
                            </button>
                          )}
                        </div>
                      )}

                      {/* Explication (optionnelle) */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Explication de la réponse
                          <span className="text-gray-400 font-normal ml-2">(affichée après correction)</span>
                        </label>
                        <textarea
                          value={questionForm.explanation || ''}
                          onChange={e => setQuestionForm({...questionForm, explanation: e.target.value})}
                          className="w-full p-3 border rounded-xl"
                          rows={2}
                          placeholder="Expliquez pourquoi cette réponse est correcte..." />
                      </div>

                      <div className="flex space-x-3">
                        <button
                          type="submit"
                          className="flex-1 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                          <PlusIcon className="h-5 w-5 inline mr-2" /> Ajouter la question
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddQuestion(false)}
                          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors">
                          Annuler
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </div>
              )}

              {/* ============================================ */}
              {/* MODAL : RÉSULTATS DU QUIZ */}
              {/* ============================================ */}
              {showQuizResults && selectedQuiz && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => { setShowQuizResults(false); setSelectedQuiz(null); }}>
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>

                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold">Résultats : {selectedQuiz.title}</h3>
                      <button onClick={() => setShowQuizResults(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                    </div>

                    {/* Stats globales */}
                    <div className="grid grid-cols-4 gap-3 mb-6">
                      <div className="bg-blue-50 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-blue-600">{quizResults?.stats?.total_attempts || 0}</p>
                        <p className="text-xs text-blue-600">Tentatives</p>
                      </div>
                      <div className="bg-green-50 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-green-600">{quizResults?.stats?.passed || 0}</p>
                        <p className="text-xs text-green-600">Réussites</p>
                      </div>
                      <div className="bg-red-50 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-red-600">{quizResults?.stats?.failed || 0}</p>
                        <p className="text-xs text-red-600">Échecs</p>
                      </div>
                      <div className="bg-purple-50 rounded-xl p-3 text-center">
                        <p className="text-2xl font-bold text-purple-600">{quizResults?.stats?.average_score || 0}%</p>
                        <p className="text-xs text-purple-600">Moyenne</p>
                      </div>
                    </div>

                    {/* Liste des tentatives */}
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-500 mb-3">Dernières tentatives</p>
                      {quizResults?.attempts && quizResults.attempts.length > 0 ? (
                        quizResults.attempts.slice(0, 10).map((attempt, i) => (
                          <div key={attempt.id || i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                            <div className="flex items-center space-x-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${attempt.passed ? 'bg-green-500' : 'bg-red-500'}`}>
                                {attempt.user?.first_name?.[0] || '?'}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 text-sm">
                                  {attempt.user?.first_name || 'Apprenant'} {attempt.user?.last_name || ''}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(attempt.completed_at || attempt.created_at).toLocaleDateString('fr-FR')}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-lg font-bold ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                                {attempt.score}%
                              </p>
                              <span className={`text-xs ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                                {attempt.passed ? '✅ Réussi' : '❌ Échoué'}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-center py-8">Aucune tentative pour ce quiz</p>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}
            </div>
          )}

          {/* ============================================ */}
          {/* SUPPORTS DE COURS */}

          {/* ============================================ */}
          {activeTab === 'materials' && (

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                📁 Supports de cours
              </h2>
              <button onClick={() => setShowAddResource(true)}
                className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all">
                <CloudArrowUpIcon className="h-5 w-5 mr-2" /> Ajouter un support
              </button>
            </div>

            {resources.length > 0 ? (
            <div className="space-y-4">
                {resources.map(r => (
                  <div key={r.id} className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        {/* Icône selon le type */}
                        <div className={`p-3 rounded-xl ${
                          r.type === 'video' ? 'bg-red-50' :
                          r.type === 'pdf' ? 'bg-orange-50' :
                          r.type === 'audio' ? 'bg-purple-50' :
                          r.type === 'image' ? 'bg-green-50' :
                          'bg-blue-50'
                        }`}>
                          {r.type === 'video' && <VideoCameraIcon className="h-6 w-6 text-red-500" />}
                          {r.type === 'pdf' && <DocumentTextIcon className="h-6 w-6 text-orange-500" />}
                          {r.type === 'audio' && <SpeakerWaveIcon className="h-6 w-6 text-purple-500" />}
                          {r.type === 'image' && <CloudArrowUpIcon className="h-6 w-6 text-green-500" />}
                          {(r.type === 'document' || !['video','pdf','audio','image'].includes(r.type)) &&
                            <DocumentTextIcon className="h-6 w-6 text-blue-500" />}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-gray-900">{r.title || r.file_name}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              r.is_downloadable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {r.is_downloadable ? '📥 Téléchargeable' : '🔒 Non téléchargeable'}
                            </span>
                          </div>

                          <div className="flex items-center text-sm text-gray-500 mt-1 space-x-3">
                            <span className="capitalize">{r.type}</span>
                            {r.file_size && <span>• {r.file_size}</span>}
                            {r.formation_title && <span>• {r.formation_title}</span>}
                            {r.download_count > 0 && <span>• {r.download_count} téléchargements</span>}
                          </div>

                          {r.description && (
                            <p className="text-sm text-gray-600 mt-2">{r.description}</p>
                          )}

                          {/* Contenu rédigeable */}
                          {r.content && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-700 max-h-32 overflow-y-auto">
                              <div dangerouslySetInnerHTML={{ __html: r.content.substring(0, 200) + (r.content.length > 200 ? '...' : '') }} />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-1 ml-4">
                        <button
                          onClick={() => {
                            setEditingResource(r);
                            setEditContent(r.content || '');
                            setShowEditResource(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Éditer le contenu">
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => toggleDownloadable(r)}
                          className={`p-2 rounded-lg transition-colors ${r.is_downloadable ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-50'}`}
                          title={r.is_downloadable ? 'Rendre non téléchargeable' : 'Rendre téléchargeable'}>
                          <CloudArrowDownIcon className="h-4 w-4" />
                        </button>
                        {r.file_path && (
                          <a href={`${API_URL}/formateur/resources/${r.id}/download`}
                            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Télécharger" target="_blank" rel="noopener noreferrer">
                            <CloudArrowUpIcon className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          onClick={() => handleDeleteResource(r.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer">
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <DocumentTextIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">Aucun support uploadé</p>
                <p className="text-gray-400 text-sm">Ajoutez des vidéos, documents, PDF, présentations et autres ressources</p>
              </div>
            )}

            {/* Modal Ajout de ressource */}
            {showAddResource && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowAddResource(false)}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Ajouter un support</h3>
                    <button onClick={() => setShowAddResource(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                  </div>

                  <form onSubmit={handleUploadResource} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Formation *</label>
                      <select value={resourceForm.formation_id} onChange={e => setResourceForm({...resourceForm, formation_id: e.target.value})}
                        className="w-full p-3 border rounded-xl" required>
                        <option value="">Choisir une formation...</option>
                        {formations.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Titre *</label>
                      <input type="text" value={resourceForm.title} onChange={e => setResourceForm({...resourceForm, title: e.target.value})}
                      className="w-full p-3 border rounded-xl" placeholder="Titre du support" required />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                      <select value={resourceForm.type} onChange={e => setResourceForm({...resourceForm, type: e.target.value})}
                        className="w-full p-3 border rounded-xl">
                        <option value="document">📝 Document texte</option>
                        <option value="pdf">📄 PDF</option>
                        <option value="video">🎬 Vidéo</option>
                        <option value="audio">🎵 Audio</option>
                        <option value="image">🖼️ Image</option>
                        <option value="presentation">📊 Présentation</option>
                        <option value="spreadsheet">📈 Tableur</option>
                        <option value="archive">📦 Archive</option>
                        <option value="link">🔗 Lien externe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                      <textarea value={resourceForm.description} onChange={e => setResourceForm({...resourceForm, description: e.target.value})}
                        className="w-full p-3 border rounded-xl" rows={2} placeholder="Description du support..." />
                    </div>

                    {/* URL externe (pour liens externes) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL externe (optionnel)
                        <span className="text-gray-400 font-normal ml-2">(lien vers une ressource externe)</span>
                      </label>
                      <input
                        type="url"
                        value={resourceForm.external_url || ''}
                        onChange={e => setResourceForm({...resourceForm, external_url: e.target.value})}
                        className="w-full p-3 border rounded-xl"
                        placeholder="https://example.com/document"
                      />
                      <p className="text-xs text-gray-400 mt-1">Laissez vide si vous uploadez un fichier</p>
                    </div>

                    {/* Ajout de ressource */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fichier
                        <span className="text-gray-400 font-normal ml-2">(max 100 MB)</span>
                      </label>
                      <div
                        className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#009FFF] transition-colors cursor-pointer"
                        onClick={() => document.getElementById('resource-file-input').click()}
                      >
                        {resourceForm.selectedFileName ? (
                          <div className="space-y-2">
                            <DocumentTextIcon className="h-10 w-10 text-green-500 mx-auto" />
                            <p className="text-sm font-medium text-green-600">{resourceForm.selectedFileName}</p>
                            <p className="text-xs text-gray-400">Cliquez pour changer de fichier</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <CloudArrowUpIcon className="h-10 w-10 text-gray-400 mx-auto" />
                            <p className="text-sm text-gray-500">Cliquez pour sélectionner un fichier</p>
                            <p className="text-xs text-gray-400">ou glissez-déposez ici</p>
                          </div>
                        )}
                        <input
                          id="resource-file-input"
                          type="file"
                          className="hidden"
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.gif,.webp,.svg,.mp4,.webm,.ogg,.mp3,.wav,.zip,.rar,.7z"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setResourceForm({
                                ...resourceForm,
                                file: file,
                                selectedFileName: file.name,
                                title: resourceForm.title || file.name.replace(/\.[^/.]+$/, ''),
                              });
                            }
                          }}
                        />
                      </div>
                    </div>

                    <button type="submit"
                      className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                      <CloudArrowUpIcon className="h-5 w-5 inline mr-2" /> Ajouter le support
                    </button>
                  </form>
                </motion.div>
              </div>
            )}

            {/* Modal Édition de contenu */}
            {showEditResource && editingResource && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowEditResource(false)}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
                  className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">Éditer : {editingResource.title}</h3>
                    <button onClick={() => setShowEditResource(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contenu rédigeable (HTML supporté)</label>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={15}
                      className="w-full p-4 border rounded-xl font-mono text-sm focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none resize-none"
                      placeholder="<h2>Titre</h2><p>Votre contenu ici...</p><ul><li>Point 1</li><li>Point 2</li></ul>"
                    />
                  </div>

                  <div className="flex space-x-3">
                    <button onClick={handleEditContent}
                      className="flex-1 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold">
                      <PencilIcon className="h-5 w-5 inline mr-2" /> Sauvegarder
                    </button>
                    <button onClick={() => setShowEditResource(false)}
                      className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50">
                      Annuler
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
         </div>
        )}

          {/* FEEDBACKS */}
          {activeTab === 'feedbacks' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif" }}>Feedbacks</h2>
              {feedbacks.length>0?(<div className="grid md:grid-cols-2 gap-6">{feedbacks.map((fb,i)=>(<div key={fb.id||i} className="bg-white rounded-2xl shadow-lg p-6"><div className="flex items-center mb-3"><div className="w-10 h-10 bg-gradient-to-r from-[#022B3F] to-[#009FFF] rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">{fb.user_name?.[0]||'A'}</div><div><p className="font-semibold">{fb.user_name||'Apprenant'}</p><div className="flex text-yellow-400">{[...Array(5)].map((_,j)=><StarIcon key={j} className={`h-4 w-4 ${j<(fb.rating||5)?'fill-current':''}`} />)}</div></div></div><p className="text-gray-600 text-sm">{fb.content}</p></div>))}</div>):(<div className="bg-white rounded-2xl shadow-lg p-12 text-center"><ChatBubbleLeftRightIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">Aucun feedback</p></div>)}
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {showAddFormation && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={()=>setShowAddFormation(false)}>
          <motion.div initial={{scale:0.9}} animate={{scale:1}} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6" onClick={e=>e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-4">Nouvelle formation</h3>
            <form onSubmit={handleCreateFormation} className="space-y-4">
              <input type="text" placeholder="Titre *" value={formationForm.title} onChange={e=>setFormationForm({...formationForm,title:e.target.value})} className="w-full p-3 border rounded-xl" required />
              <textarea placeholder="Description" value={formationForm.description} onChange={e=>setFormationForm({...formationForm,description:e.target.value})} className="w-full p-3 border rounded-xl" rows={3} />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Catégorie" value={formationForm.category} onChange={e=>setFormationForm({...formationForm,category:e.target.value})} className="p-3 border rounded-xl" />
                <input type="text" placeholder="Durée" value={formationForm.duration} onChange={e=>setFormationForm({...formationForm,duration:e.target.value})} className="p-3 border rounded-xl" />
                <input type="number" placeholder="Prix" value={formationForm.price} onChange={e=>setFormationForm({...formationForm,price:e.target.value})} className="p-3 border rounded-xl" />
                <select value={formationForm.status} onChange={e=>setFormationForm({...formationForm,status:e.target.value})} className="p-3 border rounded-xl"><option value="draft">Brouillon</option><option value="published">Publié</option></select>
              </div>
              <button type="submit" className="w-full py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold">Créer</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default FormateurDashboard;
