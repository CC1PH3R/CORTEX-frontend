import { createContext, useState, useEffect, useContext, useCallback, useRef, type ReactNode } from 'react';
import NotificationService from '../services/notification.service';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [urgentNotifications, setUrgentNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previousUnreadCountRef = useRef(0);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async (showToast = false) => {
    if (!user) return;

    try {
      const response = await NotificationService.getUnreadCount();
      const newCount = response.count || 0;
      
      // Check if there are NEW notifications (count increased)
      if (showToast && newCount > previousUnreadCountRef.current) {
        const newNotifications = newCount - previousUnreadCountRef.current;
        toast(`${newNotifications} new notification${newNotifications > 1 ? 's' : ''} require attention!`, {
          duration: 6000,
          icon: '🔔'
        });
      }
      
      previousUnreadCountRef.current = newCount;
      setUnreadCount(newCount);
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  }, [user]);

  // Fetch all notifications
  const fetchNotifications = useCallback(async (limit = 50, unreadOnly = false) => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await NotificationService.getAll(limit, unreadOnly);
      setNotifications(response.data || []);
      return response.data || [];
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      toast.error('Failed to load notifications');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch only unread urgent notifications for banner/modal UX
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

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: number) => {
    try {
      await NotificationService.markAsRead(notificationId);
      
      // Update local state
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
      previousUnreadCountRef.current = Math.max(0, previousUnreadCountRef.current - 1);
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      await NotificationService.markAllAsRead();
      
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      previousUnreadCountRef.current = 0;
      
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all as read:', error);
      toast.error('Failed to mark all as read');
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: number) => {
    try {
      await NotificationService.deleteNotification(notificationId);
      
      // Update local state
      const notification = notifications.find(n => n.id === notificationId);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
        previousUnreadCountRef.current = Math.max(0, previousUnreadCountRef.current - 1);
      }
      
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast.error('Failed to delete notification');
    }
  }, [notifications]);

  // Refresh all notification data
  const refresh = useCallback(async () => {
    await Promise.all([
      fetchUnreadCount(false),
      fetchNotifications()
    ]);
  }, [fetchUnreadCount, fetchNotifications]);

  // Initialize polling when user is authenticated
  useEffect(() => {
    if (!user) {
      // Clear polling if user logs out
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

    // Ensure any existing interval is cleared before setting up a new one
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    let isCancelled = false;

    const initializePolling = async () => {
      // Initial fetch; await to avoid races with polling
      await fetchUnreadCount(false);
      await fetchUrgentUnreadNotifications();
      if (isCancelled) {
        return;
      }
      // Set up polling (check for new notifications every 30s)
      pollIntervalRef.current = setInterval(() => {
        fetchUnreadCount(true); // Show toast on new notifications
        fetchUrgentUnreadNotifications();
      }, POLL_INTERVAL);
    };

    void initializePolling();

    // Cleanup on unmount or when dependencies change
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
    refresh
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
