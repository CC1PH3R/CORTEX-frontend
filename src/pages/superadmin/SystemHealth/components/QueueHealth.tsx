import { Card, CardHeader, CardBody, StatCard } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import type { BadgeVariant } from '../../../../components/ui/Badge/Badge';

type QueueHealthData = { queues: { name: string; description: string; health: string; stats: { total: number; active: number; waiting: number; delayed: number; failed: number; completed: number } }[]; redis: { connected: boolean; status: string }; summary: { totalJobs: number; totalActive: number; totalWaiting: number; totalDelayed: number; totalFailed: number; healthStatus: string }; alerts?: { severity: string; queue: string; message: string }[]; timestamp?: string };

const QueueHealth = ({ data }: { data?: QueueHealthData }) => {
  if (!data) {
    return (
      <Card>
        <CardHeader title="Queue Health" />
        <CardBody><p className="text-gray-500 dark:text-slate-400">No queue data available</p></CardBody>
      </Card>
    );
  }

  const getHealthVariant = (health: string) => {
    if (health === 'healthy') return 'success' as BadgeVariant;
    if (health === 'warning') return 'warning' as BadgeVariant;
    return 'danger' as BadgeVariant;
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num || 0);
  };

  const queues = data.queues || [];

  return (
    <Card>
      <CardHeader
        title="Queue Health"
        description="BullMQ job queues status and metrics"
        action={
          <div className="flex items-center gap-3">
            {data.redis && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${data.redis.connected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm font-medium text-gray-700 dark:text-slate-300">Redis {data.redis.status}</span>
              </div>
            )}
            <Badge variant={getHealthVariant(data.summary?.healthStatus)}>
              {data.summary?.healthStatus || 'Unknown'}
            </Badge>
          </div>
        }
      />
      <CardBody>
        {data.summary && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <StatCard label="Total Jobs" value={formatNumber(data.summary.totalJobs)} color="blue" />
            <StatCard label="Active" value={formatNumber(data.summary.totalActive)} color="green" />
            <StatCard label="Waiting" value={formatNumber(data.summary.totalWaiting)} color="amber" />
            <StatCard label="Delayed" value={formatNumber(data.summary.totalDelayed)} color="purple" />
            <StatCard label="Failed" value={formatNumber(data.summary.totalFailed)} color="red" />
            <StatCard label="Completed" value={formatNumber(queues.reduce((s: number, q) => s + (q.stats?.completed || 0), 0))} color="gray" />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {queues.length === 0 ? (
            <div className="col-span-full text-center py-8 text-gray-500 dark:text-slate-400">No queues configured</div>
          ) : (
            queues.map((queue: { name: string; description: string; health: string; stats: { total: number; active: number; waiting: number; delayed: number; failed: number; completed: number } }, index: number) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardBody>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-slate-100">{queue.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{queue.description}</p>
                    </div>
                    <Badge variant={getHealthVariant(queue.health)}>{queue.health}</Badge>
                  </div>

                  {queue.stats && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-slate-400">Total:</span>
                        <span className="font-semibold text-gray-900 dark:text-slate-100">{formatNumber(queue.stats.total)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-slate-700/50">
                        {([
                          ['Active', queue.stats.active, 'text-green-600'],
                          ['Waiting', queue.stats.waiting, 'text-yellow-600'],
                          ['Delayed', queue.stats.delayed, 'text-purple-600'],
                          ['Failed', queue.stats.failed, 'text-red-600']
                        ] as Array<[string, number, string]>).map(([label, val, cls]) => (
                          <div key={label} className="flex justify-between text-xs">
                            <span className="text-gray-500 dark:text-slate-400">{label}:</span>
                            <span className={`font-medium ${val > 0 ? cls : 'text-gray-600 dark:text-slate-400'}`}>{val}</span>
                          </div>
                        ))}
                      </div>
                      {queue.stats.total > 0 && (
                        <div className="mt-3">
                          <div className="flex justify-between text-xs text-gray-500 dark:text-slate-400 mb-1">
                            <span>Completion Rate</span>
                            <span className="font-medium">{((queue.stats.completed / queue.stats.total) * 100).toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${(queue.stats.completed / queue.stats.total) * 100}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardBody>
              </Card>
            ))
          )}
        </div>

        {data.alerts && data.alerts.length > 0 && (
          <Card className="mt-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
            <CardBody>
              <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-300 mb-2">Alerts</h3>
              <ul className="space-y-1">
                {data.alerts.map((alert, index: number) => (
                  <li key={index} className="text-sm text-yellow-700 flex items-start gap-1">
                    <Badge variant="warning" className="mt-0.5 shrink-0">{alert.severity}</Badge>
                    <span>{alert.queue}: {alert.message}</span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        )}

        {data.timestamp && (
          <div className="mt-4 text-xs text-gray-500 dark:text-slate-400">
            Last checked: {new Date(data.timestamp).toLocaleString()}
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default QueueHealth;
