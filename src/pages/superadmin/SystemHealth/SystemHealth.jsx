import { useState, useEffect } from 'react';
import systemService from '../../../services/superadmin/system.service';
import DatabaseStats from './components/DatabaseStats';
import ServiceStatus from './components/ServiceStatus';
import JobsStatus from './components/JobsStatus';
import QueueHealth from './components/QueueHealth';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const SystemHealth = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [systemData, setSystemData] = useState({
    health: null,
    jobs: null,
    database: null,
    queues: null
  });
  const [error, setError] = useState(null);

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
        <button
          onClick={() => fetchSystemData(true)}
          disabled={refreshing}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg
            className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-start gap-3">
          <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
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