import api from '../../api/axios';

class TenantService {
  // Get all tenants with filtering and pagination
  async getAllTenants(params = {}) {
    try {
      const response = await api.get('/superadmin/tenants', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Get all tenants failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch tenants'
      };
    }
  }

  // Get single tenant by ID with detailed information
  async getTenantById(tenantId) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant by ID failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch tenant details'
      };
    }
  }

  // Create new tenant (basic info only)
  async createTenant(tenantData) {
    try {
      const response = await api.post('/superadmin/tenants', tenantData);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Create tenant failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create tenant'
      };
    }
  }

  // Setup tenant admin user after tenant creation
  async setupTenantAdmin(tenantId, adminData) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/setup/admin`, adminData);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
        nextSteps: response.data.nextSteps
      };
    } catch (error) {
      console.error('Setup tenant admin failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create tenant admin'
      };
    }
  }

  // Update tenant information
  async updateTenant(tenantId, updates) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}`, updates);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update tenant'
      };
    }
  }

  // Update tenant status (active, suspended, etc.)
  async updateTenantStatus(tenantId, status) {
    try {
      const response = await api.patch(`/superadmin/tenants/${tenantId}/status`, { status });
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant status failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update tenant status'
      };
    }
  }

  // Delete tenant by ID (soft delete with confirmation)
  async deleteTenant(tenantId) {
    try {
      const response = await api.delete(`/superadmin/tenants/${tenantId}`, {
        data: { confirm: 'DELETE' }
      });
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Delete tenant failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to delete tenant'
      };
    }
  }

  // ========== CREDENTIALS MANAGEMENT ==========

  // Configure M-Pesa credentials for tenant
  async configureMpesa(tenantId, mpesaConfig) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/credentials/mpesa`, mpesaConfig);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Configure M-Pesa failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to configure M-Pesa'
      };
    }
  }

  // Configure Africa's Talking credentials for tenant
  async configureAfricasTalking(tenantId, atConfig) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/credentials/africastalking`, atConfig);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Configure Africa\'s Talking failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to configure Africa\'s Talking'
      };
    }
  }

  // Configure MikroTik router ID for tenant
  async configureMikrotik(tenantId, mikrotikConfig) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/credentials/mikrotik`, mikrotikConfig);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Configure MikroTik failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to configure MikroTik'
      };
    }
  }

  // Get tenant credentials (decrypted)
  async getTenantCredentials(tenantId) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/credentials`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get tenant credentials failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch credentials'
      };
    }
  }

  // Update tenant credentials (partial update)
  async updateTenantCredentials(tenantId, credentials) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}/credentials`, credentials);
      return {
        success: true,
        message: response.data.message,
        updated: response.data.updated
      };
    } catch (error) {
      console.error('Update tenant credentials failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update credentials'
      };
    }
  }

  // ========== TESTING & SETUP ==========

  // Register M-Pesa webhooks automatically
  async registerMpesaWebhooks(tenantId) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/setup/mpesa-register`);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Register M-Pesa webhooks failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to register M-Pesa webhooks'
      };
    }
  }

  // Test M-Pesa connection
  async testMpesaConnection(tenantId) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/test/mpesa`);
      return {
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Test M-Pesa connection failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'M-Pesa connection test failed'
      };
    }
  }

  // Test Africa's Talking connection
  async testAfricasTalking(tenantId, testPhone) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/test/africastalking`, { testPhone });
      return {
        success: response.data.success,
        message: response.data.message
      };
    } catch (error) {
      console.error('Test Africa\'s Talking failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'SMS test failed'
      };
    }
  }

  // Test MikroTik connection
  async testMikrotikConnection(tenantId) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/test/mikrotik`);
      return {
        success: response.data.success,
        message: response.data.message,
        router: response.data.router
      };
    } catch (error) {
      console.error('Test MikroTik connection failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'MikroTik connection test failed'
      };
    }
  }

  // ========== USER MANAGEMENT ==========

  // Get all users for a tenant
  async getTenantUsers(tenantId) {
    try {
      const response = await api.get(`/superadmin/tenants/${tenantId}/users`);
      return {
        success: true,
        data: response.data.data,
        count: response.data.count
      };
    } catch (error) {
      console.error('Get tenant users failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch tenant users'
      };
    }
  }

  // Create new admin user for tenant
  async createTenantUser(tenantId, userData) {
    try {
      const response = await api.post(`/superadmin/tenants/${tenantId}/users`, userData);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Create tenant user failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to create user'
      };
    }
  }

  // Update tenant user
  async updateTenantUser(tenantId, userId, updates) {
    try {
      const response = await api.put(`/superadmin/tenants/${tenantId}/users/${userId}`, updates);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Update tenant user failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to update user'
      };
    }
  }

  // Delete tenant user
  async deleteTenantUser(tenantId, userId) {
    try {
      const response = await api.delete(`/superadmin/tenants/${tenantId}/users/${userId}`);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Delete tenant user failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to delete user'
      };
    }
  }

  // ========== ANALYTICS ==========

  // Get tenant analytics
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
        error: error.response?.data?.error || 'Failed to fetch analytics'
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
        error: error.response?.data?.error || 'Failed to fetch billing info'
      };
    }
  }
}

export default new TenantService();