import {
  AcademicCapIcon,
  ArrowLeftIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardDocumentListIcon,
  ClockIcon,
  CloudArrowDownIcon,
  DocumentTextIcon,
  FilmIcon,
  LockClosedIcon,
  MicrophoneIcon,
  PencilSquareIcon,
  PlayCircleIcon,
  QuestionMarkCircleIcon,
  SpeakerWaveIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import QuizPlayer from '../components/quiz/QuizPlayer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL || 'http://localhost:8000/storage';

const getMediaUrl = (item) => {
  if (item.url) return item.url;
  if (item.file_url) return item.file_url;
  if (item.video_url) return item.video_url;
  if (item.file_path) return `${STORAGE_URL}/${item.file_path}`;
  return null;
};

// Icône selon le type de module
const getModuleIcon = (type) => {
  const icons = {
    video: VideoCameraIcon, document: DocumentTextIcon, pdf: CloudArrowDownIcon,
    audio: SpeakerWaveIcon, presentation: FilmIcon, quiz: QuestionMarkCircleIcon,
    assignment: PencilSquareIcon, discussion: ChatBubbleLeftRightIcon,
    live_session: MicrophoneIcon, exam: ClipboardDocumentListIcon,
    resource: BookOpenIcon, text: DocumentTextIcon,
  };
  return icons[type] || BookOpenIcon;
};

// Couleur selon le type
const getModuleColor = (type) => {
  const colors = {
    video: 'text-red-500 bg-red-50', document: 'text-blue-500 bg-blue-50',
    pdf: 'text-orange-500 bg-orange-50', audio: 'text-purple-500 bg-purple-50',
    presentation: 'text-indigo-500 bg-indigo-50', quiz: 'text-yellow-500 bg-yellow-50',
    assignment: 'text-green-500 bg-green-50', discussion: 'text-teal-500 bg-teal-50',
    live_session: 'text-pink-500 bg-pink-50', exam: 'text-red-500 bg-red-50',
    resource: 'text-gray-500 bg-gray-50',
  };
  return colors[type] || 'text-gray-500 bg-gray-50';
};

// Convertir une durée en secondes (supporte string, nombre ou formats mixtes)
const parseDurationToSeconds = (duration) => {
  if (duration === null || duration === undefined || duration === '') return 900;
  if (typeof duration === 'number') return duration * 60;

  const durationStr = String(duration).trim();
  if (!durationStr) return 900;

  const hours = durationStr.match(/(\d+)\s*h/);
  const minutes = durationStr.match(/(\d+)\s*min/);
  const seconds = durationStr.match(/(\d+)\s*s/);
  let total = 0;

  if (hours) total += parseInt(hours[1], 10) * 3600;
  if (minutes) total += parseInt(minutes[1], 10) * 60;
  if (seconds) total += parseInt(seconds[1], 10);

  if (total === 0) {
    const numeric = parseInt(durationStr, 10);
    if (!Number.isNaN(numeric)) total = numeric * 60;
  }

  return total > 0 ? total : 900;
};

const FormationLearningPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [formation, setFormation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeModule, setActiveModule] = useState(null);
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState(0);
  const [showSidebar, setShowSidebar] = useState(true);
  const [resources, setResources] = useState([]);

  // États pour la progression temps réel
  const [timeSpent, setTimeSpent] = useState(0);
  const [moduleProgress, setModuleProgress] = useState({});
  const timerRef = useRef(null);
  const saveIntervalRef = useRef(null);

  const saveProgress = async () => {
    // Ne pas sauvegarder si le module est déjà complété
    if (!activeModule || !formation) return;
    if (activeModule.completed || moduleProgress[activeModule.id]?.completed) return;

    try {
      const token = localStorage.getItem('token');

      const res = await fetch(`${API_URL}/modules/${activeModule.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          time_spent: timeSpent,
          score: activeModule.score || null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setModuleProgress(prev => ({
          ...prev,
          [activeModule.id]: data.data,
        }));
      }
    } catch {
      // Sauvegarde silencieuse progress
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Charger la formation (route publique)
      const formRes = await fetch(`${API_URL}/formations/${slug}`);
      const formData = await formRes.json();
      const formationInfo = formData.data || formData;

      if (!formationInfo || !formationInfo.id) {
        setLoading(false);
        return;
      }
      setFormation(formationInfo);

      // 2. Vérifier l'inscription (route apprenant)
      const userRes = await fetch(`${API_URL}/apprenant/formations`, { headers });
      const userData = await userRes.json();
      const formations = userData.data || userData || [];
      const found = Array.isArray(formations)
        ? formations.find(ins => ins.formation?.slug === slug || ins.formation_id === formationInfo.id)
        : null;

      if (!found) {
        setLoading(false);
        return;
      }

      // 3. Charger les modules (route apprenant)
      await loadModules(formationInfo.id, token);

      // 4. Charger les ressources (route apprenant)
      await loadResources(formationInfo.id, token);

      // 5. Charger les quiz (route apprenant)
      await loadQuizzes(formationInfo.id, token);

    } catch {
      console.error('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const loadModules = async (formationId, token) => {
    try {
      const res = await fetch(`${API_URL}/formations/${formationId}/modules`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (data.success && data.data && data.data.length > 0) {
        const apiModules = data.data.map((module) => ({
          ...module,
          url: getMediaUrl(module),
        }));
        setModules(apiModules);

        const completedCount = apiModules.filter(m => m.completed).length;
        setProgress(Math.round((completedCount / apiModules.length) * 100));

        const firstIncomplete = apiModules.find(m => !m.completed && !m.locked);
        if (!activeModule) {
          setActiveModule(firstIncomplete || apiModules[0] || null);
        }
      } else {
        generateDefaultModules(formationId);
      }
    } catch {
      console.log('Modules API non disponibles, génération par défaut');
      generateDefaultModules(formationId);
    }
  };

  const generateDefaultModules = () => {
    const defaultModules = [
      { id: 1, title: 'Introduction', type: 'video', duration: '15 min', completed: false, locked: false, timeRequired: 810, description: 'Introduction à la formation.' },
      { id: 2, title: 'Fondamentaux', type: 'document', duration: '30 min', completed: false, locked: true, timeRequired: 300, description: 'Concepts essentiels.' },
      { id: 3, title: 'Quiz', type: 'quiz', duration: '20 min', completed: false, locked: true, quizId: null, description: 'Testez vos connaissances.' },
      { id: 4, title: 'Ressources', type: 'resource', duration: '15 min', completed: false, locked: true, description: 'Supports complémentaires.' },
    ];
    setModules(defaultModules);
    setActiveModule(defaultModules[0]);
    updateProgress(defaultModules);
  };

  const loadQuizzes = async (formationId, token) => {
    try {
      const res = await fetch(`${API_URL}/formations/${formationId}/quizzes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data?.length > 0) {
        const quiz = data.data[0];
        let passed = false;
        let score = null;

        try {
          const resultRes = await fetch(`${API_URL}/quizzes/${quiz.id}/results`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const resultData = await resultRes.json();
          if (resultData.success && resultData.data) {
            passed = !!resultData.data.passed;
            score = resultData.data.best_score ?? null;
          }
        } catch {
          // Ne bloque pas le chargement si les résultats ne sont pas disponibles
        }

        const quizModule = {
          id: `quiz-${formationId}`,
          title: 'Quiz',
          type: 'quiz',
          quizId: quiz.id,
          duration: `${quiz.time_limit || 30} min`,
          completed: passed,
          locked: false,
          score,
          description: quiz.description || 'Testez vos connaissances.',
        };

        setModules(prev => {
          const hasQuizModule = prev.some(mod => mod.type === 'quiz');
          if (hasQuizModule) {
            return prev.map(mod => {
              if (mod.type === 'quiz') {
                return { ...mod, quizId: quiz.id, locked: false, completed: passed, score };
              }
              return mod;
            });
          }

          return [...prev, quizModule];
        });

        if (!activeModule) setActiveModule(quizModule);
      }
    } catch {
      console.log('Quiz non disponibles');
    }
  };

  const loadResources = async (formationId, token) => {
    try {
      const res = await fetch(`${API_URL}/formations/${formationId}/resources`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const enrichedResources = data.data.map((resource) => ({
          ...resource,
          url: getMediaUrl(resource),
        }));
        setResources(enrichedResources);

        const resourceModule = {
          id: `resource-${formationId}`,
          title: 'Ressources',
          type: 'resource',
          completed: false,
          locked: enrichedResources.length === 0,
          description: 'Consultez les ressources de la formation.',
        };

        setModules(prev => {
          const hasResourceModule = prev.some(mod => mod.type === 'resource');
          if (hasResourceModule) return prev;
          return [...prev, resourceModule];
        });
      }
    } catch {
      console.log('Resources non disponibles');
    }
  };

  // Vérifier si l'utilisateur peut terminer le module
  const canCompleteModule = () => {
    if (!activeModule) return false;
    if (activeModule.completed) return false;

    // Pour les vidéos : avoir regardé au moins 90% de la durée
    if (activeModule.type === 'video') {
      const required = activeModule.timeRequired || parseDurationToSeconds(activeModule.duration);
      return timeSpent >= required * 0.9;
    }

    // Pour les documents : avoir passé le temps minimum
    if (['document', 'text', 'pdf', 'presentation'].includes(activeModule.type)) {
      const required = activeModule.timeRequired || 300;
      return timeSpent >= required * 0.8;
    }

    // Pour les quiz : doit être réussi
    if (activeModule.type === 'quiz') {
      return activeModule.completed;
    }

    // Pour les ressources et autres
    return timeSpent >= 60;
  };

  // Peut passer au module suivant ?
  const canProceedToNext = () => {
    if (!activeModule) return false;
    return activeModule.completed;
  };

  // Marquer le module comme terminé
  const completeModule = async () => {
    if (!canCompleteModule()) {
      const remaining = getRemainingTime();
      toast.warning(`Encore ${remaining} avant de pouvoir terminer ce module`);
      return;
    }

    try {
      // Sauvegarder la progression finale
      await saveProgress();

      // Mettre à jour localement
      setModules(prev => {
        const updated = prev.map(m => {
          if (m.id === activeModule.id) return { ...m, completed: true };
          // Déverrouiller le module suivant
          const currentIndex = prev.findIndex(mod => mod.id === activeModule.id);
          if (currentIndex < prev.length - 1 && m.id === prev[currentIndex + 1].id) {
            return { ...m, locked: false };
          }
          return m;
        });

        updateProgress(updated);
        return updated;
      });

      toast.success('✅ Module terminé !');

      // Passer automatiquement au module suivant
      const currentIndex = modules.findIndex(m => m.id === activeModule.id);
      if (currentIndex < modules.length - 1) {
        setTimeout(() => {
          setActiveModule(modules[currentIndex + 1]);
          setTimeSpent(0);
        }, 1000);
      }
    } catch {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const getRemainingTime = () => {
    if (!activeModule) return '0s';

    let required = activeModule.timeRequired || parseDurationToSeconds(activeModule.duration);
    if (activeModule.type === 'video') required = required * 0.9;
    else required = required * 0.8;

    const remaining = Math.max(0, required - timeSpent);
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;

    if (mins > 0) return `${mins}min ${secs}s`;
    return `${secs}s`;
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const updateProgress = (mods) => {
    const completed = mods.filter(m => m.completed).length;
    setProgress(mods.length > 0 ? Math.round((completed / mods.length) * 100) : 0);
  };

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadAllData();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
    };
  }, [slug, user]);

  // Timer pour le suivi du temps
  useEffect(() => {
    if (activeModule) {
      // Vérifier si le module est déjà complété et bloquer le timer et la sauvegarde si c'est le cas
      const isAlreadyCompleted = activeModule.completed || moduleProgress[activeModule.id]?.completed;

      if (isAlreadyCompleted) {
        // Module déjà terminé : pas de timer, pas de sauvegarde
        setTimeSpent(0);
        if (timerRef.current) clearInterval(timerRef.current);
        if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
        return;
      }

      // Réinitialiser le timer pour le nouveau module
      setTimeSpent(moduleProgress[activeModule.id]?.time_spent || 0);

      // Démarrer le compteur
      timerRef.current = setInterval(() => {
        setTimeSpent(prev => prev + 1);
      }, 1000);

      // Sauvegarder la progression toutes les 30 secondes
      saveIntervalRef.current = setInterval(() => {
        saveProgress();
      }, 30000);

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (saveIntervalRef.current) clearInterval(saveIntervalRef.current);
        // Sauvegarder une dernière fois quand on quitte le module (seulement si pas complété)
        if (!isAlreadyCompleted) {
          saveProgress();
        }
      };
    }
  }, [activeModule?.id]);

  if (loading) return <LoadingSpinner />;
  if (!formation) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <AcademicCapIcon className="h-24 w-24 text-gray-300 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-900">Formation non trouvée</h2>
        <Link to="/apprenant" className="text-[#009FFF] hover:underline mt-4 inline-block">Retour</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-40 h-16">
        <div className="flex items-center justify-between h-full px-4 lg:px-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => navigate('/apprenant')} className="text-gray-600 hover:text-gray-900">
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <button onClick={() => setShowSidebar(!showSidebar)} className="lg:hidden text-gray-600">
              <BookOpenIcon className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900 truncate max-w-md">{formation.title}</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden sm:block">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }} />
              </div>
            </div>
            <span className="text-sm font-semibold text-[#009FFF]">{progress}%</span>
          </div>
        </div>
      </div>

      <div className="flex pt-16">
        {/* Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              className="fixed lg:relative z-30 w-80 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] overflow-y-auto flex-shrink-0">
              <div className="p-4 border-b border-gray-200 sticky top-0 bg-white z-10">
                <h2 className="font-bold text-gray-900 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>📚 Modules</h2>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] h-2 rounded-full" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-2">{modules.filter(m => m.completed).length}/{modules.length} modules</p>
              </div>
              <nav className="p-2 space-y-1">
                {modules.map((module) => {
                  const ModuleIcon = getModuleIcon(module.type);
                  const isActive = activeModule?.id === module.id;

                  return (
                    <button key={module.id}
                      onClick={() => !module.locked && setActiveModule(module)}
                      disabled={module.locked}
                      className={`w-full flex items-start p-3 rounded-xl transition-all text-left ${
                        isActive ? 'bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white shadow-lg' :
                        module.locked ? 'bg-gray-50 text-gray-400 cursor-not-allowed' :
                        'hover:bg-gray-100 text-gray-700'
                      }`}>
                      <div className={`p-1.5 rounded-lg mr-3 flex-shrink-0 ${isActive ? 'bg-white/20' : getModuleColor(module.type)}`}>
                        {module.completed ? <CheckCircleIcon className="h-4 w-4 text-green-500" /> :
                         module.locked ? <LockClosedIcon className="h-4 w-4" /> :
                         <ModuleIcon className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs opacity-70 font-medium capitalize">{module.type.replace('_', ' ')}</span>
                          <span className="text-xs opacity-70">{module.duration}</span>
                        </div>
                        <p className="font-medium text-sm mt-0.5 truncate">{module.title}</p>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto h-[calc(100vh-4rem)]">
          <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            {activeModule ? (
              <motion.div key={activeModule.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

                {/* En-tête */}
                <div className="mb-8">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getModuleColor(activeModule.type)}`}>
                      {activeModule.type.replace('_', ' ')}
                    </span>
                    <span className="flex items-center text-sm text-gray-500">
                      <ClockIcon className="h-4 w-4 mr-1" /> {formatTime(timeSpent)} / {activeModule.duration}
                    </span>
                    {activeModule.completed && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">✓ Terminé</span>
                    )}
                  </div>
                  <h2 className="text-2xl lg:text-3xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    {activeModule.title}
                  </h2>
                  {activeModule.description && <p className="text-gray-600 mt-2">{activeModule.description}</p>}

                  {/* Barre de temps pour ce module */}
                  <div className="mt-4 bg-white rounded-xl p-3 flex items-center space-x-3">
                    <ClockIcon className="h-5 w-5 text-gray-400" />
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all ${timeSpent >= (activeModule.timeRequired || 900) * 0.8 ? 'bg-green-500' : 'bg-[#009FFF]'}`}
                        style={{ width: `${Math.min(100, (timeSpent / (activeModule.timeRequired || 900)) * 100)}%` }} />
                    </div>
                    <span className="text-xs text-gray-500">{canCompleteModule() ? '✅' : '⏳'} {getRemainingTime()}</span>
                  </div>
                </div>

                {/* Contenu */}
                <div className="space-y-6">
                  {/* Module Vidéo */}
                  {activeModule.type === 'video' && (
                    <div className="space-y-4">
                      <div className="bg-black rounded-2xl overflow-hidden shadow-xl">
                        <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
                          {(activeModule.videoUrl || activeModule.url) ? (
                            <video src={activeModule.videoUrl || activeModule.url} className="w-full h-full" controls
                              onTimeUpdate={(e) => setTimeSpent(Math.floor(e.target.currentTime))}
                              onLoadedMetadata={(e) => setTimeSpent(Math.floor(e.target.duration))}
                              onEnded={() => {}} />
                          ) : (
                            <div className="text-center text-white p-8">
                              <VideoCameraIcon className="h-20 w-20 mx-auto mb-4 opacity-50" />
                              <p className="text-xl font-semibold">{activeModule.title}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Module Document */}
                  {(activeModule.type === 'document' || activeModule.type === 'text') && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8">
                      <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
                        {activeModule.content?.text || activeModule.description || 'Contenu du module'}
                      </div>
                      {activeModule.url && (
                        <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                          <a href={activeModule.url} target="_blank" rel="noreferrer" className="text-[#009FFF] font-semibold hover:underline">
                            Télécharger le document
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Module Quiz */}
                  {activeModule.type === 'quiz' && (
                    activeModule.completed ? (
                      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">Quiz déjà réussi</h3>
                        <p className="text-gray-600 mb-4">Vous avez déjà validé ce quiz avec un score de <span className="font-semibold">{activeModule.score ?? 'N/A'}%</span>.</p>
                        <div className="flex justify-center gap-4">
                          <button onClick={() => {
                            const idx = modules.findIndex(m => m.id === activeModule.id);
                            if (idx < modules.length - 1 && !modules[idx + 1]?.locked) {
                              setActiveModule(modules[idx + 1]);
                              setTimeSpent(0);
                            }
                          }}
                            className="px-6 py-3 bg-[#022B3F] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                            Suivant
                          </button>
                          <button onClick={() => loadResources(formation.id, localStorage.getItem('token'))}
                            className="px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                            Voir les ressources
                          </button>
                        </div>
                      </div>
                    ) : (
                      <QuizPlayer quizId={activeModule.quizId} formationId={formation.id}
                        onComplete={(result) => {
                          if (result.passed) {
                            setModules(prev => prev.map(m => m.id === activeModule.id ? { ...m, completed: true } : m));
                            toast.success('Quiz réussi !');
                          }
                        }} />
                    )
                  )}

                  {/* Module Ressources */}
                  {activeModule.type === 'resource' && (
                    <div className="bg-white rounded-2xl shadow-lg p-6 lg:p-8">
                      <h3 className="text-xl font-bold text-gray-900 mb-6">📁 Ressources</h3>
                      {resources.length > 0 ? (
                        <div className="space-y-3">
                          {resources.map((res, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                              onClick={() => res.url && window.open(res.url, '_blank')}>
                              <div className="flex items-center space-x-3">
                                <DocumentTextIcon className="h-8 w-8 text-red-500" />
                                <div>
                                  <p className="font-semibold text-gray-900">{res.title || res.file_name}</p>
                                  <p className="text-sm text-gray-500">{res.file_size}</p>
                                </div>
                              </div>
                              <CloudArrowDownIcon className="h-5 w-5 text-[#009FFF]" />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-8">Aucune ressource</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-200">
                  <button onClick={() => {
                    const idx = modules.findIndex(m => m.id === activeModule.id);
                    if (idx > 0) setActiveModule(modules[idx - 1]);
                  }} disabled={modules.findIndex(m => m.id === activeModule.id) === 0}
                    className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-30">
                    <ChevronLeftIcon className="h-5 w-5 mr-1" /> Précédent
                  </button>

                  {/* Bouton "Marquer comme terminé" - visible seulement quand le temps requis est atteint */}
                  {!activeModule.completed && canCompleteModule() && (
                    <button onClick={completeModule}
                      className="flex items-center px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 transition-all shadow-lg animate-pulse">
                      <CheckCircleIcon className="h-5 w-5 mr-2" /> Marquer comme terminé
                    </button>
                  )}

                  {/* Message si pas encore éligible */}
                  {!activeModule.completed && !canCompleteModule() && (
                    <span className="text-sm text-gray-400 flex items-center">
                      <ClockIcon className="h-4 w-4 mr-1" /> Encore {getRemainingTime()} avant de pouvoir terminer
                    </span>
                  )}

                  <button onClick={() => {
                    if (!canProceedToNext() && !activeModule.completed) {
                      toast.warning('Terminez ce module avant de continuer');
                      return;
                    }
                    const idx = modules.findIndex(m => m.id === activeModule.id);
                    if (idx < modules.length - 1 && !modules[idx + 1].locked) {
                      setActiveModule(modules[idx + 1]);
                      setTimeSpent(0);
                    }
                  }} disabled={modules.findIndex(m => m.id === activeModule.id) >= modules.length - 1 ||
                            modules[modules.findIndex(m => m.id === activeModule.id) + 1]?.locked}
                    className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-30">
                    Suivant <ChevronRightIcon className="h-5 w-5 ml-1" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[60vh]">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-lg">
                   <div className="w-24 h-24 bg-gradient-to-br from-[#022B3F] to-[#009FFF] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                     <AcademicCapIcon className="h-12 w-12 text-white" />
                   </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>{formation.title}</h2>
                  <p className="text-gray-500 mb-8">{formation.category} • {formation.duration}</p>
                  <button onClick={() => {
                    const first = modules.find(m => !m.locked && !m.completed);
                    if (first) setActiveModule(first);
                  }} className="px-8 py-4 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all">
                    <PlayCircleIcon className="h-6 w-6 inline mr-2" />
                    {progress > 0 ? 'Continuer' : 'Commencer'}
                  </button>
                </motion.div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default FormationLearningPage;
