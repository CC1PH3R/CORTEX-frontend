import { Activity, CheckCircle, AlertTriangle, XCircle, Clock, Loader } from 'lucide-react';
import { formatNumber } from '@/utils/formatters';
import { Card, CardBody } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';
import type { ReactNode } from 'react';

const HEALTH_VARIANT = {
  healthy:  'success',
  warning:  'warning',
  critical: 'danger',
} as const satisfies Record<string, BadgeVariant>;

const HEALTH_ICON = {
  healthy:  <CheckCircle size={14} />,
  warning:  <AlertTriangle size={14} />,
  critical: <XCircle size={14} />,
} as const;

const QueueStatsCard = ({ queue }: { queue: { name: string; description: string; stats: { waiting: number; active: number; completed: number; failed: number; total: number }; health: string } }) => {
  const { name, description, stats, health } = queue;

  const QUEUE_ICONS = {
    payment: '💰', subscription: '📅', sms: '📱',
    activation: '⚡', billing: '💵', scheduled: '⏰',
  };
  const getQueueIcon = (n: string) => QUEUE_ICONS[Object.keys(QUEUE_ICONS).find(k => n.includes(k)) as keyof typeof QUEUE_ICONS] ?? '📋';

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardBody>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{getQueueIcon(name)}</span>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-slate-100">{name}</h3>
              <p className="text-xs text-gray-600 dark:text-slate-400 mt-0.5">{description}</p>
            </div>
          </div>
          <Badge variant={HEALTH_VARIANT[health as keyof typeof HEALTH_VARIANT] ?? 'secondary'} className="flex items-center gap-1">
            {(HEALTH_ICON[health as keyof typeof HEALTH_ICON] ?? null) as ReactNode}
            {health}
          </Badge>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: <Clock size={16} className="text-gray-400 dark:text-slate-500" />, label: 'Waiting', value: stats.waiting, cls: 'text-gray-900 dark:text-slate-100' },
            { icon: <Loader size={16} className="text-blue-600" />, label: 'Active', value: stats.active, cls: 'text-blue-600' },
            { icon: <CheckCircle size={16} className="text-green-600" />, label: 'Completed', value: stats.completed, cls: 'text-green-600' },
            { icon: <XCircle size={16} className="text-red-600" />, label: 'Failed', value: stats.failed, cls: 'text-red-600' },
          ].map(({ icon, label, value, cls }) => (
            <div key={label} className="flex items-center gap-2">
              {icon}
              <div>
                <div className="text-xs text-gray-600 dark:text-slate-400">{label}</div>
                <div className={`text-lg font-bold ${cls}`}>{formatNumber(value)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700 flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-slate-400">Total Jobs</span>
          <span className="text-sm font-bold text-gray-900 dark:text-slate-100">{formatNumber(stats.total)}</span>
        </div>

        {stats.total > 0 && (
          <div className="mt-3">
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-slate-400 mb-1">
              <span>Progress</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2 overflow-hidden">
              <div
                className="bg-green-600 h-2 transition-all duration-300"
                style={{ width: `${stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : 0}%` }}
              />
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default QueueStatsCard;
