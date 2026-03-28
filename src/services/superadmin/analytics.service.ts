import api from '../../api/axios';
import { extractApiError } from '../utils';

class AnalyticsService {
  // Get platform-wide analytics
  async getPlatformAnalytics() {
    try {
      const response = await api.get('/superadmin/analytics/platform');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get platform analytics failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch platform analytics')
      };
    }
  }

  // Get tenant-specific analytics
  async getTenantAnalytics(tenantId: number) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/analytics`);
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant analytics failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch tenant analytics')
      };
    }
  }
}

export default new AnalyticsService();