import PropTypes from 'prop-types';
import type { ReactNode } from 'react';
import Badge, { type BadgeVariant } from './Badge';
import { CheckCircle, XCircle, Clock, AlertCircle, Info } from 'lucide-react';

interface StatusConfig {
  variant: string;
  icon?: ReactNode;
  label: string;
}

interface StatusBadgeProps {
  status: string;
  customMapping?: Record<string, StatusConfig>;
  size?: 'sm' | 'md' | 'lg';
}

export default function StatusBadge({ status, customMapping = {}, size = 'md' }: StatusBadgeProps) {
  const defaultMapping: Record<string, StatusConfig> = {
    'ACTIVE': { variant: 'success', icon: <CheckCircle size={14} />, label: 'Active' },
    'COMPLETED': { variant: 'success', icon: <CheckCircle size={14} />, label: 'Completed' },
    'SUCCESS': { variant: 'success', icon: <CheckCircle size={14} />, label: 'Success' },
    'APPROVED': { variant: 'success', icon: <CheckCircle size={14} />, label: 'Approved' },
    'PAID': { variant: 'success', icon: <CheckCircle size={14} />, label: 'Paid' },
    
    'PENDING': { variant: 'warning', icon: <Clock size={14} />, label: 'Pending' },
    'PENDING_ACTIVATION': { variant: 'warning', icon: <Clock size={14} />, label: 'Pending Activation' },
    'PROCESSING': { variant: 'warning', icon: <Clock size={14} />, label: 'Processing' },
    'IN_PROGRESS': { variant: 'warning', icon: <Clock size={14} />, label: 'In Progress' },
    
    'FAILED': { variant: 'danger', icon: <XCircle size={14} />, label: 'Failed' },
    'INACTIVE': { variant: 'danger', icon: <XCircle size={14} />, label: 'Inactive' },
    'EXPIRED': { variant: 'danger', icon: <XCircle size={14} />, label: 'Expired' },
    'CANCELLED': { variant: 'danger', icon: <XCircle size={14} />, label: 'Cancelled' },
    'STUCK': { variant: 'danger', icon: <AlertCircle size={14} />, label: 'Stuck' },
    'REJECTED': { variant: 'danger', icon: <XCircle size={14} />, label: 'Rejected' },
    
    'APPLIED_TO_CREDIT': { variant: 'info', icon: <Info size={14} />, label: 'Applied to Credit' },
    'DRAFT': { variant: 'info', icon: <Info size={14} />, label: 'Draft' },
    
    'DEFAULT': { variant: 'default', icon: null, label: 'Unknown' }
  };

  const statusConfig = {
    ...defaultMapping,
    ...customMapping
  };

  const config = statusConfig[status] || statusConfig['DEFAULT'] || { variant: 'default', label: status };

  return (
    <Badge variant={config.variant as BadgeVariant} size={size} icon={config.icon}>
      {config.label}
    </Badge>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  customMapping: PropTypes.objectOf(
    PropTypes.shape({
      variant: PropTypes.string,
      icon: PropTypes.node,
      label: PropTypes.string
    })
  ),
  size: PropTypes.oneOf(['sm', 'md', 'lg'])
};
