/**
 * Constantes de l'application
 * Centralise tous les endpoints API et autres constantes
 */

/**
 * Endpoints API
 * @type {Object}
 */
export const API_ENDPOINTS = {
  // Authentification
  LOGIN: '/login',
  REGISTER: '/register',
  USER: '/user',
  LOGOUT: '/logout',

  // Dashboard Admin
  ADMIN_DASHBOARD: '/dashboard/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_FORMATIONS: '/admin/formations',
  ADMIN_INSCRIPTIONS: '/admin/inscriptions',
  ADMIN_EVENTS: '/admin/events',
  ADMIN_PAYMENTS: '/admin/payments',

  // Formations
  FORMATIONS: '/formations',
  FORMATION_DETAIL: (slug) => `/formations/${slug}`,

  // Événements
  EVENTS: '/events',
  EVENT_DETAIL: (slug) => `/events/${slug}`,
  EVENT_FEATURED: '/events/featured',

  // Témoignages
  TESTIMONIALS: '/testimonials',

  // Inscriptions
  INSCRIPTIONS: '/inscriptions',
};

/**
 * Timeouts pour les requêtes API (en ms)
 * @type {Object}
 */
export const API_TIMEOUTS = {
  DEFAULT: 10000, // 10 secondes
  UPLOAD: 30000, // 30 secondes pour les uploads
  LONG_REQUEST: 60000, // 60 secondes pour les requêtes longues
};

/**
 * Messages d'erreur génériques
 * @type {Object}
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erreur de connexion au serveur',
  UNAUTHORIZED: 'Vous n\'êtes pas autorisé à effectuer cette action',
  FORBIDDEN: 'Accès interdit',
  NOT_FOUND: 'Ressource non trouvée',
  SERVER_ERROR: 'Erreur serveur, veuillez réessayer plus tard',
  UNKNOWN_ERROR: 'Une erreur inattendue s\'est produite',
};

/**
 * Configuration de la pagination
 * @type {Object}
 */
export const PAGINATION = {
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  DEFAULT_PAGE: 1,
};

/**
 * Clés de stockage local
 * @type {Object}
 */
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  PREFERENCES: 'preferences',
};

/**
 * Rôles utilisateurs
 * @type {Object}
 */
export const USER_ROLES = {
  ADMIN: 'admin',
  FORMATEUR: 'formateur',
  APPRENANT: 'apprenant',
  PARTENAIRE: 'partenaire',
};

/**
 * Statuts d'inscription
 * @type {Object}
 */
export const INSCRIPTION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
};

/**
 * Statuts de formation
 * @type {Object}
 */
export const FORMATION_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
};
