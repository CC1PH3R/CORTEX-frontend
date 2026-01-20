import api from '../../api/axios';

const BulkSMSService = {
  /**
   * Send bulk SMS to selected clients
   * @param {Object} data - { name, templateId?, message, recipientFilter?, recipientIds? }
   */
  sendBulkSMS: async (data) => {
    const response = await api.post('/sms/bulk/send', data);
    return response.data;
  },

  /**
   * Preview bulk SMS - get recipient count and cost estimate
   * @param {Object} data - { recipientFilter?, recipientIds? }
   */
  previewBulkSMS: async (data) => {
    const response = await api.post('/sms/bulk/preview', data);
    return response.data;
  },

  /**
   * Get campaign details and progress
   * @param {number} id - Campaign ID
   */
  getCampaign: async (id) => {
    const response = await api.get(`/sms/bulk/campaigns/${id}`);
    return response.data;
  },

  /**
   * Get all campaigns with pagination
   * @param {Object} params - { limit?, offset?, status? }
   */
  getCampaigns: async (params = {}) => {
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
  createTemplate: async (data) => {
    const response = await api.post('/sms/bulk/templates', data);
    return response.data;
  },

  /**
   * Update SMS template
   * @param {number} id - Template ID
   * @param {Object} data - { name?, message?, variables? }
   */
  updateTemplate: async (id, data) => {
    const response = await api.put(`/sms/bulk/templates/${id}`, data);
    return response.data;
  },

  /**
   * Delete SMS template
   * @param {number} id - Template ID
   */
  deleteTemplate: async (id) => {
    const response = await api.delete(`/sms/bulk/templates/${id}`);
    return response.data;
  }
};

export default BulkSMSService;
