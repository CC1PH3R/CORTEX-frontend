import api from '../../api/axios';

const TransactionService = {
  // Get all payments
  getAll: async () => {
    const response = await api.get('/payments', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Get stuck payments
  getStuck: async () => {
    const response = await api.get('/payments/stuck', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Manually trigger reconciliation
  triggerReconciliation: async () => {
    const response = await api.post('/reconciliation/trigger', {}, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Correct a stuck payment
  correctPayment: async (paymentId, correctedBillRefNumber, reason) => {
    const response = await api.post(`/payments/${paymentId}/correct`, {
      correctedBillRefNumber,
      reason
    }, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Get correction history
  getCorrectionHistory: async (paymentId) => {
    const response = await api.get(`/payments/${paymentId}/corrections`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Create manual payment entry
  createManualPayment: async (paymentData) => {
    const response = await api.post('/payments/manual', paymentData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  }
};

export default TransactionService;