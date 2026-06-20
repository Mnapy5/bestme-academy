import { CameraIcon } from '@heroicons/react/24/outline';
import { yupResolver } from '@hookform/resolvers/yup';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';

const schema = yup.object().shape({
  first_name: yup.string().required('Le prénom est requis'),
  last_name: yup.string().required('Le nom est requis'),
  middle_name: yup.string(),
  gender: yup.string().required('Le sexe est requis'),
  birth_date: yup.date().required('La date de naissance est requise'),
  phone: yup.string().required('Le téléphone est requis'),
  whatsapp: yup.string(),
  email: yup.string().email('Email invalide').required('L\'email est requis'),
  city: yup.string().required('La ville est requise'),
  commune: yup.string().required('La commune est requise'),
  quarter: yup.string().required('Le quartier est requis'),
  education_level: yup.string().required('Le niveau d\'étude est requis'),
  profession: yup.string(),
  interest_domain: yup.string(),
  formation_id: yup.string().required('Veuillez choisir une formation'),
  motivation: yup.string()
    .required('La motivation est requise')
    .min(50, 'Minimum 50 caractères'),
  password: yup.string().min(8, 'Minimum 8 caractères').required('Le mot de passe est requis'),
  password_confirmation: yup.string()
    .oneOf([yup.ref('password')], 'Les mots de passe ne correspondent pas'),
});

