import api from '../../api/axios';

const SubscriptionService = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    
    if (params.status) queryParams.append('status', params.status);
    if (params.clientId) queryParams.append('clientId', params.clientId);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    
    const queryString = queryParams.toString();
    return api.get(`/subscriptions${queryString ? `?${queryString}` : ''}`);
  }
};

export default SubscriptionService;