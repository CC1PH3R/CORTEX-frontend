import { CheckCircle, XCircle, Cpu } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';

const ServiceStatus = ({ data }: { data?: { status: string; uptime?: string; database?: { status: string; tenants: number; users: number; clients: number }; memory?: { heapUsed: string; heapTotal: string; rss: string }; timestamp: string } }) => {
  const getStatusVariant = (status: string | undefined) => {
    if (status === 'healthy' || status === 'connected') return 'success';
    if (status === 'degraded' || status === 'warning') return 'warning';
    return 'danger';
  };

  const StatusIcon = ({ status }: { status: string | undefined }) =>
    status === 'healthy' || status === 'connected'
      ? <CheckCircle className="w-5 h-5 text-green-600" />
      : <XCircle className="w-5 h-5 text-red-600" />;

  const formatNumber = (num: number) => new Intl.NumberFormat().format(num);

  if (!data) {
    return (
      <Card>
        <CardHeader title="Service Status" />
        <CardBody><p className="text-gray-500 dark:text-slate-400">No health data available</p></CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Service Status" />
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-slate-100">System</h3>
                <StatusIcon status={data.status} />
              </div>
              <Badge variant={getStatusVariant(data.status)}>{data.status || 'Unknown'}</Badge>
              {data.uptime && (
                <div className="mt-3 flex justify-between text-sm text-gray-600 dark:text-slate-400">
                  <span>Uptime:</span><span className="font-medium">{data.uptime}</span>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-slate-100">Database</h3>
                <StatusIcon status={data.database?.status} />
              </div>
              <Badge variant={getStatusVariant(data.database?.status)}>{data.database?.status || 'Unknown'}</Badge>
              {data.database && (
                <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-slate-400">
                  <div className="flex justify-between"><span>Tenants:</span><span className="font-medium">{formatNumber(data.database.tenants)}</span></div>
                  <div className="flex justify-between"><span>Users:</span><span className="font-medium">{formatNumber(data.database.users)}</span></div>
                  <div className="flex justify-between"><span>Clients:</span><span className="font-medium">{formatNumber(data.database.clients)}</span></div>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-slate-100">Memory</h3>
                <Cpu className="w-5 h-5 text-blue-600" />
              </div>
              <Badge variant="info">Active</Badge>
              {data.memory && (
                <div className="mt-3 space-y-1 text-sm text-gray-600 dark:text-slate-400">
                  <div className="flex justify-between"><span>Heap Used:</span><span className="font-medium">{data.memory.heapUsed}</span></div>
                  <div className="flex justify-between"><span>Heap Total:</span><span className="font-medium">{data.memory.heapTotal}</span></div>
                  <div className="flex justify-between"><span>RSS:</span><span className="font-medium">{data.memory.rss}</span></div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {data.timestamp && (
          <div className="mt-4 text-xs text-gray-500 dark:text-slate-400">
            Last checked: {new Date(data.timestamp).toLocaleString()}
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default ServiceStatus;
