import { ClockIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
});

const QuizTaker = ({ moduleId, onComplete }) => {
  const [session, setSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    startQuiz();
  }, []);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      }), 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  const startQuiz = async () => {
    try {
      const res = await fetch(`${API_URL}/quiz/start`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ module_id: moduleId }),
      });
      const data = await res.json();
      if (data.success) {
        setSession(data.data.session);
        loadQuestions(data.data.session.id);
      }
    } catch (error) {
      toast.error('Erreur de démarrage du quiz');
      setLoading(false);
    }
  };

  const loadQuestions = async (sessionId) => {
    try {
      const res = await fetch(`${API_URL}/quiz/${sessionId}/questions`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setQuestions(data.data);
        setLoading(false);
      }
    } catch (error) {
      toast.error('Erreur de chargement');
      setLoading(false);
    }
  };

  const submitAnswer = async (questionId, answerId) => {
    if (answers[questionId] !== undefined) return;

    setAnswers(prev => ({ ...prev, [questionId]: answerId }));

    try {
      const res = await fetch(`${API_URL}/quiz/submit-answer`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          session_id: session.id,
          question_id: questionId,
          answer_id: answerId,
        }),
      });
      const data = await res.json();
      return data.data;
    } catch (error) {
      console.error('Submit error:', error);
    }
  };

  const handleAnswer = async (questionId, answerId) => {
    const result = await submitAnswer(questionId, answerId);
    // Passer à la question suivante après 1 seconde
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }, 800);
  };

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/quiz/${session.id}/finish`, {
        method: 'POST',
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
        setFinished(true);
        if (onComplete) onComplete(data.data);
      }
    } catch (error) {
      toast.error('Erreur lors de la finalisation');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Chargement du quiz...</div>;
  }

  if (finished && results) {
    return (
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
        className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="text-6xl mb-4">{results.passed ? '🎉' : '📚'}</div>
        <h2 className="text-2xl font-bold mb-4">Quiz terminé !</h2>
        <div className="text-5xl font-bold text-[#009FFF] mb-2">{results.percentage}%</div>
        <p className="text-gray-600 mb-6">
          {results.correct_answers} / {results.total_questions} bonnes réponses
        </p>
        <div className="space-y-2 mb-6">
          <p className="text-sm text-gray-500">Score : {results.score} / {results.max_score} points</p>
          <p className="text-sm text-gray-500">Temps : {Math.floor(results.time_spent / 60)} min {results.time_spent % 60} sec</p>
        </div>
        {results.passed ? (
          <p className="text-green-600 font-semibold">✅ Module validé !</p>
        ) : (
          <p className="text-orange-600">Vous pouvez réessayer pour améliorer votre score.</p>
        )}
      </motion.div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progression */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Question {currentIndex + 1} / {questions.length}</span>
          {timeLeft > 0 && (
            <span className="flex items-center">
              <ClockIcon className="h-4 w-4 mr-1" /> {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </span>
          )}
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full">
          <div className="h-2 bg-[#009FFF] rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <motion.div key={currentQuestion.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center space-x-2 mb-6">
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
              {currentQuestion.points} point(s)
            </span>
          </div>

          <h3 className="text-xl font-bold text-gray-900 mb-6">{currentQuestion.question}</h3>

          <div className="space-y-3">
            {currentQuestion.answers?.map((answer) => {
              const isSelected = answers[currentQuestion.id] === answer.id;
              return (
                <button
                  key={answer.id}
                  onClick={() => handleAnswer(currentQuestion.id, answer.id)}
                  disabled={answers[currentQuestion.id] !== undefined}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    isSelected
                      ? 'border-[#009FFF] bg-blue-50'
                      : answers[currentQuestion.id] !== undefined
                      ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                      : 'border-gray-200 hover:border-[#009FFF] hover:bg-gray-50'
                  }`}
                >
                  {answer.answer}
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2 text-gray-600 disabled:opacity-30"
            >
              ← Précédent
            </button>

            {currentIndex === questions.length - 1 && (
              <button
                onClick={handleFinish}
                disabled={submitting}
                className="px-6 py-2.5 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600"
              >
                {submitting ? 'Finalisation...' : 'Terminer le quiz'}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default QuizTaker;
