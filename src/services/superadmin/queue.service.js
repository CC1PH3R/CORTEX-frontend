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
   * Returns the URL for the BullMQ Board UI, with the current JWT appended
   * as a query param so the initial iframe navigation can authenticate.
   * The backend middleware bakes a session cookie from the token, which all
   * subsequent Board JS requests use automatically.
   */
  getDashboardUrl() {
    // Get API base URL from environment variables
    const apiBaseURL = import.meta.env.VITE_API_URL;

    // Remove '/v1' suffix to get server root
    const serverRoot = apiBaseURL.replace(/\/v1$/, '');

    // Append current JWT so the dashboard middleware can authenticate the iframe
    const token = localStorage.getItem('token');
    const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';

    return `${serverRoot}/admin/queues${tokenParam}`;
  }
}

export default new QueueService();