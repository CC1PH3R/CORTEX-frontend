import api from '../../api/axios';

class QueueService {
  // Get queue health status
  async getQueueHealth() {
    try {
      const response = await api.get('/superadmin/system/queues');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get queue health failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch queue health'
      };
    }
  }

  /**
   * Get BullMQ dashboard URL (Client-side use)
   * Returns the URL for the BullMQ Board UI
   */
  getDashboardUrl() {
    // Get API base URL from environment variables
    const apiBaseURL = import.meta.env.VITE_API_URL;
    
    // Remove '/v1' suffix to get server root
    const serverRoot = apiBaseURL.replace(/\/v1$/, '');
    
    // Queue dashboard is at /admin/queues (not under /v1/)
    return `${serverRoot}/admin/queues`;
  }
}

export default new QueueService();