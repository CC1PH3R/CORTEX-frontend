// services/dashboard.service.js
import api from '../../api/axios';

const DashboardService = {
  getMetrics: async () => {
    const response = await api.get('/dashboard/metrics', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  getFinancials: async () => {
    const response = await api.get('/dashboard/financials', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  getRevenueByPackage: async () => {
    const response = await api.get('/dashboard/revenue-by-package', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  getClientGrowth: async () => {
    const response = await api.get('/dashboard/client-growth', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  getSystemHealth: async () => {
    const response = await api.get('/dashboard/health', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  }
};

export default DashboardService;