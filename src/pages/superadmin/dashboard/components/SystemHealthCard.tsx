import { Server, CheckCircle, AlertCircle, Clock, HardDrive } from 'lucide-react';
import Card from '../../../../components/ui/Card/Card';
import CardHeader from '../../../../components/ui/Card/CardHeader';
import CardBody from '../../../../components/ui/Card/CardBody';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';
import { formatDate } from '@/utils';

const SystemHealthCard = ({ health, onViewDetails }: { health?: { status: string; uptime?: string; database?: { status: string; tenants?: number; users?: number; clients?: number }; memory?: { heapUsed: string; heapTotal: string }; timestamp: string }; onViewDetails?: () => void }) => {
  if (!health) {
    return (
      <Card className="shadow-none p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
            <Server className="h-5 w-5 text-gray-400 dark:text-slate-500" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-slate-200">System Health</h3>
            <p className="text-sm text-gray-500 dark:text-slate-400">Loading...</p>
          </div>
        </div>
      </Card>
    );
  }

  const isHealthy = health.status === 'healthy';

  return (
    <Card className="shadow-none">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isHealthy ? 'bg-green-50 dark:bg-green-900/30' : 'bg-red-50 dark:bg-red-900/30'}`}>
              <Server className={`h-5 w-5 ${isHealthy ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-slate-200">System Health</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">Platform status</p>
            </div>
          </div>

          <Badge
            variant={isHealthy ? 'success' : 'danger'}
            icon={isHealthy ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          >
            {isHealthy ? 'Healthy' : 'Issues'}
          </Badge>
        </div>
      </CardHeader>

      <CardBody>
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
              <Clock size={16} className="text-gray-400 dark:text-slate-500" />
              <span>Uptime</span>
            </div>
            <span className="text-sm font-medium text-gray-800 dark:text-slate-200">{health.uptime || 'N/A'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
              <HardDrive size={16} className="text-gray-400 dark:text-slate-500" />
              <span>Database</span>
            </div>
            <span className={`text-sm font-medium ${
              health.database?.status === 'connected' ? 'text-green-600' : 'text-red-600'
            }`}>
              {health.database?.status === 'connected' ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          {health.memory && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">Memory</span>
              <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
                {health.memory.heapUsed} / {health.memory.heapTotal}
              </span>
            </div>
          )}

          {health.database && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-slate-400">DB Records</span>
              <span className="text-sm font-medium text-gray-800 dark:text-slate-200">
                {(health.database.tenants ?? 0) + (health.database.users ?? 0) + (health.database.clients ?? 0)}
              </span>
            </div>
          )}
        </div>

        {onViewDetails && (
          <Button
            variant="outline"
            size="sm"
            onClick={onViewDetails}
            className="w-full border-green-200 text-green-600 hover:bg-green-50"
          >
            View Full Status →
          </Button>
        )}

        <p className="text-xs text-gray-400 dark:text-slate-500 mt-3 text-center">
          Last updated: {formatDate(health.timestamp, 'time')}
        </p>
      </CardBody>
    </Card>
  );
};

export default SystemHealthCard;
