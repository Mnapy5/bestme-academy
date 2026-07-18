import { CameraIcon, CheckCircleIcon, ChevronLeftIcon, ChevronRightIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import { yupResolver } from '@hookform/resolvers/yup';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import * as yup from 'yup';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// Schéma de validation
const schema = yup.object().shape({
  first_name: yup.string().required('Le prénom est requis'),
  last_name: yup.string().required('Le nom est requis'),
  middle_name: yup.string(),
  gender: yup.string().required('Le sexe est requis'),
  birth_date: yup.string().required('La date de naissance est requise'),
  phone: yup.string().required('Le téléphone est requis'),
  whatsapp: yup.string(),
  email: yup.string().email('Email invalide').required('L\'email est requis'),
  city: yup.string().required('La ville est requise'),
  commune: yup.string().required('La commune est requise'),
  quarter: yup.string().required('Le quartier est requis'),
  education_level: yup.string().required('Le niveau d\'étude est requis'),
  profession: yup.string(),
  interest_domain: yup.string(),
  formation_id: yup.string(),
  motivation: yup.string().min(20, 'Minimum 20 caractères'),
  password: yup.string().min(6, 'Minimum 6 caractères').required('Le mot de passe est requis'),
  password_confirmation: yup.string()
    .oneOf([yup.ref('password')], 'Les mots de passe ne correspondent pas')
    .required('Confirmez votre mot de passe'),
});

const InscriptionPage = () => {
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formationsList, setFormationsList] = useState([]); // ← Dynamique
  const [loadingFormations, setLoadingFormations] = useState(true); // ← État de chargement
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedFormation = searchParams.get('formation');

  const { register, handleSubmit, watch, formState: { errors }, trigger, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      formation_id: preselectedFormation || '',
    },
  });

  const watchAllFields = watch();

  // CHARGER LES FORMATIONS DEPUIS L'API
  useEffect(() => {
    fetchFormations();
  }, []);

  const fetchFormations = async () => {
    setLoadingFormations(true);
    try {
      const res = await fetch(`${API_URL}/formations`);
      const data = await res.json();

      // Extraire les formations selon le format de réponse
      const formations = data?.data || data || [];

      if (Array.isArray(formations) && formations.length > 0) {
        // Transformer pour le select
        const formattedFormations = formations
          .filter(f => f.status === 'published')
          .map(f => ({
            id: String(f.id),
            title: f.title,
            slug: f.slug,
            category: f.category,
            price: f.price,
            duration: f.duration,
          }));

        setFormationsList(formattedFormations);
      } else {
        // Fallback : formations par défaut
        setFormationsList([
          { id: '1', title: 'Leadership Transformationnel' },
          { id: '2', title: 'Entrepreneuriat et Création d\'Entreprise' },
          { id: '3', title: 'Art Oratoire et Prise de Parole en Public' },
          { id: '4', title: 'Marketing Digital et Réseaux Sociaux' },
          { id: '5', title: 'IA et Outils Numériques' },
          { id: '6', title: 'Éducation Financière et Investissement' },
        ]);
      }
    } catch (error) {
      console.error('Erreur chargement formations:', error);
      // Fallback en cas d'erreur
      setFormationsList([
        { id: '1', title: 'Leadership Transformationnel' },
        { id: '2', title: 'Entrepreneuriat et Création d\'Entreprise' },
        { id: '3', title: 'Art Oratoire et Prise de Parole en Public' },
        { id: '4', title: 'Marketing Digital et Réseaux Sociaux' },
        { id: '5', title: 'IA et Outils Numériques' },
        { id: '6', title: 'Éducation Financière et Investissement' },
      ]);
    } finally {
      setLoadingFormations(false);
    }
  };

  // Gérer la photo
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // Validation par étape
  const validateStep = async (stepNumber) => {
    let fieldsToValidate = [];
    if (stepNumber === 1) {
      fieldsToValidate = ['first_name', 'last_name', 'gender', 'birth_date'];
    } else if (stepNumber === 2) {
      fieldsToValidate = ['phone', 'email', 'city', 'commune', 'quarter', 'education_level'];
    } else if (stepNumber === 3) {
      fieldsToValidate = ['motivation', 'password', 'password_confirmation'];
    }
    return await trigger(fieldsToValidate);
  };

  const nextStep = async () => {
    const canProceed = await validateStep(step);
    if (canProceed) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setStep(step - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Soumission du formulaire
  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('first_name', data.first_name?.trim());
      formData.append('last_name', data.last_name?.trim());
      formData.append('middle_name', data.middle_name?.trim() || '');
      formData.append('email', data.email?.trim().toLowerCase());
      formData.append('phone', data.phone?.trim());
      formData.append('whatsapp', data.whatsapp?.trim() || data.phone?.trim());
      formData.append('password', data.password);
      formData.append('password_confirmation', data.password_confirmation);
      formData.append('gender', data.gender);
      formData.append('birth_date', data.birth_date);
      formData.append('city', data.city?.trim());
      formData.append('commune', data.commune?.trim());
      formData.append('quarter', data.quarter?.trim());
      formData.append('education_level', data.education_level);
      formData.append('profession', data.profession?.trim() || '');
      formData.append('interest_domain', data.interest_domain || '');
      formData.append('formation_id', data.formation_id ? parseInt(data.formation_id) : '');
      formData.append('motivation', data.motivation?.trim() || 'Je souhaite me former chez BestMe Academy.');

      if (photo) {
        formData.append('photo', photo);
      }

      console.log('📤 Envoi inscription...');

      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        const errorMsg = result.errors
          ? Object.values(result.errors).flat().join('\n')
          : result.message || 'Erreur d\'inscription';
        throw new Error(errorMsg);
      }

      if (result.data?.token) {
        localStorage.setItem('token', result.data.token);
      }

      toast.success('✅ Inscription réussie ! Bienvenue à BestMe Academy !');
      setTimeout(() => navigate('/dashboard'), 1500);

    } catch (error) {
      console.error('❌ Erreur inscription:', error);
      toast.error(error.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Inscription en ligne
          </h1>
          <p className="text-xl text-gray-600">
            Rejoignez BestMe Academy et commencez votre parcours de transformation
          </p>
        </motion.div>

        {/* Steps indicator */}
        <div className="mb-10">
          <div className="flex justify-between items-center">
            {[
              { num: 1, label: 'Identité' },
              { num: 2, label: 'Contact' },
              { num: 3, label: 'Formation' },
              { num: 4, label: 'Confirmation' },
            ].map((s, index) => (
              <div key={s.num} className="flex items-center">
                <motion.div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    step >= s.num
                      ? 'bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white shadow-lg'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                  whileHover={{ scale: 1.1 }}
                >
                  {step > s.num ? <CheckCircleIcon className="h-5 w-5" /> : s.num}
                </motion.div>
                <span className={`hidden sm:block ml-2 text-xs font-medium ${
                  step >= s.num ? 'text-[#022B3F]' : 'text-gray-400'
                }`}>{s.label}</span>
                {index < 3 && (
                  <div className={`hidden sm:block w-16 lg:w-24 h-1 mx-2 rounded ${
                    step > s.num ? 'bg-[#009FFF]' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl shadow-xl p-8"
          >

            {/* ÉTAPE 1 : IDENTITÉ */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  📋 Informations personnelles
                </h2>

                {/* Photo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Photo de profil (optionnel)</label>
                  <div className="flex items-center space-x-6">
                    <label className="relative cursor-pointer group">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Preview" className="w-24 h-24 rounded-full object-cover border-4 border-[#009FFF]" />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-4 border-dashed border-gray-300 group-hover:border-[#009FFF] transition-colors">
                          <CameraIcon className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute bottom-0 right-0 bg-[#009FFF] text-white p-2 rounded-full shadow-lg">
                        <CloudArrowUpIcon className="h-4 w-4" />
                      </div>
                      <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                    </label>
                    <div className="text-sm text-gray-500">
                      <p>Cliquez pour ajouter une photo</p>
                      <p>JPG, PNG ou GIF (max 2MB)</p>
                    </div>
                  </div>
                </div>

                {/* Noms */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                    <input type="text" {...register('last_name')} placeholder="Votre nom"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Post-nom</label>
                    <input type="text" {...register('middle_name')} placeholder="Votre post-nom"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
                    <input type="text" {...register('first_name')} placeholder="Votre prénom"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name.message}</p>}
                  </div>
                </div>

                {/* Genre et date */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Sexe *</label>
                    <select {...register('gender')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all bg-white">
                      <option value="">Sélectionnez...</option>
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                    {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance *</label>
                    <input type="date" {...register('birth_date')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.birth_date && <p className="text-red-500 text-sm mt-1">{errors.birth_date.message}</p>}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button type="button" onClick={nextStep}
                    className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                    Suivant <ChevronRightIcon className="ml-2 h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 2 : CONTACT */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  📞 Coordonnées
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone *</label>
                    <input type="tel" {...register('phone')} placeholder="+243 XXX XXX XXX"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp</label>
                    <input type="tel" {...register('whatsapp')} placeholder="+243 XXX XXX XXX"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                  <input type="email" {...register('email')} placeholder="votre@email.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ville *</label>
                    <input type="text" {...register('city')} placeholder="Kinshasa"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Commune *</label>
                    <input type="text" {...register('commune')} placeholder="Gombe"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.commune && <p className="text-red-500 text-sm mt-1">{errors.commune.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quartier *</label>
                    <input type="text" {...register('quarter')} placeholder="Votre quartier"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.quarter && <p className="text-red-500 text-sm mt-1">{errors.quarter.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Niveau d'étude *</label>
                    <select {...register('education_level')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all bg-white">
                      <option value="">Sélectionnez...</option>
                      <option value="secondaire">Secondaire</option>
                      <option value="graduat">Graduat</option>
                      <option value="licence">Licence</option>
                      <option value="master">Master</option>
                      <option value="doctorat">Doctorat</option>
                      <option value="autre">Autre</option>
                    </select>
                    {errors.education_level && <p className="text-red-500 text-sm mt-1">{errors.education_level.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Profession / Activité</label>
                    <input type="text" {...register('profession')} placeholder="Étudiant, Employé..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button type="button" onClick={prevStep}
                    className="inline-flex items-center px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all">
                    <ChevronLeftIcon className="mr-2 h-5 w-5" /> Précédent
                  </button>
                  <button type="button" onClick={nextStep}
                    className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                    Suivant <ChevronRightIcon className="ml-2 h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 3 : FORMATION ET MOT DE PASSE */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  🎓 Choix de formation & Sécurité
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Formation choisie
                    {loadingFormations && <span className="text-gray-400 ml-2">(chargement...)</span>}
                  </label>
                  <select {...register('formation_id')}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all bg-white"
                    disabled={loadingFormations}>
                    <option value="">Choisissez une formation (optionnel)...</option>
                    {formationsList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.title} {f.price > 0 ? `- $${f.price}` : '(Gratuit)'} {f.duration ? `- ${f.duration}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Domaine d'intérêt</label>
                  <select {...register('interest_domain')}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all bg-white">
                    <option value="">Sélectionnez...</option>
                    <option value="technologie">Technologie</option>
                    <option value="business">Business</option>
                    <option value="art">Art & Culture</option>
                    <option value="sante">Santé</option>
                    <option value="education">Éducation</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motivation <span className="text-gray-400 font-normal">(minimum 20 caractères)</span>
                  </label>
                  <textarea {...register('motivation')} rows={4}
                    placeholder="Pourquoi souhaitez-vous rejoindre BestMe Academy ? Quels sont vos objectifs ?"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all resize-none" />
                  {errors.motivation && <p className="text-red-500 text-sm mt-1">{errors.motivation.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mot de passe *</label>
                    <input type="password" {...register('password')} placeholder="Minimum 6 caractères"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Confirmer le mot de passe *</label>
                    <input type="password" {...register('password_confirmation')} placeholder="Confirmez votre mot de passe"
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#009FFF] focus:ring-2 focus:ring-[#009FFF]/20 outline-none transition-all" />
                    {errors.password_confirmation && <p className="text-red-500 text-sm mt-1">{errors.password_confirmation.message}</p>}
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button type="button" onClick={prevStep}
                    className="inline-flex items-center px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all">
                    <ChevronLeftIcon className="mr-2 h-5 w-5" /> Précédent
                  </button>
                  <button type="button" onClick={nextStep}
                    className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                    Suivant <ChevronRightIcon className="ml-2 h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {/* ÉTAPE 4 : CONFIRMATION */}
            {step === 4 && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Poppins', sans-serif" }}>
                  ✅ Confirmation
                </h2>

                <div className="bg-gray-50 rounded-2xl p-6 space-y-3">
                  <h3 className="font-semibold text-gray-900 text-lg">Récapitulatif de votre inscription</h3>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Nom complet :</span>
                      <p className="font-medium text-gray-900">
                        {watchAllFields.first_name} {watchAllFields.middle_name} {watchAllFields.last_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Email :</span>
                      <p className="font-medium text-gray-900">{watchAllFields.email}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Téléphone :</span>
                      <p className="font-medium text-gray-900">{watchAllFields.phone}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Ville :</span>
                      <p className="font-medium text-gray-900">{watchAllFields.city} - {watchAllFields.commune}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Niveau d'étude :</span>
                      <p className="font-medium text-gray-900">{watchAllFields.education_level}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Formation choisie :</span>
                      <p className="font-medium text-gray-900">
                        {formationsList.find(f => f.id === watchAllFields.formation_id)?.title || 'Aucune'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <p className="text-sm text-yellow-800">
                    En cliquant sur "Confirmer l'inscription", vous acceptez les conditions générales
                    de BestMe Academy et vous engagez à suivre la formation choisie avec assiduité.
                  </p>
                </div>

                <div className="flex justify-between pt-4">
                  <button type="button" onClick={prevStep}
                    className="inline-flex items-center px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all">
                    <ChevronLeftIcon className="mr-2 h-5 w-5" /> Précédent
                  </button>
                  <button type="submit" disabled={loading}
                    className="inline-flex items-center px-10 py-4 bg-gradient-to-r from-[#022B3F] to-[#009FFF] text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Inscription en cours...
                      </>
                    ) : (
                      <>
                        <CheckCircleIcon className="h-5 w-5 mr-2" />
                        Confirmer l'inscription
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Vous avez déjà un compte ?{' '}
          <Link to="/login" className="text-[#009FFF] hover:text-[#022B3F] font-semibold underline">
            Connectez-vous
          </Link>
        </p>
      </div>
    </div>
  );
};

export default InscriptionPage;
