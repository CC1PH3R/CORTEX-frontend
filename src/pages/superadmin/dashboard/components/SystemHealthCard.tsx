import { Server, CheckCircle, AlertCircle, Clock, HardDrive } from 'lucide-react';
import Card from '../../../../components/ui/Card/Card';
import CardHeader from '../../../../components/ui/Card/CardHeader';
import CardBody from '../../../../components/ui/Card/CardBody';
import Badge from '../../../../components/ui/Badge/Badge';
import Button from '../../../../components/ui/Button/Button';

const SystemHealthCard = ({ health, onViewDetails }: { health?: { status: string; uptime?: string; database?: { status: string; tenants?: number; users?: number; clients?: number }; memory?: { heapUsed: string; heapTotal: string }; timestamp: string }; onViewDetails?: () => void }) => {
  if (!health) {
    return (
      <Card className="shadow-none p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-50 rounded-lg">
            <Server className="h-5 w-5 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">System Health</h3>
            <p className="text-sm text-gray-500">Loading...</p>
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
            <div className={`p-2 rounded-lg ${isHealthy ? 'bg-green-50' : 'bg-red-50'}`}>
              <Server className={`h-5 w-5 ${isHealthy ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">System Health</h3>
              <p className="text-sm text-gray-500">Platform status</p>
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
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock size={16} className="text-gray-400" />
              <span>Uptime</span>
            </div>
            <span className="text-sm font-medium text-gray-800">{health.uptime || 'N/A'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <HardDrive size={16} className="text-gray-400" />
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
              <span className="text-sm text-gray-600">Memory</span>
              <span className="text-sm font-medium text-gray-800">
                {health.memory.heapUsed} / {health.memory.heapTotal}
              </span>
            </div>
          )}

          {health.database && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">DB Records</span>
              <span className="text-sm font-medium text-gray-800">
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

        <p className="text-xs text-gray-400 mt-3 text-center">
          Last updated: {new Date(health.timestamp).toLocaleTimeString()}
        </p>
      </CardBody>
    </Card>
  );
};

export default SystemHealthCard;
