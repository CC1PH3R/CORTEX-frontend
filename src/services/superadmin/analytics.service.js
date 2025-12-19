import api from '../../api/axios';

class AnalyticsService {
  // Get platform-wide analytics
  async getPlatformAnalytics() {
    try {
      const response = await api.get('/superadmin/analytics/platform');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get platform analytics failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch platform analytics'
      };
    }
  }

  // Get tenant-specific analytics
  async getTenantAnalytics(tenantId) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/analytics`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant analytics failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch tenant analytics'
      };
    }
  }
}

export default new AnalyticsService();