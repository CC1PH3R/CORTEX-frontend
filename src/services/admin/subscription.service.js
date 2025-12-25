import api from '../../api/axios';

const SubscriptionService = {
  getAll: async () => api.get('/subscriptions')
};

export default SubscriptionService;