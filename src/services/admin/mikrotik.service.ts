import api from '../../api/axios';
import { extractApiError } from '../utils';

const MikroTikService = {
  getHealth: async () => {
    try {
      const response = await api.get('/mikrotik/health');
      return response.data;
    } catch (error) {
      throw new Error(extractApiError(error, 'Failed to get router health'));
    }
  },

  openRouterUi: async () => {
    try {
      const response = await api.post('/mikrotik/ui-session');
      return response.data as { success: boolean; url: string };
    } catch (error) {
      throw new Error(extractApiError(error, 'Could not open the router'));
    }
  },

  testConnection: async () => {
    try {
      const response = await api.post('/mikrotik/test');
      return response.data;
    } catch (error) {
      throw new Error(extractApiError(error, 'Connection test failed'));
    }
  },

  getLastIntegrity: async () => {
    try {
      const response = await api.get('/mikrotik/integrity/last');
      return response.data;
    } catch (error) {
      throw new Error(extractApiError(error, 'Failed to get last integrity result'));
    }
  },

  checkIntegrity: async () => {
    try {
      const response = await api.get('/mikrotik/integrity/check');
      return response.data;
    } catch (error) {
      throw new Error(extractApiError(error, 'Integrity check failed'));
    }
  },

  resolveIntegrityIssues: async (type: string, accounts: string[]) => {
    try {
      const response = await api.post('/mikrotik/integrity/resolve', { type, accounts });
      return response.data;
    } catch (error) {
      throw new Error(extractApiError(error, 'Failed to resolve integrity issues'));
    }
  }
};

export default MikroTikService;
