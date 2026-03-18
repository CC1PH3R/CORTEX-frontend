import api from '../../api/axios';

const MikroTikService = {
  getHealth: async () => {
    try {
      const response = await api.get('/mikrotik/health');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get router health');
    }
  },

  testConnection: async () => {
    try {
      const response = await api.post('/mikrotik/test');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Connection test failed');
    }
  },

  getLastIntegrity: async () => {
    try {
      const response = await api.get('/mikrotik/integrity/last');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to get last integrity result');
    }
  },

  checkIntegrity: async () => {
    try {
      const response = await api.get('/mikrotik/integrity/check');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Integrity check failed');
    }
  },

  resolveIntegrityIssues: async (type, accounts) => {
    try {
      const response = await api.post('/mikrotik/integrity/resolve', { type, accounts });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to resolve integrity issues');
    }
  }
};

export default MikroTikService;
