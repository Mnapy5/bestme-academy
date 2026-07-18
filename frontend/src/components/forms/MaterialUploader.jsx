import {
  CloudArrowUpIcon,
  DocumentIcon,
  DocumentPlusIcon,
  DocumentTextIcon, FilmIcon, GlobeAltIcon, PaperClipIcon,
  TrashIcon,
  VideoCameraIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
});

const MaterialUploader = ({ formationId, modules = [], onSuccess }) => {
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'document',
    module_id: '',
    file: null,
    url: '',
  });

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setForm({ ...form, file: acceptedFiles[0] });
    }
  }, [form]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
    accept: form.type === 'video'
      ? { 'video/*': ['.mp4', '.webm', '.ogg'] }
      : form.type === 'document'
      ? { 'application/*': ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx'] }
      : { '*/*': [] },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error('Le titre est requis');
      return;
    }

    if (form.type !== 'link' && !form.file) {
      toast.error('Veuillez sélectionner un fichier');
      return;
    }

    if (form.type === 'link' && !form.url.trim()) {
      toast.error('Veuillez entrer une URL');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      let filePath = form.url || '';

      // Upload du fichier si présent
      if (form.file) {
        const formData = new FormData();
        formData.append('file', form.file);
        formData.append('type', 'material');

        const uploadRes = await fetch(`${API_URL}/upload`, {
          method: 'POST',
          headers: getHeaders(),
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadData.success) throw new Error('Échec de l\'upload');

        filePath = uploadData.data.path;
        setProgress(50);
      }

      // Créer le support
      const materialData = {
        formation_id: formationId,
        module_id: form.module_id || null,
        title: form.title,
        description: form.description,
        type: form.type,
        file_path: filePath,
      };

      const res = await fetch(`${API_URL}/formateur/materials`, {
        method: 'POST',
        headers: { ...getHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(materialData),
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      setProgress(100);
      toast.success('Support ajouté avec succès !');

      // Réinitialiser
      setForm({ title: '', description: '', type: 'document', module_id: '', file: null, url: '' });
      setShowForm(false);

      if (onSuccess) onSuccess();

    } catch (error) {
      toast.error(error.message || 'Erreur lors de l\'ajout');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const materialTypes = [
    { value: 'document', label: 'Document', icon: DocumentTextIcon, accept: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx' },
    { value: 'video', label: 'Vidéo', icon: VideoCameraIcon, accept: '.mp4,.webm,.ogg,.avi' },
    { value: 'link', label: 'Lien URL', icon: GlobeAltIcon, accept: '' },
    { value: 'file', label: 'Autre fichier', icon: PaperClipIcon, accept: '*' },
  ];

  const getFileSize = (file) => {
    if (!file) return '';
    const size = file.size;
    if (size < 1024) return `${size} o`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} Ko`;
    return `${(size / (1024 * 1024)).toFixed(1)} Mo`;
  };

  return (
    <div>
      {/* Bouton d'ajout */}
      <button
        onClick={() => setShowForm(true)}
        className="flex items-center px-4 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all"
      >
        <DocumentPlusIcon className="h-5 w-5 mr-2" />
        Ajouter un support
      </button>

      {/* Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-gray-200">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Ajouter un support de cours</h3>
                  <p className="text-sm text-gray-500 mt-1">Document, vidéo, lien ou autre fichier</p>
                </div>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              {/* Formulaire */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Type de support */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Type de support</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {materialTypes.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setForm({ ...form, type: type.value, file: null, url: '' })}
                        className={`flex flex-col items-center p-4 rounded-xl border-2 transition-all ${
                          form.type === type.value
                            ? 'border-[#009FFF] bg-blue-50 text-[#009FFF]'
                            : 'border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        <type.icon className="h-8 w-8 mb-2" />
                        <span className="text-xs font-medium">{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Titre */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Titre du support *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Ex: Slides du module 1 - Introduction"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#009FFF] focus:border-transparent outline-none"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description (optionnelle)</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Décrivez brièvement ce support..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#009FFF] focus:border-transparent outline-none resize-none"
                    rows="3"
                  />
                </div>

                {/* Module associé */}
                {modules.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Module associé (optionnel)</label>
                    <select
                      value={form.module_id}
                      onChange={(e) => setForm({ ...form, module_id: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#009FFF] outline-none"
                    >
                      <option value="">Aucun module spécifique</option>
                      {modules.map((mod) => (
                        <option key={mod.id} value={mod.id}>{mod.title}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Upload fichier ou lien */}
                {form.type === 'link' ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">URL du lien *</label>
                    <div className="flex items-center space-x-2">
                      <GlobeAltIcon className="h-5 w-5 text-gray-400" />
                      <input
                        type="url"
                        value={form.url}
                        onChange={(e) => setForm({ ...form, url: e.target.value })}
                        placeholder="https://..."
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#009FFF] outline-none"
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fichier *</label>
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                        isDragActive
                          ? 'border-[#009FFF] bg-blue-50'
                          : form.file
                          ? 'border-green-400 bg-green-50'
                          : 'border-gray-300 hover:border-[#009FFF] hover:bg-gray-50'
                      }`}
                    >
                      <input {...getInputProps()} />

                      {form.file ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-center space-x-2">
                            {form.type === 'video' ? (
                              <FilmIcon className="h-10 w-10 text-blue-500" />
                            ) : (
                              <DocumentIcon className="h-10 w-10 text-blue-500" />
                            )}
                            <div className="text-left">
                              <p className="font-medium text-gray-900">{form.file.name}</p>
                              <p className="text-sm text-gray-500">{getFileSize(form.file)}</p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setForm({ ...form, file: null }); }}
                              className="p-1 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto" />
                          <div>
                            <p className="font-medium text-gray-700">
                              {isDragActive ? 'Déposez le fichier ici...' : 'Glissez-déposez ou cliquez pour sélectionner'}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                              {form.type === 'video' ? 'MP4, WebM, OGG (max 50 Mo)' : 'PDF, DOC, PPT, XLS (max 10 Mo)'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Barre de progression */}
                {uploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Téléversement en cours...</span>
                      <span className="text-[#009FFF] font-medium">{progress}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-gradient-to-r from-[#022B3F] to-[#009FFF]"
                      />
                    </div>
                  </div>
                )}

                {/* Boutons */}
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-6 py-2.5 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center"
                  >
                    {uploading ? (
                      <>
                        <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Ajout en cours...
                      </>
                    ) : (
                      <>
                        <CloudArrowUpIcon className="h-5 w-5 mr-2" />
                        Ajouter le support
                      </>
                    )}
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

export default MaterialUploader;
