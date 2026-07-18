import { motion } from 'framer-motion';
import { Outlet } from 'react-router-dom';
import WhatsAppButton from '../common/WhatsAppButton';
import Footer from './Footer';
import Navbar from './Navbar';
import NotificationBell from '../common/NotificationBell';

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <NotificationBell />
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Layout;
