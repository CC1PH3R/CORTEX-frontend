const QueueHealth = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Queue Health</h2>
        <p className="text-gray-500">No queue data available</p>
      </div>
    );
  }

  const getHealthBadge = (health) => {
    if (health === 'healthy') return 'bg-green-100 text-green-800';
    if (health === 'warning') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getHealthIcon = (health) => {
    if (health === 'healthy') {
      return (
        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    );
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num || 0);
  };

  const queues = data.queues || [];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Queue Health</h2>
          <p className="text-sm text-gray-600 mt-1">BullMQ job queues status and metrics</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Redis Status */}
          {data.redis && (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${data.redis.connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm font-medium text-gray-700">Redis {data.redis.status}</span>
            </div>
          )}
          {/* Overall Health Badge */}
          <span className={`px-3 py-1.5 text-sm font-medium rounded-lg ${getHealthBadge(data.summary?.healthStatus)}`}>
            {data.summary?.healthStatus || 'Unknown'}
          </span>
        </div>
      </div>

      {/* Summary Stats Cards */}
      {data.summary && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-xs text-blue-600 font-medium uppercase">Total Jobs</p>
            <p className="text-2xl font-bold text-blue-900">{formatNumber(data.summary.totalJobs)}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-xs text-green-600 font-medium uppercase">Active</p>
            <p className="text-2xl font-bold text-green-900">{formatNumber(data.summary.totalActive)}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <p className="text-xs text-yellow-600 font-medium uppercase">Waiting</p>
            <p className="text-2xl font-bold text-yellow-900">{formatNumber(data.summary.totalWaiting)}</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <p className="text-xs text-purple-600 font-medium uppercase">Delayed</p>
            <p className="text-2xl font-bold text-purple-900">{formatNumber(data.summary.totalDelayed)}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-xs text-red-600 font-medium uppercase">Failed</p>
            <p className="text-2xl font-bold text-red-900">{formatNumber(data.summary.totalFailed)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-600 font-medium uppercase">Completed</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatNumber(queues.reduce((sum, q) => sum + (q.stats?.completed || 0), 0))}
            </p>
          </div>
        </div>
      )}

      {/* Individual Queue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {queues.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-500">
            No queues configured
          </div>
        ) : (
          queues.map((queue, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              {/* Queue Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{queue.name}</h3>
                    {getHealthIcon(queue.health)}
                  </div>
                  <p className="text-xs text-gray-500">{queue.description}</p>
                </div>
              </div>

              {/* Queue Stats */}
              {queue.stats && (
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total:</span>
                    <span className="font-semibold text-gray-900">{formatNumber(queue.stats.total)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Active:</span>
                      <span className={`font-medium ${queue.stats.active > 0 ? 'text-green-600' : 'text-gray-600'}`}>
                        {queue.stats.active}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Waiting:</span>
                      <span className={`font-medium ${queue.stats.waiting > 0 ? 'text-yellow-600' : 'text-gray-600'}`}>
                        {queue.stats.waiting}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Delayed:</span>
                      <span className={`font-medium ${queue.stats.delayed > 0 ? 'text-purple-600' : 'text-gray-600'}`}>
                        {queue.stats.delayed}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Failed:</span>
                      <span className={`font-medium ${queue.stats.failed > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {queue.stats.failed}
                      </span>
                    </div>
                  </div>

                  {/* Completion Rate Bar */}
                  {queue.stats.total > 0 && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Completion Rate</span>
                        <span className="font-medium">
                          {((queue.stats.completed / queue.stats.total) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all"
                          style={{
                            width: `${(queue.stats.completed / queue.stats.total) * 100}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Health Badge */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getHealthBadge(queue.health)}`}>
                  {queue.health}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Alerts Section */}
      {data.alerts && data.alerts.length > 0 && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-sm font-semibold text-yellow-800 mb-2">⚠️ Alerts</h3>
          <ul className="space-y-1">
            {data.alerts.map((alert, index) => (
              <li key={index} className="text-sm text-yellow-700">
                • <span className="font-semibold uppercase">[{alert.severity}]</span> {alert.queue}: {alert.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Timestamp */}
      {data.timestamp && (
        <div className="mt-4 text-xs text-gray-500">
          Last checked: {new Date(data.timestamp).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default QueueHealth;