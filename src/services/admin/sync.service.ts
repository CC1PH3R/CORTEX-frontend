import api from '../../api/axios';

const SyncService = {
  // Test endpoints - fetch data without importing
  testProfiles: async () => {
    const response = await api.get('/sync/test-profiles');
    return response.data;
  },

  testClients: async () => {
    const response = await api.get('/sync/test-clients');
    return response.data;
  },

  // Sync endpoints - actually import data
  syncProfiles: async (profileNames: string[]) => {
    const response = await api.post('/sync/profiles', { profileNames });
    return response.data;
  },

  syncClients: async (clientNames: string[] | null = null) => {
    const response = await api.post('/sync/clients', 
      { clientNames } // Pass array of client names or null for all
    );
    return response.data;
  },

  // Verification endpoint
  verifySyncStatus: async () => {
    const response = await api.get('/sync/verify');
    return response.data;
  }
};

export default SyncService;