const InscriptionPage = () => {
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(null);
  const [formations, setFormations] = useState([]);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    resolver: yupResolver(schema),
  });

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': [] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      setPhoto(acceptedFiles[0]);
    },
  });

  const onSubmit = async (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key]) formData.append(key, data[key]);
    });
    if (photo) formData.append('photo', photo);

    try {
      const response = await axios.post('/api/v1/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Inscription réussie !');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de l\'inscription');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl lg:text-5xl font-heading font-bold text-gray-900 mb-4">
            Inscription en ligne
          </h1>
          <p className="text-xl text-gray-600">
            Rejoignez BestMe Academy et commencez votre parcours de transformation
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <motion.div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step >= s ? 'bg-bma-dark text-white' : 'bg-gray-200 text-gray-500'
                  }`}
                  whileHover={{ scale: 1.1 }}
                >
                  {s}
                </motion.div>
                {s < 4 && (
                  <div className={`w-16 sm:w-24 h-1 mx-2 rounded ${
                    step > s ? 'bg-bma-dark' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>Identité</span>
            <span>Contact</span>
            <span>Formation</span>
            <span>Confirmation</span>
          </div>
        </div>

        <motion.form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-heading font-bold text-gray-900">
                Informations personnelles
              </h2>

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Photo de profil
                </label>
                <div
                  {...getRootProps()}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-bma-light transition-colors"
                >
                  <input {...getInputProps()} />
                  {photo ? (
                    <div className="space-y-2">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt="Preview"
                        className="w-24 h-24 rounded-full object-cover mx-auto"
                      />
                      <p className="text-sm text-gray-500">{photo.name}</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <CameraIcon className="h-12 w-12 text-gray-400 mx-auto" />
                      <p className="text-gray-500">
                        Glissez une photo ou cliquez pour sélectionner
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom *
                  </label>
                  <input
                    {...register('last_name')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Votre nom"
                  />
                  {errors.last_name && (
                    <p className="text-red-500 text-sm mt-1">{errors.last_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Post-nom
                  </label>
                  <input
                    {...register('middle_name')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Votre post-nom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prénom *
                  </label>
                  <input
                    {...register('first_name')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Votre prénom"
                  />
                  {errors.first_name && (
                    <p className="text-red-500 text-sm mt-1">{errors.first_name.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sexe *
                  </label>
                  <select
                    {...register('gender')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                  >
                    <option value="">Sélectionnez...</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                  </select>
                  {errors.gender && (
                    <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date de naissance *
                  </label>
                  <input
                    type="date"
                    {...register('birth_date')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                  />
                  {errors.birth_date && (
                    <p className="text-red-500 text-sm mt-1">{errors.birth_date.message}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-8 py-3 bg-bma-dark text-white rounded-xl hover:bg-bma-dark/90 transition-all"
                >
                  Suivant
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-heading font-bold text-gray-900">
                Coordonnées
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone *
                  </label>
                  <input
                    type="tel"
                    {...register('phone')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="+243 XXX XXX XXX"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    {...register('whatsapp')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="+243 XXX XXX XXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                  placeholder="votre@email.com"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ville *
                  </label>
                  <input
                    {...register('city')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Kinshasa"
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Commune *
                  </label>
                  <input
                    {...register('commune')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Gombe"
                  />
                  {errors.commune && (
                    <p className="text-red-500 text-sm mt-1">{errors.commune.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quartier *
                  </label>
                  <input
                    {...register('quarter')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Votre quartier"
                  />
                  {errors.quarter && (
                    <p className="text-red-500 text-sm mt-1">{errors.quarter.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Niveau d'étude *
                  </label>
                  <select
                    {...register('education_level')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                  >
                    <option value="">Sélectionnez...</option>
                    <option value="secondaire">Secondaire</option>
                    <option value="graduat">Graduat</option>
                    <option value="licence">Licence</option>
                    <option value="master">Master</option>
                    <option value="doctorat">Doctorat</option>
                    <option value="autre">Autre</option>
                  </select>
                  {errors.education_level && (
                    <p className="text-red-500 text-sm mt-1">{errors.education_level.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profession / Activité
                  </label>
                  <input
                    {...register('profession')}
                    className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                    placeholder="Étudiant, Employé..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Domaine d'intérêt
                </label>
                <select
                  {...register('interest_domain')}
                  className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                >
                  <option value="">Sélectionnez...</option>
                  <option value="technologie">Technologie</option>
                  <option value="business">Business</option>
                  <option value="art">Art & Culture</option>
                  <option value="sante">Santé</option>
                  <option value="education">Éducation</option>
                  <option value="autre">Autre</option>
                </select>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-8 py-3 bg-bma-dark text-white rounded-xl hover:bg-bma-dark/90 transition-all"
                >
                  Suivant
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-heading font-bold text-gray-900">
                Choix de la formation
              </h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Formation choisie *
                </label>
                <select
                  {...register('formation_id')}
                  className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                >
                  <option value="">Choisissez une formation...</option>
                  <option value="1">Leadership Transformationnel</option>
                  <option value="2">Entrepreneuriat et Création d'Entreprise</option>
                  <option value="3">Art Oratoire et Prise de Parole en Public</option>
                  <option value="4">Marketing Digital et Réseaux Sociaux</option>
                  <option value="5">IA et Outils Numériques</option>
                  <option value="6">Éducation Financière et Investissement</option>
                </select>
                {errors.formation_id && (
                  <p className="text-red-500 text-sm mt-1">{errors.formation_id.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivation *
                  <span className="text-gray-500 font-normal ml-2">
                    (Minimum 50 caractères)
                  </span>
                </label>
                <textarea
                  {...register('motivation')}
                  rows={6}
                  className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                  placeholder="Expliquez pourquoi vous souhaitez suivre cette formation..."
                />
                {errors.motivation && (
                  <p className="text-red-500 text-sm mt-1">{errors.motivation.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mot de passe *
                </label>
                <input
                  type="password"
                  {...register('password')}
                  className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                  placeholder="Minimum 8 caractères"
                />
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmer le mot de passe *
                </label>
                <input
                  type="password"
                  {...register('password_confirmation')}
                  className="w-full rounded-lg border-gray-300 focus:border-bma-light focus:ring-bma-light"
                />
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all"
                >
                  Précédent
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-8 py-3 bg-bma-dark text-white rounded-xl hover:bg-bma-dark/90 transition-all"
                >
                  Suivant
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-heading font-bold text-gray-900">
                Confirmation
              </h2>

              <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                <h3 className="font-semibold text-gray-900">Récapitulatif de votre inscription</h3>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Nom complet :</span>
                    <p className="font-medium">
                      {watch('first_name')} {watch('middle_name')} {watch('last_name')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Email :</span>
                    <p className="font-medium">{watch('email')}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Téléphone :</span>
                    <p className="font-medium">{watch('phone')}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Ville :</span>
                    <p className="font-medium">{watch('city')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <p className="text-sm text-yellow-800">
                  En cliquant sur "Confirmer l'inscription", vous acceptez les conditions
                  générales de BestMe Academy et vous engagez à suivre la formation choisie
                  avec assiduité.
                </p>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-8 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all"
                >
                  Précédent
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-gradient-to-r from-bma-dark to-bma-light text-white rounded-xl hover:shadow-lg transition-all font-semibold"
                >
                  Confirmer l'inscription
                </button>
              </div>
            </motion.div>
          )}
        </motion.form>
      </div>
    </div>
  );
};

export default InscriptionPage;
