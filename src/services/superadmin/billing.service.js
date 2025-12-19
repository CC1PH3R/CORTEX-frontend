import api from '../../api/axios';

class BillingService {
  // Get billing overview
  async getBillingOverview() {
    try {
      const response = await api.get('/superadmin/billing/overview');
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get billing overview failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch billing overview'
      };
    }
  }

  // Get tenant billing information
  async getTenantBilling(tenantId) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/billing`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant billing failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch tenant billing'
      };
    }
  }
}

export default new BillingService();