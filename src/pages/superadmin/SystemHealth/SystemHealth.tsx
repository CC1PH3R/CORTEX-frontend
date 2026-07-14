import { AlertCircle, Server } from 'lucide-react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Card, CardBody } from '@/components/ui/Card';
import DatabaseStats from './components/DatabaseStats';
import ServiceStatus from './components/ServiceStatus';
import JobsStatus from './components/JobsStatus';
import QueueHealth from './components/QueueHealth';
import PageHeader from '@/components/ui/PageHeader';
import {
  useSystemPageDatabaseQuery,
  useSystemPageHealthQuery,
  useSystemPageJobsQuery,
  useSystemPageQueuesQuery,
} from '@/hooks/queries/useOpsDashboard';

const SystemHealth = () => {
  const healthQuery = useSystemPageHealthQuery();
  const jobsQuery = useSystemPageJobsQuery();
  const databaseQuery = useSystemPageDatabaseQuery();
  const queuesQuery = useSystemPageQueuesQuery();

  const loading =
    healthQuery.isLoading ||
    jobsQuery.isLoading ||
    databaseQuery.isLoading ||
    queuesQuery.isLoading;

  const errors: string[] = [];
  if (healthQuery.isError) errors.push('Health check failed');
  if (jobsQuery.isError) errors.push('Jobs status failed');
  if (databaseQuery.isError) errors.push('Database stats failed');
  if (queuesQuery.isError) errors.push('Queue health failed');
  const error = errors.length > 0 ? `Some data failed to load: ${errors.join(', ')}` : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Health"
        subtitle="Monitor platform infrastructure and performance · updates every 15s"
        color="red"
        icon={<Server size={20} />}
      />

      {error && (
        <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <CardBody>
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-red-800">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <ServiceStatus data={healthQuery.data ?? undefined} />
      <QueueHealth data={queuesQuery.data ?? undefined} />
      <JobsStatus data={jobsQuery.data ?? undefined} />
      <DatabaseStats data={databaseQuery.data ?? undefined} />
    </div>
  );
};

export default SystemHealth;
