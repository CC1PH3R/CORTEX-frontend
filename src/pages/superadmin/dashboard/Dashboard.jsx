import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {  Building2,  Users,  DollarSign,  TrendingUp,  AlertCircle, Activity, Database } from 'lucide-react';

import { analyticsService, systemService, billingService } from '../../../services/superadmin';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

import MetricCard from './components/MetricCard';
import SystemHealthCard from './components/SystemHealthCard';
import TenantActivityTable from './components/TenantActivityTable';
import QuickActions from './components/QuickActions';

const Dashboard = () => {
  const navigate = useNavigate();
  
  // State
  const [loading, setLoading] = useState(true);
  const [platformMetrics, setPlatformMetrics] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [billingOverview, setBillingOverview] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch all data in parallel
      const [metricsResult, healthResult, billingResult] = await Promise.allSettled([
        analyticsService.getPlatformAnalytics(),
        systemService.getSystemHealth(),
        billingService.getBillingOverview()
      ]);

      // Handle platform metrics
      if (metricsResult.status === 'fulfilled' && metricsResult.value.success) {
        setPlatformMetrics(metricsResult.value.data.overview);
      } else {
        console.error('Failed to load platform metrics');
      }

      // Handle system health
      if (healthResult.status === 'fulfilled' && healthResult.value.success) {
        setSystemHealth(healthResult.value.data);
      } else {
        console.error('Failed to load system health');
      }

      // Handle billing overview
      if (billingResult.status === 'fulfilled' && billingResult.value.success) {
        setBillingOverview(billingResult.value.data);
      } else {
        console.error('Failed to load billing overview');
      }

      // Check if all failed
      if (
        metricsResult.status === 'rejected' &&
        healthResult.status === 'rejected' &&
        billingResult.status === 'rejected'
      ) {
        setError('Failed to load dashboard data. Please try again.');
        toast.error('Failed to load dashboard data');
      }

    } catch (error) {
      console.error('Dashboard load error:', error);
      setError('An unexpected error occurred');
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    toast.promise(
      loadDashboardData(),
      {
        loading: 'Refreshing dashboard...',
        success: 'Dashboard refreshed',
        error: 'Failed to refresh'
      }
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  // Error state
  if (error && !platformMetrics && !systemHealth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Failed to Load Dashboard</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Platform Overview</h1>
          <p className="text-gray-600 mt-1">Monitor your ISP management platform</p>
        </div>
        
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Activity size={18} />
          Refresh
        </button>
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Tenants"
          value={platformMetrics?.totalTenants || 0}
          subtitle={`${platformMetrics?.activeTenants || 0} active`}
          icon={Building2}
          trend={platformMetrics?.tenantGrowth}
          color="green"
          onClick={() => navigate('/superadmin/tenants')}
        />

        <MetricCard
          title="Total Users"
          value={platformMetrics?.totalUsers || 0}
          subtitle="Admin accounts"
          icon={Users}
          color="blue"
        />

        <MetricCard
          title="Total Clients"
          value={platformMetrics?.totalClients || 0}
          subtitle={`${platformMetrics?.activeClients || 0} active`}
          icon={Users}
          color="purple"
        />

        <MetricCard
          title="Monthly Revenue"
          value={`KES ${(billingOverview?.summary?.totalRevenue || 0).toLocaleString()}`}
          subtitle="This month"
          icon={DollarSign}
          trend={billingOverview?.summary?.growth}
          color="green"
          onClick={() => navigate('/superadmin/billing')}
        />
      </div>

      {/* System Health & Database Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SystemHealthCard 
          health={systemHealth}
          onViewDetails={() => navigate('/superadmin/system')}
        />

        {/* Database Statistics Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <Database className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Database</h3>
                <p className="text-sm text-gray-500">Record counts</p>
              </div>
            </div>
            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
              Connected
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Tenants</span>
              <span className="text-sm font-medium text-gray-800">
                {platformMetrics?.totalTenants || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Users</span>
              <span className="text-sm font-medium text-gray-800">
                {platformMetrics?.totalUsers || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Clients</span>
              <span className="text-sm font-medium text-gray-800">
                {platformMetrics?.totalClients || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Payments</span>
              <span className="text-sm font-medium text-gray-800">
                {platformMetrics?.totalPayments || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tenant Activity */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Tenant Activity</h3>
              <p className="text-sm text-gray-500">Recent tenant metrics</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/superadmin/tenants')}
            className="text-sm text-green-600 hover:text-green-700 font-medium"
          >
            View All →
          </button>
        </div>

        <TenantActivityTable tenants={billingOverview?.tenants || []} />
      </div>
    </div>
  );
};

export default Dashboard;