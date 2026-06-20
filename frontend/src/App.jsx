import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { store } from './store';
import { fetchUser } from './store/slices/authSlice';

import Layout from './components/layout/Layout';
import AboutPage from './pages/AboutPage';
import BlogPage from './pages/BlogPage';
import ContactPage from './pages/ContactPage';
import DashboardPage from './pages/DashboardPage';
import EventsPage from './pages/EventsPage';
import FormationDetailPage from './pages/FormationDetailPage';
import FormationsPage from './pages/FormationsPage';
import HomePage from './pages/HomePage';
import InscriptionPage from './pages/InscriptionPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import FormateurDashboard from './pages/formateur/FormateurDashboard';

function App() {
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      store.dispatch(fetchUser());
    }
  }, []);

  return (
    <Provider store={store}>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#022B3F',
              color: '#fff',
            },
          }}
        />
        <AnimatePresence mode="wait">
          <Routes>
            {/* Routes publiques */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/formations" element={<FormationsPage />} />
              <Route path="/formations/:slug" element={<FormationDetailPage />} />
              <Route path="/a-propos" element={<AboutPage />} />
              <Route path="/evenements" element={<EventsPage />} />
              <Route path="/inscription" element={<InscriptionPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Routes protégées */}
              <Route path="/dashboard/*" element={<DashboardPage />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="/formateur/*" element={<FormateurDashboard />} />
            </Route>
          </Routes>
        </AnimatePresence>
      </Router>
    </Provider>
  );
}

export default App;
