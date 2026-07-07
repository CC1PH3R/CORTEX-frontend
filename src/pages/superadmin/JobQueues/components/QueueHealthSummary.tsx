import { CheckCircle, XCircle, AlertTriangle, Activity, Database, Wifi } from 'lucide-react';
import { formatNumber } from '@/utils/formatters';
import { Card, CardBody, StatCard } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';

const QueueHealthSummary = ({ status, redis, summary, alerts }: { status: string; redis: { connected: boolean; host?: string; port?: number }; summary: { totalJobs: number; totalActive: number; totalWaiting: number; totalDelayed: number; totalFailed: number }; alerts?: { severity: string; queue: string; message: string }[] }) => {
  const getStatusIcon = (s: string) => {
    if (s === 'healthy') return <CheckCircle size={20} className="text-green-600" />;
    if (s === 'degraded') return <AlertTriangle size={20} className="text-yellow-600" />;
    return <XCircle size={20} className="text-red-600" />;
  };

  const statusBgClass = {
    healthy:  'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    degraded: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    unhealthy:'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
  };

  const statusTextClass = {
    healthy:  'text-green-900 dark:text-green-300',
    degraded: 'text-yellow-900 dark:text-yellow-300',
    unhealthy:'text-red-900 dark:text-red-300',
  };

  const statusMessages = {
    healthy:  'All queues operating normally',
    degraded: 'Some queues experiencing issues',
    unhealthy:'Critical queue problems detected',
  };

  const SEVERITY_VARIANT = { critical: 'danger', warning: 'warning', info: 'info' } as const satisfies Record<string, BadgeVariant>;

  return (
    <div className="space-y-4">
      {/* Overall Status Banner */}
      <Card className={(statusBgClass as Record<string, string>)[status] ?? 'bg-gray-50 dark:bg-slate-900/50 border-gray-200 dark:border-slate-700'}>
        <CardBody>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(status)}
              <div>
                <h3 className={`font-semibold ${(statusTextClass as Record<string, string>)[status]}`}>
                  System Status: {status.charAt(0).toUpperCase() + status.slice(1)}
                </h3>
                <p className={`text-sm ${(statusTextClass as Record<string, string>)[status]} opacity-80`}>
                  {(statusMessages as Record<string, string>)[status]}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 dark:text-slate-100">{formatNumber(summary.totalJobs)}</div>
              <div className="text-xs text-gray-600 dark:text-slate-400">Total Jobs</div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard
          label="Redis"
          value={redis.connected ? 'Connected' : 'Disconnected'}
          subLabel={redis.connected && redis.host ? `${redis.host}:${redis.port || 6379}` : undefined}
          color={redis.connected ? 'green' : 'red'}
          icon={<Wifi size={20} />}
        />
        <StatCard label="Active"   value={summary.totalActive}  subLabel="Processing now" color="blue"   icon={<Activity size={20} />} />
        <StatCard label="Waiting"  value={summary.totalWaiting} subLabel="In queue"       color="amber"  icon={<Database size={20} />} />
        <StatCard label="Delayed"  value={summary.totalDelayed} subLabel="Scheduled"      color="purple" icon={<Activity size={20} />} />
        <StatCard label="Failed"   value={summary.totalFailed}  subLabel="Need attention" color="red"    icon={<XCircle size={20} />} />
      </div>

      {/* Alerts Section */}
      {alerts && alerts.length > 0 && (
        <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
          <CardBody>
            <h3 className="font-semibold text-yellow-900 dark:text-yellow-300 mb-3 flex items-center gap-2">
              <AlertTriangle size={18} />
              Alerts ({alerts.length})
            </h3>
            <div className="space-y-2">
              {alerts.map((alert, index: number) => (
                <div key={index} className="flex items-start gap-3">
                  <Badge variant={SEVERITY_VARIANT[alert.severity as keyof typeof SEVERITY_VARIANT] ?? 'secondary'}>
                    {alert.severity.toUpperCase()}
                  </Badge>
                  <div className="flex-1">
                    <span className="font-medium text-gray-900 dark:text-slate-100">{alert.queue}:</span>{' '}
                    <span className="text-gray-700 dark:text-slate-300">{alert.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default QueueHealthSummary;
