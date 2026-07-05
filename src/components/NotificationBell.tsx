import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, X, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

type NotificationTheme = 'admin' | 'super';

interface ThemeClasses {
  button: string;
  badge: string;
  dropdown: string;
}

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  link?: string | null;
  createdAt: string;
}

interface NotificationBellProps {
  theme?: NotificationTheme;
}

const NotificationBell = ({ theme = 'admin' }: NotificationBellProps) => {
  const navigate = useNavigate();
  const { 
    notifications, 
    unreadCount, 
    loading,
    fetchNotifications, 
    markAsRead, 
    markAllAsRead,
    deleteNotification 
  } = useNotifications();
  
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Fetch notifications when dropdown opens
  useEffect(() => {
    if (isOpen && notifications.length === 0) {
      fetchNotifications(20, false);
    }
  }, [isOpen, notifications.length, fetchNotifications]);

  const handleBellClick = () => {
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    // Close dropdown first to prevent UI conflicts
    setIsOpen(false);
    
    // Mark as read (non-blocking)
    if (!notification.read) {
      markAsRead(notification.id).catch(err => console.error('Failed to mark as read:', err));
    }

    // Navigate to link
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  const handleDeleteNotification = async (e: React.MouseEvent, notificationId: number) => {
    e.stopPropagation();
    await deleteNotification(notificationId);
  };

  const getNotificationIcon = (type: string): string => {
    switch (type) {
      case 'SMS_CREDIT_EXHAUSTED':
        return '🚨';
      case 'STUCK_PAYMENT':
        return '💳';
      case 'PAYMENT_CORRECTED':
        return '✅';
      case 'RECONCILIATION_FAILED':
        return '⚠️';
      case 'ACTIVATION_BLOCKED':
      case 'ACTIVATION_INCONSISTENCY':
        return '🛜';
      case 'SYSTEM_ALERT':
        return '🔔';
      default:
        return '📢';
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Theme-specific colors
  const themeClasses: Record<NotificationTheme, ThemeClasses> = {
    admin: {
      button: 'text-white/80 hover:text-white hover:bg-white/15',
      badge: 'bg-red-500',
      dropdown: 'border-sky-300'
    },
    super: {
      button: 'text-white/80 hover:text-white hover:bg-white/15',
      badge: 'bg-red-500',
      dropdown: 'border-emerald-300'
    }
  };

  const styles = themeClasses[theme];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon Button */}
      <button
        onClick={handleBellClick}
        className={`relative p-2 rounded-md transition-colors ${styles.button}`}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            className={[
              'absolute top-0 right-0 flex items-center justify-center min-w-[18px] h-[18px] px-1',
              'text-xs font-extrabold text-white rounded-full',
              'bg-red-600 ring-2 ring-white/70 shadow-[0_0_12px_rgba(220,38,38,0.85)]',
              'animate-pulse'
            ].join(' ')}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className={`absolute right-0 mt-2 w-96 bg-white dark:bg-slate-800 rounded-lg shadow-2xl border-2 ${styles.dropdown} z-50 max-h-[600px] overflow-hidden flex flex-col`}>
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">Notifications</h3>
              {unreadCount > 0 && (
                <p className="text-xs text-gray-600 dark:text-slate-400">{unreadCount} unread</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-blue-600 dark:text-sky-400 hover:text-blue-800 dark:hover:text-sky-300 font-medium flex items-center gap-1"
                >
                  <CheckCheck size={14} />
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-gray-500 dark:text-slate-400 text-sm">Loading notifications...</div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Bell size={48} className="text-gray-300 dark:text-slate-600 mb-3" />
                <p className="text-gray-500 dark:text-slate-400 text-sm">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-slate-700">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`
                      p-4 cursor-pointer transition-colors relative group
                      ${notification.read 
                        ? 'bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700/50' 
                        : 'bg-blue-50 dark:bg-sky-900/20 hover:bg-blue-100 dark:hover:bg-sky-900/30'
                      }
                    `}
                  >
                    {/* Unread indicator */}
                    {!notification.read && (
                      <div className="absolute left-2 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-blue-600 rounded-full"></div>
                    )}

                    <div className="flex items-start gap-3 ml-3">
                      {/* Icon */}
                      <span className="text-2xl flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </span>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                          {notification.title}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-slate-400 mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500 dark:text-slate-500">
                            {formatTimeAgo(notification.createdAt)}
                          </span>
                          {notification.read && (
                            <Check size={14} className="text-green-600" />
                          )}
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={(e) => handleDeleteNotification(e, notification.id)}
                        aria-label="Delete notification"
                        className="opacity-60 group-hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 transition-opacity p-1 hover:bg-red-100 rounded text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
