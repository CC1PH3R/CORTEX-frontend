import api from '../../api/axios';

const GraceService = {
  grant: async (clientId: number, days: number, reason: string) => {
    const response = await api.post('/grace/grant', 
      { clientId, days, reason },
      { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
    );
    return response.data;
  },

  revoke: async (clientId: number, reason: string) => {
    const response = await api.post('/grace/revoke',
      { clientId, reason },
      { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
    );
    return response.data;
  },

  getHistory: async (clientId: number) => {
    const response = await api.get(`/grace/history/${clientId}`,
      { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
    );
    return response.data;
  },
};

export default GraceService;