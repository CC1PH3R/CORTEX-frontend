import api from '../../api/axios';

class AuditService {
  // Get audit logs with filtering
  async getAuditLogs(params = {}) {
    try {
      const response = await api.get('/superadmin/audit-logs', { params });
      return {
        success: true,
        data: response.data.data,
        pagination: response.data.pagination
      };
    } catch (error) {
      console.error('Get audit logs failed:', error);
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to fetch audit logs'
      };
    }
  }
}

export default new AuditService();