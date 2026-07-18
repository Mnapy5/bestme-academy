import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// ============================================
// ACTIONS ASYNCHRONES
// ============================================

// Connexion
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await res.json();

      if (!data.success) {
        return rejectWithValue(data.message || 'Erreur de connexion');
      }

      // Stocker le token
      localStorage.setItem('token', data.data.token);

      return data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Erreur réseau');
    }
  }
);

// Inscription
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (!data.success) {
        // Gérer les erreurs de validation
        if (data.errors) {
          const errorMessages = Object.values(data.errors).flat().join(', ');
          return rejectWithValue(errorMessages);
        }
        return rejectWithValue(data.message || 'Erreur d\'inscription');
      }

      // Stocker le token
      localStorage.setItem('token', data.data.token);

      return data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Erreur réseau');
    }
  }
);

// Récupérer l'utilisateur connecté
export const fetchUser = createAsyncThunk(
  'auth/fetchUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return rejectWithValue('Pas de token');
      }

      const res = await fetch(`${API_URL}/user`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!data.success) {
        localStorage.removeItem('token');
        return rejectWithValue(data.message || 'Session expirée');
      }

      return data.data;
    } catch (error) {
      return rejectWithValue(error.message || 'Erreur réseau');
    }
  }
);

// Déconnexion
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await fetch(`${API_URL}/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      }

      localStorage.removeItem('token');
      return;
    } catch (error) {
      localStorage.removeItem('token');
      return rejectWithValue(error.message);
    }
  }
);

// ============================================
// SLICE
// ============================================

const authSlice = createSlice({
  name: 'auth',

  initialState: {
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
    isAuthenticated: !!localStorage.getItem('token'),
  },

  reducers: {
    // Définir l'utilisateur manuellement
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload && !!state.token;
    },

    // Définir le token manuellement
    setToken: (state, action) => {
      state.token = action.payload;
      if (action.payload) {
        localStorage.setItem('token', action.payload);
        state.isAuthenticated = true;
      } else {
        localStorage.removeItem('token');
        state.isAuthenticated = false;
      }
    },

    // Déconnexion manuelle
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.loading = false;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
    },

    // Effacer l'erreur
    clearError: (state) => {
      state.error = null;
    },

    // Définir le chargement
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Restaurer la session depuis le localStorage
    restoreSession: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = !!(action.payload.token && action.payload.user);
    },
  },

  extraReducers: (builder) => {
    builder
      // ========== LOGIN ==========
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      })

      // ========== REGISTER ==========
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      })

      // ========== FETCH USER ==========
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        localStorage.removeItem('token');
        // Ne pas mettre d'erreur pour ne pas bloquer l'UI
      })

      // ========== LOGOUT ==========
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

// ============================================
// EXPORTS
// ============================================

// Actions synchrones
export const {
  setUser,
  setToken,
  logout,
  clearError,
  setLoading,
  restoreSession
} = authSlice.actions;

// Sélecteurs
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

// Sélecteur du rôle
export const selectUserRole = (state) => state.auth.user?.role;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
export const selectIsFormateur = (state) => state.auth.user?.role === 'formateur';
export const selectIsApprenant = (state) => state.auth.user?.role === 'apprenant';

// Réducteur par défaut
export default authSlice.reducer;
