import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';

/** Extra StatusBadge mappings for hotspot purchase statuses. */
export const HOTSPOT_PURCHASE_STATUS_MAP = {
  TIMEOUT: {
    variant: 'danger',
    icon: <Clock size={14} />,
    label: 'Timeout',
  },
  REVOKED: {
    variant: 'danger',
    icon: <XCircle size={14} />,
    label: 'Revoked',
  },
  CONNECTING: {
    variant: 'warning',
    icon: <Clock size={14} />,
    label: 'Connecting',
  },
  /** Paid but not yet ACTIVE — ops should watch these. */
  PAID: {
    variant: 'warning',
    icon: <AlertCircle size={14} />,
    label: 'Paid',
  },
  ACTIVE: {
    variant: 'success',
    icon: <CheckCircle size={14} />,
    label: 'Active',
  },
  EXPIRED: {
    variant: 'default',
    icon: <Clock size={14} />,
    label: 'Expired',
  },
};

export const HOTSPOT_COLLECTED_STATUSES = ['PAID', 'ACTIVE', 'EXPIRED'] as const;

export const HOTSPOT_PURCHASE_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PAID', label: 'Paid' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'TIMEOUT', label: 'Timeout' },
  { value: 'REVOKED', label: 'Revoked' },
] as const;
