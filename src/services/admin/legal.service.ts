import api from '../../api/axios';

const legalService = {
  /**
   * Check if current user needs to accept legal documents
   */
  checkAcceptance: async () => {
    try {
      const response = await api.get('/legal/check');
      return response.data;
    } catch (error) {
      console.error('Failed to check legal acceptance:', error);
      throw error;
    }
  },

  /**
   * Record user's acceptance of legal documents
   */
  recordAcceptance: async (acceptedDocuments: string[]) => {
    try {
      const response = await api.post('/legal/accept', {
        acceptedDocuments
      });
      return response.data;
    } catch (error) {
      console.error('Failed to record acceptance:', error);
      throw error;
    }
  },

  /**
   * Get user's acceptance history
   */
  getAcceptanceHistory: async () => {
    try {
      const response = await api.get('/legal/history');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch acceptance history:', error);
      throw error;
    }
  },

  /**
   * Get current document versions
   */
  getDocumentVersions: async () => {
    try {
      const response = await api.get('/legal/versions');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch document versions:', error);
      throw error;
    }
  }
};

export default legalService;