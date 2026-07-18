import { EnvelopeIcon, MapPinIcon, PaperAirplaneIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const ContactPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '',
      email: user?.email || '',
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || 'Erreur');

      toast.success('✅ Message envoyé avec succès ! Nous vous répondrons dans les plus brefs délais.');
      reset();
    } catch (error) {
      toast.error(error.message || 'Erreur lors de l\'envoi');
    } finally {
      setLoading(false);
    }
  };

  const contactInfos = [
    { icon: MapPinIcon, title: 'Adresse', content: '123 Avenue de la Libération, Kinshasa/Gombe, RDC' },
    { icon: EnvelopeIcon, title: 'Email', content: 'contact@bestmeacademy.cd' },
    { icon: PhoneIcon, title: 'Téléphone', content: '+243 000 000 000' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold mb-4"
            style={{ background: 'rgba(0,159,255,0.1)', color: '#009FFF' }}>
            📬 Contact
          </span>
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Contactez-nous
          </h1>
          <p className="text-xl text-gray-600">Nous sommes à votre écoute. N'hésitez pas à nous contacter !</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Infos de contact */}
          <div className="space-y-6">
            {contactInfos.map((info, index) => (
              <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6 flex items-start space-x-4 hover:shadow-xl transition-shadow">
                <div className="p-3 rounded-xl" style={{ background: 'rgba(0,159,255,0.1)' }}>
                  <info.icon className="h-6 w-6" style={{ color: '#009FFF' }} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{info.title}</h3>
                  <p className="text-gray-600">{info.content}</p>
                </div>
              </motion.div>
            ))}

            {/* WhatsApp */}
            <motion.a href="https://wa.me/243000000000" target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
              className="block bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
              <div className="flex items-center space-x-3">
                <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/>
                </svg>
                <div>
                  <h3 className="font-semibold">Chat WhatsApp</h3>
                  <p className="text-sm opacity-90">Disponible 24/7</p>
                </div>
              </div>
            </motion.a>
          </div>

          {/* Formulaire */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-8">

            {user && (
              <div className="mb-6 p-4 rounded-xl flex items-center space-x-3" style={{ background: 'rgba(0,159,255,0.05)', border: '1px solid rgba(0,159,255,0.1)' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                  {user.first_name?.[0]}{user.last_name?.[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Connecté en tant que {user.first_name} {user.last_name}</p>
                  <p className="text-xs text-gray-500">Vos informations sont pré-remplies</p>
                </div>
              </div>
            )}

            <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Envoyez-nous un message
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom complet *</label>
                  <input type="text" {...register('name', { required: 'Le nom est requis' })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all"
                    placeholder="Votre nom" readOnly={!!user} />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                  <input type="email" {...register('email', { required: 'L\'email est requis', pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Email invalide' } })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all"
                    placeholder="votre@email.com" readOnly={!!user} />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                <input type="tel" {...register('phone')}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all"
                  placeholder="+243 XXX XXX XXX" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sujet</label>
                <input type="text" {...register('subject')}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all"
                  placeholder="Sujet de votre message" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
                <textarea rows={6} {...register('message', { required: 'Le message est requis', minLength: { value: 10, message: 'Minimum 10 caractères' } })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all resize-none"
                  placeholder="Votre message..." />
                {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-4 text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #022B3F, #009FFF)' }}>
                {loading ? (
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <PaperAirplaneIcon className="h-5 w-5 mr-2" />
                )}
                {loading ? 'Envoi en cours...' : 'Envoyer le message'}
              </button>
            </form>
          </motion.div>
        </div>

        {/* Google Maps */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="mt-12 bg-white rounded-2xl shadow-xl overflow-hidden">
          <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3978.4567890123456!2d15.123456789012345!3d-4.123456789012345!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNMKwMDcnMjQuNCJTIDE1wrAwNicyNC40IkU!5e0!3m2!1sfr!2scd!4v1234567890123"
            width="100%" height="400" style={{ border: 0 }} allowFullScreen="" loading="lazy" title="BestMe Academy" />
        </motion.div>
      </div>
    </div>
  );
};

export default ContactPage;
