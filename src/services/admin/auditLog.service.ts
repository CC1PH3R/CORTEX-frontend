import api from '../../api/axios';

interface AuditLogFilters {
  page?: string;
  limit?: string;
  eventType?: string;
  success?: string;
  startDate?: string;
  endDate?: string;
}

const AuditLogService = {
  /**
   * Get audit logs with filtering and pagination
   */
  getLogs: async (filters: AuditLogFilters = {}) => {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.eventType) params.append('eventType', filters.eventType);
    if (filters.success !== undefined) params.append('success', filters.success);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);

    const response = await api.get(`/audit-logs?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  /**
   * Get login statistics
   */
  getStats: async (days = 30) => {
    const response = await api.get(`/audit-logs/stats?days=${days}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  /**
   * Get current user's activity
   */
  getMyActivity: async (limit = 20) => {
    const response = await api.get(`/audit-logs/my-activity?limit=${limit}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  }
};

export default AuditLogService;