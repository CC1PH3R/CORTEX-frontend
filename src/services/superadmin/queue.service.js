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

    // Derive server root from the API base URL in a robust way
    let serverRoot;
    try {
      const url = new URL(apiBaseURL);
      // If the pathname ends with '/v1', strip that suffix; otherwise fall back to origin
      if (url.pathname.endsWith('/v1')) {
        url.pathname = url.pathname.replace(/\/v1$/, '');
        // Remove trailing slash if present
        serverRoot = (url.origin + url.pathname).replace(/\/$/, '');
      } else {
        serverRoot = url.origin;
      }
    } catch (e) {
      // Fallback: if apiBaseURL is not a valid absolute URL, preserve existing behavior
      serverRoot = apiBaseURL.replace(/\/v1$/, '').replace(/\/$/, '');
    }

    // Append current JWT so the dashboard middleware can authenticate the iframe
    const token = localStorage.getItem('token');
    const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';

    return `${serverRoot}/admin/queues${tokenParam}`;
  }
}

export default new QueueService();