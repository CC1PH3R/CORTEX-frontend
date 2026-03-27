import axios from 'axios';
import api from '../../api/axios';

const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
};

const MikroTikService = {
  getHealth: async () => {
    try {
      const response = await api.get('/mikrotik/health');
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Failed to get router health'));
    }
  },

  testConnection: async () => {
    try {
      const response = await api.post('/mikrotik/test');
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Connection test failed'));
    }
  },

  getLastIntegrity: async () => {
    try {
      const response = await api.get('/mikrotik/integrity/last');
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Failed to get last integrity result'));
    }
  },

  checkIntegrity: async () => {
    try {
      const response = await api.get('/mikrotik/integrity/check');
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Integrity check failed'));
    }
  },

  resolveIntegrityIssues: async (type: string, accounts: string[]) => {
    try {
      const response = await api.post('/mikrotik/integrity/resolve', { type, accounts });
      return response.data;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Failed to resolve integrity issues'));
    }
  }
};

export default MikroTikService;
