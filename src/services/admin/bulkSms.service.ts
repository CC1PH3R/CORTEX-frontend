import api from '../../api/axios';

interface BulkSMSData {
  name: string;
  templateId?: number;
  message: string;
  recipientFilter?: Record<string, unknown>;
  recipientIds?: number[];
}

interface SMSTemplateData {
  name: string;
  message: string;
  variables?: string[];
}

const BulkSMSService = {
  /**
   * Send bulk SMS to selected clients
   */
  sendBulkSMS: async (data: BulkSMSData) => {
    const response = await api.post('/sms/bulk/send', data);
    return response.data;
  },

  /**
   * Preview bulk SMS - get recipient count and cost estimate
   */
  previewBulkSMS: async (data: Pick<BulkSMSData, 'recipientFilter' | 'recipientIds'>) => {
    const response = await api.post('/sms/bulk/preview', data);
    return response.data;
  },

  /**
   * Get campaign details and progress
   */
  getCampaign: async (id: number) => {
    const response = await api.get(`/sms/bulk/campaigns/${id}`);
    return response.data;
  },

  /**
   * Get all campaigns with pagination
   * @param {Object} params - { limit?, offset?, status? }
   */
  getCampaigns: async (params: { limit?: number; offset?: number; status?: string } = {}) => {
    const response = await api.get('/sms/bulk/campaigns', { params });
    return response.data;
  },

  /**
   * Get all SMS templates
   */
  getTemplates: async () => {
    const response = await api.get('/sms/bulk/templates');
    return response.data;
  },

  /**
   * Create SMS template
   * @param {Object} data - { name, message, variables }
   */
  createTemplate: async (data: SMSTemplateData) => {
    const response = await api.post('/sms/bulk/templates', data);
    return response.data;
  },

  /**
   * Update SMS template
   * @param {number} id - Template ID
   * @param {Object} data - { name?, message?, variables? }
   */
  updateTemplate: async (id: number, data: Partial<SMSTemplateData>) => {
    const response = await api.put(`/sms/bulk/templates/${id}`, data);
    return response.data;
  },

  /**
   * Delete SMS template
   * @param {number} id - Template ID
   */
  deleteTemplate: async (id: number) => {
    const response = await api.delete(`/sms/bulk/templates/${id}`);
    return response.data;
  }
};

export default BulkSMSService;
