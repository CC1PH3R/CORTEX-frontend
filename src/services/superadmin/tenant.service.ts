import api from '../../api/axios';
import { extractApiError } from '../utils';
import type { CreateTenantRequest, SetupTenantAdminRequest, TenantCredentialsRequest, TenantStatus } from '../../types';

export type TenantReferral = {
  id: number;
  status: 'PROVISIONED' | 'QUALIFIED' | 'CREDITED' | 'REJECTED';
  code: string;
  creditAmount: number;
  creditApplied: number;
  referrer: { id: number; displayName: string; subdomain: string; status: string };
};

export type PendingReferral = {
  id: number;
  status: 'PROVISIONED' | 'QUALIFIED';
  creditRemaining: number;
  createdAt: string;
  referrer: { id: number; displayName: string; subdomain: string; status: string };
  referred: { id: number; displayName: string; subdomain: string; status: string };
};

class TenantService {
  // Get all tenants with filtering and pagination
  async getAllTenants(params: Record<string, string | number> = {}) {
    try {
      const response = await api.get('/superadmin/tenants', { params });
      return {
        success: true as const,
        data: response.data
      };
    } catch (error) {
      console.error('Get all tenants failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch tenants')
      };
    }
  }

  // Get single tenant by ID with detailed information
  async getTenantById(tenantId: number) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}`);
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant by ID failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch tenant details')
      };
    }
  }

  // Create new tenant (basic info only)
  async createTenant(tenantData: CreateTenantRequest) {
    try {
      const response = await api.post('/superadmin/tenants', tenantData);
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Create tenant failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to create tenant')
      };
    }
  }

  // Setup tenant admin user after tenant creation
  async setupTenantAdmin(tenantId: number, adminData: SetupTenantAdminRequest) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/setup/admin`, adminData);
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message,
        nextSteps: response.data.nextSteps
      };
    } catch (error) {
      console.error('Setup tenant admin failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to create tenant admin')
      };
    }
  }

  // Update tenant information
  async updateTenant(tenantId: number, updates: Partial<CreateTenantRequest>) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}`, updates);
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to update tenant')
      };
    }
  }

  // Update tenant subscription tier and price per client
  async updateTenantTier(tenantId: number, subscriptionTier: string, pricePerClient?: number) {
    try {
      const response = await api.patch(`/superadmin/tenants/${tenantId}/tier`, {
        subscriptionTier,
        ...(pricePerClient !== undefined && { pricePerClient })
      });
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant tier failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to update tenant tier')
      };
    }
  }

  // Update tenant status (active, suspended, etc.)
  async updateTenantStatus(tenantId: number, status: TenantStatus) {
    try {
      const response = await api.patch(`/superadmin/tenants/${tenantId}/status`, { status });
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant status failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to update tenant status')
      };
    }
  }

  // Delete tenant by ID (soft delete with confirmation)
  async deleteTenant(tenantId: number) {
    try {
      const response = await api.delete(`/superadmin/tenants/${tenantId}`, {
        data: { confirm: 'DELETE' }
      });
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Delete tenant failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to delete tenant')
      };
    }
  }

  // ========== CREDENTIALS MANAGEMENT ==========

  // Configure M-Pesa credentials for tenant
  async configureMpesa(tenantId: number, mpesaConfig: Record<string, string>) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/credentials/mpesa`, mpesaConfig);
      return {
        success: true as const,
        message: response.data.message
      };
    } catch (error) {
      console.error('Configure M-Pesa failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to configure M-Pesa')
      };
    }
  }

  // Configure Africa's Talking credentials for tenant
  async configureAfricasTalking(tenantId: number, atConfig: TenantCredentialsRequest['atConfig']) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/credentials/africastalking`, atConfig);
      return {
        success: true as const,
        message: response.data.message
      };
    } catch (error) {
      console.error('Configure Africa\'s Talking failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to configure Africa\'s Talking')
      };
    }
  }

  // Configure MikroTik router ID for tenant
  async configureMikrotik(tenantId: number, mikrotikConfig: TenantCredentialsRequest['mikrotikConfig']) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/credentials/mikrotik`, mikrotikConfig);
      return {
        success: true as const,
        message: response.data.message
      };
    } catch (error) {
      console.error('Configure MikroTik failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to configure MikroTik')
      };
    }
  }

  // Get tenant credentials (decrypted)
  async getTenantCredentials(tenantId: number) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/credentials`);
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant credentials failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch credentials')
      };
    }
  }

  // Update tenant credentials (partial update)
  async updateTenantCredentials(tenantId: number, credentials: Partial<TenantCredentialsRequest>) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}/credentials`, credentials);
      return {
        success: true as const,
        message: response.data.message,
        updated: response.data.updated
      };
    } catch (error) {
      console.error('Update tenant credentials failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to update credentials')
      };
    }
  }

  // ========== TESTING & SETUP ==========

  // Register M-Pesa webhooks automatically
  async registerMpesaWebhooks(tenantId: number) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/setup/mpesa-register`);
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Register M-Pesa webhooks failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to register M-Pesa webhooks')
      };
    }
  }

  // Test M-Pesa connection
  async testMpesaConnection(tenantId: number) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/test/mpesa`);
      return {
        success: response.data.success as boolean,
        message: response.data.message as string
      };
    } catch (error) {
      console.error('Test M-Pesa connection failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'M-Pesa connection test failed')
      };
    }
  }

  // Test Africa's Talking connection
  async testAfricasTalking(tenantId: number, testPhone: string) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/test/africastalking`, { testPhone });
      return {
        success: response.data.success as boolean,
        message: response.data.message as string
      };
    } catch (error) {
      console.error('Test Africa\'s Talking failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'SMS test failed')
      };
    }
  }

  // Test MikroTik connection
  async testMikrotikConnection(tenantId: number) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/test/mikrotik`);
      return {
        success: response.data.success as boolean,
        message: response.data.message as string,
        router: response.data.router
      };
    } catch (error) {
      console.error('Test MikroTik connection failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'MikroTik connection test failed')
      };
    }
  }

  // ========== USER MANAGEMENT ==========

  // Get all users for a tenant
  async getTenantUsers(tenantId: number) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/users`);
      return {
        success: true as const,
        data: response.data.data,
        count: response.data.count
      };
    } catch (error) {
      console.error('Get tenant users failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch tenant users')
      };
    }
  }

  // Create new admin user for tenant
  async createTenantUser(tenantId: number, userData: { email: string; username: string; password: string }) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/users`, userData);
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Create tenant user failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to create user')
      };
    }
  }

  // Update tenant user
  async updateTenantUser(tenantId: number, userId: number, updates: Record<string, unknown>) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}/users/${userId}`, updates);
      return {
        success: true as const,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant user failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to update user')
      };
    }
  }

  // Delete tenant user
  async deleteTenantUser(tenantId: number, userId: number) {
    try {
      const response = await api.delete(`/superadmin/tenants/${tenantId}/users/${userId}`);
      return {
        success: true as const,
        message: response.data.message
      };
    } catch (error) {
      console.error('Delete tenant user failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to delete user')
      };
    }
  }

  // ========== ANALYTICS ==========

  // Get tenant analytics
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
        error: extractApiError(error, 'Failed to fetch analytics')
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
        error: extractApiError(error, 'Failed to fetch billing info')
      };
    }
  }

  async listReferrals() {
    try {
      const response = await api.get('/superadmin/referrals');
      return { success: true as const, data: response.data.data as PendingReferral[] };
    } catch (error) {
      return { success: false as const, error: extractApiError(error, 'Failed to fetch referrals') };
    }
  }

  async getTenantReferral(tenantId: number) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/referral`);
      return { success: true as const, data: response.data.data as TenantReferral | null };
    } catch (error) {
      return { success: false as const, error: extractApiError(error, 'Failed to fetch referral') };
    }
  }

  async setTenantReferral(tenantId: number, referralCode: string) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}/referral`, { referralCode });
      return { success: true as const, data: response.data.data };
    } catch (error) {
      return { success: false as const, error: extractApiError(error, 'Failed to update referral') };
    }
  }

  async qualifyReferral(referralId: number) {
    try {
      const response = await api.post(`/superadmin/referrals/${referralId}/qualify`);
      return { success: true as const, data: response.data.data };
    } catch (error) {
      return { success: false as const, error: extractApiError(error, 'Failed to confirm referral') };
    }
  }

  async rejectReferral(referralId: number) {
    try {
      const response = await api.post(`/superadmin/referrals/${referralId}/reject`);
      return { success: true as const, data: response.data.data };
    } catch (error) {
      return { success: false as const, error: extractApiError(error, 'Failed to reject referral') };
    }
  }
}

export default new TenantService();