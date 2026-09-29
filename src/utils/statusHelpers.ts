export const getStatusVariant = (status: string | null | undefined): string => {
  if (!status) return 'default';
  
  const statusUpper = status.toUpperCase();
  
  if (['ACTIVE', 'COMPLETED', 'SUCCESS', 'APPROVED', 'PAID', 'CONFIRMED'].includes(statusUpper)) {
    return 'success';
  }
  
  if (['INACTIVE', 'FAILED', 'EXPIRED', 'CANCELLED', 'REJECTED', 'STUCK', 'ERROR', 'ACTIVATION_BLOCKED'].includes(statusUpper)) {
    return 'danger';
  }
  
  if (['PENDING', 'PENDING_ACTIVATION', 'PROCESSING', 'IN_PROGRESS', 'PAUSED'].includes(statusUpper)) {
    return 'warning';
  }
  
  if (['APPLIED_TO_CREDIT', 'DRAFT', 'REVIEW', 'SCHEDULED'].includes(statusUpper)) {
    return 'info';
  }
  
  return 'default';
};

export const getRouterStatusColor = (status: string | null | undefined): string => {
  if (!status) return 'default';
  
  const statusLower = status.toLowerCase();
  
  if (statusLower === 'connected' || statusLower === 'online') {
    return 'success';
  }
  
  if (statusLower === 'disconnected' || statusLower === 'offline') {
    return 'danger';
  }
  
  if (statusLower === 'connecting') {
    return 'warning';
  }
  
  return 'default';
};

export const getPaymentStatusProps = (status: string): { variant: string; label: string } => {
  const statusMap: Record<string, { variant: string; label: string }> = {
    COMPLETED: { variant: 'success', label: 'Completed' },
    PENDING: { variant: 'warning', label: 'Pending' },
    FAILED: { variant: 'danger', label: 'Failed' },
    STUCK: { variant: 'danger', label: 'Stuck' },
    APPLIED_TO_CREDIT: { variant: 'info', label: 'Applied to Credit' },
    CLEARED: { variant: 'default', label: 'Cleared' }
  };
  
  return statusMap[status] || { variant: 'default', label: status };
};

export const getSubscriptionStatusProps = (status: string): { variant: string; label: string } => {
  const statusMap: Record<string, { variant: string; label: string }> = {
    ACTIVE: { variant: 'success', label: 'Active' },
    PENDING_ACTIVATION: { variant: 'warning', label: 'Pending Activation' },
    ACTIVATION_BLOCKED: { variant: 'danger', label: 'Activation Blocked' },
    EXPIRED: { variant: 'danger', label: 'Expired' }
  };
  
  return statusMap[status] || { variant: 'default', label: status };
};

export const getGraceRemainingDays = (graceUntil: string | null | undefined): number | null => {
  if (!graceUntil) return null;

  const expiry = new Date(graceUntil);
  if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
    return null;
  }

  return Math.ceil((expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
};

export const hasActiveGrace = (graceUntil: string | null | undefined): boolean =>
  getGraceRemainingDays(graceUntil) !== null;

export const getGraceStatusColor = (status: string | null | undefined): string => {
  if (!status) return 'default';
  
  const statusUpper = status.toUpperCase();
  
  if (statusUpper === 'ACTIVE_GRACE') return 'warning';
  if (statusUpper === 'GRACE_EXPIRED') return 'danger';
  if (statusUpper === 'NO_GRACE') return 'default';
  
  return 'default';
};

export const getAuditEventColor = (eventType: string | null | undefined): string => {
  if (!eventType) return 'default';
  
  if (eventType.includes('SUCCESS') || eventType.includes('CREATED')) return 'success';
  if (eventType.includes('FAILED') || eventType.includes('DELETED')) return 'danger';
  if (eventType.includes('UPDATED') || eventType.includes('MODIFIED')) return 'info';
  if (eventType.includes('LOGIN') || eventType.includes('LOGOUT')) return 'purple';
  
  return 'default';
};

export const getQueueHealthColor = (health: string): string => {
  const healthMap: Record<string, string> = {
    healthy: 'success',
    warning: 'warning',
    critical: 'danger'
  };
  
  return healthMap[health] || 'default';
};

export const formatStatusLabel = (status: string | null | undefined): string => {
  if (!status) return 'Unknown';
  
  // Convert snake_case or SCREAMING_SNAKE_CASE to Title Case
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const getStatusColorClass = (status: string, type: 'bg' | 'text' | 'border' = 'bg'): string => {
  const variant = getStatusVariant(status);
  
  const colorMap = {
    success: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      border: 'border-green-200'
    },
    danger: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      border: 'border-red-200'
    },
    warning: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      border: 'border-yellow-200'
    },
    info: {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      border: 'border-blue-200'
    },
    default: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      border: 'border-gray-200'
    }
  };
  
  return (colorMap as Record<string, Record<string, string>>)[variant]?.[type] || colorMap.default[type];
};
