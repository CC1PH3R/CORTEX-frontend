import { Card, CardHeader, CardBody } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';

const JobsStatus = ({ data }: { data?: { status: string; paymentReconciliation?: { lastActivity: string; processedLast5Min: number }; subscriptionExpiry?: { lastActivity: string; processedLastHour: number } } }) => {
  if (!data) {
    return (
      <Card>
        <CardHeader title="Background Jobs" />
        <CardBody><p className="text-gray-500 dark:text-slate-400">No jobs data available</p></CardBody>
      </Card>
    );
  }

  const getStatusVariant = (status: string) => {
    if (status === 'operational') return 'success';
    if (status === 'idle') return 'secondary';
    if (status === 'warning') return 'warning';
    return 'danger';
  };

  const getActivityVariant = (activity: string) => {
    if (activity === 'active' || activity === 'running') return 'success';
    if (activity === 'idle') return 'secondary';
    return 'warning';
  };

  // Convert the jobs object to an array for easier rendering
  const jobsArray = [];
  
  if (data.paymentReconciliation) {
    jobsArray.push({
      name: 'Payment Reconciliation',
      activity: data.paymentReconciliation.lastActivity,
      processedCount: data.paymentReconciliation.processedLast5Min,
      timeWindow: 'Last 5 Minutes'
    });
  }

  if (data.subscriptionExpiry) {
    jobsArray.push({
      name: 'Subscription Expiry',
      activity: data.subscriptionExpiry.lastActivity,
      processedCount: data.subscriptionExpiry.processedLastHour,
      timeWindow: 'Last Hour'
    });
  }

  return (
    <Card>
      <CardHeader
        title="Background Jobs"
        action={<Badge variant={getStatusVariant(data.status)}>{data.status || 'Unknown'}</Badge>}
      />
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobsArray.map((job, index) => (
            <Card key={index}>
              <CardBody>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900 dark:text-slate-100">{job.name}</h3>
                  <Badge variant={getActivityVariant(job.activity)}>{job.activity}</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-slate-400">Processed:</span>
                    <span className="font-medium text-gray-900 dark:text-slate-100">{job.processedCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-slate-400">Time Window:</span>
                    <span className="font-medium text-gray-900 dark:text-slate-100">{job.timeWindow}</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-700/50 flex items-center gap-2">
                  {job.activity === 'idle' ? (
                    <><div className="w-2 h-2 bg-gray-400 rounded-full" /><span className="text-xs text-gray-500 dark:text-slate-400">No recent activity</span></>
                  ) : (
                    <><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /><span className="text-xs text-green-600">Active</span></>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
        {jobsArray.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-slate-400">No background jobs configured</div>
        )}
      </CardBody>
    </Card>
  );
};

export default JobsStatus;
