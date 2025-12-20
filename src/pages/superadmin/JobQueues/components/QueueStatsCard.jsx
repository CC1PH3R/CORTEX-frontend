import { Activity, CheckCircle, AlertTriangle, XCircle, Clock, Loader } from 'lucide-react';

const QueueStatsCard = ({ queue }) => {
  const { name, description, stats, health } = queue;

  // Queue icon mapping
  const queueIcons = {
    'payment': '💰',
    'subscription': '📅',
    'sms': '📱',
    'activation': '⚡',
    'billing': '💵',
    'scheduled': '⏰'
  };

  // Get icon based on queue name
  const getQueueIcon = (queueName) => {
    const key = Object.keys(queueIcons).find(k => queueName.includes(k));
    return queueIcons[key] || '📋';
  };

  const healthColors = {
    healthy: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    critical: 'bg-red-100 text-red-700'
  };

  const healthIcons = {
    healthy: <CheckCircle size={14} />,
    warning: <AlertTriangle size={14} />,
    critical: <XCircle size={14} />
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{getQueueIcon(name)}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{name}</h3>
            <p className="text-xs text-gray-600 mt-0.5">{description}</p>
          </div>
        </div>
        <span className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${healthColors[health]}`}>
          {healthIcons[health]}
          {health}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Waiting */}
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-gray-400" />
          <div>
            <div className="text-xs text-gray-600">Waiting</div>
            <div className="text-lg font-bold text-gray-900">{stats.waiting}</div>
          </div>
        </div>

        {/* Active */}
        <div className="flex items-center gap-2">
          <Loader size={16} className="text-blue-600" />
          <div>
            <div className="text-xs text-gray-600">Active</div>
            <div className="text-lg font-bold text-blue-600">{stats.active}</div>
          </div>
        </div>

        {/* Completed */}
        <div className="flex items-center gap-2">
          <CheckCircle size={16} className="text-green-600" />
          <div>
            <div className="text-xs text-gray-600">Completed</div>
            <div className="text-lg font-bold text-green-600">{stats.completed}</div>
          </div>
        </div>

        {/* Failed */}
        <div className="flex items-center gap-2">
          <XCircle size={16} className="text-red-600" />
          <div>
            <div className="text-xs text-gray-600">Failed</div>
            <div className="text-lg font-bold text-red-600">{stats.failed}</div>
          </div>
        </div>
      </div>

      {/* Total */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
        <span className="text-sm text-gray-600">Total Jobs</span>
        <span className="text-sm font-bold text-gray-900">{stats.total.toLocaleString()}</span>
      </div>

      {/* Progress Bar (optional - shows waiting/active ratio) */}
      {stats.total > 0 && (
        <div className="mt-3">
          <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
            <span>Progress</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-green-600 h-2 transition-all duration-300"
              style={{
                width: `${stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : 0}%`
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default QueueStatsCard;