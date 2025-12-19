import { Server, CheckCircle, AlertCircle, Clock, HardDrive } from 'lucide-react';

const SystemHealthCard = ({ health, onViewDetails }) => {
  if (!health) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gray-50 rounded-lg">
            <Server className="h-5 w-5 text-gray-400" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">System Health</h3>
            <p className="text-sm text-gray-500">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  const isHealthy = health.status === 'healthy';

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${
            isHealthy ? 'bg-green-50' : 'bg-red-50'
          }`}>
            <Server className={`h-5 w-5 ${
              isHealthy ? 'text-green-600' : 'text-red-600'
            }`} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">System Health</h3>
            <p className="text-sm text-gray-500">Platform status</p>
          </div>
        </div>
        
        {/* Status Badge */}
        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
          isHealthy 
            ? 'bg-green-100 text-green-700' 
            : 'bg-red-100 text-red-700'
        }`}>
          {isHealthy ? (
            <>
              <CheckCircle size={14} />
              Healthy
            </>
          ) : (
            <>
              <AlertCircle size={14} />
              Issues
            </>
          )}
        </div>
      </div>

      {/* Metrics */}
      <div className="space-y-3 mb-4">
        {/* Uptime */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock size={16} className="text-gray-400" />
            <span>Uptime</span>
          </div>
          <span className="text-sm font-medium text-gray-800">
            {health.uptime || 'N/A'}
          </span>
        </div>

        {/* Database Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <HardDrive size={16} className="text-gray-400" />
            <span>Database</span>
          </div>
          <span className={`text-sm font-medium ${
            health.database?.status === 'connected' 
              ? 'text-green-600' 
              : 'text-red-600'
          }`}>
            {health.database?.status === 'connected' ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* Memory Usage */}
        {health.memory && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Memory</span>
            <span className="text-sm font-medium text-gray-800">
              {health.memory.heapUsed} / {health.memory.heapTotal}
            </span>
          </div>
        )}

        {/* Database Records */}
        {health.database && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">DB Records</span>
            <span className="text-sm font-medium text-gray-800">
              {health.database.tenants + health.database.users + health.database.clients || 0}
            </span>
          </div>
        )}
      </div>

      {/* View Details Button */}
      {onViewDetails && (
        <button
          onClick={onViewDetails}
          className="w-full py-2 text-sm text-green-600 hover:text-green-700 font-medium border border-green-200 rounded-lg hover:bg-green-50 transition-colors"
        >
          View Full Status →
        </button>
      )}

      {/* Last Updated */}
      <p className="text-xs text-gray-400 mt-3 text-center">
        Last updated: {new Date(health.timestamp).toLocaleTimeString()}
      </p>
    </div>
  );
};

export default SystemHealthCard;