import api from '../../api/axios';

export type SmsCapabilityState = 'ready' | 'unconfigured' | 'exhausted';

const authHeaders = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

const SMSService = {
    getHistory: async () => {
        const response = await api.get('/sms/history', authHeaders());
        return response.data;
    },

    getCapability: async (): Promise<{ success: boolean; state: SmsCapabilityState }> => {
        const response = await api.get('/sms/capability', authHeaders());
        return response.data;
    },

    resume: async (): Promise<{ success: boolean; state: SmsCapabilityState }> => {
        const response = await api.post('/sms/resume', {}, authHeaders());
        return response.data;
    }
};

export default SMSService;
