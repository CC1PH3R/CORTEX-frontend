import api from '../../api/axios';

const ReconciliationService = {
  retrySubscriptionActivation: async (subscriptionId: number) => {
    return api.post(`/reconciliation/subscriptions/${subscriptionId}/retry-activation`);
  },
};

export default ReconciliationService;
