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
  // Get 12-month revenue trend from actual payments
  async getRevenueTrend() {
    try {
      const response = await api.get('/superadmin/billing/revenue-trend');
      return {
        success: true as const,
        data: response.data.data as Array<{ month: string; label: string; revenue: number }>
      };
    } catch (error) {
      console.error('Get revenue trend failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch revenue trend')
      };
    }
  }

  // Mark a finalized billing cycle as paid
  async markCycleAsPaid(cycleId: number) {
    try {
      const response = await api.patch(`/superadmin/billing/cycles/${cycleId}/payment-status`);
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Mark cycle as paid failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to mark cycle as paid')
      };
    }
  }
}

export default new BillingService();