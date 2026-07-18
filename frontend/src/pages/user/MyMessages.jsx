import {
  ArrowLeftIcon,
  EnvelopeIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const MyMessages = () => {
  const { user } = useSelector((state) => state.auth);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [reply, setReply] = useState('');

  useEffect(() => {
    if (user) fetchMessages();
  }, [user]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/my-messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setMessages(data?.data || data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendReply = async (messageId) => {
    if (!reply.trim()) {
      toast.error('Écrivez une réponse');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/my-messages/${messageId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ message: reply }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Réponse envoyée !');
        setReply('');
        fetchMessages();
      }
    } catch (error) {
      toast.error('Erreur');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!user) return (
    <div className="min-h-screen bg-gray-50 pt-24 flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-4">Connectez-vous pour voir vos messages</h2>
        <Link to="/login" className="text-[#009FFF] hover:underline">Se connecter</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <Link to="/apprenant" className="inline-flex items-center text-gray-600 hover:text-[#009FFF] mb-8">
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Retour au tableau de bord
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
            💬 Mes Messages
          </h1>
          <p className="text-gray-500 mb-8">Historique de vos échanges avec l'équipe BestMe Academy</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Liste des messages */}
          <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
            <div className="p-4 text-white" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
              <h3 className="font-semibold">Conversations</h3>
            </div>
            <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
              {messages.length > 0 ? (
                messages.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => setSelectedMessage(msg)}
                    className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                      selectedMessage?.id === msg.id ? 'bg-blue-50 border-l-4 border-[#009FFF]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          {msg.unread_count > 0 && (
                            <span className="w-2 h-2 bg-[#009FFF] rounded-full flex-shrink-0" />
                          )}
                          <p className="font-medium text-sm truncate">{msg.subject || 'Sans sujet'}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 truncate">{msg.last_message}</p>
                      </div>
                      <span className="text-xs text-gray-400 ml-2">
                        {new Date(msg.updated_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-center py-12">
                  <EnvelopeIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Aucun message</p>
                  <Link to="/contact" className="text-[#009FFF] text-sm hover:underline mt-2 inline-block">
                    Contacter le support
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Détail de la conversation */}
          <div className="lg:col-span-2">
            {selectedMessage ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">

                <h3 className="text-xl font-bold text-gray-900 mb-4">{selectedMessage.subject || 'Sans sujet'}</h3>

                {/* Messages de la conversation */}
                <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto">
                  {selectedMessage.replies?.map((reply, i) => (
                    <div key={i} className={`flex ${reply.from_admin ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl ${
                        reply.from_admin
                          ? 'bg-gray-100 text-gray-700 rounded-tl-none'
                          : 'text-white rounded-tr-none'
                      }`}
                      style={!reply.from_admin ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}>
                        <p className="text-sm">{reply.message}</p>
                        <p className="text-xs mt-1 opacity-70">
                          {new Date(reply.created_at).toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Réponse */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Écrire une réponse..."
                      className="flex-1 p-3 border border-gray-200 rounded-xl focus:border-[#009FFF] outline-none"
                      onKeyPress={(e) => e.key === 'Enter' && sendReply(selectedMessage.id)}
                    />
                    <button
                      onClick={() => sendReply(selectedMessage.id)}
                      className="px-4 py-3 text-white rounded-xl"
                      style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                      <PaperAirplaneIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center h-full flex items-center justify-center">
                <div>
                  <EnvelopeIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Sélectionnez une conversation</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyMessages;
