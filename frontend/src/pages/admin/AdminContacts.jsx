import {
  CheckCircleIcon,
  ClockIcon,
  EnvelopeIcon, EnvelopeOpenIcon,
  PhoneIcon,
  TrashIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const AdminContacts = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [note, setNote] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/contacts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      // CORRECTION : s'assurer que messages est toujours un tableau
      const messagesData = data?.data || data || [];
      setMessages(Array.isArray(messagesData) ? messagesData : []);
    } catch (error) {
      console.error('Error:', error);
      setMessages([]); // En cas d'erreur, tableau vide
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/contacts/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
      if (selectedMessage?.id === id) {
        setSelectedMessage(prev => ({ ...prev, is_read: 1 }));
      }
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce message ?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/contacts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
      toast.success('Message supprimé');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const saveNote = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/contacts/${id}/notes`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ notes: note }),
      });
      toast.success('Note sauvegardée');
    } catch (error) {
      toast.error('Erreur');
    }
  };

  const filteredMessages = messages.filter(m => {
    if (filter === 'unread') return !m.is_read;
    if (filter === 'read') return m.is_read;
    return true;
  });

  const unreadCount = messages.filter(m => !m.is_read).length;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
            📬 Messages
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {unreadCount} message{unreadCount > 1 ? 's' : ''} non lu{unreadCount > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-2">
        {[
          { value: 'all', label: 'Tous', count: messages.length },
          { value: 'unread', label: 'Non lus', count: unreadCount, color: 'text-orange-600 bg-orange-50' },
          { value: 'read', label: 'Lus', count: messages.length - unreadCount, color: 'text-green-600 bg-green-50' },
        ].map((f) => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.value
                ? 'text-white shadow-lg'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
            style={filter === f.value ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}>
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {/* Liste des messages */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Colonne de gauche : liste */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
          <div className="p-4 border-b border-gray-100" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
            <h3 className="text-white font-semibold">Messages</h3>
          </div>
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {filteredMessages.length > 0 ? (
              filteredMessages.map((msg) => (
                <motion.button
                  key={msg.id}
                  whileHover={{ backgroundColor: '#f9fafb' }}
                  onClick={() => {
                    setSelectedMessage(msg);
                    setNote(msg.notes || '');
                    if (!msg.is_read) markAsRead(msg.id);
                  }}
                  className={`w-full text-left p-4 transition-colors ${
                    selectedMessage?.id === msg.id ? 'bg-blue-50 border-l-4 border-[#009FFF]' : ''
                  } ${!msg.is_read ? 'font-semibold' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        {!msg.is_read && <span className="w-2 h-2 bg-[#009FFF] rounded-full flex-shrink-0" />}
                        <p className="text-sm truncate">{msg.name}</p>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{msg.subject || 'Sans sujet'}</p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                      {new Date(msg.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </motion.button>
              ))
            ) : (
              <div className="text-center py-12">
                <EnvelopeIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Aucun message</p>
              </div>
            )}
          </div>
        </div>

        {/* Colonne de droite : détail */}
        <div className="lg:col-span-2">
          {selectedMessage ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">

              {/* En-tête du message */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedMessage.subject || 'Sans sujet'}</h3>
                  <div className="flex items-center space-x-3 mt-2 text-sm text-gray-500">
                    <span className="flex items-center"><UserIcon className="h-4 w-4 mr-1" />{selectedMessage.name}</span>
                    <span className="flex items-center"><EnvelopeIcon className="h-4 w-4 mr-1" />{selectedMessage.email}</span>
                    {selectedMessage.phone && (
                      <span className="flex items-center"><PhoneIcon className="h-4 w-4 mr-1" />{selectedMessage.phone}</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    <ClockIcon className="h-3 w-3 inline mr-1" />
                    {new Date(selectedMessage.created_at).toLocaleString('fr-FR')}
                  </p>
                </div>
                <div className="flex space-x-1">
                  <button onClick={() => handleDelete(selectedMessage.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Contenu du message */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <p className="text-gray-700 whitespace-pre-line">{selectedMessage.message}</p>
              </div>

              {/* Notes internes */}
              <div className="border-t border-gray-200 pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes internes</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Ajouter une note interne..."
                  className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:border-[#009FFF] outline-none resize-none"
                />
                <button onClick={() => saveNote(selectedMessage.id)}
                  className="mt-2 px-4 py-2 text-white rounded-lg text-sm"
                  style={{ background: '#022B3F' }}>
                  Sauvegarder la note
                </button>
              </div>

              {/* Statut */}
              <div className="mt-4 flex items-center space-x-2">
                {selectedMessage.is_read ? (
                  <span className="flex items-center text-green-600 text-sm"><CheckCircleIcon className="h-4 w-4 mr-1" /> Lu</span>
                ) : (
                  <button onClick={() => markAsRead(selectedMessage.id)}
                    className="flex items-center text-[#009FFF] text-sm hover:underline">
                    <EnvelopeOpenIcon className="h-4 w-4 mr-1" /> Marquer comme lu
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100 h-full flex items-center justify-center">
              <div>
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                  <EnvelopeIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
                </motion.div>
                <h3 className="text-lg font-semibold text-gray-500">Sélectionnez un message</h3>
                <p className="text-gray-400 text-sm mt-1">Cliquez sur un message pour le lire</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminContacts;
