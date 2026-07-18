import {
  ArrowDownTrayIcon,
  DocumentIcon,
  DocumentTextIcon,
  FilmIcon,
  GlobeAltIcon, PaperClipIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const getHeaders = () => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
});

const MaterialList = ({ materials = [], onDelete, onRefresh }) => {

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce support ?')) return;
    try {
      const res = await fetch(`${API_URL}/formateur/materials/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      if (res.ok) {
        toast.success('Support supprimé');
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      toast.error('Erreur de suppression');
    }
  };

  const handleDownload = (filePath) => {
    if (filePath) {
      window.open(`${API_URL.replace('/api/v1', '')}/storage/${filePath}`, '_blank');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video': return { icon: FilmIcon, color: 'text-blue-500', bg: 'bg-blue-50' };
      case 'document': return { icon: DocumentTextIcon, color: 'text-orange-500', bg: 'bg-orange-50' };
      case 'link': return { icon: GlobeAltIcon, color: 'text-green-500', bg: 'bg-green-50' };
      case 'file': return { icon: PaperClipIcon, color: 'text-purple-500', bg: 'bg-purple-50' };
      default: return { icon: DocumentIcon, color: 'text-gray-500', bg: 'bg-gray-50' };
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'video': return 'Vidéo';
      case 'document': return 'Document';
      case 'link': return 'Lien';
      case 'file': return 'Fichier';
      default: return 'Autre';
    }
  };

  if (!materials || materials.length === 0) {
    return (
      <div className="text-center py-12">
        <DocumentIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">Aucun support de cours pour le moment</p>
        <p className="text-gray-400 text-sm mt-1">Ajoutez des documents, vidéos ou liens pour vos apprenants</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {materials.map((material) => {
        const { icon: TypeIcon, color, bg } = getTypeIcon(material.type);

        return (
          <motion.div
            key={material.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all"
          >
            {/* Type badge */}
            <div className="flex justify-between items-start mb-4">
              <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${bg} ${color}`}>
                <TypeIcon className="h-3.5 w-3.5 mr-1" />
                {getTypeLabel(material.type)}
              </span>
              <div className="flex space-x-1">
                {material.type !== 'link' && (
                  <button
                    onClick={() => handleDownload(material.file_path)}
                    className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Télécharger"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(material.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Supprimer"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Titre */}
            <h4 className="font-bold text-gray-900 mb-2 line-clamp-2">{material.title}</h4>

            {/* Description */}
            {material.description && (
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{material.description}</p>
            )}

            {/* Module associé */}
            {material.module_title && (
              <div className="flex items-center text-xs text-gray-400 mb-3">
                <DocumentTextIcon className="h-3 w-3 mr-1" />
                Module : {material.module_title}
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
              <span className="text-xs text-gray-400">
                {new Date(material.created_at).toLocaleDateString('fr-FR')}
              </span>
              {material.downloads_count > 0 && (
                <span className="text-xs text-gray-400">
                  {material.downloads_count} téléchargement(s)
                </span>
              )}
              {material.type === 'link' && (
                <a
                  href={material.file_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#009FFF] hover:underline flex items-center"
                >
                  <GlobeAltIcon className="h-3 w-3 mr-1" />
                  Ouvrir le lien
                </a>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default MaterialList;
