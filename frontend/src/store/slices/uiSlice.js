import { createSlice } from '@reduxjs/toolkit';

/**
 * Slice pour la gestion de l'état UI global
 * Gère le loading global, les toasts, etc.
 */
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loading: false,
    sidebarOpen: false,
    theme: 'light',
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
    },
  },
});

export const { setLoading, toggleSidebar, setSidebarOpen, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
