const ServiceStatus = ({ data }) => {
  if (!data) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Status</h2>
        <p className="text-gray-500">No health data available</p>
      </div>
    );
  }

  const getStatusColor = (status) => {
    if (status === 'healthy' || status === 'connected') return 'bg-green-100 text-green-800';
    if (status === 'degraded' || status === 'warning') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getStatusIcon = (status) => {
    if (status === 'healthy' || status === 'connected') {
      return (
        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    );
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Status</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Overall System Status */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">System</h3>
            {getStatusIcon(data.status)}
          </div>
          <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getStatusColor(data.status)}`}>
            {data.status || 'Unknown'}
          </span>
          <div className="mt-3 space-y-1 text-sm text-gray-600">
            {data.uptime && (
              <div className="flex justify-between">
                <span>Uptime:</span>
                <span className="font-medium">{data.uptime}</span>
              </div>
            )}
          </div>
        </div>

        {/* Database Status */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">Database</h3>
            {getStatusIcon(data.database?.status)}
          </div>
          <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getStatusColor(data.database?.status)}`}>
            {data.database?.status || 'Unknown'}
          </span>
          {data.database && (
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Tenants:</span>
                <span className="font-medium">{formatNumber(data.database.tenants)}</span>
              </div>
              <div className="flex justify-between">
                <span>Users:</span>
                <span className="font-medium">{formatNumber(data.database.users)}</span>
              </div>
              <div className="flex justify-between">
                <span>Clients:</span>
                <span className="font-medium">{formatNumber(data.database.clients)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Memory Usage */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">Memory</h3>
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 12v3c0 1.657 3.134 3 7 3s7-1.343 7-3v-3c0 1.657-3.134 3-7 3s-7-1.343-7-3z" />
              <path d="M3 7v3c0 1.657 3.134 3 7 3s7-1.343 7-3V7c0 1.657-3.134 3-7 3S3 8.657 3 7z" />
              <path d="M17 5c0 1.657-3.134 3-7 3S3 6.657 3 5s3.134-3 7-3 7 1.343 7 3z" />
            </svg>
          </div>
          <span className="inline-block px-2 py-1 text-xs font-medium rounded bg-blue-100 text-blue-800">
            Active
          </span>
          {data.memory && (
            <div className="mt-3 space-y-1 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Heap Used:</span>
                <span className="font-medium">{data.memory.heapUsed}</span>
              </div>
              <div className="flex justify-between">
                <span>Heap Total:</span>
                <span className="font-medium">{data.memory.heapTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>RSS:</span>
                <span className="font-medium">{data.memory.rss}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Timestamp */}
      {data.timestamp && (
        <div className="mt-4 text-xs text-gray-500">
          Last checked: {new Date(data.timestamp).toLocaleString()}
        </div>
      )}
    </div>
  );
};

export default ServiceStatus;