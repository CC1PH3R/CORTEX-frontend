import api from '../../api/axios';
import type { CreateClientRequest, UpdateClientRequest } from '../../types';

const ClientService = {
  getAll: async () => {
    const response = await api.get('/clients', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Get clients with optional query parameters (for bulk SMS)
  getClients: async (params: Record<string, string | number> = {}) => {
    const response = await api.get('/clients', {
      params,
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/clients/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Search client by account number
  searchByAccount: async (account: string) => {
    const response = await api.get(`/clients?search=${encodeURIComponent(account)}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    // Backend returns array directly, so return response.data which is already the array
    return { data: response.data };
  },

  create: async (clientData: CreateClientRequest) => {
    const response = await api.post('/clients', clientData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },
  
  update: async (id: number, clientData: UpdateClientRequest) => {
    const response = await api.put(`/clients/${id}`, clientData, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/clients/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  }
};

export default ClientService;