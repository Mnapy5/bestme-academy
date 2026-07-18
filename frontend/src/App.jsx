import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import AboutPage from './pages/AboutPage';
import BlogDetailPage from './pages/BlogDetailPage';
import BlogPage from './pages/BlogPage';
import ContactPage from './pages/ContactPage';
import DashboardPage from './pages/DashboardPage';
import EventDetailPage from './pages/EventDetailPage';
import EventsPage from './pages/EventsPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import FormationDetailPage from './pages/FormationDetailPage';
import FormationLearningPage from './pages/FormationLearningPage';
import FormationsPage from './pages/FormationsPage';
import HomePage from './pages/HomePage';
import InscriptionPage from './pages/InscriptionPage';
import LoginPage from './pages/LoginPage';
import QuickEnrollPage from './pages/QuickEnrollPage';
import SubmitTestimonial from './pages/SubmitTestimonial';
import TestimonialsPage from './pages/TestimonialsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ApprenantDashboard from './pages/apprenant/ApprenantDashboard';
import FormateurDashboard from './pages/formateur/FormateurDashboard';
import MyMessages from './pages/user/MyMessages';
import NotificationsPage from './pages/user/NotificationsPage';
import { store } from './store';
import { fetchUser } from './store/slices/authSlice';

// Charger l'utilisateur au démarrage
const token = localStorage.getItem('token');
if (token) {
  store.dispatch(fetchUser());
}

function App() {
  return (
    <Provider store={store}>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#022B3F', color: '#fff' } }} />
        <Routes>
          {/* Routes publiques avec Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/formations" element={<FormationsPage />} />
            <Route path="/formations/:slug" element={<FormationDetailPage />} />
            <Route path="/formations/:slug/learn" element={<FormationLearningPage />} />
            <Route path="/evenements" element={<EventsPage />} />
            <Route path="/evenements/:slug" element={<EventDetailPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/inscription" element={<InscriptionPage />} />
            <Route path="/inscription-rapide/:slug" element={<QuickEnrollPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/temoignages" element={<TestimonialsPage />} />
            <Route path="/donner-mon-avis" element={<SubmitTestimonial />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/mes-messages" element={<MyMessages />} />
            <Route path="/notifications" element={<NotificationsPage />} />


          </Route>

          {/* Dashboard (redirection selon rôle) */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Dashboards par rôle */}
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/formateur/*" element={<FormateurDashboard />} />
          <Route path="/apprenant/*" element={<ApprenantDashboard />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
