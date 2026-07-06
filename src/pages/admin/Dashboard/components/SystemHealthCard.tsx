import {
  Server,
  Clock,
  HardDrive,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  ClipboardList,
  CreditCard,
  RefreshCw,
  Calendar,
} from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';
import Badge from '../../../../components/ui/Badge/Badge';
import type { AdminSystemHealth } from '../../../../types/api';

const formatTimestamp = (timestamp: string) => {
  if (!timestamp) return 'N/A';

  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return date.toLocaleString('en-KE', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return 'Invalid Date';
  }
};

const formatTimeOnly = (timestamp: string) => {
  if (!timestamp) return 'N/A';

  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleTimeString();
  } catch {
    return 'N/A';
  }
};

const getTimeSince = (timestamp: string) => {
  if (!timestamp) return null;

  try {
    const then = new Date(timestamp);
    if (isNaN(then.getTime())) return null;

    const diffMs = Date.now() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  } catch {
    return null;
  }
};

const getStatusConfig = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'operational':
      return {
        variant: 'success' as const,
        label: 'Operational',
        icon: <CheckCircle size={14} />,
        iconBg: 'bg-green-50 dark:bg-green-900/30',
        iconColor: 'text-green-600 dark:text-green-400',
      };
    case 'warning':
      return {
        variant: 'warning' as const,
        label: 'Warning',
        icon: <AlertTriangle size={14} />,
        iconBg: 'bg-amber-50 dark:bg-amber-900/30',
        iconColor: 'text-amber-600 dark:text-amber-400',
      };
    case 'error':
    case 'down':
      return {
        variant: 'danger' as const,
        label: 'Error',
        icon: <AlertCircle size={14} />,
        iconBg: 'bg-red-50 dark:bg-red-900/30',
        iconColor: 'text-red-600 dark:text-red-400',
      };
    default:
      return {
        variant: 'default' as const,
        label: 'Unknown',
        icon: <AlertCircle size={14} />,
        iconBg: 'bg-gray-50 dark:bg-slate-900/50',
        iconColor: 'text-gray-500 dark:text-slate-400',
      };
  }
};

const RelativeTime = ({ timestamp }: { timestamp: string }) => {
  const since = getTimeSince(timestamp);
  if (!since) return null;
  return <div className="text-gray-500 dark:text-slate-400">{since}</div>;
};

const SystemHealthCard = ({ healthData }: { healthData?: AdminSystemHealth }) => {
  if (!healthData) {
    return (
      <Card className="shadow-none">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
              <Server className="h-5 w-5 text-gray-400 dark:text-slate-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-slate-200">System Health</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">Loading...</p>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded w-2/3" />
            <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded" />
            <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded w-3/4" />
          </div>
        </CardBody>
      </Card>
    );
  }

  const statusConfig = getStatusConfig(healthData.status);
  const isConnected = healthData.database?.status === 'connected';

  return (
    <Card className="shadow-none">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${statusConfig.iconBg}`}>
              <Server className={`h-5 w-5 ${statusConfig.iconColor}`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-slate-200">System Health</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">Tenant status</p>
            </div>
          </div>

          <Badge variant={statusConfig.variant} icon={statusConfig.icon}>
            {statusConfig.label}
          </Badge>
        </div>
      </CardHeader>

      <CardBody>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
              <Clock size={16} className="text-gray-400 dark:text-slate-500" />
              <span>Uptime</span>
            </div>
            <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
              {healthData.uptime || 'N/A'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
              <HardDrive size={16} className="text-gray-400 dark:text-slate-500" />
              <span>Database</span>
            </div>
            <span className={`text-sm font-medium ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
              <ClipboardList size={16} className="text-gray-400 dark:text-slate-500" />
              <span>Last Check</span>
            </div>
            <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
              {formatTimestamp(healthData.timestamp)}
            </span>
          </div>
        </div>

        {healthData.warnings && healthData.warnings.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-200 dark:border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} className="text-amber-500" />
              <h4 className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
                Active Warnings
              </h4>
            </div>
            <ul className="space-y-2">
              {healthData.warnings.map((warning, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 p-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/40 rounded text-xs text-amber-800 dark:text-amber-300"
                >
                  <span className="mt-0.5">{warning}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {healthData.lastActivity && (
          <div className="mt-5 pt-4 border-t border-gray-200 dark:border-slate-700">
            <h4 className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider mb-3">
              Recent Activity
            </h4>
            <div className="space-y-3">
              {healthData.lastActivity.payment && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                    <CreditCard size={14} />
                    <span>Last Payment</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900 dark:text-slate-100">
                      {formatTimestamp(healthData.lastActivity.payment)}
                    </div>
                    <RelativeTime timestamp={healthData.lastActivity.payment} />
                  </div>
                </div>
              )}

              {healthData.lastActivity.subscription && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                    <Calendar size={14} />
                    <span>Last Subscription</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900 dark:text-slate-100">
                      {formatTimestamp(healthData.lastActivity.subscription)}
                    </div>
                    <RelativeTime timestamp={healthData.lastActivity.subscription} />
                  </div>
                </div>
              )}

              {healthData.lastActivity.clientSync && (
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                    <RefreshCw size={14} />
                    <span>Last Client Sync</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-gray-900 dark:text-slate-100">
                      {formatTimestamp(healthData.lastActivity.clientSync)}
                    </div>
                    <RelativeTime timestamp={healthData.lastActivity.clientSync} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {(!healthData.warnings || healthData.warnings.length === 0) && healthData.status === 'operational' && (
          <div className="mt-5 pt-4 border-t border-gray-200 dark:border-slate-700">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm">
              <CheckCircle size={18} />
              <span className="font-medium">All systems operational</span>
            </div>
          </div>
        )}

        <p className="text-xs text-gray-400 dark:text-slate-500 mt-4 text-center">
          Last updated: {formatTimeOnly(healthData.timestamp)}
        </p>
      </CardBody>
    </Card>
  );
};

export default SystemHealthCard;
