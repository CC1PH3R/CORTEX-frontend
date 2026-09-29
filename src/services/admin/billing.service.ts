import api from '../../api/axios';

const BillingService = {
  async getAccountInfo() {
    const response = await api.get('/account/info');
    return response.data;
  },

  async getCurrentBilling() {
    const response = await api.get('/account/billing/current');
    return response.data;
  },

  async getBillingHistory(limit = 12) {
    const response = await api.get('/account/billing/history', {
      params: { limit }
    });
    return response.data;
  },

  async getBillingSummary() {
    const response = await api.get('/account/billing/summary');
    return response.data;
  },

  async getUnpaidSummary() {
    const response = await api.get('/account/billing/unpaid');
    return response.data;
  },

  async getReferral() {
    const response = await api.get('/account/referral');
    return response.data;
  }
};

export default BillingService;