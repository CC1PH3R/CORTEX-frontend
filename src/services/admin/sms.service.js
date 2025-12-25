import api from '../../api/axios';

const SMSService = {
    getHistory: async () => {
        const response = await api.get('/sms/history',{
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        return response.data;
    }
};

export default SMSService;
