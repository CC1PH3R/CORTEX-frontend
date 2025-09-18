import api from '../api/axios';

const SubscriptionService = {
  getAll: async () => api.get('/subscriptions'),
  create: async (data) => api.post('/subscriptions', data),
  update: async (id, data) => api.put(`/subscriptions/${id}`, data),
  renew: async (id) => api.post(`/subscriptions/${id}/renew`),
  cancel: async (id) => api.delete(`/subscriptions/${id}`),
  getClients: async () => api.get('/clients'),
  getPackages: async () => api.get('/packages')
};

export default SubscriptionService;