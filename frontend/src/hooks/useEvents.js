import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export const useEvent = (slug) => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvent = useCallback(async () => {
    if (!slug) return;
    try {
      setLoading(true);
      const response = await axios.get(`/api/v1/events/${slug}`);
      setEvent(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement de l\'événement');
      toast.error('Événement non trouvé');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!slug) return;

    const timeoutId = setTimeout(() => {
      fetchEvent();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [slug, fetchEvent]);

  const registerForEvent = async () => {
    try {
      await axios.post(`/api/v1/events/${slug}/register`);
      toast.success('Inscription réussie !');
      fetchEvent(); // Refresh
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription');
    }
  };

  return { event, loading, error, registerForEvent, refresh: fetchEvent };
};

export const useEvents = (filters = {}) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);

  const fetchEvents = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get('/api/v1/events', {
        params: { ...filters, page }
      });
      setEvents(response.data.data);
      setPagination(response.data.meta);
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchEvents();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchEvents]);

  return { events, loading, pagination, fetchEvents };
};
