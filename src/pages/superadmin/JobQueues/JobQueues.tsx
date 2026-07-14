import { queueService } from '@/services/superadmin';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button/Button';
import QueueHealthSummary from './components/QueueHealthSummary';
import QueueStatsCard from './components/QueueStatsCard';
import { ExternalLink, AlertCircle, Activity } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import { useJobQueuesHealthQuery } from '@/hooks/queries/useOpsDashboard';
import { useState } from 'react';

type QueueInfo = {
  name: string;
  description: string;
  stats: { waiting: number; active: number; completed: number; failed: number; total: number };
  health: string;
};

type QueueHealthData = {
  status: string;
  redis: { connected: boolean; host?: string; port?: number };
  summary: {
    totalJobs: number;
    totalActive: number;
    totalWaiting: number;
    totalDelayed: number;
    totalFailed: number;
  };
  alerts?: { severity: string; queue: string; message: string }[];
  queues: QueueInfo[];
};

const JobQueues = () => {
  const queuesQuery = useJobQueuesHealthQuery();
  const [showDashboard, setShowDashboard] = useState(true);

  const queueHealth = (queuesQuery.data as QueueHealthData | undefined) ?? null;

  const openDashboardInNewTab = () => {
    window.open(queueService.getDashboardUrl(), '_blank');
  };

  if (queuesQuery.isLoading && !queueHealth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading queue health..." />
      </div>
    );
  }

  if (!queueHealth) {
    return (
      <EmptyState
        icon={<AlertCircle size={48} />}
        title="No queue health data available"
      />
    );
  }

  const { status, redis, summary, queues, alerts } = queueHealth;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Queues"
        subtitle="Monitor background job processing with BullMQ · updates every 15s"
        color="amber"
        icon={<Activity size={20} />}
        actions={
          <Button
            variant="outline"
            icon={<ExternalLink size={16} />}
            onClick={openDashboardInNewTab}
          >
            Open in New Tab
          </Button>
        }
      />

      <QueueHealthSummary
        status={status}
        redis={redis}
        summary={summary}
        alerts={alerts}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {queues.map((queue) => (
          <QueueStatsCard key={queue.name} queue={queue} />
        ))}
      </div>

      <Card>
        <CardHeader
          title="BullMQ Board Dashboard"
          description="Interactive queue management interface"
          icon={<Activity size={20} className="text-green-600" />}
          action={
            <Button variant="ghost" size="sm" onClick={() => setShowDashboard(!showDashboard)}>
              {showDashboard ? 'Hide Dashboard' : 'Show Dashboard'}
            </Button>
          }
        />
      </Card>

      {showDashboard && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Live Queue Dashboard"
            action={<span className="text-xs text-gray-500 dark:text-slate-400">Powered by BullMQ Board</span>}
          />
          <CardBody className="p-0">
            <div className="relative" style={{ height: '800px' }}>
              <iframe
                src={queueService.getDashboardUrl()}
                className="w-full h-full border-0"
                title="BullMQ Queue Dashboard"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
              />
            </div>
          </CardBody>
        </Card>
      )}

      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardBody>
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-3">Queue Descriptions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: 'payment-processing', desc: "M-Pesa payment reconciliation (every 5 min)" },
              { name: 'subscription-expiry', desc: 'Subscription expiry checks (daily at midnight)' },
              { name: 'sms-sending', desc: "SMS notifications via Africa's Talking" },
              { name: 'activation-retry', desc: 'Retry failed client activations (every 10 min)' },
              { name: 'monthly-billing', desc: 'Monthly billing cycle processing (1st of month)' },
              { name: 'scheduled-jobs', desc: 'Cron-like scheduled tasks' },
            ].map(({ name, desc }) => (
              <div key={name}>
                <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300">{name}</h4>
                <p className="text-sm text-blue-800 dark:text-blue-400">{desc}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card className="bg-gray-50 dark:bg-slate-900/50 border-gray-200 dark:border-slate-700">
        <CardBody>
          <p className="text-sm text-gray-700 dark:text-slate-300">
            <span className="font-medium">Note:</span> Queue stats auto-refresh every 15 seconds.
            Use the BullMQ Board interface below for detailed job inspection, retry, and cleanup operations.
            For manual operations, click &quot;Open in New Tab&quot; to access the full dashboard.
          </p>
        </CardBody>
      </Card>
    </div>
  );
};

export default JobQueues;
