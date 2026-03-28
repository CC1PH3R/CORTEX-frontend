import { useState, useEffect } from 'react';
import { RefreshCw, AlertCircle } from 'lucide-react';
import systemService from '../../../services/superadmin/system.service';
import useToast from '../../../hooks/useToast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Card, CardBody } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button/Button';
import DatabaseStats from './components/DatabaseStats';
import ServiceStatus from './components/ServiceStatus';
import JobsStatus from './components/JobsStatus';
import QueueHealth from './components/QueueHealth';

const SystemHealth = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [systemData, setSystemData] = useState({
    health: null,
    jobs: null,
    database: null,
    queues: null
  });
  const [error, setError] = useState<any>(null);

  const fetchSystemData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      // Fetch all system data in parallel
      const [healthResult, jobsResult, databaseResult, queuesResult] = await Promise.allSettled([
        systemService.getSystemHealth(),
        systemService.getJobsStatus(),
        systemService.getDatabaseStats(),
        systemService.getQueueHealth()
      ]);

      // Process results
      const newData = {
        health: healthResult.status === 'fulfilled' && healthResult.value.success 
          ? healthResult.value.data 
          : null,
        jobs: jobsResult.status === 'fulfilled' && jobsResult.value.success 
          ? jobsResult.value.data 
          : null,
        database: databaseResult.status === 'fulfilled' && databaseResult.value.success 
          ? databaseResult.value.data 
          : null,
        queues: queuesResult.status === 'fulfilled' && queuesResult.value.success 
          ? queuesResult.value.data 
          : null
      };

      setSystemData(newData);

      // Collect errors
      const errors = [];
      if (healthResult.status === 'rejected' || !healthResult.value.success) {
        errors.push('Health check failed');
      }
      if (jobsResult.status === 'rejected' || !jobsResult.value.success) {
        errors.push('Jobs status failed');
      }
      if (databaseResult.status === 'rejected' || !databaseResult.value.success) {
        errors.push('Database stats failed');
      }
      if (queuesResult.status === 'rejected' || !queuesResult.value.success) {
        errors.push('Queue health failed');
      }

      if (errors.length > 0) {
        setError(`Some data failed to load: ${errors.join(', ')}`);
      }
      if (isRefresh && errors.length === 0) toast.success('System data refreshed');
    } catch (err) {
      setError('Failed to fetch system data');
      console.error('System health error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSystemData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchSystemData(true);
    }, 30000);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Health</h1>
          <p className="text-gray-600 mt-1">Monitor platform infrastructure and performance</p>
        </div>
        <Button
          variant="primary"
          onClick={() => fetchSystemData(true)}
          loading={refreshing}
          icon={<RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />}
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {error && (
        <Card className="bg-red-50 border-red-200">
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

      {/* Service Status Cards */}
      <ServiceStatus data={systemData.health} />

      {/* Queue Health */}
      <QueueHealth data={systemData.queues} />

      {/* Background Jobs Status */}
      <JobsStatus data={systemData.jobs} />

      {/* Database Statistics */}
      <DatabaseStats data={systemData.database} />
    </div>
  );
};

export default SystemHealth;