const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('token');

  const config = {
    method: options.method || 'GET',
    headers: {
      'Accept': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  // Si on envoie du JSON
  if (options.body && typeof options.body === 'string') {
    config.headers['Content-Type'] = 'application/json';
  }

  // Si on envoie FormData, supprimer Content-Type pour que le navigateur le mette automatiquement
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  console.log(`🌐 ${config.method} ${url}`, config.body instanceof FormData ? 'FormData' : 'JSON');

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    console.error('❌ API Error:', response.status, data);
    const errorMsg = data.errors
      ? Object.values(data.errors).flat().join(', ')
      : data.message || `Erreur ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

const api = {
  // Auth - Envoi en JSON
  register: (userData) => {
    console.log('📝 Inscription:', userData);
    return fetchAPI('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  login: (credentials) => fetchAPI('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),

  logout: () => fetchAPI('/logout', { method: 'POST' }),

  getUser: () => fetchAPI('/user'),

  // Formations
  getFormations: () => fetchAPI('/formations'),
  getFormation: (slug) => fetchAPI(`/formations/${slug}`),

  // Événements
  getEvents: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/events${query ? '?' + query : ''}`);
  },
  getEvent: (slug) => fetchAPI(`/events/${slug}`),
  registerForEvent: (slug) => fetchAPI(`/events/${slug}/register`, { method: 'POST' }),
  getMyEvents: () => fetchAPI('/events'),

  // Contact
  submitContact: (data) => fetchAPI('/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Dashboards
  getApprenantDashboard: () => fetchAPI('/dashboard/apprenant'),
  getFormateurDashboard: () => fetchAPI('/dashboard/formateur'),
  getAdminDashboard: () => fetchAPI('/dashboard/admin'),

  // Admin
  getAdminUsers: () => fetchAPI('/admin/users'),
  getAdminFormations: () => fetchAPI('/admin/formations'),
  getAdminInscriptions: () => fetchAPI('/admin/inscriptions'),
  getAdminEvents: () => fetchAPI('/admin/events'),
  getAdminPayments: () => fetchAPI('/admin/payments'),

  createFormation: (data) => fetchAPI('/admin/formations', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateFormation: (id, data) => fetchAPI(`/admin/formations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteFormation: (id) => fetchAPI(`/admin/formations/${id}`, { method: 'DELETE' }),

  createEvent: (data) => fetchAPI('/admin/events', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateEvent: (id, data) => fetchAPI(`/admin/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteEvent: (id) => fetchAPI(`/admin/events/${id}`, { method: 'DELETE' }),

  updateUser: (id, data) => fetchAPI(`/admin/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteUser: (id) => fetchAPI(`/admin/users/${id}`, { method: 'DELETE' }),

  updateInscriptionStatus: (id, status) => fetchAPI(`/admin/inscriptions/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  }),
};

export default api;
export { API_BASE_URL };
