import {
  AcademicCapIcon, CheckCircleIcon,
  DocumentArrowDownIcon,
  TrophyIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const AdminCertificates = () => {
  const [activeTab, setActiveTab] = useState('certify'); // certify | issued download
  const [certifiable, setCertifiable] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState('Satisfaisant');
  const [certifying, setCertifying] = useState(null);
  const [stats, setStats] = useState({ certifiable: 0, issued: 0, revoked: 0 });

  useEffect(() => {
    activeTab === 'certify' ? fetchCertifiable() : fetchCertificates();
  }, [activeTab]);

  const fetchCertifiable = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/certifiable`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCertifiable(data?.data || []);
      setStats(prev => ({ ...prev, certifiable: (data?.data || []).length }));
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/certificates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      const certs = data?.data || [];
      setCertificates(certs);
      setStats({
        certifiable: stats.certifiable,
        issued: certs.filter(c => c.status === 'active').length,
        revoked: certs.filter(c => c.status === 'revoked').length,
      });
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleCertify = async (inscription) => {
    setCertifying(inscription.id);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/certify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: inscription.user_id,
          formation_id: inscription.formation_id,
          inscription_id: inscription.id,
          grade: selectedGrade,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur');

      toast.success('✅ Certificat émis avec succès !');
      fetchCertifiable();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setCertifying(null);
    }
  };

  const handleRevoke = async (id) => {
    if (!confirm('Révoquer ce certificat ?')) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/admin/certificates/${id}/revoke`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      toast.success('Certificat révoqué');
      fetchCertificates();
    } catch (error) {
      toast.error('Erreur');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold" style={{ fontFamily: "'Poppins', sans-serif", color: '#022B3F' }}>
          🏆 Gestion des Certificats
        </h2>
        <p className="text-gray-500 text-sm mt-1">Certifiez les apprenants ayant terminé leur formation</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'À certifier', value: stats.certifiable, icon: AcademicCapIcon, color: 'bg-yellow-500' },
          { label: 'Certificats émis', value: stats.issued, icon: TrophyIcon, color: 'bg-green-500' },
          { label: 'Révoqués', value: stats.revoked, icon: XCircleIcon, color: 'bg-red-500' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-4">
            <div className={`${stat.color} p-2 rounded-xl inline-block mb-2`}>
              <stat.icon className="h-5 w-5 text-white" />
            </div>
            <p className="text-xs text-gray-500">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { value: 'certify', label: '📝 À certifier' },
          { value: 'issued', label: '📜 Certificats émis' },
        ].map((tab) => (
          <button key={tab.value} onClick={() => setActiveTab(tab.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.value ? 'text-white shadow-lg' : 'bg-white text-gray-600 border border-gray-200'
            }`}
            style={activeTab === tab.value ? { background: 'linear-gradient(135deg, #022B3F, #009FFF)' } : {}}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Onglet : À certifier */}
      {activeTab === 'certify' && (
        <div>
          {certifiable.length > 0 ? (
            <div className="space-y-4">
              {/* Sélecteur de mention */}
              <div className="bg-white rounded-2xl shadow-lg p-4 flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">Mention par défaut :</span>
                <select value={selectedGrade} onChange={e => setSelectedGrade(e.target.value)}
                  className="p-2 border rounded-lg text-sm">
                  <option value="Excellent">🌟 Excellent</option>
                  <option value="Très Bien">👍 Très Bien</option>
                  <option value="Bien">🙂 Bien</option>
                  <option value="Satisfaisant">✅ Satisfaisant</option>
                </select>
              </div>

              {certifiable.map((ins) => (
                <motion.div key={ins.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                        style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                        {ins.user?.first_name?.[0]}{ins.user?.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {ins.user?.first_name} {ins.user?.last_name}
                        </p>
                        <p className="text-sm text-gray-500">{ins.user?.email}</p>
                        <p className="text-sm text-[#009FFF] font-medium">{ins.formation?.title}</p>
                        <p className="text-xs text-gray-400">
                          Terminé le {new Date(ins.updated_at).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCertify(ins)}
                      disabled={certifying === ins.id}
                      className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center">
                      <CheckCircleIcon className="h-5 w-5 mr-2" />
                      {certifying === ins.id ? 'Émission...' : 'Certifier'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <TrophyIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun apprenant en attente de certification</p>
            </div>
          )}
        </div>
      )}

      {/* Onglet : Certificats émis */}
      {activeTab === 'issued' && (
        <div>
          {certificates.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr className="text-left text-gray-500">
                    <th className="p-4">Certificat N°</th>
                    <th className="p-4">Apprenant</th>
                    <th className="p-4">Formation</th>
                    <th className="p-4">Mention</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Statut</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((cert) => (
                    <tr key={cert.id} className="border-t hover:bg-gray-50">
                      <td className="p-4 font-mono text-xs">{cert.certificate_number}</td>
                      <td className="p-4">
                        <p className="font-medium">{cert.first_name} {cert.last_name}</p>
                        <p className="text-xs text-gray-500">{cert.user_email}</p>
                      </td>
                      <td className="p-4 text-gray-600">{cert.formation_title}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                          {cert.grade}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500">{new Date(cert.issue_date).toLocaleDateString('fr-FR')}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          cert.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {cert.status === 'active' ? '✅ Actif' : '❌ Révoqué'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex space-x-1">
                          <a href={`${API_URL}/admin/certificates/${cert.id}/download`}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg" target="_blank" rel="noopener noreferrer">
                            <DocumentArrowDownIcon className="h-4 w-4" />
                          </a>
                          {cert.status === 'active' && (
                            <button onClick={() => handleRevoke(cert.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                              <XCircleIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <DocumentArrowDownIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucun certificat émis pour le moment</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminCertificates;
