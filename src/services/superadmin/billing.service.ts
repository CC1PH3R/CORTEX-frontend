import api from '../../api/axios';
import { extractApiError } from '../utils';

class BillingService {
  // Get billing overview
  async getBillingOverview() {
    try {
      const response = await api.get('/superadmin/billing/overview');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get billing overview failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch billing overview')
      };
    }
  }

  // Get tenant billing information
  async getTenantBilling(tenantId: number) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/billing`);
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant billing failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch tenant billing')
      };
    }
  }
}

export default new BillingService();