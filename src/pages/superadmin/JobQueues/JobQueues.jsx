import { useState, useEffect } from 'react';
import { queueService } from '../../../services/superadmin';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import QueueHealthSummary from './components/QueueHealthSummary';
import QueueStatsCard from './components/QueueStatsCard';
import { RefreshCw, ExternalLink, AlertCircle, Activity } from 'lucide-react';

const JobQueues = () => {
  const [queueHealth, setQueueHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDashboard, setShowDashboard] = useState(true);

  useEffect(() => {
    loadQueueHealth();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadQueueHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadQueueHealth = async () => {
    setLoading(true);
    const result = await queueService.getQueueHealth();
    
    if (result.success) {
      setQueueHealth(result.data);
    } else {
      toast.error(result.error || 'Failed to load queue health');
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadQueueHealth();
    toast.success('Queue health refreshed');
  };

  const openDashboardInNewTab = () => {
    const dashboardUrl = queueService.getDashboardUrl();
    window.open(dashboardUrl, '_blank');
  };

  if (loading && !queueHealth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading queue health..." />
      </div>
    );
  }

  if (!queueHealth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-500">
        <AlertCircle size={48} className="mb-4" />
        <p>No queue health data available</p>
      </div>
    );
  }

  const { status, redis, summary, queues, alerts } = queueHealth;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job Queues</h1>
          <p className="text-gray-600 mt-1">Monitor background job processing with BullMQ</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={openDashboardInNewTab}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            <ExternalLink size={16} />
            Open in New Tab
          </button>
        </div>
      </div>

      {/* Health Summary */}
      <QueueHealthSummary 
        status={status}
        redis={redis}
        summary={summary}
        alerts={alerts}
      />

      {/* Queue Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {queues.map((queue) => (
          <QueueStatsCard key={queue.name} queue={queue} />
        ))}
      </div>

      {/* Dashboard Toggle */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={20} className="text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">BullMQ Board Dashboard</h3>
              <p className="text-sm text-gray-600">Interactive queue management interface</p>
            </div>
          </div>
          <button
            onClick={() => setShowDashboard(!showDashboard)}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            {showDashboard ? 'Hide Dashboard' : 'Show Dashboard'}
          </button>
        </div>
      </div>

      {/* BullMQ Board Dashboard (iframe) */}
      {showDashboard && (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Live Queue Dashboard</h3>
              <span className="text-xs text-gray-500">
                Powered by BullMQ Board
              </span>
            </div>
          </div>
          <div className="relative" style={{ height: '800px' }}>
            <iframe
              src={queueService.getDashboardUrl()}
              className="w-full h-full border-0"
              title="BullMQ Queue Dashboard"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
            />
          </div>
        </div>
      )}

      {/* Queue Descriptions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-3">Queue Descriptions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-blue-900">payment-processing</h4>
            <p className="text-sm text-blue-800">M-Pesa payment reconciliation (every 5 min)</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900">subscription-expiry</h4>
            <p className="text-sm text-blue-800">Subscription expiry checks (daily at midnight)</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900">sms-sending</h4>
            <p className="text-sm text-blue-800">SMS notifications via Africa's Talking</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900">activation-retry</h4>
            <p className="text-sm text-blue-800">Retry failed client activations (every 10 min)</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900">monthly-billing</h4>
            <p className="text-sm text-blue-800">Monthly billing cycle processing (1st of month)</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-blue-900">scheduled-jobs</h4>
            <p className="text-sm text-blue-800">Cron-like scheduled tasks</p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <p className="text-sm text-gray-700">
          <span className="font-medium">Note:</span> The dashboard auto-refreshes every 30 seconds. 
          Use the BullMQ Board interface below for detailed job inspection, retry, and cleanup operations.
          For manual operations, click "Open in New Tab" to access the full dashboard.
        </p>
      </div>
    </div>
  );
};

export default JobQueues;