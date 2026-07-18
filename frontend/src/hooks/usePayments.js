import axios from 'axios';
import { useState } from 'react';
import toast from 'react-hot-toast';

export const usePayment = () => {
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const initiatePayment = async (paymentData) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/v1/payments/initiate', paymentData);
      setPaymentStatus('pending');
      toast.success('Paiement initié. Vérifiez votre téléphone.');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur de paiement');
      setPaymentStatus('failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async (paymentId) => {
    try {
      const response = await axios.get(`/api/v1/payments/${paymentId}`);
      setPaymentStatus(response.data.status);
      return response.data;
    } catch (error) {
      console.error('Error checking payment:', error);
    }
  };

  const getPaymentHistory = async () => {
    try {
      const response = await axios.get('/api/v1/payments/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching payment history:', error);
    }
  };

  return {
    loading,
    paymentStatus,
    initiatePayment,
    checkPaymentStatus,
    getPaymentHistory,
  };
};
