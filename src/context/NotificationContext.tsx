import { createContext, useState, useEffect, useContext, useCallback, useRef, type ReactNode } from 'react';
import NotificationService from '../services/notification.service';
import { useAuth } from './AuthContext';
import useToast from '../hooks/useToast';
import type { Notification } from '../types';

interface NotificationContextValue {
  notifications: Notification[];
  urgentNotifications: Notification[];
  hasUrgentUnread: boolean;
  unreadCount: number;
  loading: boolean;
  fetchNotifications: (limit?: number, unreadOnly?: boolean) => Promise<Notification[] | undefined>;
  fetchUnreadCount: (showToast?: boolean) => Promise<void>;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

const POLL_INTERVAL = 30000;
const URGENT_NOTIFICATION_TYPES = new Set([
  'SMS_CREDIT_EXHAUSTED',
  'STUCK_PAYMENT',
  'RECONCILIATION_FAILED',
  'ACTIVATION_INCONSISTENCY',
  'ACTIVATION_BLOCKED',
]);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [urgentNotifications, setUrgentNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previousUnreadCountRef = useRef(0);

  const fetchUnreadCount = useCallback(async (showToastOnNew = false) => {
    if (!user) return;

    try {
      const response = await NotificationService.getUnreadCount();
      const newCount = response.count || 0;

      if (showToastOnNew && newCount > previousUnreadCountRef.current) {
        const newNotifications = newCount - previousUnreadCountRef.current;
        toastRef.current.notify(
          `${newNotifications} new notification${newNotifications > 1 ? 's' : ''} require attention!`,
          { duration: 6000, icon: '🔔' }
        );
      }

      previousUnreadCountRef.current = newCount;
      setUnreadCount(newCount);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [user]);

  const fetchNotifications = useCallback(async (limit = 50, unreadOnly = false) => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await NotificationService.getAll(limit, unreadOnly);
      setNotifications(response.data || []);
      return response.data || [];
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      toastRef.current.error('Failed to load notifications');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchUrgentUnreadNotifications = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;

    try {
      const response = await NotificationService.getAll(30, true);
      const unreadUrgent = (response.data || []).filter((n) => URGENT_NOTIFICATION_TYPES.has(n.type));
      setUrgentNotifications(unreadUrgent);
    } catch (error) {
      console.error('Failed to fetch urgent notifications:', error);
    }
  }, [user]);

  const markAsRead = useCallback(async (notificationId: number) => {
    try {
      await NotificationService.markAsRead(notificationId);

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      previousUnreadCountRef.current = Math.max(0, previousUnreadCountRef.current - 1);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toastRef.current.error('Failed to mark notification as read');
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await NotificationService.markAllAsRead();

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      previousUnreadCountRef.current = 0;

      toastRef.current.success('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      toastRef.current.error('Failed to mark all as read');
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: number) => {
    try {
      await NotificationService.deleteNotification(notificationId);

      const notification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));

      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
        previousUnreadCountRef.current = Math.max(0, previousUnreadCountRef.current - 1);
      }

      toastRef.current.success('Notification deleted');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toastRef.current.error('Failed to delete notification');
    }
  }, [notifications]);

  const refresh = useCallback(async () => {
    await Promise.all([
      fetchUnreadCount(false),
      fetchNotifications(),
    ]);
  }, [fetchUnreadCount, fetchNotifications]);

  useEffect(() => {
    if (!user) {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      setNotifications([]);
      setUrgentNotifications([]);
      setUnreadCount(0);
      previousUnreadCountRef.current = 0;
      return;
    }

    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    let isCancelled = false;

    const initializePolling = async () => {
      await fetchUnreadCount(false);
      await fetchUrgentUnreadNotifications();
      if (isCancelled) {
        return;
      }
      pollIntervalRef.current = setInterval(() => {
        fetchUnreadCount(true);
        fetchUrgentUnreadNotifications();
      }, POLL_INTERVAL);
    };

    void initializePolling();

    return () => {
      isCancelled = true;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [user, fetchUnreadCount, fetchUrgentUnreadNotifications]);

  const value = {
    notifications,
    urgentNotifications,
    hasUrgentUnread: urgentNotifications.length > 0,
    unreadCount,
    loading,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};
