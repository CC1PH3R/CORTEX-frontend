import api from '../../api/axios';
import type { CreatePackageRequest, UpdatePackageRequest } from '../../types';

const PackageService = {
  // Get all packages
  getAll: async () => {
    const response = await api.get('/packages', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Get package by ID
  getById: async (id: number) => {
    const response = await api.get(`/packages/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    return response.data;
  },

  // Create a new package
  create: async (pkg: CreatePackageRequest) => {
    const response = await api.post('/packages', pkg,{
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  },

  // Update existing package
  update: async (id: number, pkg: UpdatePackageRequest) => {
    const response = await api.put(`/packages/${id}`, pkg, {
      headers: { 
        Authorization: `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  },

  // Delete package
  delete: async (id: number) => {
    const response = await api.delete(`/packages/${id}`, {
      headers: { 
        Authorization: `Bearer ${localStorage.getItem('token')}` 
      }
    });
    return response.data;
  }
};

export default PackageService;