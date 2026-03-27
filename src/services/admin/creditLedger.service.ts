import api from '../../api/axios';

const CreditLedgerService = {
  // Get client's balance and transaction history
  getClientBalance: async (clientId: number, limit = 20) => {
    const response = await api.get(`/credit-balance/client/${clientId}?limit=${limit}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Get all clients with positive credit balance
  getClientsWithBalance: async () => {
    const response = await api.get('/credit-balance/clients-with-balance', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Manual balance adjustment by admin
  adjustBalance: async (clientId: number, amount: number, reason: string) => {
    const response = await api.post(
      `/credit-balance/adjust/${clientId}`,
      { amount, reason },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Manually apply payment to balance
  applyPaymentToBalance: async (paymentId: number, clientId: number) => {
    const response = await api.post(
      `/credit-balance/apply-payment/${paymentId}`,
      { clientId },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Activate subscription from credit balance
  activateSubscription: async (clientId: number) => {
    const response = await api.post(
      `/subscriptions/activate/${clientId}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  },

  // Get all clients (for dropdown selections)
  getClients: async () => {
    const response = await api.get('/clients', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  }
};

export default CreditLedgerService;