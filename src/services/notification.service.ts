import api from '../api/axios';
import type { Notification } from '../types';

const NotificationService = {
  getAll: async (limit = 50, unreadOnly = false): Promise<{ data: Notification[] }> => {
    const response = await api.get('/notifications', {
      params: { limit, unreadOnly }
    });
    return response.data;
  },

  getUnreadCount: async (): Promise<{ count: number }> => {
    const response = await api.get('/notifications/count');
    return response.data;
  },

  markAsRead: async (notificationId: number): Promise<void> => {
    await api.post(`/notifications/${notificationId}/read`, {});
  },

  markAllAsRead: async (): Promise<void> => {
    await api.post('/notifications/read-all', {});
  },

  deleteNotification: async (notificationId: number): Promise<void> => {
    await api.delete(`/notifications/${notificationId}`);
  }
};

export default NotificationService;
