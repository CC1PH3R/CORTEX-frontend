import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Modal from './ui/Modal/Modal';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';

const ACK_STORAGE_KEY = 'urgent_notification_ack_ids';

const getStoredAcknowledgements = (): number[] => {
  try {
    const raw = sessionStorage.getItem(ACK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => Number.isInteger(id)) : [];
  } catch {
    return [];
  }
};

const storeAcknowledgements = (ids: number[]) => {
  sessionStorage.setItem(ACK_STORAGE_KEY, JSON.stringify(ids));
};

const UrgentNotificationCenter = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { urgentNotifications, markAsRead, refresh } = useNotifications();
  const [acknowledgedIds, setAcknowledgedIds] = useState<number[]>(() => getStoredAcknowledgements());
  const [showModal, setShowModal] = useState(false);

  const visibleUrgentNotifications = useMemo(
    () => urgentNotifications.filter((notification) => !acknowledgedIds.includes(notification.id)),
    [urgentNotifications, acknowledgedIds]
  );

  const topUrgentNotification = visibleUrgentNotifications[0];

  useEffect(() => {
    if (!isAdmin()) return;
    setShowModal(Boolean(topUrgentNotification));
  }, [isAdmin, topUrgentNotification]);

  if (!isAdmin() || visibleUrgentNotifications.length === 0) {
    return null;
  }

  const acknowledgeCurrent = () => {
    if (!topUrgentNotification) return;
    const updated = Array.from(new Set([...acknowledgedIds, topUrgentNotification.id]));
    setAcknowledgedIds(updated);
    storeAcknowledgements(updated);
    setShowModal(false);
  };

  const handleReviewNow = async () => {
    if (!topUrgentNotification) return;

    try {
      await markAsRead(topUrgentNotification.id);
    } catch (error) {
      console.error('Failed to mark urgent notification as read:', error);
    }

    acknowledgeCurrent();
    await refresh();
    navigate(topUrgentNotification.link || '/transactions');
  };

  return (
    <>
      <div className="mb-4 rounded-lg border-2 border-red-500 bg-red-100 text-red-900 px-4 py-3 shadow-sm dark:border-red-400 dark:bg-red-900/35 dark:text-red-100">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 animate-pulse" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold">Urgent admin action required</p>
            <p className="text-sm mt-0.5">{topUrgentNotification.title}: {topUrgentNotification.message}</p>
          </div>
          <button
            type="button"
            onClick={handleReviewNow}
            className="ml-2 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Resolve now
          </button>
        </div>
      </div>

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
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-4">
            This notification is urgent and requires your immediate attention.
          </p>

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={acknowledgeCurrent}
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
    </>
  );
};

export default UrgentNotificationCenter;
