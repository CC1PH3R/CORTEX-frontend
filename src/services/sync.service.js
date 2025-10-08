import api from '../api/axios';

const SyncService = {
  testProfiles: async () => {
    const response = await api.get('/sync/test-profiles');
    return response.data;
  },

  syncProfiles: async () => {
    const response = await api.post('/sync/profiles');
    return response.data;
  }
};

export default SyncService;