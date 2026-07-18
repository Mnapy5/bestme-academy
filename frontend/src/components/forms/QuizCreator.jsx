import {
  CheckCircleIcon,
  ClockIcon,
  PencilIcon,
  PlusIcon, TrashIcon,
  XCircleIcon, XMarkIcon
} from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
});

const QuizCreator = ({ moduleId, moduleTitle, onClose }) => {
  const [questions, setQuestions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    question: '',
    type: 'multiple',
    points: 1,
    duration_seconds: 0,
    explanation: '',
    answers: [
      { answer: '', is_correct: false },
      { answer: '', is_correct: false },
      { answer: '', is_correct: false },
      { answer: '', is_correct: false },
    ],
  });

  const resetForm = () => {
    setForm({
      question: '',
      type: 'multiple',
      points: 1,
      duration_seconds: 0,
      explanation: '',
      answers: [
        { answer: '', is_correct: false },
        { answer: '', is_correct: false },
        { answer: '', is_correct: false },
        { answer: '', is_correct: false },
      ],
    });
    setEditingId(null);
    setShowForm(false);
  };

  const addAnswer = () => {
    if (form.answers.length < 8) {
      setForm({ ...form, answers: [...form.answers, { answer: '', is_correct: false }] });
    }
  };

  const removeAnswer = (index) => {
    if (form.answers.length > 2) {
      setForm({ ...form, answers: form.answers.filter((_, i) => i !== index) });
    }
  };

  const updateAnswer = (index, field, value) => {
    const newAnswers = [...form.answers];
    if (field === 'is_correct' && form.type === 'single') {
      // Pour choix unique, désélectionner les autres
      newAnswers.forEach((a, i) => a.is_correct = i === index);
    } else {
      newAnswers[index][field] = value;
    }
    setForm({ ...form, answers: newAnswers });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!form.question.trim()) { toast.error('La question est requise'); return; }
    if (form.answers.filter(a => a.answer.trim()).length < 2) {
      toast.error('Au moins 2 réponses sont requises'); return;
    }
    if (!form.answers.some(a => a.is_correct)) {
      toast.error('Sélectionnez au moins une réponse correcte'); return;
    }

    setLoading(true);
    try {
      const url = editingId
        ? `${API_URL}/formateur/questions/${editingId}`
        : `${API_URL}/formateur/modules/${moduleId}/questions`;

      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          ...form,
          answers: form.answers.filter(a => a.answer.trim()),
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(editingId ? 'Question mise à jour !' : 'Question créée !');
        resetForm();
        // Recharger les questions
        loadQuestions();
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadQuestions = async () => {
    try {
      const res = await fetch(`${API_URL}/formateur/modules/${moduleId}/questions`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) setQuestions(data.data);
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  };

  const deleteQuestion = async (id) => {
    if (!confirm('Supprimer cette question ?')) return;
    try {
      await fetch(`${API_URL}/formateur/questions/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      toast.success('Question supprimée');
      loadQuestions();
    } catch (error) {
      toast.error('Erreur de suppression');
    }
  };

  const editQuestion = (q) => {
    setForm({
      question: q.question,
      type: q.type,
      points: q.points,
      duration_seconds: q.duration_seconds || 0,
      explanation: q.explanation || '',
      answers: q.answers || [],
    });
    setEditingId(q.id);
    setShowForm(true);
  };

  // Charger les questions au montage
  useState(() => { loadQuestions(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-900">
          Quiz : {moduleTitle}
        </h3>
        <div className="flex space-x-2">
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center px-4 py-2 bg-[#022B3F] text-white rounded-xl text-sm"
          >
            <PlusIcon className="h-4 w-4 mr-1" /> Ajouter une question
          </button>
        </div>
      </div>

      {/* Liste des questions */}
      <div className="space-y-3">
        {questions.map((q, i) => (
          <div key={q.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="w-6 h-6 bg-[#022B3F] text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                    {q.type === 'multiple' ? 'Choix multiples' : q.type === 'single' ? 'Choix unique' : 'Vrai/Faux'}
                  </span>
                  <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs">
                    {q.points} point(s)
                  </span>
                  {q.duration_seconds > 0 && (
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs flex items-center">
                      <ClockIcon className="h-3 w-3 mr-1" />{q.duration_seconds}s
                    </span>
                  )}
                </div>
                <p className="font-medium text-gray-900">{q.question}</p>
                <div className="mt-2 space-y-1">
                  {q.answers?.map((a) => (
                    <div key={a.id} className="flex items-center text-sm">
                      {a.is_correct ? (
                        <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                      ) : (
                        <XCircleIcon className="h-4 w-4 text-gray-300 mr-2" />
                      )}
                      <span className={a.is_correct ? 'text-green-700 font-medium' : 'text-gray-600'}>
                        {a.answer}
                      </span>
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <p className="text-xs text-gray-500 mt-2 italic">💡 {q.explanation}</p>
                )}
              </div>
              <div className="flex space-x-1 ml-4">
                <button onClick={() => editQuestion(q)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded">
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button onClick={() => deleteQuestion(q.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal création/édition */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b flex justify-between items-center">
                <h3 className="text-xl font-bold">{editingId ? 'Modifier' : 'Nouvelle'} question</h3>
                <button onClick={resetForm}><XMarkIcon className="h-5 w-5" /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Question *</label>
                  <textarea
                    value={form.question}
                    onChange={e => setForm({...form, question: e.target.value})}
                    className="w-full p-3 border rounded-xl" rows="3" required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Type</label>
                    <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
                      className="w-full p-3 border rounded-xl">
                      <option value="multiple">Choix multiples</option>
                      <option value="single">Choix unique</option>
                      <option value="true_false">Vrai/Faux</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Points</label>
                    <input type="number" value={form.points} min="1" max="100"
                      onChange={e => setForm({...form, points: parseInt(e.target.value) || 1})}
                      className="w-full p-3 border rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Temps (secondes)</label>
                    <input type="number" value={form.duration_seconds} min="0"
                      onChange={e => setForm({...form, duration_seconds: parseInt(e.target.value) || 0})}
                      className="w-full p-3 border rounded-xl" placeholder="0 = illimité" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Explication (optionnelle)</label>
                  <textarea
                    value={form.explanation}
                    onChange={e => setForm({...form, explanation: e.target.value})}
                    className="w-full p-3 border rounded-xl" rows="2"
                    placeholder="Affichée après la réponse..."
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium">Réponses *</label>
                    <button type="button" onClick={addAnswer}
                      className="text-xs text-[#009FFF] hover:underline">
                      + Ajouter une réponse
                    </button>
                  </div>
                  <div className="space-y-2">
                    {form.answers.map((answer, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => updateAnswer(i, 'is_correct', !answer.is_correct)}
                          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                            answer.is_correct ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          <CheckCircleIcon className="h-5 w-5" />
                        </button>
                        <input
                          type="text"
                          value={answer.answer}
                          onChange={e => updateAnswer(i, 'answer', e.target.value)}
                          className="flex-1 p-2.5 border rounded-lg text-sm"
                          placeholder={`Réponse ${i + 1}`}
                          required
                        />
                        {form.answers.length > 2 && (
                          <button type="button" onClick={() => removeAnswer(i)}
                            className="text-red-400 hover:text-red-600 p-1">
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button type="button" onClick={resetForm}
                    className="px-6 py-2.5 border rounded-xl">Annuler</button>
                  <button type="submit" disabled={loading}
                    className="px-6 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold">
                    {loading ? 'Enregistrement...' : editingId ? 'Mettre à jour' : 'Créer la question'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizCreator;
