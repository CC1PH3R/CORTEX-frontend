import { useState, useEffect } from 'react';
import { analyticsService } from '../../../services/superadmin';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import AnalyticsSummaryCard from './components/AnalyticsSummaryCard';
import TenantGrowthChart from './components/TenantGrowthChart';
import MetricsGrid from './components/MetricsGrid';
import { RefreshCw, TrendingUp, Users, Building2, DollarSign, Activity, AlertCircle } from 'lucide-react';

const PlatformAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    const result = await analyticsService.getPlatformAnalytics();
    
    if (result.success) {
      setAnalytics(result.data);
    } else {
      toast.error(result.error || 'Failed to load analytics');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading platform analytics..." />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-500">
        <AlertCircle size={48} className="mb-4" />
        <p>No analytics data available</p>
      </div>
    );
  }

  const { overview, growth } = analytics;

  // Calculate additional metrics
  const activeRate = overview.totalTenants > 0 
    ? ((overview.activeTenants / overview.totalTenants) * 100).toFixed(1)
    : 0;

  const clientsPerTenant = overview.activeTenants > 0
    ? Math.round(overview.activeClients / overview.activeTenants)
    : 0;

  const summaryCards = [
    {
      title: 'Total Tenants',
      value: overview.totalTenants,
      subtitle: `${overview.activeTenants} active (${activeRate}%)`,
      icon: Building2,
      color: 'blue',
      trend: null
    },
    {
      title: 'Active Clients',
      value: overview.activeClients.toLocaleString(),
      subtitle: `${overview.totalClients.toLocaleString()} total clients`,
      icon: Users,
      color: 'green',
      trend: null
    },
    {
      title: 'Total Payments',
      value: overview.totalPayments.toLocaleString(),
      subtitle: `KSH ${overview.monthlyRevenue.toLocaleString()} this month`,
      icon: DollarSign,
      color: 'purple',
      trend: null
    },
    {
      title: 'Avg Clients/Tenant',
      value: clientsPerTenant,
      subtitle: 'Active clients per tenant',
      icon: Activity,
      color: 'orange',
      trend: null
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Analytics</h1>
          <p className="text-gray-600 mt-1">Performance metrics across all tenants</p>
        </div>
        <button
          onClick={loadAnalytics}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card, index) => (
          <AnalyticsSummaryCard key={index} {...card} />
        ))}
      </div>

      {/* Metrics Grid */}
      <MetricsGrid overview={overview} />

      {/* Tenant Growth Chart */}
      {growth && growth.length > 0 && (
        <TenantGrowthChart data={growth} />
      )}

      {/* Additional Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Health */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity size={20} className="text-green-600" />
            Platform Health
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Tenant Status</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-green-600">
                  {overview.activeTenants} Active
                </span>
                <span className="text-xs text-gray-400">•</span>
                <span className="text-sm font-medium text-yellow-600">
                  {overview.suspendedTenants} Suspended
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Active Rate</span>
              <span className="text-sm font-medium text-gray-900">
                {activeRate}%
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Total Admin Users</span>
              <span className="text-sm font-medium text-gray-900">
                {overview.totalUsers}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Avg Clients per Tenant</span>
              <span className="text-sm font-medium text-gray-900">
                {clientsPerTenant}
              </span>
            </div>
          </div>
        </div>

        {/* Revenue Insights */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-green-600" />
            Revenue Insights
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Monthly Revenue</span>
              <span className="text-sm font-bold text-gray-900">
                KSH {overview.monthlyRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Total Payments Processed</span>
              <span className="text-sm font-medium text-gray-900">
                {overview.totalPayments.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <span className="text-sm text-gray-600">Active Clients Generating Revenue</span>
              <span className="text-sm font-medium text-gray-900">
                {overview.activeClients.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Revenue per Active Client</span>
              <span className="text-sm font-medium text-gray-900">
                KSH {overview.activeClients > 0 
                  ? Math.round(overview.monthlyRevenue / overview.activeClients)
                  : 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <span className="font-medium">Note:</span> Analytics data is updated in real-time. 
          Metrics include all tenants regardless of status. Use the refresh button to get the latest data.
        </p>
      </div>
    </div>
  );
};

export default PlatformAnalytics;