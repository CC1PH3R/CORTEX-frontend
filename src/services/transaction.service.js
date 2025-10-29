import api from '../api/axios';

const TransactionService = {
  getAll: async () => {
    const response = await api.get('/payments', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },
};

export default TransactionService;