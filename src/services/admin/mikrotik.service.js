import api from '../../api/axios';

const MikroTikService = {
  getHealth: async () => {
    try {
      const response = await api.get('/mikrotik/health');
      return response.data;
    } catch (error) {
      throw new error(error.response?.data?.message || 'Failed to get router health');
    }
  },

  testConnection: async () => {
    try {
      const response = await api.post('/mikrotik/test');
      return response.data;
    } catch (error) {
      throw new error(error.response?.data?.message || 'Connection test failed');
    }
  }
};

export default MikroTikService;