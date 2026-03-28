import api from '../../api/axios';
import { extractApiError } from '../utils';

class QueueService {
  // Get queue health status
  async getQueueHealth() {
    try {
      const response = await api.get('/superadmin/system/queues');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get queue health failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch queue health')
      };
    }
  }

  /**
   * Get BullMQ dashboard URL (Client-side use)
   */
  getDashboardUrl(): string {
    const apiBaseURL = import.meta.env.VITE_API_URL;

    let serverRoot: string;
    try {
      const url = new URL(apiBaseURL);
      if (url.pathname.endsWith('/v1')) {
        url.pathname = url.pathname.replace(/\/v1$/, '');
        serverRoot = (url.origin + url.pathname).replace(/\/$/, '');
      } else {
        serverRoot = url.origin;
      }
    } catch {
      serverRoot = apiBaseURL.replace(/\/v1$/, '').replace(/\/$/, '');
    }

    // Append current JWT so the dashboard middleware can authenticate the iframe
    const token = localStorage.getItem('token');
    const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';

    return `${serverRoot}/admin/queues${tokenParam}`;
  }
}

export default new QueueService();