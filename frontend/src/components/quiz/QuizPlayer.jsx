import { ArrowLeftIcon, ArrowRightIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const QuizPlayer = ({ quizId, formationId, onComplete }) => {
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [result, setResult] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    startQuiz();
  }, [quizId]);

  useEffect(() => {
    if (quiz?.time_limit && !quizFinished) {
      setTimeLeft(quiz.time_limit * 60);
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [quiz, quizFinished]);

  const startQuiz = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/quizzes/${quizId}/start`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (data.success) {
        setQuiz(data.data.quiz);
        setQuestions(data.data.questions);
        setAttemptId(data.data.attempt_id);
      }
    } catch (error) {
      toast.error('Erreur de chargement du quiz');
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = async (questionId, optionId = null, textAnswer = null) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId || textAnswer }));

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/quizzes/submit-answer`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attempt_id: attemptId,
          question_id: questionId,
          option_id: optionId,
          text_answer: textAnswer,
        }),
      });
    } catch (error) {
      console.error('Error saving answer:', error);
    }
  };

  const finishQuiz = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/quizzes/${attemptId}/finish`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        setResult(data.data);
        setQuizFinished(true);
        toast.success(data.data.message);
        if (onComplete) onComplete(data.data);
      }
    } catch (error) {
      toast.error('Erreur lors de la finalisation');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#009FFF] border-t-transparent" />
    </div>
  );

  if (quizFinished && result) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl p-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.3 }}>
          {result.passed ? (
            <CheckCircleIcon className="h-24 w-24 text-green-500 mx-auto mb-4" />
          ) : (
            <XCircleIcon className="h-24 w-24 text-red-500 mx-auto mb-4" />
          )}
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
          {result.passed ? 'Félicitations ! 🎉' : 'Continuez vos efforts ! 💪'}
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Votre score</p>
            <p className="text-3xl font-bold text-[#009FFF]">{result.score}%</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Score minimum</p>
            <p className="text-3xl font-bold text-gray-700">{result.passing_score}%</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Bonnes réponses</p>
            <p className="text-3xl font-bold text-green-600">{result.correct_answers}/{result.total_questions}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">Statut</p>
            <p className={`text-3xl font-bold ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
              {result.passed ? 'Réussi' : 'Échoué'}
            </p>
          </div>
        </div>
        <div className="flex gap-4 justify-center">
          {!result.passed && (
            <button onClick={() => { setQuizFinished(false); setResult(null); setCurrentQuestion(0); setAnswers({}); startQuiz(); }}
              className="px-6 py-3 bg-[#022B3F] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
              Réessayer
            </button>
          )}
          <button onClick={() => onComplete && onComplete(result)}
            className="px-6 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
            Continuer la formation
          </button>
        </div>
      </motion.div>
    );
  }

  const question = questions[currentQuestion];
  if (!question) return null;

  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Barre de progression */}
      <div className="bg-white rounded-2xl shadow-lg p-4 mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500">Question {currentQuestion + 1}/{questions.length}</span>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">{answeredCount}/{questions.length} répondues</span>
            {timeLeft !== null && (
              <span className={`flex items-center text-sm font-semibold ${timeLeft < 60 ? 'text-red-500' : 'text-gray-500'}`}>
                <ClockIcon className="h-4 w-4 mr-1" />
                {formatTime(timeLeft)}
              </span>
            )}
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div className="bg-gradient-to-r from-[#022B3F] to-[#009FFF] h-2 rounded-full"
            initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={currentQuestion} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
          className="bg-white rounded-2xl shadow-lg p-8">

          <div className="flex items-center justify-between mb-6">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
              {question.type === 'multiple_choice' ? 'QCM' : question.type === 'true_false' ? 'Vrai/Faux' : 'Réponse courte'}
            </span>
            <span className="text-sm text-gray-500">{question.points} point(s)</span>
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-8">{question.question}</h3>

          {question.type === 'short_answer' ? (
            <textarea
              value={answers[question.id] || ''}
              onChange={(e) => selectAnswer(question.id, null, e.target.value)}
              rows={4}
              placeholder="Votre réponse..."
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all resize-none"
            />
          ) : (
            <div className="space-y-3">
              {question.options?.map((option, index) => (
                <motion.button
                  key={option.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectAnswer(question.id, option.id)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    answers[question.id] === option.id
                      ? 'border-[#009FFF] bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-medium text-gray-700">
                    {String.fromCharCode(65 + index)}. {option.text}
                  </span>
                </motion.button>
              ))}
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            <button onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
              className="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-all flex items-center">
              <ArrowLeftIcon className="h-4 w-4 mr-2" /> Précédent
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button onClick={() => setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1))}
                className="px-6 py-3 bg-[#022B3F] text-white rounded-xl hover:shadow-lg transition-all flex items-center">
                Suivant <ArrowRightIcon className="h-4 w-4 ml-2" />
              </button>
            ) : (
              <button onClick={finishQuiz} disabled={submitting}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50">
                {submitting ? 'Finalisation...' : 'Terminer le quiz 🎯'}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default QuizPlayer;
