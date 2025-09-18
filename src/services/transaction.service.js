import api from '../api/axios';

const TransactionService = {
  getAll: async () => api.get('/payments'),
  createManual: async (data) => api.post('/transactions/manual', data),
  confirmMpesa: async (data) => api.post('/transactions/mpesa', data),
  getClients: async () => api.get('/clients')
};

export default TransactionService;