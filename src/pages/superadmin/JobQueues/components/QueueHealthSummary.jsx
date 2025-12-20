import { CheckCircle, XCircle, AlertTriangle, Activity, Database, Wifi } from 'lucide-react';

const QueueHealthSummary = ({ status, redis, summary, alerts }) => {
  // Determine status color theme
  const getStatusColor = (status) => {
    if (status === 'healthy') return 'green';
    if (status === 'degraded') return 'yellow';
    return 'red';
  };

  // Get appropriate icon for status
  const getStatusIcon = (status) => {
    if (status === 'healthy') return <CheckCircle size={20} className="text-green-600" />;
    if (status === 'degraded') return <AlertTriangle size={20} className="text-yellow-600" />;
    return <XCircle size={20} className="text-red-600" />;
  };

  const statusColor = getStatusColor(status);
  
  const statusBg = {
    green: 'bg-green-50 border-green-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    red: 'bg-red-50 border-red-200'
  };

  const statusText = {
    green: 'text-green-900',
    yellow: 'text-yellow-900',
    red: 'text-red-900'
  };

  const statusMessages = {
    healthy: 'All queues operating normally',
    degraded: 'Some queues experiencing issues',
    unhealthy: 'Critical queue problems detected'
  };

  return (
    <div className="space-y-4">
      {/* Overall Status Banner */}
      <div className={`rounded-lg border p-4 ${statusBg[statusColor]}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getStatusIcon(status)}
            <div>
              <h3 className={`font-semibold ${statusText[statusColor]}`}>
                System Status: {status.charAt(0).toUpperCase() + status.slice(1)}
              </h3>
              <p className={`text-sm ${statusText[statusColor]} opacity-80`}>
                {statusMessages[status]}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {summary.totalJobs.toLocaleString()}
            </div>
            <div className="text-xs text-gray-600">Total Jobs</div>
          </div>
        </div>
      </div>

      {/* Metrics Grid - 5 cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Redis Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wifi size={16} className={redis.connected ? 'text-green-600' : 'text-red-600'} />
            <span className="text-xs font-medium text-gray-600">Redis</span>
          </div>
          <div className={`text-sm font-semibold ${redis.connected ? 'text-green-600' : 'text-red-600'}`}>
            {redis.connected ? 'Connected' : 'Disconnected'}
          </div>
          {redis.connected && redis.host && (
            <div className="text-xs text-gray-500 mt-1">
              {redis.host}:{redis.port || 6379}
            </div>
          )}
        </div>

        {/* Active Jobs */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={16} className="text-blue-600" />
            <span className="text-xs font-medium text-gray-600">Active</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalActive}</div>
          <div className="text-xs text-gray-500 mt-1">Processing now</div>
        </div>

        {/* Waiting Jobs */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Database size={16} className="text-yellow-600" />
            <span className="text-xs font-medium text-gray-600">Waiting</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalWaiting}</div>
          <div className="text-xs text-gray-500 mt-1">In queue</div>
        </div>

        {/* Delayed Jobs */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={16} className="text-purple-600" />
            <span className="text-xs font-medium text-gray-600">Delayed</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalDelayed}</div>
          <div className="text-xs text-gray-500 mt-1">Scheduled</div>
        </div>

        {/* Failed Jobs */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle size={16} className="text-red-600" />
            <span className="text-xs font-medium text-gray-600">Failed</span>
          </div>
          <div className="text-2xl font-bold text-red-600">{summary.totalFailed}</div>
          <div className="text-xs text-gray-500 mt-1">Need attention</div>
        </div>
      </div>

      {/* Alerts Section */}
      {alerts && alerts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-900 mb-3 flex items-center gap-2">
            <AlertTriangle size={18} />
            Alerts ({alerts.length})
          </h3>
          <div className="space-y-2">
            {alerts.map((alert, index) => {
              const severityColors = {
                critical: 'text-red-700 bg-red-100 border-red-200',
                warning: 'text-yellow-700 bg-yellow-100 border-yellow-200',
                info: 'text-blue-700 bg-blue-100 border-blue-200'
              };
              
              return (
                <div key={index} className="flex items-start gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium border ${severityColors[alert.severity]}`}>
                    {alert.severity.toUpperCase()}
                  </span>
                  <div className="flex-1">
                    <span className="font-medium text-gray-900">{alert.queue}:</span>{' '}
                    <span className="text-gray-700">{alert.message}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default QueueHealthSummary;