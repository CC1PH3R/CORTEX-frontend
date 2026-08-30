import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Modal from './ui/Modal/Modal';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const DISMISSED_STORAGE_KEY = 'urgent_notification_dismissed';

const getDismissedIds = (): number[] => {
  try {
    const raw = sessionStorage.getItem(DISMISSED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is number => Number.isInteger(id));
  } catch {
    return [];
  }
};

const persistDismissedIds = (ids: number[]) => {
  try {
    sessionStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
};

const UrgentNotificationCenter = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { urgentNotifications, markAsRead, refresh } = useNotifications();
  const [dismissedIds, setDismissedIds] = useState<number[]>(() => getDismissedIds());
  const [showModal, setShowModal] = useState(false);

  const visibleUrgentNotifications = useMemo(
    () => urgentNotifications.filter((notification) => !dismissedIds.includes(notification.id)),
    [urgentNotifications, dismissedIds]
  );

  const topUrgentNotification = visibleUrgentNotifications[0];
  const extraCount = Math.max(0, visibleUrgentNotifications.length - 1);

  useEffect(() => {
    if (!isAdmin()) return;
    setShowModal(Boolean(topUrgentNotification));
  }, [isAdmin, topUrgentNotification]);

  if (!isAdmin() || !topUrgentNotification) {
    return null;
  }

  const dismissVisible = () => {
    const ids = visibleUrgentNotifications.map((notification) => notification.id);
    const next = Array.from(new Set([...dismissedIds, ...ids]));
    persistDismissedIds(next);
    setDismissedIds(next);
    setShowModal(false);
  };

  const handleReviewNow = async () => {
    try {
      await markAsRead(topUrgentNotification.id);
    } catch (error) {
      console.error('Failed to mark urgent notification as read:', error);
    }

    const link = topUrgentNotification.link || '/transactions';
    dismissVisible();
    await refresh();
    navigate(link);
  };

  return (
    <Modal
      isOpen={showModal}
      onClose={() => {}}
      size="md"
      closeOnBackdrop={false}
      closeOnEscape={false}
      showCloseButton={false}
    >
      <div className="p-6">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-300 mb-3">
          <AlertTriangle className="h-5 w-5 animate-pulse" />
          <h2 className="text-lg font-bold">Urgent notification</h2>
        </div>
        <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">{topUrgentNotification.title}</p>
        <p className="text-sm text-gray-700 dark:text-slate-300 mt-2">{topUrgentNotification.message}</p>
        {extraCount > 0 && (
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
            {extraCount} more in the notification bell
          </p>
        )}
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-4">
          This notification is urgent and requires your immediate attention.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={dismissVisible}
            className="rounded-md border border-gray-300 dark:border-slate-600 px-3 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            Acknowledge
          </button>
          <button
            type="button"
            onClick={handleReviewNow}
            className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Review now
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default UrgentNotificationCenter;
