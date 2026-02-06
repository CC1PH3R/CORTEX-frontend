import api from '../api/axios';

const NotificationService = {
  getAll: async (limit = 50, unreadOnly = false) => {
    const response = await api.get('/notifications', {
      params: { limit, unreadOnly }
    });
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/notifications/count');
    return response.data;
  },

  markAsRead: async (notificationId) => {
    const response = await api.post(`/notifications/${notificationId}/read`, {});
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.post('/notifications/read-all', {});
    return response.data;
  },

  deleteNotification: async (notificationId) => {
    const response = await api.delete(`/notifications/${notificationId}`);
    return response.data;
  }
};

export default NotificationService;
