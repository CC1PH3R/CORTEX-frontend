import api from '../api/axios';
import type { ApiResponse } from '../types';

const NotificationService = {
  getAll: async (limit = 50, unreadOnly = false): Promise<ApiResponse> => {
    const response = await api.get('/notifications', {
      params: { limit, unreadOnly }
    });
    return response.data;
  },

  getUnreadCount: async (): Promise<ApiResponse<{ count: number }>> => {
    const response = await api.get('/notifications/count');
    return response.data;
  },

  markAsRead: async (notificationId: number): Promise<ApiResponse> => {
    const response = await api.post(`/notifications/${notificationId}/read`, {});
    return response.data;
  },

  markAllAsRead: async (): Promise<ApiResponse> => {
    const response = await api.post('/notifications/read-all', {});
    return response.data;
  },

  deleteNotification: async (notificationId: number): Promise<ApiResponse> => {
    const response = await api.delete(`/notifications/${notificationId}`);
    return response.data;
  }
};

export default NotificationService;
