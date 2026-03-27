import api from '../../api/axios';
import { extractApiError } from '../utils';

class AuditService {
  // Get audit logs with filtering
  async getAuditLogs(params: Record<string, string | number> = {}) {
    try {
      const response = await api.get('/superadmin/audit-logs', { params });
      return {
        success: true as const,
        data: response.data.data,
        pagination: response.data.pagination
      };
    } catch (error) {
      console.error('Get audit logs failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch audit logs')
      };
    }
  }
}

export default new AuditService();