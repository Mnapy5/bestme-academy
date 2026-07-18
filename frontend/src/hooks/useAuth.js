import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout as logoutAction } from '../store/slices/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token, loading } = useSelector((state) => state.auth);

  const isAuthenticated = !!token && !!user;
  const isAdmin = user?.role === 'admin';
  const isFormateur = user?.role === 'formateur';
  const isApprenant = user?.role === 'apprenant';

  const logout = () => {
    dispatch(logoutAction());
    navigate('/');
  };

  const requireAuth = (callback) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    callback?.();
  };

  const requireAdmin = (callback) => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    callback?.();
  };

  return {
    user,
    token,
    loading,
    isAuthenticated,
    isAdmin,
    isFormateur,
    isApprenant,
    logout,
    requireAuth,
    requireAdmin,
  };
};
