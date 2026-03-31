// pages/Dashboard/components/SystemHealthCard.jsx

/**
 * SystemHealthCard - Display system operational status and health indicators
 * Shows database connection, uptime, last activity timestamps, and warnings
 * @param {Object} healthData - Health data object from API
 * Expected structure: { status, timestamp, uptime, database, lastActivity, warnings }
 */
const SystemHealthCard = ({ healthData }: { healthData?: { status: string; timestamp: string; uptime?: string; database?: Record<string, unknown>; lastActivity?: { payment?: string; subscription?: string; clientSync?: string }; warnings?: string[] } }) => {
  // Loading state
  if (!healthData) {
    return (
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-slate-100">System Health</h3>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-slate-600 rounded w-2/3"></div>
          <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded"></div>
          <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded"></div>
          <div className="h-4 bg-gray-200 dark:bg-slate-600 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  /**
   * Get status configuration (color, icon, label)
   */
  const getStatusConfig = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'operational':
        return {
          color: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800',
          iconBg: 'bg-green-200 dark:bg-green-900/40',
          dot: 'bg-green-500',
          icon: (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          ),
          label: 'Operational'
        };
      case 'warning':
        return {
          color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
          iconBg: 'bg-yellow-200 dark:bg-yellow-900/40',
          dot: 'bg-yellow-500',
          icon: (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          ),
          label: 'Warning'
        };
      case 'error':
      case 'down':
        return {
          color: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
          iconBg: 'bg-red-200 dark:bg-red-900/40',
          dot: 'bg-red-500',
          icon: (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          ),
          label: 'Error'
        };
      default:
        return {
          color: 'bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-slate-200 border-gray-200 dark:border-slate-700',
          iconBg: 'bg-gray-200 dark:bg-slate-600',
          dot: 'bg-gray-500',
          icon: (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          ),
          label: 'Unknown'
        };
    }
  };

  /**
   * Format timestamp to human-readable format
   */
  const formatTimestamp = (timestamp: string) => {
    if (!timestamp) return 'N/A';
    
    try {
      const date = new Date(timestamp);
      
      // Check if date is valid
      if (isNaN(date.getTime())) return 'Invalid Date';
      
      return date.toLocaleString('en-KE', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (error: unknown) {
      return 'Invalid Date';
    }
  };

  /**
   * Calculate time since last activity
   */
  const getTimeSince = (timestamp: string) => {
    if (!timestamp) return null;
    
    try {
      const now = new Date();
      const then = new Date(timestamp);
      if (isNaN(then.getTime())) return null;
      const diffMs = now.getTime() - then.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      return `${diffDays}d ago`;
    } catch (error: unknown) {
      return null;
    }
  };

  const statusConfig = getStatusConfig(healthData.status);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-slate-700">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-100">System Health</h3>
        <div className={`p-2 rounded-full ${statusConfig.iconBg}`}>
          {statusConfig.icon}
        </div>
      </div>
      
      {/* Status Badge */}
      <div className="mb-6">
        <div className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium border ${statusConfig.color}`}>
          <span className={`w-2.5 h-2.5 rounded-full mr-2 ${statusConfig.dot} animate-pulse`}></span>
          <span className="font-semibold">{statusConfig.label}</span>
        </div>
      </div>

      {/* Health Metrics */}
      <div className="space-y-4">
        {/* Uptime */}
        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700/50">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-gray-600 dark:text-slate-400">Uptime</span>
          </div>
          <span className="text-sm font-semibold text-gray-900 dark:text-slate-100">
            {healthData.uptime || 'N/A'}
          </span>
        </div>

        {/* Database Status */}
        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700/50">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
            <span className="text-sm text-gray-600 dark:text-slate-400">Database</span>
          </div>
          <span className={`text-sm font-semibold ${
            healthData.database?.status === 'connected' 
              ? 'text-green-600' 
              : 'text-red-600'
          }`}>
            {healthData.database?.status === 'connected' ? '● Connected' : '○ Disconnected'}
          </span>
        </div>

        {/* Last Health Check */}
        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700/50">
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 text-gray-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span className="text-sm text-gray-600 dark:text-slate-400">Last Check</span>
          </div>
          <span className="text-sm font-medium text-gray-900 dark:text-slate-100">
            {formatTimestamp(healthData.timestamp)}
          </span>
        </div>
      </div>

      {/* Warnings Section */}
      {healthData.warnings && healthData.warnings.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
          <div className="flex items-center mb-3">
            <svg className="w-4 h-4 mr-2 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <h4 className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider">
              Active Warnings
            </h4>
          </div>
          <ul className="space-y-2">
            {healthData.warnings.map((warning: string, index: number) => (
              <li 
                key={index} 
                className="flex items-start p-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-100 dark:border-yellow-800/40 rounded text-xs text-yellow-800 dark:text-yellow-300"
              >
                <span className="mr-2 mt-0.5">⚠️</span>
                <span className="flex-1">{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Last Activity Section */}
      {healthData.lastActivity && (
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
          <h4 className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase tracking-wider mb-3">
            Recent Activity
          </h4>
          <div className="space-y-2">
            {healthData.lastActivity.payment && (
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center text-gray-600 dark:text-slate-400">
                  <svg className="w-3 h-3 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                    <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                  </svg>
                  <span>Last Payment</span>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900 dark:text-slate-100">
                    {formatTimestamp(healthData.lastActivity.payment)}
                  </div>
                  <div className="text-gray-500 dark:text-slate-400 text-xs">
                    {getTimeSince(healthData.lastActivity.payment)}
                  </div>
                </div>
              </div>
            )}

            {healthData.lastActivity.subscription && (
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center text-gray-600 dark:text-slate-400">
                  <svg className="w-3 h-3 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  <span>Last Subscription</span>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900 dark:text-slate-100">
                    {formatTimestamp(healthData.lastActivity.subscription)}
                  </div>
                  <div className="text-gray-500 dark:text-slate-400 text-xs">
                    {getTimeSince(healthData.lastActivity.subscription)}
                  </div>
                </div>
              </div>
            )}

            {healthData.lastActivity.clientSync && (
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center text-gray-600 dark:text-slate-400">
                  <svg className="w-3 h-3 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  <span>Last Client Sync</span>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900 dark:text-slate-100">
                    {formatTimestamp(healthData.lastActivity.clientSync)}
                  </div>
                  <div className="text-gray-500 dark:text-slate-400 text-xs">
                    {getTimeSince(healthData.lastActivity.clientSync)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* No Warnings - All Good Message */}
      {(!healthData.warnings || healthData.warnings.length === 0) && healthData.status === 'operational' && (
        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
          <div className="flex items-center text-green-600 text-sm">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">All systems operational</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemHealthCard;
